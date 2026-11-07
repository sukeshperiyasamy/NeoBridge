import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { color, radius } from '@neobridge/tokens';

import { Icon } from '@/components/icon';
import { LanguageSwitch } from '@/components/language-switch';
import { Button, useT } from '@/components/ui';
import { fontFamily } from '@/constants/fonts';

/** Shown once per browser tab, right after the logo splash (1.2 s + 0.35 s fade). */
const DELAY_MS = 1_650;
const SEEN_KEY = 'neobridge.evalBannerSeen';

function seen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // private mode: the banner may show again, which is fine
  }
}

/**
 * Web only: a short note for Health-a-thon evaluators: how to log in, that the
 * data is synthetic, and where to get the Android app (needed for the band).
 */
export function EvalBanner() {
  const { t } = useT();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || seen()) return;
    const timer = setTimeout(() => setOpen(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!open || path === '/install') return null;

  function close() {
    markSeen();
    setOpen(false);
  }

  return (
    <View style={s.backdrop}>
      <View style={s.card} accessibilityRole="alert">
        <View style={s.head}>
          <View style={s.badge}>
            <Text style={s.badgeText}>{t('eval.badge')}</Text>
          </View>
          <View style={s.headRight}>
            <LanguageSwitch />
            <Pressable accessibilityRole="button" accessibilityLabel={t('eval.continue')} onPress={close} hitSlop={10}>
              <Icon name="close" size={22} color={color.textMuted} />
            </Pressable>
          </View>
        </View>
        <Text style={s.title}>{t('eval.title')}</Text>
        {(['eval.l1', 'eval.l2', 'eval.l3'] as const).map((k) => (
          <View key={k} style={s.line}>
            <Icon name="check" size={18} color={color.action} />
            <Text style={s.text}>{t(k)}</Text>
          </View>
        ))}
        <View style={[s.line, s.app]}>
          <Icon name="download" size={18} color={color.action} />
          <Text style={[s.text, { fontFamily: fontFamily.bodySemiBold }]}>{t('eval.l4')}</Text>
        </View>
        <Button
          label={t('eval.app')}
          icon="download"
          onPress={() => {
            close();
            router.push('/install');
          }}
        />
        <Button kind="secondary" label={t('eval.continue')} onPress={close} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: color.surface,
    borderRadius: radius.panel,
    padding: 20,
    gap: 10,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  headRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { backgroundColor: '#FFF1D6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.chip },
  badgeText: { fontFamily: fontFamily.bodyBold, fontSize: 12, letterSpacing: 0.5, color: '#9A4A00' },
  title: { fontFamily: fontFamily.heading, fontSize: 22, lineHeight: 28, color: color.text },
  line: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  app: { paddingTop: 2, paddingBottom: 6 },
  text: { flex: 1, fontFamily: fontFamily.body, fontSize: 15, lineHeight: 21, color: color.text },
});
