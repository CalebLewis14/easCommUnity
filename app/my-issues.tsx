// app/my-issues.tsx
import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Status = 'received' | 'acknowledged' | 'assigned' | 'resolved' | 'closed';
type Priority = 'low' | 'medium' | 'high';

interface Issue {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  category: string;
  location: string;
  votes: number;
  createdAt: string;
  dueDate: string;
  progress: number;
}

export default function MyIssuesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved' | 'high'>('all');

  const myIssues: Issue[] = [
    { id: '1', title: 'Pothole on Main Street', description: 'Large pothole causing traffic issues near the intersection', status: 'assigned', priority: 'high', category: 'Road & Infrastructure', location: 'Main St & 5th Ave', votes: 15, createdAt: '2024-12-10', dueDate: '2024-12-20', progress: 60 },
    { id: '2', title: 'Broken Street Light', description: 'Street light not working for 3 days, making area unsafe at night', status: 'acknowledged', priority: 'medium', category: 'Street Lighting', location: 'Park Avenue', votes: 8, createdAt: '2024-12-07', dueDate: '2024-12-18', progress: 25 },
    { id: '3', title: 'Overflowing Trash Bin', description: 'Public trash bin overflowing for several days', status: 'resolved', priority: 'low', category: 'Waste Management', location: 'City Park', votes: 5, createdAt: '2024-12-05', dueDate: '2024-12-15', progress: 100 },
    { id: '4', title: 'Water Leak on Oak Street', description: 'Water leaking from underground pipe causing road damage', status: 'received', priority: 'high', category: 'Water & Sewerage', location: 'Oak St & 2nd Ave', votes: 12, createdAt: '2024-12-12', dueDate: '2024-12-22', progress: 10 },
  ];

  // Light, calm status chips
  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'received': return { bg: '#FFF4D6', text: '#7B6F52' };    // light cream chip
      case 'acknowledged': return { bg: '#FFEED1', text: '#8B6A3C' }; // warm beige chip
      case 'assigned': return { bg: '#EDE9FE', text: '#6D28D9' };     // soft lavender chip
      case 'resolved': return { bg: '#E7F8EE', text: '#2E7D5B' };     // minty soft green
      case 'closed': return { bg: '#F5F5F7', text: '#6B7280' };       // subtle gray
      default: return { bg: '#E6E9FF', text: '#6A74C9' };             // pastel blue chip
    }
  };

  // Priority color dots (slightly darker pastels for contrast)
  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'low': return '#66C4A6';     // soft teal
      case 'medium': return '#E6B15C';  // soft amber
      case 'high': return '#FF9999';    // soft coral red
      default: return '#9CA3AF';        // gray
    }
  };

  const filtered = useMemo(() => {
    switch (filter) {
      case 'pending': return myIssues.filter(issue => !['resolved', 'closed'].includes(issue.status));
      case 'resolved': return myIssues.filter(issue => issue.status === 'resolved');
      case 'high': return myIssues.filter(issue => issue.priority === 'high');
      default: return myIssues;
    }
  }, [filter, myIssues]);

  const onPressIssue = useCallback((id: string) => {
    router.push(`/issues/${id}`);
  }, [router]);

  const renderIssueCard = useCallback(({ item }: { item: Issue }) => {
    const statusColor = getStatusColor(item.status);
    const steps: Status[] = ['received', 'acknowledged', 'assigned', 'resolved', 'closed'];
    const currentIndex = steps.indexOf(item.status);

    return (
      <TouchableOpacity style={styles.card} onPress={() => onPressIssue(item.id)}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={16} color="#7B6F52" />
            <Text style={styles.metaText}>{item.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={16} color="#7B6F52" />
            <Text style={styles.metaText}>Due {new Date(item.dueDate).toLocaleDateString()}</Text>
          </View>
        </View>

        <Text style={styles.progressTitle}>Progress</Text>
        <View style={styles.progressRow}>
          {steps.map((_, i) => (
            <View key={i} style={styles.progressStep}>
              <View
                style={[
                  styles.progressDot,
                  i <= currentIndex && styles.progressDotActive,
                  i === currentIndex && styles.progressDotCurrent,
                ]}
              />
              {i < steps.length - 1 && (
                <View style={[styles.progressLine, i < currentIndex && styles.progressLineActive]} />
              )}
            </View>
          ))}
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.createdText}>Created {new Date(item.createdAt).toLocaleDateString()}</Text>
          <View style={styles.footerRight}>
            <View style={styles.votesContainer}>
              <Ionicons name="thumbs-up" size={14} color="#7B6F52" />
              <Text style={styles.votesText}>{item.votes}</Text>
            </View>
            <View style={styles.priorityContainer}>
              <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(item.priority) }]} />
              <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>{item.priority}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [onPressIssue]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Creamy gradient background to match other screens */}
      <LinearGradient
        colors={['#F6F6C9', '#F0E68C', '#DAD1C2', '#E6E6FA', '#D8BFD8']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Issues</Text>
        <TouchableOpacity>
          <Ionicons name="filter" size={20} color="#7B6F52" />
        </TouchableOpacity>
      </View>

      {/* Stats section (light, pastel blocks) */}
      <Text style={styles.sectionTitle}>Issue Overview</Text>
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#E6D785' }]}>
          <Text style={styles.statCountDark}>{myIssues.length}</Text>
          <Text style={styles.statLabelDark}>Total</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#C7EBD7' }]}>
          <Text style={styles.statCountDark}>{myIssues.filter(i => i.status === 'resolved').length}</Text>
          <Text style={styles.statLabelDark}>Resolved</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FFD6A6' }]}>
          <Text style={styles.statCountDark}>{myIssues.filter(i => !['resolved', 'closed'].includes(i.status)).length}</Text>
          <Text style={styles.statLabelDark}>Pending</Text>
        </View>
      </View>

      {/* Filters (chips) */}
      <Text style={styles.sectionTitle}>Filter Issues</Text>
      <View style={styles.filterRow}>
        {[
          { key: 'all', label: 'All', count: myIssues.length },
          { key: 'pending', label: 'Pending', count: myIssues.filter(i => !['resolved', 'closed'].includes(i.status)).length },
          { key: 'resolved', label: 'Resolved', count: myIssues.filter(i => i.status === 'resolved').length },
          { key: 'high', label: 'High Priority', count: myIssues.filter(i => i.priority === 'high').length },
        ].map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.filterBtn, filter === opt.key && styles.filterBtnActive]}
            onPress={() => setFilter(opt.key as any)}
          >
            <Text style={[styles.filterText, filter === opt.key && styles.filterTextActive]}>
              {opt.label} ({opt.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Issues list */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderIssueCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
        style={{ marginTop: 16 }}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/report')}>
        <Ionicons name="add" size={24} color="#5D4037" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#654321',
    textShadowColor: 'rgba(255,255,255,0.45)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  // Sections
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#654321',
    marginBottom: 12,
    marginTop: 10,
    paddingHorizontal: 20,
    textShadowColor: 'rgba(255,255,255,0.35)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },

  // Stats cards (light pastels with dark text)
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: 'rgba(139,69,19,0.2)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  statCountDark: { fontSize: 20, fontWeight: '800', color: '#5D4037', marginTop: 4 },
  statLabelDark: { fontSize: 13, fontWeight: '700', color: '#6D4C41', marginTop: 2 },

  // Filters
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    flexWrap: 'wrap',
  },
  filterBtn: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  filterBtnActive: { backgroundColor: '#E6E9FF', borderColor: '#DADEFF' },
  filterText: { fontSize: 13, color: '#7C7466', fontWeight: '600' },
  filterTextActive: { color: '#6A74C9', fontWeight: '800' },

  // Issue card
  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#3B3224', flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '800', textTransform: 'capitalize' },
  cardDesc: { fontSize: 14, color: '#6B5E4E', marginBottom: 12, lineHeight: 20 },

  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, color: '#6B5E4E', marginLeft: 6 },

  progressTitle: { fontSize: 14, fontWeight: '700', color: '#4E4336', marginBottom: 8 },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  progressStep: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  progressDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#E5E7EB' },
  progressDotActive: { backgroundColor: '#66C4A6' },
  progressDotCurrent: { backgroundColor: '#C7D2FF' },
  progressLine: { flex: 1, height: 2, backgroundColor: '#E5E7EB', marginHorizontal: 4 },
  progressLineActive: { backgroundColor: '#66C4A6' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  createdText: { fontSize: 12, color: '#9C9383' },
  footerRight: { flexDirection: 'row', alignItems: 'center' },
  votesContainer: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  votesText: { fontSize: 12, color: '#6B5E4E', marginLeft: 4 },
  priorityContainer: { flexDirection: 'row', alignItems: 'center' },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  priorityText: { fontSize: 12, fontWeight: '800', textTransform: 'capitalize' },

  // FAB with light pastel and dark icon for readability
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD6A6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
});
