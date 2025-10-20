import "./i18n/i18n"; // Ensure i18n is initialized
import React, { useState, useEffect, useCallback, memo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  RefreshControl,
  Alert,
  Pressable,
  Button,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { MotiView, MotiText } from "moti";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import i18n, { persistLanguage } from "./i18n/i18n";

const { width } = Dimensions.get("window");

const COLORS = {
  primary: "#2563EB",
  primaryLight: "#60A5FA",
  secondary: "#22C55E",
  secondaryLight: "#A7F3D0",
  accent: "#F59E0B",
  accentLight: "#FCD34D",
  bg: "#FFFFFF",
  section: "#F3F4F6",
  text: "#111827",
  textMuted: "#6B7280",
  slate: "#374151",
  border: "#E5E7EB",
};

type IoniconName = keyof typeof Ionicons.glyphMap;

type Stat = {
  id: number;
  label: string;
  count: number;
  gradient: string[];
  icon: IoniconName;
};

type QuickAction = {
  id: number;
  label: string;
  icon: IoniconName;
  screen: string;
  gradient: string[];
};

const AnimatedPressable = ({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
}) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 16, stiffness: 420 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 16, stiffness: 420 });
  };
  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
};

const AnimatedStatCard = memo(({ stat, index }: { stat: Stat; index: number }) => (
  <MotiView
    from={{ opacity: 0, translateY: 50 }}
    animate={{ opacity: 1, translateY: 0 }}
    transition={{ type: "timing", duration: 500, delay: index * 100 }}
    style={styles.statCard}
  >
    <LinearGradient
      colors={stat.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientBackground}
    >
      <Ionicons name={stat.icon} size={28} color="#0B1220" />
      <MotiText style={styles.statCount}>{stat.count}</MotiText>
      <Text style={styles.statLabel}>{stat.label}</Text>
    </LinearGradient>
  </MotiView>
));

const AnimatedQuickAction = memo(
  ({ action, index, onPress }: { action: QuickAction; index: number; onPress: () => void }) => (
    <MotiView
      from={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "timing", duration: 400, delay: 100 + index * 100 }}
    >
      <AnimatedPressable onPress={onPress}>
        <View style={styles.actionCard}>
          <LinearGradient
            colors={action.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBackground}
          >
            <Ionicons name={action.icon} size={28} color="#0B1220" />
            <Text style={styles.actionLabel}>{action.label}</Text>
          </LinearGradient>
        </View>
      </AnimatedPressable>
    </MotiView>
  )
);

