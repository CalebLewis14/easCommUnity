// app/index.tsx (HomeScreen)
import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  RefreshControl,
  Alert,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { MotiView, MotiText } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// --- TYPES ---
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

// --- HIGH-PERFORMANCE ANIMATED COMPONENTS ---

const AnimatedPressable = ({ children, style, onPress }: { children: React.ReactNode; style?: any; onPress?: () => void }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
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
    transition={{ type: 'timing', duration: 500, delay: index * 100 }}
    style={styles.statCard}
  >
    <LinearGradient colors={stat.gradient} style={styles.gradientBackground}>
      <Ionicons name={stat.icon} size={32} color="#5D4037" />
      <MotiText style={styles.statCount}>{stat.count}</MotiText>
      <Text style={styles.statLabel}>{stat.label}</Text>
    </LinearGradient>
  </MotiView>
));

const AnimatedQuickAction = memo(({ action, index, onPress }: { action: QuickAction; index: number; onPress: () => void }) => (
  <MotiView
    from={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: 'timing', duration: 400, delay: 100 + index * 100 }}
  >
    <AnimatedPressable onPress={onPress}>
      <View style={styles.actionCard}>
        <LinearGradient colors={action.gradient} style={styles.gradientBackground}>
          <Ionicons name={action.icon} size={32} color="#5D4037" />
          <Text style={styles.actionLabel}>{action.label}</Text>
        </LinearGradient>
      </View>
    </AnimatedPressable>
  </MotiView>
));

// --- MAIN SCREEN ---

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState<string>('Fetching location...');
  const [greeting, setGreeting] = useState('Good Morning');

  const setDynamicGreeting = useCallback(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const getCurrentLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Enable location access to show your local area.');
        setUserLocation('Permission required');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const addresses = await Location.reverseGeocodeAsync(coords);
      const address = addresses?.[0];
      const area = address?.district || address?.city || address?.subregion || 'Unknown Area';
      setUserLocation(area);
    } catch {
      setUserLocation('Could not fetch location');
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([getCurrentLocation(), setDynamicGreeting(), new Promise(res => setTimeout(res, 1200))]);
    setRefreshing(false);
  }, [getCurrentLocation, setDynamicGreeting]);

  useEffect(() => {
    getCurrentLocation();
    setDynamicGreeting();
  }, [getCurrentLocation, setDynamicGreeting]);

  // --- SLIGHTLY DARKER BUTTONS FOR BETTER CONTRAST ---
  const stats: Stat[] = [
    { id: 1, label: 'Pending', count: 12, gradient: ['#E6D785', '#D4C76A'], icon: 'time-outline' }, // Slightly darker cream/gold
    { id: 2, label: 'Resolved', count: 8, gradient: ['#D4B896', '#C2A373'], icon: 'checkmark-done-outline' }, // Slightly darker beige/tan
    { id: 3, label: 'Urgent', count: 3, gradient: ['#FFCF9E', '#FFB88C'], icon: 'alert-circle-outline' }, // Slightly darker peach (still alerting)
  ];

  const actions: QuickAction[] = [
    { id: 1, label: 'Report Issue', icon: 'document-text-outline', screen: 'report', gradient: ['#DDD785', '#C8C273'] }, // Slightly darker khaki/olive
    { id: 2, label: 'SOS', icon: 'flash-outline', screen: 'sos', gradient: ['#FFB3B3', '#FF9999'] }, // Slightly darker coral/pink (more alerting)
    { id: 3, label: 'My Issues', icon: 'list-outline', screen: 'my-issues', gradient: ['#D8BFD8', '#C8A8C8'] }, // Slightly darker lavender/plum
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Softer gradient background with more cream tones */}
      <LinearGradient 
        colors={['#F6F6C9', '#F0E68C', '#DAD1C2', '#E6E6FA', '#D8BFD8']} 
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      <ScrollView
        contentContainerStyle={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B4513" />}
      >
        <MotiView
          from={{ opacity: 0, translateY: -30 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 400 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.greeting}>{greeting}, Caleb 👋</Text>
            <Text style={styles.subText}>Your civic companion</Text>
          </View>
          <AnimatedPressable onPress={() => router.push('/notification')}>
             <Ionicons name="notifications-outline" size={28} color="#8B4513" />
          </AnimatedPressable>
        </MotiView>

        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 500, delay: 100 }}
          style={styles.locationCard}
        >
          <Ionicons name="location" size={22} color="#CD853F" />
          <Text style={styles.locationText}>{userLocation}</Text>
        </MotiView>

        <MotiText style={styles.sectionTitle} from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 200 }}>
          Issue Overview
        </MotiText>
        <View style={styles.grid}>
          {stats.map((stat, index) => (
            <AnimatedStatCard key={stat.id} stat={stat} index={index} />
          ))}
        </View>

        <MotiText style={styles.sectionTitle} from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 350 }}>
          Quick Actions
        </MotiText>
        <View style={styles.grid}>
          {actions.map((action, index) => (
            <AnimatedQuickAction
              key={action.id}
              action={action}
              index={index}
              onPress={() => router.push(`/${action.screen}` as any)}
            />
          ))}
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 50 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 500 }}
        >
          <AnimatedPressable onPress={() => router.push('/public-board')}>
            <View style={styles.publicBoardCard}>
              <Ionicons name="people-outline" size={32} color="#8B4513" />
              <View style={{ marginLeft: 16 }}>
                <Text style={styles.publicBoardTitle}>Public Issues Board</Text>
                <Text style={styles.publicBoardDesc}>View trending issues in your area</Text>
              </View>
            </View>
          </AnimatedPressable>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- CREAMY LIGHT THEME STYLES WITH ENHANCED CONTRAST ---

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  scrollView: { 
    padding: 20, 
    paddingBottom: 40 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: { 
    fontSize: 26, 
    fontWeight: '700', 
    color: '#654321', // Warm brown for excellent readability
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subText: { 
    fontSize: 16, 
    color: '#8B4513', // Saddle brown for secondary text
    marginTop: 2,
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // More opaque white
    padding: 16,
    borderRadius: 20,
    marginBottom: 28,
    shadowColor: 'rgba(139, 69, 19, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  locationText: { 
    marginLeft: 12, 
    fontSize: 16, 
    fontWeight: '500', 
    color: '#654321' 
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#654321',
    marginBottom: 16,
    marginTop: 10,
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: (width - 60) / 3,
    borderRadius: 20,
    shadowColor: 'rgba(139, 69, 19, 0.4)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  actionCard: {
    width: (width - 60) / 3,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: 'rgba(139, 69, 19, 0.4)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  gradientBackground: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 120,
    borderRadius: 18,
    overflow: 'hidden',
  },
  statCount: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#5D4037', // Slightly darker brown for better contrast on darker buttons
    marginTop: 8,
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  statLabel: { 
    fontSize: 14, 
    color: '#6D4C41', // Medium brown for labels on darker buttons
    fontWeight: '600',
    marginTop: 2,
    textShadowColor: 'rgba(255, 255, 255, 0.4)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  actionLabel: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#5D4037', // Darker brown for better readability on darker buttons
    marginTop: 8, 
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.4)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  publicBoardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // More opaque white
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    shadowColor: 'rgba(139, 69, 19, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  publicBoardTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#654321' 
  },
  publicBoardDesc: { 
    fontSize: 14, 
    color: '#8B4513', 
    marginTop: 2 
  },
});
