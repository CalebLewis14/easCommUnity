import React, { useMemo, useState, useCallback, memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";

const { width } = Dimensions.get("window");

const COLORS = {
  primary: "#2563EB",
  primaryLight: "#60A5FA",
  secondary: "#22C55E",
  secondaryLight: "#A7F3D0",
  accent: "#F59E0B",
  accentLight: "#FCD34D",
  danger: "#ff0000ff",
  dangerLight: "#ffb9b9ff",
  bg: "#FFFFFF",
  section: "#F3F4F6",
  text: "#111827",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  slate: "#374151",
};

type Status = "received" | "acknowledged" | "assigned" | "resolved" | "closed";
type Priority = "low" | "medium" | "high";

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
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"all" | "pending" | "resolved" | "high">("all");

  const myIssues: Issue[] = [
    {
      id: "1",
      title: "Pothole on Main Street",
      description: "Large pothole causing traffic issues near the intersection",
      status: "assigned",
      priority: "high",
      category: "Road & Infrastructure",
      location: "Main St & 5th Ave",
      votes: 15,
      createdAt: "2024-12-10",
      dueDate: "2024-12-20",
      progress: 60,
    },
    {
      id: "2",
      title: "Broken Street Light",
      description: "Street light not working for 3 days, making area unsafe at night",
      status: "acknowledged",
      priority: "medium",
      category: "Street Lighting",
      location: "Park Avenue",
      votes: 8,
      createdAt: "2024-12-07",
      dueDate: "2024-12-18",
      progress: 25,
    },
    {
      id: "3",
      title: "Overflowing Trash Bin",
      description: "Public trash bin overflowing for several days",
      status: "resolved",
      priority: "low",
      category: "Waste Management",
      location: "City Park",
      votes: 5,
      createdAt: "2024-12-05",
      dueDate: "2024-12-15",
      progress: 100,
    },
    {
      id: "4",
      title: "Water Leak on Oak Street",
      description: "Water leaking from underground pipe causing road damage",
      status: "received",
      priority: "high",
      category: "Water & Sewerage",
      location: "Oak St & 2nd Ave",
      votes: 12,
      createdAt: "2024-12-12",
      dueDate: "2024-12-22",
      progress: 10,
    },
  ];

  const getStatusColor = (status: Status) => {
    switch (status) {
      case "received":
        return { bg: "#DBEAFE", text: COLORS.primary }; // blue-100 chip
      case "acknowledged":
        return { bg: "#FEF3C7", text: COLORS.accent }; // amber-100 chip
      case "assigned":
        return { bg: "#EDE9FE", text: "#6D28D9" }; // indigo-lavender
      case "resolved":
        return { bg: "#DCFCE7", text: COLORS.secondary }; // green-100
      case "closed":
        return { bg: "#F3F4F6", text: COLORS.textMuted }; // gray-100
      default:
        return { bg: "#E5E7EB", text: COLORS.textMuted };
    }
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case "low":
        return COLORS.secondary;
      case "medium":
        return COLORS.accent;
      case "high":
        return "#EF4444";
      default:
        return COLORS.textMuted;
    }
  };

  const filtered = useMemo(() => {
    switch (filter) {
      case "pending":
        return myIssues.filter((i) => !["resolved", "closed"].includes(i.status));
      case "resolved":
        return myIssues.filter((i) => i.status === "resolved");
      case "high":
        return myIssues.filter((i) => i.priority === "high");
      default:
        return myIssues;
    }
  }, [filter, myIssues]);

  const onPressIssue = useCallback(
    (id: string) => {
      router.push(`/issues/${id}`);
    },
    [router]
  );

  const steps: Status[] = ["received", "acknowledged", "assigned", "resolved", "closed"];

  const IssueCard = memo(({ item }: { item: Issue }) => {
    const statusColor = getStatusColor(item.status);
    const currentIndex = steps.indexOf(item.status);

    return (
      <TouchableOpacity style={styles.card} onPress={() => onPressIssue(item.id)}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{t(item.status)}</Text>
          </View>
        </View>

        <Text style={styles.cardDesc} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>{item.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.accent} />
            <Text style={styles.metaText}>
              {t("due")} {new Date(item.dueDate).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <Text style={styles.progressTitle}>{t("progress")}</Text>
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
              {i < steps.length - 1 && <View style={[styles.progressLine, i < currentIndex && styles.progressLineActive]} />}
            </View>
          ))}
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.createdText}>
            {t("created")} {new Date(item.createdAt).toLocaleDateString()}
          </Text>
          <View style={styles.footerRight}>
            <View style={styles.votesContainer}>
              <Ionicons name="thumbs-up" size={14} color={COLORS.primary} />
              <Text style={styles.votesText}>{item.votes}</Text>
            </View>
            <View style={styles.priorityContainer}>
              <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(item.priority) }]} />
              <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>{t(item.priority)}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={["#e9ffeaff", "#dde8ffff"]} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("myIssues")}</Text>
        <TouchableOpacity>
          <View style={styles.iconPill}>
            <Ionicons name="filter" size={20} color={COLORS.primary} />
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>{t("issueOverview")}</Text>
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.shadowStrong]}>
          <LinearGradient colors={["#93C5FD", "#2563EB"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.statGradient}>
            <Text style={styles.statCount}>{myIssues.length}</Text>
            <Text style={styles.statLabel}>{t("total")}</Text>
          </LinearGradient>
        </View>

        <View style={[styles.statCard, styles.shadowStrong]}>
          <LinearGradient colors={["#A7F3D0", "#22C55E"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.statGradient}>
            <Text style={styles.statCount}>{myIssues.filter((i) => i.status === "resolved").length}</Text>
            <Text style={styles.statLabel}>{t("resolved")}</Text>
          </LinearGradient>
        </View>

        <View style={[styles.statCard, styles.shadowStrong]}>
          <LinearGradient colors={["#ffb9b9ff", "#ff0000ff"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.statGradient}>
            <Text style={styles.statCount}>{myIssues.filter((i) => !["resolved", "closed"].includes(i.status)).length}</Text>
            <Text style={styles.statLabel}>{t("pending")}</Text>
          </LinearGradient>
        </View>
      </View>

      <Text style={styles.sectionTitle}>{t("filterIssues")}</Text>
      <View style={styles.filterRow}>
        {[
          { key: "all", label: t("all"), count: myIssues.length },
          { key: "pending", label: t("pending"), count: myIssues.filter((i) => !["resolved", "closed"].includes(i.status)).length },
          { key: "resolved", label: t("resolved"), count: myIssues.filter((i) => i.status === "resolved").length },
          { key: "high", label: t("highPriority"), count: myIssues.filter((i) => i.priority === "high").length },
        ].map((opt) => (
          <TouchableOpacity key={opt.key} style={[styles.filterBtn, filter === opt.key && styles.filterBtnActive]} onPress={() => setFilter(opt.key as any)}>
            <Text style={[styles.filterText, filter === opt.key && styles.filterTextActive]}>
              {opt.label} ({opt.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={({ item }) => <IssueCard item={item} />} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }} style={{ marginTop: 16 }} />

      <TouchableOpacity style={styles.fab} onPress={() => router.push("/report")}>
        <Ionicons name="add" size={24} color={COLORS.text} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
  },
  iconPill: {
    backgroundColor: "#2563EB14",
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2563EB33",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 10,
    paddingHorizontal: 20,
  },

  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  statCard: {
    width: (width - 60) / 3,
    borderRadius: CARD_RADIUS,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  statGradient: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    height: 110,
  },
  statCount: { fontSize: 22, fontWeight: "900", color: "#0B1220", marginTop: 4 },
  statLabel: { fontSize: 13, fontWeight: "700", color: "#0B1220", opacity: 0.8, marginTop: 2 },

  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    flexWrap: "wrap",
  },
  filterBtn: {
    backgroundColor: COLORS.bg,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterBtnActive: { backgroundColor: "#DBEAFE", borderColor: COLORS.primaryLight },
  filterText: { fontSize: 13, color: COLORS.textMuted, fontWeight: "600" },
  filterTextActive: { color: COLORS.primary, fontWeight: "800" },

  card: {
    backgroundColor: COLORS.bg,
    borderRadius: CARD_RADIUS + 2,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: "800", textTransform: "capitalize" },
  cardDesc: { fontSize: 14, color: COLORS.textMuted, marginBottom: 12, lineHeight: 20 },

  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  metaItem: { flexDirection: "row", alignItems: "center" },
  metaText: { fontSize: 12, color: COLORS.slate, marginLeft: 6 },

  progressTitle: { fontSize: 14, fontWeight: "700", color: COLORS.slate, marginBottom: 8 },
  progressRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  progressStep: { flexDirection: "row", alignItems: "center", flex: 1 },
  progressDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: "#E5E7EB" },
  progressDotActive: { backgroundColor: COLORS.secondary },
  progressDotCurrent: { backgroundColor: COLORS.primaryLight },
  progressLine: { flex: 1, height: 2, backgroundColor: "#E5E7EB", marginHorizontal: 4 },
  progressLineActive: { backgroundColor: COLORS.secondary },

  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  createdText: { fontSize: 12, color: COLORS.textMuted },
  footerRight: { flexDirection: "row", alignItems: "center" },
  votesContainer: { flexDirection: "row", alignItems: "center", marginRight: 12 },
  votesText: { fontSize: 12, color: COLORS.slate, marginLeft: 4 },
  priorityContainer: { flexDirection: "row", alignItems: "center" },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  priorityText: { fontSize: 12, fontWeight: "800", textTransform: "capitalize" },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  shadowStrong: {
    shadowColor: "#0B1220",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 5,
  },
});