const LANGUAGES = ["en", "hi", "fr"];

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState<string>(t("permissionRequired"));
  const [greeting, setGreeting] = useState(t("goodMorning"));
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  const setDynamicGreeting = useCallback(() => {
    const hour = new Date().getHours();
    let greetingKey = "goodMorning";
    if (hour < 12) greetingKey = "goodMorning";
    else if (hour < 18) greetingKey = "goodAfternoon";
    else greetingKey = "goodEvening";
    setGreeting(t(greetingKey));
  }, [t]);

  const getCurrentLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(t("permissionDenied"), t("locationRequired"));
        setUserLocation(t("permissionRequired"));
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const addresses = await Location.reverseGeocodeAsync(coords);
      const address = addresses?.[0];
      const area = address?.district || address?.city || address?.subregion || "Unknown Area";
      setUserLocation(area);
    } catch {
      setUserLocation(t("unableToFetchLocation"));
    }
  }, [t]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([getCurrentLocation(), setDynamicGreeting(), new Promise((res) => setTimeout(res, 1000))]);
    setRefreshing(false);
  }, [getCurrentLocation, setDynamicGreeting]);

  useEffect(() => {
    getCurrentLocation();
    setDynamicGreeting();
  }, [getCurrentLocation, setDynamicGreeting]);

  // Language switch function
  const toggleLanguage = async () => {
    const currentIndex = LANGUAGES.indexOf(currentLanguage);
    const nextIndex = (currentIndex + 1) % LANGUAGES.length;
    const nextLang = LANGUAGES[nextIndex];

    await i18n.changeLanguage(nextLang);
    setCurrentLanguage(nextLang);
    persistLanguage(nextLang);
    setDynamicGreeting();
  };

  const stats: Stat[] = [
    { id: 1, label: t("pending"), count: 12, gradient: ["#93C5FD", "#2563EB"], icon: "time-outline" },
    { id: 2, label: t("resolved"), count: 8, gradient: ["#A7F3D0", "#22C55E"], icon: "checkmark-done-outline" },
    { id: 3, label: t("urgent"), count: 3, gradient: ["#ffb9b9ff", "#ff0000ff"], icon: "alert-circle-outline" },
  ];

  const actions: QuickAction[] = [
    { id: 1, label: t("reportIssue"), icon: "document-text-outline", screen: "report", gradient: ["#93C5FD", "#2563EB"] },
    { id: 2, label: t("sos"), icon: "flash-outline", screen: "sos", gradient: ["#ffb9b9ff", "#ff0000ff"] },
    { id: 3, label: t("myIssues"), icon: "list-outline", screen: "my-issues", gradient: ["#A7F3D0", "#22C55E"] },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={["#e9ffeaff", "#dde8ffff"]} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />

      <ScrollView
        contentContainerStyle={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        <MotiView
          from={{ opacity: 0, translateY: -24 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 400 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.greeting}>{t("greetingUser", { greeting })}</Text>
            <Text style={styles.subText}>{t("yourCivicCompanion")}</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <AnimatedPressable onPress={() => router.push("/notification")}>
              <View style={styles.iconPill}>
                <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
              </View>
            </AnimatedPressable>

            <Button title={`Lang: ${currentLanguage.toUpperCase()}`} onPress={toggleLanguage} />
          </View>
        </MotiView>

        <MotiView
          from={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "timing", duration: 450, delay: 80 }}
          style={styles.locationCard}
        >
          <Ionicons name="location" size={20} color={COLORS.secondary} />
          <Text style={styles.locationText}>{userLocation}</Text>
        </MotiView>

        <MotiText style={styles.sectionTitle} from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 160 }}>
          {t("issueOverview")}
        </MotiText>
        <View style={styles.grid}>
          {stats.map((stat, index) => (
            <AnimatedStatCard key={stat.id} stat={stat} index={index} />
          ))}
        </View>

        <MotiText style={styles.sectionTitle} from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 260 }}>
          {t("quickActions")}
        </MotiText>
        <View style={styles.grid}>
          {actions.map((action, index) => (
            <AnimatedQuickAction key={action.id} action={action} index={index} onPress={() => router.push(`/${action.screen}` as any)} />
          ))}
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 40 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 500, delay: 300 }}
        >
          <AnimatedPressable onPress={() => router.push("/public-board")}>
            <View style={styles.publicBoardCard}>
              <Ionicons name="people-outline" size={28} color={COLORS.primary} />
              <View style={{ marginLeft: 14 }}>
                <Text style={styles.publicBoardTitle}>{t("publicBoard")}</Text>
                <Text style={styles.publicBoardDesc}>{t("viewTrendingIssues")}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
            </View>
          </AnimatedPressable>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollView: { padding: 20, paddingBottom: 40 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.text,
  },
  subText: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  iconPill: {
    backgroundColor: "#2563EB14",
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2563EB33",
    marginRight: 10,
  },

  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  locationText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 14,
    marginTop: 10,
  },

  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  statCard: {
    width: (width - 60) / 3,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: "#0B1220",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 5,
  },
  actionCard: {
    width: (width - 60) / 3,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: "#0B1220",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 5,
  },

  gradientBackground: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    height: 120,
    borderRadius: 16,
  },
  statCount: {
    fontSize: 28,
    fontWeight: "900",
    color: "#0B1220",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: "#0B1220",
    opacity: 0.75,
    fontWeight: "700",
    marginTop: 4,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0B1220",
    marginTop: 8,
    textAlign: "center",
  },

  publicBoardCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  publicBoardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  publicBoardDesc: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
});
