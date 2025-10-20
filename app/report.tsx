import "./i18n/i18n"; // Ensure i18n is initialized
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";

const { width: W } = Dimensions.get("window");

const COLORS = {
  primary: "#2563EB",
  primaryLight: "#60A5FA",
  secondary: "#22C55E",
  secondaryLight: "#A7F3D0",
  accent: "#2563EB",
  accentLight: "#FCD34D",
  danger: "#ff0000ff",
  dangerLight: "#ffb9b9ff",
  bg: "#FFFFFF",
  text: "#111827",
  textMuted: "#6B7280",
  border: "#E5E7EB",
};

export default function ReportIssueScreen() {
  const { t } = useTranslation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [road, setRoad] = useState<string>("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [fetchingLoc, setFetchingLoc] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      try {
        setFetchingLoc(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(t("permissionDenied"), t("locationRequired"));
          return;
        }
        const pos = await Location.getCurrentPositionAsync({});
        const results = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });

        const a = results?.[0];
        const raw = [a?.street, a?.name, a?.district, a?.subregion]
          .filter(Boolean)
          .map(String);

        const seen = new Set<string>();
        const uniq = raw.filter((s) => {
          const k = s.toLowerCase().trim();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });

        if (a?.street) setRoad(String(a.street));
        else if (uniq.length > 0) setRoad(uniq.join(", "));

        setSuggestions(uniq.slice(0, 5));
      } catch {
        // Manual entry fallback
      } finally {
        setFetchingLoc(false);
      }
    })();
  }, []);

  const useSuggestion = (s: string) => setRoad(s);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(t("permissionDenied"), t("cameraRollRequired"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const submitReport = () => {
    if (!title || !description) {
      Alert.alert(t("missingFields"), t("fillAllRequired"));
      return;
    }
    // Submit { title, description, road, image } to backend
    Alert.alert(t("reportSubmitted"), t("issueReportedSuccess"));
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={["#e9ffeaff", "#dde8ffff"]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <ScrollView contentContainerStyle={styles.scrollView}>
        <Text style={styles.heading}>{t("reportAnIssue")}</Text>

        {/* Title */}
        <View style={styles.inputCard}>
          <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
          <TextInput
            style={styles.input}
            placeholder={t("issueTitle")}
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Description */}
        <View style={styles.inputCard}>
          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
          <TextInput
            style={[styles.input, { height: 110 }]}
            placeholder={t("describeIssue")}
            placeholderTextColor={COLORS.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        {/* Road (auto-filled) */}
        <View style={styles.inputCard}>
          <Ionicons name="trail-sign-outline" size={20} color={COLORS.secondary} />
          <TextInput
            style={styles.input}
            placeholder={fetchingLoc ? t("detectingNearbyRoads") : t("road")}
            placeholderTextColor={COLORS.textMuted}
            value={road}
            onChangeText={setRoad}
          />
        </View>

        {suggestions.length > 0 && (
          <View style={styles.suggestWrap}>
            <Text style={styles.suggestTitle}>{t("nearbyRoads")}</Text>
            <View style={styles.suggestRow}>
              {suggestions.map((s) => (
                <TouchableOpacity key={s} style={styles.suggestPill} onPress={() => useSuggestion(s)}>
                  <Ionicons name="navigate-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.suggestText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Upload Photo */}
        <TouchableOpacity style={styles.uploadCard} onPress={pickImage}>
          <Ionicons name="camera" size={20} color={COLORS.accent} />
          <Text style={styles.uploadText}>{image ? t("changePhoto") : t("uploadPhoto")}</Text>
        </TouchableOpacity>

        {image && <Image source={{ uri: image }} style={styles.previewImage} />}

        {/* Submit */}
        <TouchableOpacity style={styles.submitWrapper} onPress={submitReport} activeOpacity={0.9}>
          <LinearGradient
            colors={["#93C5FD", "#2563EB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitButton}
          >
            <Ionicons name="send" size={18} color="#0B1220" />
            <Text style={styles.submitButtonText}>{t("submitReport")}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollView: { padding: 20, paddingBottom: 40 },

  heading: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 20,
  },

  inputCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bg,
    borderRadius: CARD_RADIUS + 2,
    paddingHorizontal: 14,
    paddingVertical: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: COLORS.text,
  },

  suggestWrap: { marginTop: -6, marginBottom: 12 },
  suggestTitle: { fontSize: 12, color: COLORS.textMuted, marginBottom: 6, marginLeft: 4 },
  suggestRow: { flexDirection: "row", flexWrap: "wrap" },
  suggestPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  suggestText: { marginLeft: 6, color: COLORS.primary, fontSize: 12, fontWeight: "700" },

  uploadCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bg,
    borderRadius: CARD_RADIUS + 2,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  uploadText: { marginLeft: 10, fontSize: 16, color: COLORS.text, fontWeight: "700" },

  previewImage: {
    width: W - 40,
    height: 180,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  submitWrapper: {
    borderRadius: CARD_RADIUS,
    overflow: "hidden",
    shadowColor: "#0B1220",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 5,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    justifyContent: "center",
  },
  submitButtonText: { fontSize: 16, fontWeight: "900", color: "#0B1220", marginLeft: 8 },
});
