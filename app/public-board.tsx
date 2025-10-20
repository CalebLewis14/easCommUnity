import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ref, onValue } from 'firebase/database';
import { db } from './lib/firebase';
import { useTranslation } from "react-i18next";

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

type Issue = {
  id: string;
  title: string;
  category: 'Road' | 'Water' | 'Power' | 'Safety' | 'Other';
  status: 'Open' | 'In Progress' | 'Resolved';
  votes: number;
  location: string;
};

export default function PublicBoard() {
  const { t } = useTranslation();
  const router = useRouter();
  const [filter, setFilter] = useState<'All' | Issue['category']>('All');
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    const issuesRef = ref(db, 'issues');
    const unsubscribe = onValue(issuesRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        const arr: Issue[] = Object.keys(val).map((key) => ({
          id: key,
          ...val[key],
        }));
        setIssues(arr);
      } else {
        setIssues([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const data = useMemo(() => {
    if (filter === 'All') return issues;
    return issues.filter((i) => i.category === filter);
  }, [filter, issues]);

  const renderItem = ({ item }: { item: Issue }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/issues/${item.id}`)}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="alert-circle-outline" size={20} color={COLORS.primary} />
          <Text style={styles.cardTitle}>{item.title}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeColor(item.status).bg }]}>
          <Text style={[styles.badgeText, { color: badgeColor(item.status).fg }]}>
            {t(item.status)} {/* status translation key */}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="pricetag-outline" size={18} color={COLORS.accent} />
          <Text style={styles.metaText}>{t(item.category)}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={18} color={COLORS.secondary} />
          <Text style={styles.metaText}>{item.location}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="thumbs-up-outline" size={18} color={COLORS.primary} />
          <Text style={styles.metaText}>{item.votes}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#e9ffeaff', '#dde8ffff']} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />

      <Text style={styles.header}>{t('publicIssues')}</Text>

      <View style={styles.filters}>
        {(['All', 'Road', 'Water', 'Power', 'Safety', 'Other'] as const).map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{t(f)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={{ paddingVertical: 10 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={26} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>{t('noIssuesFound')}</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

function badgeColor(status: Issue['status']) {
  switch (status) {
    case 'Open':
      return { bg: '#FCD34D', fg: '#0B1220' };
    case 'In Progress':
      return { bg: '#93C5FD', fg: '#0B1220' };
    case 'Resolved':
      return { bg: '#A7F3D0', fg: '#0B1220' };
    default:
      return { bg: '#E5E7EB', fg: '#111827' };
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: COLORS.bg },
  header: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  filterPill: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: COLORS.bg,
    shadowColor: '#0B1220',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  filterPillActive: { backgroundColor: '#DBEAFE', borderColor: COLORS.primaryLight },
  filterText: { color: COLORS.textMuted, fontSize: 13, fontWeight: '700' },
  filterTextActive: { color: COLORS.primary },
  card: {
    backgroundColor: COLORS.bg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { marginLeft: 8, fontSize: 16, fontWeight: '800', color: COLORS.text },
  badge: { borderRadius: 10, paddingVertical: 4, paddingHorizontal: 8 },
  badgeText: { fontSize: 12, fontWeight: '800', textTransform: 'capitalize' },
  metaRow: { flexDirection: 'row', marginTop: 10, justifyContent: 'space-between' },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  metaText: { marginLeft: 6, color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: COLORS.textMuted, marginTop: 6, fontWeight: '600' },
});
