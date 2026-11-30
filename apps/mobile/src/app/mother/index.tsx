import { router } from 'expo-router';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BandStatus, ReadingFlag } from '@neobridge/ble-protocol';
import { KMC_TARGET_HOURS, istDate } from '@neobridge/domain';
import { ago, t as tRaw, type Key } from '@neobridge/i18n';
import { home } from '@neobridge/tokens';

import { bandStatusOf, type BandPhase } from '@/ble/band-controller';
import { useBand } from '@/ble/use-band';
import { AiSummaryCard } from '@/components/ai';
import { zoneOf, type TempZone } from '@/components/charts';
import {
  CallNowButton,
  Greeting,
  HomeBackground,
  HomeHeader,
  LastRecordCard,
  SessionCard,
  StartButton,
  StatusCard,
  TempGaugeCard,
  WhatNowCard,
  cardShadow,
  type BandChipState,
  type HomeTone,
} from '@/components/home/home-parts';
import { Icon } from '@/components/icon';
import { SyncBanner } from '@/components/sync-banner';
import { useTempDays } from '@/components/temp-trend';
import { useT } from '@/components/ui';
import { fontFamily } from '@/constants/fonts';
import { dial } from '@/dial';
import { useSettings } from '@/language';
import { getMotherBridge } from '@/mother/bridge';
import { useDangerCheckDone, useHousehold } from '@/mother/household';
import { getKmc, type KmcSession } from '@/mother/kmc';
import { useSession } from '@/session';
import { playChime, say } from '@/sound';

const chipState: Record<BandPhase, BandChipState> = {
  loading: 'connecting',
  unpaired: 'unpaired',
  connecting: 'connecting',
  connected: 'connected',
  reconnecting: 'away',
};

const toneOf: Record<BandStatus, HomeTone> = {
  [BandStatus.Green]: 'ok',
  [BandStatus.Yellow]: 'warn',
  [BandStatus.Red]: 'alert',
  [BandStatus.Grey]: 'grey',
};

const statusKey: Record<HomeTone, 'green' | 'yellow' | 'red' | 'grey'> = {
  ok: 'green',
  warn: 'yellow',
  alert: 'red',
  grey: 'grey',
};

const pad = (n: number) => String(n).padStart(2, '0');
/** 01:24:30 */
const clock = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 12 Nov 26 */
const shortDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
};

/**
 * M1 / M2 Home (Figma: Home Page · Home Page-Normal · Home Page-Critical).
 *
 * No KMC session and nothing wrong → greeting, last record, "start a new
 * session". During a session, or whenever the band raises yellow or red →
 * status, temperature gauge, what to do now, and the session timer.
 * Status comes from the status rules on the band's live readings; an open
 * red stays red until the ASHA or a doctor closes it.
 */
