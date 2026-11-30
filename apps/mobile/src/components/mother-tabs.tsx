import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { t, type Key } from '@neobridge/i18n';
import { home } from '@neobridge/tokens';

import { tabIcons } from '@/components/home/home-parts';
import { fontFamily } from '@/constants/fonts';
import { useLanguage } from '@/language';

const visible: {
  name: string;
  href: string;
  label: Key;
  icon: keyof typeof tabIcons;
}[] = [
  { name: 'index', href: '/mother', label: 'nav.home', icon: 'home' },
  { name: 'call', href: '/mother/call', label: 'nav.call', icon: 'call' },
  { name: 'band', href: '/mother/band', label: 'nav.band', icon: 'band' },
];

/** Reached from Home (trend, full record) rather than from the bar. */
const hidden = [
  { name: 'baby', href: '/mother/baby' },
  { name: 'reminders', href: '/mother/reminders' },
];

/**
 * Mother's floating bottom bar (Figma: Home Page · घर / फ़ोन / बैंड), the same
 * on phones and in the browser.
 */
export default function MotherTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs style={styles.tabs}>
      <TabSlot style={styles.slot} />
      <TabList style={[styles.bar, { marginBottom: 8 + insets.bottom }]}>
        {visible.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href as never} asChild>
            <TabButton labelKey={tab.label} icon={tab.icon} />
          </TabTrigger>
        ))}
        {hidden.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href as never} style={styles.hidden} />
        ))}
      </TabList>
    </Tabs>
  );
}

// `ref` is typed for View, not Pressable, so it is not forwarded.
function TabButton({
  labelKey,
  icon,
  isFocused,
  ref: _ref,
  ...props
}: TabTriggerSlotProps & { labelKey: Key; icon: keyof typeof tabIcons }) {
  const [lang] = useLanguage();
  return (
    <Pressable {...props} accessibilityRole="tab" accessibilityState={{ selected: !!isFocused }} style={styles.tab}>
      <View style={[styles.item, isFocused && styles.itemActive]}>
        <SvgXml xml={tabIcons[icon]} width={32} height={32} />
        <Text style={[styles.label, isFocused && styles.labelActive]} numberOfLines={1}>
          {t(lang, labelKey)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: { flex: 1, backgroundColor: home.gradientTo },
  slot: { flex: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 69,
    marginHorizontal: 20,
    marginTop: 4,
    borderRadius: 67,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: home.tab.border,
  },
  tab: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center' },
  item: {
    width: 108,
    height: 56,
    borderRadius: 62,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  itemActive: { backgroundColor: home.tab.activeBg },
  label: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 15,
    lineHeight: 16.5,
    color: home.tab.inactive,
  },
  labelActive: { fontFamily: fontFamily.bodyBold, color: home.tab.active },
  hidden: { display: 'none' },
});
