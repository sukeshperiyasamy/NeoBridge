import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';

import { home } from '@neobridge/tokens';

import { zoneOf, type TempZone } from '@/components/charts';
import { fontFamily } from '@/constants/fonts';

import * as svg from './figma-svgs';

/**
 * Building blocks of the Home redesign (Figma "NeoBridge" › Behance ›
 * Section 1: Home Page, Home Page-Normal, Home Page-Critical).
 */

export const cardShadow = {
  boxShadow: `0px 0px 12px 0px ${home.cardShadow}`,
} as ViewStyle;

// ---- page background: white → lavender gradient with the soft glow ----------------

export function HomeBackground() {
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      <View style={s.glow}>
        <SvgXml xml={svg.bgGlow} width="100%" height="100%" />
      </View>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="homeBg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.41276" stopColor="#ffffff" stopOpacity={0} />
            <Stop offset="1" stopColor={home.gradientTo} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#homeBg)" />
      </Svg>
    </View>
  );
}

// ---- an image cropped like its Figma frame ------------------------------------------

/** Figma places a bigger image inside a clipped frame; `crop` is that placement in %. */
export function CroppedImage({
  source,
  width,
  height,
  crop,
  style,
}: {
  source: number;
  width: number;
  height: number;
  crop: { w: number; h: number; left: number; top: number };
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ width, height, overflow: 'hidden' }, style]}>
      <Image
        source={source}
        contentFit="fill"
        style={{
          position: 'absolute',
          width: (width * crop.w) / 100,
          height: (height * crop.h) / 100,
          left: (width * crop.left) / 100,
          top: (height * crop.top) / 100,
        }}
      />
    </View>
  );
}

export const images = {
  logoMark: require('../../../assets/figma/home/logo-mark.png'),
  motherBaby: require('../../../assets/figma/home/mother-baby.png'),
  babyCalm: require('../../../assets/figma/home/baby-calm.png'),
  babyCrying: require('../../../assets/figma/home/baby-crying.png'),
};

// ---- header: logo mark (opens settings) · title · band chip -------------------------

export type BandChipState = 'connected' | 'connecting' | 'away' | 'unpaired';

export function HomeHeader({
  title,
  band,
  bandLabel,
  onLogo,
  logoLabel,
  onBand,
}: {
  title: string;
  band: BandChipState;
  bandLabel: string;
  onLogo: () => void;
  logoLabel: string;
  onBand: () => void;
}) {
  const ok = band === 'connected';
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel={logoLabel} onPress={onLogo} hitSlop={10} style={s.headerSide}>
        <CroppedImage source={images.logoMark} width={28} height={27} crop={{ w: 173.51, h: 144.87, left: -36.51, top: -19.5 }} />
      </Pressable>
      <Text style={s.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={[s.headerSide, { alignItems: 'flex-end' }]}>
        <Pressable
          accessibilityRole="button"
          onPress={onBand}
          style={({ pressed }) => [s.bandChip, !ok && s.bandChipOff, pressed && { opacity: 0.7 }]}>
          <View style={[s.bandIcon, !ok && { backgroundColor: home.grey.fill }]}>
            <SvgXml xml={svg.band} width={19.35} height={10.8} />
          </View>
          <Text style={[s.bandText, !ok && { color: home.subtle }]} numberOfLines={1}>
            {bandLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---- small status chip: "सामान्य" / "बहुत गर्म" ---------------------------------------

export function ZoneChip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <View style={[s.chip, ok ? s.chipOk : s.chipAlert]}>
      <View style={[s.chipDot, { backgroundColor: ok ? home.ok.ink : home.alert.fill }]}>
        {ok ? <SvgXml xml={svg.checkTiny} width={6.16} height={6.16} /> : <SvgXml xml={svg.xTiny} width={3.62} height={3.62} />}
      </View>
      <Text style={[s.chipText, { color: ok ? home.ok.ink : home.alert.fill }]}>{label}</Text>
    </View>
  );
}

// ---- status card --------------------------------------------------------------------

export type HomeTone = 'ok' | 'warn' | 'alert' | 'grey';

const toneColors: Record<HomeTone, { fill: string; ring: string }> = {
  ok: home.ok,
  warn: home.warn,
  alert: home.alert,
  grey: home.grey,
};

export function StatusCard({
  tone,
  title,
  sub,
  temp,
  heart,
}: {
  tone: HomeTone;
  title: string;
  sub: string;
  temp: {
    label: string;
    value: string;
    chip: { ok: boolean; label: string } | null;
  };
  heart: {
    label: string;
    value: string;
    chip: { ok: boolean; label: string } | null;
  };
}) {
  const c = toneColors[tone];
  return (
    <View style={[s.card, s.statusCard]}>
      <View style={s.statusLeft}>
        <View style={[s.avatar, { backgroundColor: c.ring }]}>
          <View style={s.avatarInner}>
            {tone === 'alert' ? (
              <CroppedImage source={images.babyCrying} width={43} height={45} crop={{ w: 156.25, h: 136.4, left: -25, top: -16.71 }} />
            ) : (
              <CroppedImage
                source={images.babyCalm}
                width={51.97}
                height={51.97}
                crop={{ w: 124.83, h: 114.08, left: -12.75, top: -7.04 }}
              />
            )}
          </View>
        </View>
        <View style={s.statusLine}>
          <View style={[s.statusIconRing, { backgroundColor: c.ring }]}>
            <View style={[s.statusIcon, { backgroundColor: c.fill }]}>
              {tone === 'ok' ? (
                <SvgXml xml={svg.check} width={23.11} height={23.11} />
              ) : (
                <SvgXml xml={svg.warning} width={23.83} height={23.83} />
              )}
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.statusTitle, { color: c.fill }]}>{title}</Text>
            <Text style={s.statusSub}>{sub}</Text>
          </View>
        </View>
      </View>
      <View style={s.statusRight}>
        <VitalTile kind="temp" {...temp} />
        <VitalTile kind="heart" {...heart} />
      </View>
    </View>
  );
}

