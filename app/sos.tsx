// app/sos.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Linking from 'expo-linking';
import * as SMS from 'expo-sms';
import { LinearGradient } from 'expo-linear-gradient';

type Coords = { lat: number; lon: number };

// Set the SOS number here (or read from AsyncStorage/user settings)
const SOS_NUMBER = '9665785718';

export default function SOSScreen() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(true);

  const getLocation = useCallback(async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Location permission is needed to attach coordinates.');
        setLoading(false);
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: coords.latitude, lon: coords.longitude });
    } catch {
      Alert.alert('Location error', 'Unable to get current location.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  const callEmergency = async () => {
    const phone = SOS_NUMBER;
    const url = `tel:${phone}`;
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('Unavailable', 'Calling is not supported on this device.');
      return;
    }
    await Linking.openURL(url);
  };

  const sendSOS = async () => {
    const isAvailable = await SMS.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('Unavailable', 'SMS is not available on this device.');
      return;
    }
    const mapLink = coords ? `https://maps.google.com/?q=${coords.lat},${coords.lon}` : 'Location unavailable';
    const message = `SOS! Need immediate assistance.\nLocation: ${mapLink}`;
    await SMS.sendSMSAsync([SOS_NUMBER], message);
  };

  const openInMaps = async () => {
    if (!coords) {
      Alert.alert('Location unavailable', 'Try again after enabling location.');
      return;
    }
    const url = `https://maps.google.com/?q=${coords.lat},${coords.lon}`;
    await Linking.openURL(url);
  };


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
        <Text style={styles.title}>Emergency SOS</Text>
        <Text style={styles.subtitle}>Quick help actions</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Ionicons name="location" size={22} color="#CD853F" />
          <Text style={styles.locationText}>
            {loading
              ? 'Fetching location...'
              : coords
              ? `${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)}`
              : 'Location unavailable'}
          </Text>
        </View>

        {/* Call */}
        <TouchableOpacity style={[styles.actionBtn, styles.btnCall]} onPress={callEmergency}>
          <Ionicons name="call-outline" size={22} color="#5D4037" />
          <Text style={styles.actionTextDark}>Call Emergency</Text>
        </TouchableOpacity>

        {/* SOS SMS */}
        <TouchableOpacity style={[styles.actionBtn, styles.btnSOS]} onPress={sendSOS}>
          <Ionicons name="send-outline" size={22} color="#5D4037" />
          <Text style={styles.actionTextDark}>Send SOS SMS</Text>
        </TouchableOpacity>

        {/* Maps */}
        <TouchableOpacity style={[styles.actionBtn, styles.btnMaps]} onPress={openInMaps}>
          <Ionicons name="map-outline" size={22} color="#5D4037" />
          <Text style={styles.actionTextDark}>Open in Maps</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkBtn} onPress={getLocation}>
          {loading ? <ActivityIndicator color="#6A74C9" /> : <Text style={styles.linkText}>Refresh location</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Root
  container: { flex: 1, padding: 20 },

  // Header
  header: { marginBottom: 16 },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#654321',
    textShadowColor: 'rgba(255,255,255,0.45)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: { fontSize: 14, color: '#8B4513', marginTop: 2 },

  // Card with “glassy” look over gradient
  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },

  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  locationText: { marginLeft: 8, fontSize: 14, color: '#3B3224' },

  // Action buttons: slightly darker pastels for contrast (light theme)
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 10,
    borderWidth: 1,
  },
  // Call: warm peach
  btnCall: {
    backgroundColor: '#FFC7B5',
    borderColor: '#FFB6A1',
  },
  // SOS: light coral-pink (alerting but soft)
  btnSOS: {
    backgroundColor: '#FFB3B3',
    borderColor: '#FF9E9E',
  },
  // Maps: soft lavender-blue
  btnMaps: {
    backgroundColor: '#C7D2FF',
    borderColor: '#B6C3FF',
  },

  // On light pastel buttons, use dark tea-brown text for readability
  actionTextDark: { color: '#5D4037', fontSize: 16, fontWeight: '700', marginLeft: 10 },

  linkBtn: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 6, paddingHorizontal: 8 },
  linkText: { color: '#6A74C9', fontSize: 14, fontWeight: '600' },
});