export default function MotherHome() {
  const { t, lang } = useT();
  const { me } = useSession();
  const [settings] = useSettings();
  const [band] = useBand();
  const bridge = useSyncExternalStore(getMotherBridge().subscribe, getMotherBridge().getState);
  const kmc = useSyncExternalStore(getKmc().subscribe, getKmc().getState);
  const { mother, baby, phones } = useHousehold();
  const dangerDone = useDangerCheckDone();
  const temps = useTempDays(baby?.id ?? null);
  const [now, setNow] = useState(Date.now);
  const status = bandStatusOf(band.rules.status);
  const tone = toneOf[status];

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // yellow: chime and the voice line when it starts; other changes: the voice line
  const lastStatus = useRef(status);
  useEffect(() => {
    if (lastStatus.current === status) return;
    lastStatus.current = status;
    if (status === BandStatus.Yellow) void playChime();
    if (settings.voice && status !== BandStatus.Red) {
      say(tRaw(lang, `home2.${statusKey[toneOf[status]]}.title` as Key), lang);
    }
  }, [status, settings.voice, lang]);

  // ---- readings ---------------------------------------------------------------------
  const raw = band.lastReading;
  const fresh = band.lastSeen !== null && now - band.lastSeen < 90_000;
  const contact = raw !== null && (raw.flags & ReadingFlag.NoContact) === 0;
  const liveC = band.rules.skinC ?? (raw && raw.skinTempC !== null && contact ? raw.skinTempC : null);
  const live = liveC !== null && fresh;
  const lastAt = temps.data?.last ? Date.parse(temps.data.last.at) : null;
  const tempC = live ? liveC : (temps.data?.last?.skinC ?? null);
  const hr = fresh && contact ? (raw?.heartRateBpm ?? null) : null;

  const zoneNames: Record<TempZone, string> = {
    veryCold: t('temp.zone.veryCold'),
    cold: t('temp.zone.cold'),
    normal: t('temp.zone.normal'),
    hot: t('temp.zone.hot'),
  };
  const tempChip = tempC === null ? null : { ok: zoneOf(tempC) === 'normal', label: zoneNames[zoneOf(tempC)] };
  const hrOk = hr !== null && hr >= 100 && hr <= 180;
  const hrChip = hr === null ? null : { ok: hrOk, label: hrOk ? t('temp.zone.normal') : t('home2.hrCheck') };

  // ---- KMC --------------------------------------------------------------------------
  const running = kmc.running;
  const todayKmc = getKmc().todayHours(now);
  const lastSession: KmcSession | null = kmc.sessions.reduce<KmcSession | null>(
    (a, b) => (!a || (b.endedAt ?? 0) > (a.endedAt ?? 0) ? b : a),
    null,
  );
  const today = temps.data?.days.find((d) => d.date === istDate(now)) ?? temps.data?.days.at(-1) ?? null;

  const monitoring = running !== null || status === BandStatus.Yellow || status === BandStatus.Red;
  const name = (me?.profile.name ?? mother?.name ?? '').trim().split(/\s+/)[0] ?? '';
  const k = statusKey[tone];

  const bandLabel = t(
    {
      connected: 'home2.band.connected',
      connecting: 'home2.band.connecting',
      away: 'home2.band.away',
      unpaired: 'home2.band.unpaired',
    }[chipState[band.phase]] as Key,
  );

  function listen() {
    const lines: Key[] =
      tone === 'alert' ? ['home2.red.title', 'home2.red.sub', 'home2.red.call102'] : [`home2.${k}.title` as Key, `home2.${k}.do` as Key];
    say(lines.map((x) => tRaw(lang, x)).join(' '), lang);
  }

  const startSession = () => baby && getKmc().start(baby.id, 'mother');
  const callAsha = () => void dial(phones.asha ?? phones.transport);

  return (
    <View style={styles.page}>
      <HomeBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.gutter}>
          <HomeHeader
            title={t('home2.title')}
            band={chipState[band.phase]}
            bandLabel={bandLabel}
            onBand={() => router.navigate('/mother/band')}
            onLogo={() => router.push('/settings')}
            logoLabel={t('home2.settings')}
          />
          <SyncBanner />
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {monitoring ? (
            <>
              <StatusCard
                tone={tone}
                title={t(`home2.${k}.title` as Key)}
                sub={t(`home2.${k}.sub` as Key)}
                temp={{
                  label: t('home2.temp'),
                  value: tempC === null ? '—' : `${tempC.toFixed(1)}°C`,
                  chip: tempChip,
                }}
                heart={{
                  label: t('home2.heartRate'),
                  value: hr === null ? '—' : t('home2.perMin', { n: hr }),
                  chip: hrChip,
                }}
              />

              <TempGaugeCard
                title={t('home.temp.title')}
                sub={
                  tempC === null
                    ? t('home.temp.none')
                    : live
                      ? t('home.temp.live')
                      : lastAt
                        ? t('home.temp.last', { ago: ago(lang, lastAt, now) })
                        : ''
                }
                value={tempC}
                chip={tempChip}
                nowLabel={t('temp.now')}
                zoneNames={zoneNames}
                trendLabel={t('home.temp.trend')}
                onTrend={() => router.navigate('/mother/baby')}
              />

              <WhatNowCard title={t('home2.whatNow')} listenLabel={t('home.listen')} onListen={listen}>
                {tone === 'alert' ? (
                  <View style={styles.redRow}>
                    <View style={{ flex: 1, gap: 8 }}>
                      <Text style={styles.redTold}>
                        {bridge.staffAck
                          ? t('home2.red.coming', {
                              name: bridge.staffAck.name.split(' ')[0],
                            })
                          : t('home2.red.told')}
                      </Text>
                      <Text style={styles.body14}>{t('home2.red.call102')}</Text>
                    </View>
                    <CallNowButton label={t('home2.callNow')} onPress={callAsha} />
                  </View>
                ) : (
                  <Text style={styles.body14}>{t(`home2.${k}.do` as Key)}</Text>
                )}
              </WhatNowCard>
            </>
          ) : (
            <>
              <Greeting hello={t('home2.hello', { name })} sub={t('home2.helloSub')} />
              <LastRecordCard
                title={t('home2.lastRecord')}
                date={lastSession?.endedAt ? shortDate(lastSession.endedAt) : t('home2.noRecord')}
                linkLabel={t('home2.fullRecord')}
                onLink={() => router.navigate('/mother/baby')}
                stats={[
                  {
                    label: t('home2.kmcTime'),
                    value: lastSession?.endedAt ? hm(t, lastSession.endedAt - lastSession.startedAt) : '—',
                  },
                  {
                    label: t('home2.avgTemp'),
                    value: today ? `${today.avgC.toFixed(1)}°C` : '—',
                  },
                  {
                    label: t('home2.heartRate'),
                    value: hr === null ? '—' : t('home2.perMin', { n: hr }),
                  },
                ]}
              />
            </>
          )}

          {/* below the fold: the daily check and the AI note stay reachable from Home */}
          <View style={styles.extras}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/danger-check')}
              style={({ pressed }) => [styles.extraRow, cardShadow, pressed && { opacity: 0.7 }]}>
              <Icon name={dangerDone ? 'checkCircle' : 'checklist'} size={22} color={dangerDone ? home.ok.fill : home.link} />
              <View style={{ flex: 1 }}>
                <Text style={styles.extraTitle}>{dangerDone ? t('home.dangerShortDone') : t('home.dangerShort')}</Text>
                <Text style={styles.extraSub}>{dangerDone ? t('home.dangerDone') : t('home.dangerCheck')}</Text>
              </View>
              <Icon name="arrowForward" size={18} color={home.link} />
            </Pressable>
            <AiSummaryCard babyId={baby?.id} audience="mother" />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {running ? (
            <SessionCard
              label={t('home2.session')}
              time={clock(now - running.startedAt)}
              stopLabel={t('home2.stopSession')}
              onStop={() => getKmc().stop()}
              progress={todayKmc / KMC_TARGET_HOURS}
              targetLabel={t('home2.target', { h: KMC_TARGET_HOURS })}
            />
          ) : (
            <StartButton label={t('home2.startSession')} onPress={startSession} disabled={!baby} />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

function hm(t: (k: Key, v?: Record<string, string | number>) => string, ms: number) {
  const min = Math.max(0, Math.round(ms / 60_000));
  return t('home2.hm', { h: Math.floor(min / 60), m: min % 60 });
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#ffffff', overflow: 'hidden' },
  gutter: { paddingHorizontal: 20, paddingTop: 0 },
  body: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 24, gap: 16 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  body14: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 21,
    color: '#000000',
    paddingBottom: 8,
  },
  redRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 0,
  },
  redTold: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 18,
    lineHeight: 24,
    color: home.heading,
  },
  extras: { gap: 12, marginTop: 8 },
  extraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  extraTitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 16,
    lineHeight: 21,
    color: home.heading,
  },
  extraSub: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    color: home.subtle,
  },
});
