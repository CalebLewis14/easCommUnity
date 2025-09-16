// app/report.tsx
export const options = {
  headerShown: false, // Hide the native header (title + back arrow) for this screen [2][5]
};

import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
// If NOT using Expo Router and need to hide header via React Navigation from inside:
// import React from 'react';
// import { useNavigation } from '@react-navigation/native';

const { width: W } = Dimensions.get('window');

export default function ReportIssueScreen() {
  // If you're using React Navigation instead of Expo Router, uncomment this block:
  // const navigation = useNavigation();
  // React.useLayoutEffect(() => {
  //   navigation.setOptions({ headerShown: false }); // Hide header from inside the screen [11][4]
  // }, [navigation]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);

  const [road, setRoad] = useState<string>('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [fetchingLoc, setFetchingLoc] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      try {
        setFetchingLoc(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Location permission is required for road suggestions.');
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
        else if (uniq.length > 0) setRoad(uniq.join(', '));

        setSuggestions(uniq.slice(0, 5));
      } catch {
        // user can manually type
      } finally {
        setFetchingLoc(false);
      }
    })();
  }, []);

  const useSuggestion = (s: string) => setRoad(s);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll access is required!');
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
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    // Submit { title, description, road, image } to backend
    Alert.alert('Report Submitted', 'Your issue has been reported successfully!');
  };

  const iconAccent = '#7B6F52'; // tea-brown accent to match Home

  return (
    <SafeAreaView style={styles.container}>
      {/* App-wide creamy gradient background */}
      <LinearGradient
        colors={['#F6F6C9', '#F0E68C', '#DAD1C2', '#E6E6FA', '#D8BFD8']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <ScrollView contentContainerStyle={styles.scrollView}>
        <Text style={styles.heading}>Report an Issue</Text>

        {/* Title */}
        <View style={styles.inputCard}>
          <Ionicons name="document-text-outline" size={20} color={iconAccent} />
          <TextInput
            style={styles.input}
            placeholder="Issue Title"
            placeholderTextColor="#9C9383"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Description */}
        <View style={styles.inputCard}>
          <Ionicons name="create-outline" size={20} color={iconAccent} />
          <TextInput
            style={[styles.input, { height: 110 }]}
            placeholder="Describe the issue..."
            placeholderTextColor="#9C9383"
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        {/* Road (auto-filled) */}
        <View style={styles.inputCard}>
          <Ionicons name="trail-sign-outline" size={20} color={iconAccent} />
          <TextInput
            style={styles.input}
            placeholder={fetchingLoc ? 'Detecting nearby roads…' : 'Road'}
            placeholderTextColor="#9C9383"
            value={road}
            onChangeText={setRoad}
          />
        </View>

        {suggestions.length > 0 && (
          <View style={styles.suggestWrap}>
            <Text style={styles.suggestTitle}>Nearby roads</Text>
            <View style={styles.suggestRow}>
              {suggestions.map((s) => (
                <TouchableOpacity key={s} style={styles.suggestPill} onPress={() => useSuggestion(s)}>
                  <Ionicons name="navigate-outline" size={14} color="#6A74C9" />
                  <Text style={styles.suggestText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Upload Photo */}
        <TouchableOpacity style={styles.uploadCard} onPress={pickImage}>
          <Ionicons name="camera" size={20} color={iconAccent} />
          <Text style={styles.uploadText}>{image ? 'Change Photo' : 'Upload a Photo'}</Text>
        </TouchableOpacity>

        {image && <Image source={{ uri: image }} style={styles.previewImage} />}

        {/* Submit */}
        <TouchableOpacity style={styles.submitButton} onPress={submitReport}>
          <Text style={styles.submitButtonText}>Submit Report</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { padding: 20, paddingBottom: 40 },

  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#654321',
    textShadowColor: 'rgba(255, 255, 255, 0.45)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginBottom: 20,
  },

  inputCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#3B3224',
  },

  suggestWrap: { marginTop: -6, marginBottom: 12 },
  suggestTitle: { fontSize: 12, color: '#7C7466', marginBottom: 6, marginLeft: 4 },
  suggestRow: { flexDirection: 'row', flexWrap: 'wrap' },
  suggestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6E9FF',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DADEFF',
  },
  suggestText: { marginLeft: 6, color: '#6A74C9', fontSize: 12, fontWeight: '700' },

  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: 'rgba(139,69,19,0.25)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  uploadText: { marginLeft: 10, fontSize: 16, color: '#7B6F52', fontWeight: '600' },

  previewImage: {
    width: W - 40,
    height: 180,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E9E1D2',
  },

  submitButton: {
    backgroundColor: '#B9C7FF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 22,
    shadowColor: '#9AA9E6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#AFC0FF',
  },
  submitButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