function VitalTile({
  kind,
  label,
  value,
  chip,
}: {
  kind: 'temp' | 'heart';
  label: string;
  value: string;
  chip: { ok: boolean; label: string } | null;
}) {
  const c = kind === 'temp' ? home.tempTile : home.heartTile;
  return (
    <View style={[s.vital, { backgroundColor: c.bg, borderColor: c.border }]}>
      <View style={s.vitalIcon}>
        {kind === 'temp' ? (
          <SvgXml xml={svg.thermometer} width={32} height={32} />
        ) : (
          <SvgXml xml={svg.heart} width={31.17} height={31.17} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.vitalLabel, { color: c.label }]} numberOfLines={1}>
          {label}
        </Text>
        <View style={s.vitalRow}>
          <Text style={s.vitalValue} numberOfLines={1}>
            {value}
          </Text>
          {chip && <ZoneChip {...chip} />}
        </View>
      </View>
    </View>
  );
}

// ---- temperature gauge card ---------------------------------------------------------

/** The gauge is not linear: Figma gives each zone its own width (of 356). */
const stops = [
  { c: 32, x: 0 },
  { c: 34.5, x: 85 },
  { c: 35.5, x: 138 },
  { c: 37.8, x: 227 },
  { c: 40, x: 356 },
];

function gaugePct(c: number) {
  if (c <= stops[0].c) return 0;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1];
    const b = stops[i];
    if (c <= b.c) return ((a.x + ((c - a.c) / (b.c - a.c)) * (b.x - a.x)) / 356) * 100;
  }
  return 100;
}

const zoneFill: Record<TempZone, string> = {
  veryCold: home.alert.fill,
  cold: home.warn.fill,
  normal: home.ok.fill,
  hot: home.alert.fill,
};

