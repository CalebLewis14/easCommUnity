import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ref, onValue } from "firebase/database";
import { db } from "./lib/firebase";   

// --- Types ---
type Issue = {
  id: string;
  title: string;
  category: 'Road' | 'Water' | 'Power' | 'Safety' | 'Other';
  status: 'Open' | 'In Progress' | 'Resolved';
  votes: number;
  location: string;
};

export default function PublicBoard() {
  const router = useRouter();
  const [filter, setFilter] = useState<'All' | Issue['category']>('All');
  const [issues, setIssues] = useState<Issue[]>([]);

  // --- Realtime subscription ---
  useEffect(() => {
    const issuesRef = ref(db, "issues");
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
          <Ionicons name="alert-circle-outline" size={20} color="#7B6F52" />
          <Text style={styles.cardTitle}>{item.title}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeColor(item.status) }]}>
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="pricetag-outline" size={18} color="#7B6F52" />
          <Text style={styles.metaText}>{item.category}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={18} color="#7B6F52" />
          <Text style={styles.metaText}>{item.location}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="thumbs-up-outline" size={18} color="#7B6F52" />
          <Text style={styles.metaText}>{item.votes}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#F6F6C9', '#F0E68C', '#DAD1C2', '#E6E6FA', '#D8BFD8']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <Text style={styles.header}>Public Issues</Text>

      {/* Filters */}
      <View style={styles.filters}>
        {(['All', 'Road', 'Water', 'Power', 'Safety', 'Other'] as const).map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity key={f} style={[styles.filterPill, active && styles.filterPillActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={{ paddingVertical: 10 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={26} color="#7B6F52" />
            <Text style={styles.emptyText}>No issues found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

// --- Badge colors ---
function badgeColor(status: Issue['status']) {
  switch (status) {
    case 'Open':
      return '#FFD6A6';
    case 'In Progress':
      return '#C7D2FF';
    case 'Resolved':
      return '#C7EBD7';
    default:
      return '#E6E9FF';
  }
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },

  header: {
    fontSize: 20,
    fontWeight: '800',
    color: '#654321',
    marginBottom: 12,
    textShadowColor: 'rgba(255,255,255,0.45)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  filters: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  filterPill: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    shadowColor: 'rgba(139,69,19,0.15)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  filterPillActive: { backgroundColor: '#E6E9FF', borderColor: '#DADEFF' },
  filterText: { color: '#7C7466', fontSize: 13, fontWeight: '700' },
  filterTextActive: { color: '#6A74C9' },

  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18,
    padding: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { marginLeft: 8, fontSize: 16, fontWeight: '800', color: '#3B3224' },
  badge: { borderRadius: 10, paddingVertical: 4, paddingHorizontal: 8 },
  badgeText: { color: '#5D4037', fontSize: 12, fontWeight: '800', textTransform: 'capitalize' },

  metaRow: { flexDirection: 'row', marginTop: 10, justifyContent: 'space-between' },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  metaText: { marginLeft: 6, color: '#6B5E4E', fontSize: 13, fontWeight: '600' },

  empty: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#7C7466', marginTop: 6, fontWeight: '600' },
});
