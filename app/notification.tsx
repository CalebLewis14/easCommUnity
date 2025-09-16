// app/notification.tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Show alerts when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
}); // per Expo Notifications handler setup [5]

type Item = {
  id: string;
  title: string;
  body?: string;
  receivedAt: number;
};

export default function NotificationScreen() {
  const [items, setItems] = useState<Item[]>([]);
  const receiveSub = useRef<Notifications.Subscription | null>(null);
  const responseSub = useRef<Notifications.Subscription | null>(null);

  // Ask for permissions on mount
  useEffect(() => {
    const init = async () => {
      const settings = await Notifications.getPermissionsAsync(); // check current [5]
      const granted =
        settings.granted ||
        settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
      if (!granted) {
        await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowBadge: true, allowSound: true },
        }); // request permission [5]
      }
    };
    init();
  }, []);

  // Foreground listeners: receive + taps
  useEffect(() => {
    receiveSub.current = Notifications.addNotificationReceivedListener((n) => {
      const id = n.request.identifier || String(Date.now());
      setItems((prev) => [
        {
          id,
          title: n.request.content.title ?? 'Notification',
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
          title: n.request.content.title ?? 'Opened notification',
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
  }, []);

  const scheduleTest = async () => {
    const settings = await Notifications.getPermissionsAsync(); // check [5]
    const granted =
      settings.granted ||
      settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
    if (!granted) {
      await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      }); // request [5]
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Test notification',
        body: 'This is a local test from the Notifications screen.',
        data: { from: 'local-test' },
      },
      trigger: { seconds: 2 },
    });
  };

  const renderItem = ({ item }: { item: Item }) => (
    <View style={styles.row}>
      <Ionicons name="notifications-outline" size={22} color="#7B6F52" />
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        {!!item.body && <Text style={styles.body}>{item.body}</Text>}
        <Text style={styles.time}>{new Date(item.receivedAt).toLocaleString()}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Creamy gradient background to match the app theme */}
      <LinearGradient
        colors={['#F6F6C9', '#F0E68C', '#DAD1C2', '#E6E6FA', '#D8BFD8']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity style={styles.testBtn} onPress={scheduleTest}>
          <Ionicons name="send-outline" size={18} color="#5D4037" />
          <Text style={styles.testBtnText}>Send test</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="mail-unread-outline" size={28} color="#7B6F52" />
            <Text style={styles.emptyText}>No notifications yet</Text>
          </View>
        }
        contentContainerStyle={{ paddingVertical: 12 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#654321',
    textShadowColor: 'rgba(255,255,255,0.45)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  // Light pastel test button (not dark, but contrasts on cream)
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C7D2FF', // soft lavender-blue
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#B6C3FF',
    shadowColor: 'rgba(139,69,19,0.2)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  testBtnText: { color: '#5D4037', fontWeight: '800', marginLeft: 6 },

  // Notification row card with glassy surface
  row: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  title: { color: '#3B3224', fontSize: 16, fontWeight: '800' },
  body: { color: '#6B5E4E', fontSize: 14, marginTop: 2, fontWeight: '600' },
  time: { color: '#7C7466', fontSize: 12, marginTop: 4, fontWeight: '600' },

  emptyWrap: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#7C7466', marginTop: 6, fontWeight: '700' },
});