export function TempGaugeCard({
  title,
  sub,
  value,
  chip,
  nowLabel,
  zoneNames,
  trendLabel,
  onTrend,
}: {
  title: string;
  sub: string;
  value: number | null;
  chip: { ok: boolean; label: string } | null;
  nowLabel: string;
  zoneNames: Record<TempZone, string>;
  trendLabel: string;
  onTrend: () => void;
}) {
  const zone = value === null ? null : zoneOf(value);
  const pct = value === null ? null : gaugePct(value);
  const segments: { zone: TempZone; flex: number; color: string }[] = [
    { zone: 'veryCold', flex: 85, color: home.alert.fill },
    { zone: 'cold', flex: 53, color: home.warn.fill },
    { zone: 'normal', flex: 89, color: home.ok.fill },
    { zone: 'hot', flex: 129, color: home.alert.fill },
  ];
  return (
    <View style={s.card}>
      <View style={s.tempHead}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>{title}</Text>
          <Text style={s.muted14}>{sub}</Text>
        </View>
        {value !== null && (
          <View style={{ alignItems: 'flex-end', gap: 2 }}>
            <Text style={s.tempValue}>{value.toFixed(1)}°C</Text>
            {chip && <ZoneChip {...chip} />}
          </View>
        )}
      </View>
      <View style={s.divider} />
      <View style={s.gaugeWrap}>
        <View style={s.gauge}>
          {segments.map((g, i) => (
            <View
              key={g.zone}
              style={{
                flex: g.flex,
                backgroundColor: g.color,
                borderTopLeftRadius: i === 0 ? 30 : 0,
                borderBottomLeftRadius: i === 0 ? 30 : 0,
                borderTopRightRadius: i === segments.length - 1 ? 30 : 0,
                borderBottomRightRadius: i === segments.length - 1 ? 30 : 0,
              }}
            />
          ))}
          {pct !== null && zone && (
            <View style={[s.marker, { left: `${pct}%` }]} pointerEvents="none">
              <View style={[s.nowBadge, { backgroundColor: zoneFill[zone] }]}>
                <Text style={s.nowText}>{nowLabel}</Text>
              </View>
              <View style={[s.nowPointer, { borderTopColor: zoneFill[zone] }]} />
              <View style={s.markerLine} />
            </View>
          )}
        </View>
        <View style={s.gaugeLabels}>
          {segments.map((g, i) => (
            <View key={g.zone} style={{ flex: g.flex }}>
              <Text style={[s.degree, i === 0 ? { left: 0 } : { left: -12, width: 28, textAlign: 'center' }]}>{stops[i].c}°</Text>
              {i === segments.length - 1 && <Text style={[s.degree, { right: 0 }]}>40°</Text>}
              <Text style={s.zoneName} numberOfLines={1}>
                {zoneNames[g.zone]}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <LinkRow label={trendLabel} onPress={onTrend} style={{ alignSelf: 'flex-end', marginTop: 4 }} />
    </View>
  );
}

export function LinkRow({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8} style={({ pressed }) => [s.link, style, pressed && { opacity: 0.6 }]}>
      <Text style={s.linkText}>{label}</Text>
      <SvgXml xml={svg.arrowRight} width={16} height={16} />
    </Pressable>
  );
}

// ---- "what to do now?" card -----------------------------------------------------------

export function WhatNowCard({
  title,
  listenLabel,
  onListen,
  children,
}: {
  title: string;
  listenLabel: string;
  onListen: () => void;
  children: ReactNode;
}) {
  return (
    <View style={[s.card, { paddingHorizontal: 0 }]}>
      <View style={s.whatHead}>
        <SvgXml xml={svg.volume} width={20} height={20} />
        <Text style={[s.cardTitle, { flex: 1 }]}>{title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listenLabel}
          onPress={onListen}
          style={({ pressed }) => [s.listen, pressed && { opacity: 0.7 }]}>
          <SvgXml xml={svg.btnListenBg} width={60} height={40} style={StyleSheet.absoluteFill} />
          <View>
            <SvgXml xml={svg.playCoral} width={24} height={24} />
          </View>
          <Text style={s.listenText}>{listenLabel}</Text>
        </Pressable>
      </View>
      <View style={[s.divider, { marginHorizontal: 0 }]} />
      <View style={{ paddingHorizontal: 8, paddingTop: 8 }}>{children}</View>
    </View>
  );
}

export function CallNowButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [s.callBtn, pressed && { opacity: 0.8 }]}>
      <SvgXml xml={svg.btnCallBg} width={87} height={78} style={StyleSheet.absoluteFill} />
      <View>
        <SvgXml xml={svg.phoneWhite} width={35} height={35} />
      </View>
      <Text style={s.callText}>{label}</Text>
    </Pressable>
  );
}

// ---- KMC session card / start button ------------------------------------------------

export function SessionCard({
  label,
  time,
  stopLabel,
  onStop,
  progress,
  targetLabel,
}: {
  label: string;
  time: string;
  stopLabel: string;
  onStop: () => void;
  progress: number;
  targetLabel: string;
}) {
  return (
    <View style={[s.session, cardShadow]}>
      <View style={s.sessionTop}>
        <View style={s.sessionIcon}>
          <SvgXml xml={svg.kmcHold} width={25.88} height={29.89} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.sessionLabel}>{label}</Text>
          <Text style={s.sessionTime}>{time}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={stopLabel}
          onPress={onStop}
          style={({ pressed }) => [s.stopBtn, pressed && { opacity: 0.8 }]}>
          <SvgXml xml={svg.btnStopBg} width="100%" height={40} style={StyleSheet.absoluteFill} />
          <View>
            <SvgXml xml={svg.pause} width={18} height={24} />
          </View>
          <Text style={s.stopText}>{stopLabel}</Text>
        </Pressable>
      </View>
      <View style={s.sessionBottom}>
        <View style={s.track}>
          <View style={[s.trackFill, { width: `${Math.max(0, Math.min(1, progress)) * 100}%` }]} />
        </View>
        <Text style={s.target}>{targetLabel}</Text>
      </View>
    </View>
  );
}

