import React, { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

type Item = {
  id: string;
  title: string;
  body?: string;
  receivedAt: number;
};

const COLORS = {
  primary: '#2563EB',
  primaryLight: '#60A5FA',
  secondary: '#22C55E',
  secondaryLight: '#A7F3D0',
  accent: '#F59E0B',
  accentLight: '#FCD34D',
  bg: '#FFFFFF',
  text: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
};

export default function NotificationScreen() {
  const { t } = useTranslation();
  const [items, setItems] = useState<Item[]>([]);
  const receiveSub = useRef<Notifications.Subscription | null>(null);
  const responseSub = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    const init = async () => {
      const settings = await Notifications.getPermissionsAsync();
      const granted = settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
      if (!granted) {
        await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowBadge: true, allowSound: true },
        });
      }
    };
    init();
  }, []);

  useEffect(() => {
    receiveSub.current = Notifications.addNotificationReceivedListener((n) => {
      const id = n.request.identifier || String(Date.now());
      setItems((prev) => [
        {
          id,
          title: n.request.content.title ?? t('notification'),
          body: n.request.content.body ?? undefined,
          receivedAt: Date.now(),
        },
        ...prev,
      ]);
    });

    responseSub.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const n = response.notification;
      const id = n.request.identifier || String(Date.now());
      setItems((prev) => [
        {
          id,
          title: n.request.content.title ?? t('openedNotification'),
          body: n.request.content.body ?? undefined,
          receivedAt: Date.now(),
        },
        ...prev,
      ]);
    });

    return () => {
      receiveSub.current?.remove();
      responseSub.current?.remove();
    };
  }, [t]);

  const scheduleTest = async () => {
    const settings = await Notifications.getPermissionsAsync();
    const granted = settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
    if (!granted) {
      await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      });
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: t('testNotificationTitle'),
        body: t('testNotificationBody'),
        data: { from: 'local-test' },
      },
      trigger: { seconds: 2 },
    });
  };

  const renderItem = ({ item }: { item: Item }) => (
    <View style={styles.row}>
      <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        {!!item.body && <Text style={styles.body}>{item.body}</Text>}
        <Text style={styles.time}>{new Date(item.receivedAt).toLocaleString()}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#e9ffeaff', '#dde8ffff']} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('notifications')}</Text>
        <TouchableOpacity style={styles.testBtn} onPress={scheduleTest} activeOpacity={0.9}>
          <LinearGradient colors={['#93C5FD', '#2563EB']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.testBtnInner}>
            <Ionicons name="send-outline" size={18} color="#0B1220" />
            <Text style={styles.testBtnText}>{t('sendTest')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="mail-unread-outline" size={28} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>{t('noNotifications')}</Text>
          </View>
        }
        contentContainerStyle={{ paddingVertical: 12 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  testBtn: { borderRadius: 12, overflow: 'hidden', shadowColor: '#0B1220', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  testBtnInner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#FFFFFF' },
  testBtnText: { color: '#0B1220', fontWeight: '800', marginLeft: 6 },
  row: { flexDirection: 'row', backgroundColor: COLORS.bg, padding: 14, borderRadius: CARD_RADIUS, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  title: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  body: { color: COLORS.textMuted, fontSize: 14, marginTop: 2, fontWeight: '600' },
  time: { color: COLORS.textMuted, fontSize: 12, marginTop: 4, fontWeight: '600' },
  emptyWrap: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: COLORS.textMuted, marginTop: 6, fontWeight: '700' },
});
