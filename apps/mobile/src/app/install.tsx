import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';

import { color, radius } from '@neobridge/tokens';

import { Icon } from '@/components/icon';
import { Body, Button, Card, H1, H2, Muted, Row, Screen, useT } from '@/components/ui';
import { fontFamily } from '@/constants/fonts';

/** Written next to the APK by scripts/build-vercel.mjs. Missing in local dev. */
interface AppInfo {
  file: string;
  bytes: number;
  label: string;
  builtAt: string;
}

const WHY = ['install.w1', 'install.w2', 'install.w3', 'install.w4'] as const;
const STEPS = ['install.s1', 'install.s2', 'install.s3', 'install.s4'] as const;

/** Web page that hands evaluators the Android app (needed for the ESP32 band and SD backups). */
export default function InstallScreen() {
  const { t } = useT();
  const [info, setInfo] = useState<AppInfo | null | 'none'>(null);

  useEffect(() => {
    fetch('/downloads/app.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: AppInfo) => setInfo(j))
      .catch(() => setInfo('none'));
  }, []);

  const ready = info !== null && info !== 'none';
  const mb = ready ? Math.round(info.bytes / 1_048_576) : 0;
  const isAndroid = Platform.OS === 'web' && typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);

  function download() {
    if (!ready) return;
    if (Platform.OS === 'web') window.location.href = info.file;
    else void Linking.openURL(info.file);
  }

  return (
    <Screen back>
      <Row gap={10}>
        <View style={s.mark}>
          <Icon name="download" size={24} color={color.surface} />
        </View>
        <View style={{ flex: 1 }}>
          <H1>{t('install.title')}</H1>
        </View>
      </Row>
      <Body>{t('install.lead')}</Body>

      <Card>
        <H2>{t('install.why')}</H2>
        {WHY.map((k) => (
          <View key={k} style={s.line}>
            <Icon name="check" size={18} color={color.action} />
            <Text style={s.text}>{t(k)}</Text>
          </View>
        ))}
      </Card>

      <Card>
        {info === null && <Muted>…</Muted>}
        {info === 'none' && <Muted>{t('install.missing')}</Muted>}
        {ready && (
          <>
            <Button label={t('install.download')} icon="download" onPress={download} />
            <Muted style={{ textAlign: 'center' }}>{t('install.size', { label: info.label, mb })}</Muted>
            {!isAndroid && (
              <View style={s.qrBox}>
                <Image
                  source={{ uri: '/downloads/qr.svg' }}
                  style={s.qr}
                  contentFit="contain"
                  accessibilityLabel={t('install.qr')}
                />
                <Muted style={{ textAlign: 'center', flex: 1 }}>{t('install.qr')}</Muted>
              </View>
            )}
          </>
        )}
      </Card>

      <Card>
        <H2>{t('install.steps')}</H2>
        {STEPS.map((k, i) => (
          <View key={k} style={s.line}>
            <View style={s.num}>
              <Text style={s.numText}>{i + 1}</Text>
            </View>
            <Text style={s.text}>{t(k)}</Text>
          </View>
        ))}
        <Muted>{t('install.note')}</Muted>
      </Card>

      <Button kind="secondary" label={t('install.web')} onPress={() => router.replace('/')} />
    </Screen>
  );
}

const s = StyleSheet.create({
  mark: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: color.action,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  text: { flex: 1, fontFamily: fontFamily.body, fontSize: 15, lineHeight: 22, color: color.text },
  qrBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: radius.panel,
    borderWidth: 1,
    borderColor: color.border,
  },
  qr: { width: 132, height: 132 },
  num: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: color.action,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  numText: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: color.surface },
});