export function StartButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.startBtn, (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 }]}>
      <SvgXml xml={svg.btnStartBg} width="100%" height={52} style={StyleSheet.absoluteFill} />
      <View>
        <SvgXml xml={svg.playWhite} width={24} height={24} />
      </View>
      <Text style={s.startText}>{label}</Text>
    </Pressable>
  );
}

// ---- start page: greeting and last record ---------------------------------------------

export function Greeting({ hello, sub }: { hello: string; sub: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <View style={s.bigRing}>
        <View style={s.bigInner}>
          <CroppedImage
            source={images.motherBaby}
            width={156.3}
            height={166}
            crop={{ w: 146.59, h: 111.69, left: -23.64, top: -6.49 }}
            style={{ marginTop: 21.3 }}
          />
        </View>
      </View>
      <Text style={s.hello}>{hello}</Text>
      <Text style={s.helloSub}>{sub}</Text>
    </View>
  );
}

export function LastRecordCard({
  title,
  date,
  linkLabel,
  onLink,
  stats,
}: {
  title: string;
  date: string;
  linkLabel: string;
  onLink: () => void;
  stats: { label: string; value: string }[];
}) {
  return (
    <View style={[s.card, { paddingHorizontal: 0, paddingTop: 0, paddingBottom: 12 }]}>
      <View style={s.recordHead}>
        <SvgXml xml={svg.clock} width={24} height={24} />
        <View style={{ flex: 1 }}>
          <Text style={s.recordTitle}>{title}</Text>
          <Text style={s.recordDate}>{date}</Text>
        </View>
        <LinkRow label={linkLabel} onPress={onLink} />
      </View>
      <View style={[s.divider, { marginHorizontal: 0, marginTop: 0 }]} />
      <View style={s.recordStats}>
        {stats.map((x, i) => (
          <View key={x.label} style={[s.recordStat, i > 0 && s.recordStatBorder]}>
            <Text style={s.recordLabel} numberOfLines={1}>
              {x.label}
            </Text>
            <Text style={s.recordValue} numberOfLines={1} adjustsFontSizeToFit>
              {x.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ---- floating tab bar pieces ------------------------------------------------------------

export const tabIcons = {
  home: svg.tabHome,
  call: svg.tabPhone,
  band: svg.tabBand,
} as const;

const s = StyleSheet.create({
  glow: {
    position: 'absolute',
    top: -151,
    left: '-40%',
    width: '180%',
    height: 1119,
  },

  header: { flexDirection: 'row', alignItems: 'center', height: 52, gap: 8 },
  headerSide: { width: 116, justifyContent: 'center' },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 21,
    lineHeight: 36,
    color: home.ink,
  },
  bandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 30,
    paddingHorizontal: 5,
    borderRadius: 4,
    backgroundColor: home.ok.chip,
    borderWidth: 1,
    borderColor: home.ok.chipBorder,
    maxWidth: 140,
  },
  bandChipOff: { backgroundColor: '#f1eef5', borderColor: home.divider },
  bandIcon: {
    width: 23.11,
    height: 23.11,
    borderRadius: 4,
    backgroundColor: home.ok.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bandText: {
    flexShrink: 1,
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 21,
    color: home.ok.ink,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  chipOk: { backgroundColor: home.ok.chip, borderColor: home.ok.chipBorder },
  chipAlert: {
    backgroundColor: home.alert.chip,
    borderColor: home.alert.chipBorder,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontFamily: fontFamily.body, fontSize: 10, lineHeight: 13 },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 8,
    ...cardShadow,
  },
  cardTitle: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 18,
    lineHeight: 24,
    color: home.heading,
  },
  muted14: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 21,
    color: home.muted,
  },
  divider: {
    height: 1,
    backgroundColor: home.divider,
    marginHorizontal: -8,
    marginTop: 8,
  },

  statusCard: { flexDirection: 'row', gap: 8, minHeight: 132 },
  statusLeft: { flex: 1, alignItems: 'center', gap: 6 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: 51.97,
    height: 51.97,
    borderRadius: 26,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'stretch',
  },
  statusIconRing: {
    width: 38,
    height: 38,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusIcon: {
    width: 30,
    height: 30,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 18,
    lineHeight: 24,
  },
  statusSub: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 18,
    color: home.muted,
  },
  statusRight: { width: 160, gap: 8 },
  vital: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 7,
    paddingRight: 4,
    borderRadius: 4,
    borderWidth: 1,
    boxShadow: '0px 4px 12px 0px rgba(121, 121, 121, 0.11)',
  } as ViewStyle,
  vitalIcon: {
    width: 38,
    height: 38,
    borderRadius: 2.67,
    backgroundColor: home.iconTile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vitalLabel: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  vitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
  },
  vitalValue: {
    flexShrink: 0,
    fontFamily: fontFamily.bodyMedium,
    fontSize: 18,
    lineHeight: 24,
    color: home.value,
  },

  tempHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  tempValue: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: home.value,
  },
  gaugeWrap: { paddingTop: 30, paddingBottom: 4 },
  gauge: { flexDirection: 'row', height: 8 },
  marker: {
    position: 'absolute',
    top: -23,
    width: 25,
    marginLeft: -12.5,
    alignItems: 'center',
  },
  nowBadge: {
    width: 25,
    height: 15,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nowText: {
    fontFamily: fontFamily.body,
    fontSize: 10,
    lineHeight: 13,
    color: '#ffffff',
  },
  nowPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopWidth: 2.25,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  markerLine: {
    width: 2,
    height: 20,
    borderRadius: 16,
    backgroundColor: '#000000',
    marginTop: -1,
  },
  gaugeLabels: { flexDirection: 'row', marginTop: 6, height: 30 },
  degree: {
    position: 'absolute',
    top: 0,
    fontFamily: fontFamily.body,
    fontSize: 10,
    lineHeight: 15,
    color: home.muted,
  },
  zoneName: {
    marginTop: 11,
    textAlign: 'center',
    fontFamily: fontFamily.body,
    fontSize: 10,
    lineHeight: 15,
    color: home.muted,
  },

  link: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  linkText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 18,
    color: home.link,
  },

  whatHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 10,
    paddingRight: 8,
  },
  listen: {
    width: 60,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0,
    paddingRight: 4,
  },
  listenText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 22,
    color: home.coral,
  },

  callBtn: {
    width: 87,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  callText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 18,
    color: '#ffffff',
  },

  session: {
    backgroundColor: home.session.bg,
    borderRadius: 12,
    padding: 8,
    gap: 14,
    minHeight: 116,
  },
  sessionTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  sessionIcon: {
    width: 51,
    height: 51,
    borderRadius: 4,
    backgroundColor: home.session.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionLabel: {
    fontFamily: fontFamily.bodyBold,
    fontSize: 15,
    lineHeight: 22,
    color: home.session.label,
  },
  sessionTime: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 30,
    lineHeight: 38,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
  stopBtn: {
    minWidth: 75,
    height: 40,
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  stopText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 18,
    color: '#ffffff',
  },
  sessionBottom: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: home.session.track,
    overflow: 'hidden',
  },
  trackFill: { height: 8, borderRadius: 4, backgroundColor: home.session.fill },
  target: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 22,
    color: home.session.target,
  },

  startBtn: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  startText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 18,
    color: '#ffffff',
  },

  bigRing: {
    width: 231,
    height: 231,
    borderRadius: 116,
    backgroundColor: home.avatarRing,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  bigInner: {
    width: 187.59,
    height: 187.59,
    borderRadius: 94,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
    alignItems: 'center',
  },
  hello: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 24,
    lineHeight: 34.5,
    color: '#000000',
    textAlign: 'center',
  },
  helloSub: {
    maxWidth: 288,
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 18.2,
    color: '#000000',
    textAlign: 'center',
  },

  recordHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  recordTitle: {
    fontFamily: fontFamily.bodyBold,
    fontSize: 14,
    lineHeight: 18,
    color: '#000000',
  },
  recordDate: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    lineHeight: 15,
    color: home.subtle,
  },
  recordStats: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 14 },
  recordStat: { flex: 1, gap: 4 },
  recordStatBorder: {
    borderLeftWidth: 1,
    borderLeftColor: home.divider,
    paddingLeft: 14,
  },
  recordLabel: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 18,
    color: home.muted,
  },
  recordValue: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 24,
    lineHeight: 34.5,
    color: '#000000',
  },
});
