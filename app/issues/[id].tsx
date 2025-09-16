// app/issues/[id].tsx
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function IssueDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const safeId = typeof id === 'string' ? id : '';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Issue Detail</Text>
      <Text style={styles.value}>ID: {safeId || 'Unknown'}</Text>
      {/* Later: fetch and render details using safeId */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'white' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 8 },
  value: { fontSize: 14, color: '#374151' },
});
