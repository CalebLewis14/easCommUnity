import "./i18n/i18n"; // Ensure i18n is initialized
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Linking from 'expo-linking';
import * as SMS from 'expo-sms';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

type Coords = { lat: number; lon: number };

const SOS_NUMBER = '9665785718';

const COLORS = {
  primary: '#2563EB',
  primaryLight: '#60A5FA',
  secondary: '#22C55E',
  secondaryLight: '#A7F3D0',
  accent: '#F59E0B',
  accentLight: '#FCD34D',
  danger: '#ff0000ff',
  dangerLight: '#ffb9b9ff',
  bg: '#FFFFFF',
  text: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
};

export default function SOSScreen() {
  const { t } = useTranslation();
  const [coords, setCoords] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(true);

  const getLocation = useCallback(async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('permissionRequired'), t('locationPermissionNeeded'));
        setLoading(false);
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: coords.latitude, lon: coords.longitude });
    } catch {
      Alert.alert(t('locationError'), t('unableToGetLocation'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  const callEmergency = async () => {
    const url = `tel:${SOS_NUMBER}`;
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert(t('unavailable'), t('callingNotSupported'));
      return;
    }
    await Linking.openURL(url);
  };

  const sendSOS = async () => {
    const isAvailable = await SMS.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert(t('unavailable'), t('smsNotAvailable'));
      return;
    }
    const mapLink = coords ? `https://maps.google.com/?q=${coords.lat},${coords.lon}` : t('locationUnavailable');
    const message = `${t('sosMessage')}\n${t('locationLabel')}: ${mapLink}`;
    await SMS.sendSMSAsync([SOS_NUMBER], message);
  };

  const openInMaps = async () => {
    if (!coords) {
      Alert.alert(t('locationUnavailable'), t('tryAgainAfterEnablingLocation'));
      return;
    }
    const url = `https://maps.google.com/?q=${coords.lat},${coords.lon}`;
    await Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#e9ffeaff', '#dde8ffff']} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />

      <View style={styles.header}>
        <Text style={styles.title}>{t('emergencySOS')}</Text>
        <Text style={styles.subtitle}>{t('quickHelpActions')}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Ionicons name="location" size={20} color={COLORS.secondary} />
          <Text style={styles.locationText}>
            {loading ? t('fetchingLocation') : coords ? `${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)}` : t('locationUnavailable')}
          </Text>
        </View>

        <LinearButton icon="call-outline" label={t('callEmergency')} colors={['#93C5FD', '#2563EB']} onPress={callEmergency} />

        <LinearButton icon="send-outline" label={t('sendSOSSMS')} colors={['#ffb9b9ff', '#ff0000ff']} onPress={sendSOS} />

        <LinearButton icon="map-outline" label={t('openInMaps')} colors={['#A7F3D0', '#22C55E']} onPress={openInMaps} />

        <TouchableOpacity style={styles.linkBtn} onPress={getLocation}>
          {loading ? <ActivityIndicator color={COLORS.primary} /> : <Text style={styles.linkText}>{t('refreshLocation')}</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function LinearButton({
  icon,
  label,
  colors,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  colors: string[];
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.linearBtnWrapper}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.linearBtn}>
        <Ionicons name={icon} size={20} color="#0B1220" />
        <Text style={styles.linearBtnText}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: COLORS.bg },
  header: { marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textMuted, marginTop: 2 },
  card: {
    backgroundColor: COLORS.bg,
    borderRadius: CARD_RADIUS + 2,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  locationText: { marginLeft: 8, fontSize: 14, color: COLORS.text },
  linearBtnWrapper: {
    marginTop: 10,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#0B1220',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  linearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: 'flex-start',
  },
  linearBtnText: { color: '#0B1220', fontSize: 16, fontWeight: '800', marginLeft: 10 },
  linkBtn: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 6, paddingHorizontal: 8 },
  linkText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
});
