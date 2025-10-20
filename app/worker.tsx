import "./i18n/i18n"; // Ensure i18n is initialized
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import * as Notifications from "expo-notifications";
import MapView, { Marker } from "react-native-maps";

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

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface TaskCoordinates {
  latitude: number;
  longitude: number;
}

interface Task {
  id: string;
  title: string;
  description: string;
  location: string;
  coordinates: TaskCoordinates;
  image?: string | null;
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
  acceptedAt?: string;
}

interface TaskCardProps {
  task: Task;
  isPending?: boolean;
}

export default function WorkerTaskScreen() {
  const { t, i18n } = useTranslation();
  
  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [acceptedTasks, setAcceptedTasks] = useState<Task[]>([]);
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  // Language switcher function
  const toggleLanguage = () => {
    const currentLang = i18n.language;
    const newLang = currentLang === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(newLang);
  };

  // Register for push notifications
  const registerForPushNotificationsAsync = async (): Promise<string | undefined> => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        Alert.alert(t('notificationPermissionDenied'));
        return;
      }
      
      // Set up Android notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
      
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-expo-project-id' // Replace with your actual project ID
      });
      
      console.log('Push token:', token.data);
      return token.data;
    } catch (error) {
      console.error('Failed to register for push notifications:', error);
      return undefined;
    }
  };

  useEffect(() => {
    registerForPushNotificationsAsync();

    // Handle notifications when app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      const taskData = notification.request.content.data;
      if (taskData && taskData.type === 'new_task') {
        // Add new task to pending list
        setPendingTasks(prev => [...prev, {
          id: taskData.taskId as string,
          title: taskData.title as string,
          description: taskData.description as string,
          location: taskData.location as string,
          coordinates: taskData.coordinates as TaskCoordinates,
          image: taskData.image as string || null,
          priority: (taskData.priority as 'high' | 'medium' | 'low') || 'medium',
          createdAt: new Date().toISOString(),
        }]);
      }
    });

    // Handle notification tap when app is backgrounded or killed
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const taskData = response.notification.request.content.data;
      if (taskData && taskData.type === 'new_task') {
        // Navigate to task details or show notification
        Alert.alert(t('newTaskAssigned'), t('checkPendingTasks'));
      }
    });

    // Mock pending tasks for demo
    setPendingTasks([
      {
        id: '1',
        title: 'Garbage',
        description: 'Garbage is kept unattended',
        location: '201, Janki Kutir Rd, Janki Kutir, Juhu Tara, Juhu, Mumbai, Maharashtra 400049',
        coordinates: { latitude: 19.105776, longitude: 72.825264 },
        image: '',
        priority: 'high',
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'Garbage',
        description: 'Stinking Garbage spotted',
        location: 'BJ Road, Mount Mary, Bandra West, Mumbai, Maharashtra 400050',
        coordinates: { latitude: 19.044908, longitude: 72.819144 },
        image: '',
        priority: 'medium',
        createdAt: new Date().toISOString(),
      }
    ]);

    return () => {
      // Correct way to remove notification listeners
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [t]);

  const acceptTask = (task: Task): void => {
    Alert.alert(
      t('acceptTask'),
      t('confirmAcceptTask'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('accept'),
          onPress: () => {
            setPendingTasks(prev => prev.filter(t => t.id !== task.id));
            setAcceptedTasks(prev => [...prev, { ...task, acceptedAt: new Date().toISOString() }]);
            Alert.alert(t('taskAccepted'), t('taskAddedToYourList'));
          }
        }
      ]
    );
  };

  const declineTask = (task: Task): void => {
    Alert.alert(
      t('declineTask'),
      t('confirmDeclineTask'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('decline'),
          style: 'destructive',
          onPress: () => {
            setPendingTasks(prev => prev.filter(t => t.id !== task.id));
            Alert.alert(t('taskDeclined'), t('taskRemovedFromList'));
          }
        }
      ]
    );
  };

  const openInMaps = (coordinates: TaskCoordinates, location: string): void => {
    const { latitude, longitude } = coordinates;
    const url = Platform.select({
      ios: `maps:0,0?q=${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}(${encodeURIComponent(location)})`,
    });

    if (url) {
      Linking.canOpenURL(url).then(supported => {
        if (supported) {
          Linking.openURL(url);
        } else {
          // Fallback to Google Maps web
          const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
          Linking.openURL(googleMapsUrl);
        }
      }).catch(err => {
        console.error('Error opening maps:', err);
        Alert.alert(t('error'), t('failedToOpenMaps'));
      });
    }
  };

  const completeTask = (task: Task): void => {
    Alert.alert(
      t('completeTask'),
      t('markTaskComplete'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('complete'),
          onPress: () => {
            setAcceptedTasks(prev => prev.filter(t => t.id !== task.id));
            Alert.alert(t('taskCompleted'), t('taskMarkedComplete'));
          }
        }
      ]
    );
  };

  const TaskCard: React.FC<TaskCardProps> = ({ task, isPending = true }) => (
    <View style={styles.taskCard}>
      <View style={styles.taskHeader}>
        <View style={styles.taskTitleRow}>
          <Text style={styles.taskTitle}>{task.title}</Text>
          <View style={[styles.priorityBadge, { 
            backgroundColor: task.priority === 'high' ? COLORS.danger : 
                            task.priority === 'medium' ? COLORS.accentLight : 
                            COLORS.secondaryLight 
          }]}>
            <Text style={styles.priorityText}>{task.priority?.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.taskDescription}>{task.description}</Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={16} color={COLORS.primary} />
          <Text style={styles.locationText}>{task.location}</Text>
        </View>
      </View>

      {task.image && (
        <Image source={{ uri: task.image }} style={styles.taskImage} />
      )}

      <View style={styles.mapContainer}>
        <MapView
          style={styles.miniMap}
          initialRegion={{
            latitude: task.coordinates.latitude,
            longitude: task.coordinates.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          <Marker
            coordinate={task.coordinates}
            title={task.title}
            description={task.location}
          />
        </MapView>
      </View>

      <View style={styles.taskActions}>
        <TouchableOpacity
          style={styles.mapButton}
          onPress={() => openInMaps(task.coordinates, task.location)}
        >
          <Ionicons name="map-outline" size={18} color={COLORS.primary} />
          <Text style={styles.mapButtonText}>{t('openInMaps')}</Text>
        </TouchableOpacity>

        {isPending ? (
          <View style={styles.pendingActions}>
            <TouchableOpacity
              style={styles.declineButton}
              onPress={() => declineTask(task)}
            >
              <Ionicons name="close" size={18} color={COLORS.bg} />
              <Text style={styles.declineButtonText}>{t('decline')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={() => acceptTask(task)}
            >
              <Ionicons name="checkmark" size={18} color={COLORS.bg} />
              <Text style={styles.acceptButtonText}>{t('accept')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.completeButton}
            onPress={() => completeTask(task)}
          >
            <Ionicons name="checkmark-done" size={18} color={COLORS.bg} />
            <Text style={styles.completeButtonText}>{t('markComplete')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={["#e9ffeaff", "#dde8ffff"]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <ScrollView contentContainerStyle={styles.scrollView}>
        {/* Header with Language Switcher */}
        <View style={styles.headerRow}>
          <Text style={styles.heading}>{t('workerDashboard')}</Text>
          <TouchableOpacity
            style={styles.languageButton}
            onPress={toggleLanguage}
          >
            <Ionicons name="language-outline" size={20} color={COLORS.primary} />
            <Text style={styles.languageButtonText}>
              {i18n.language === 'en' ? 'हिं' : 'EN'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Pending Tasks Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications-outline" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>{t('pendingTasks')} ({pendingTasks.length})</Text>
          </View>

          {pendingTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyStateText}>{t('noPendingTasks')}</Text>
            </View>
          ) : (
            pendingTasks.map(task => (
              <TaskCard key={task.id} task={task} isPending={true} />
            ))
          )}
        </View>

        {/* Accepted Tasks Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="briefcase-outline" size={24} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>{t('myTasks')} ({acceptedTasks.length})</Text>
          </View>

          {acceptedTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyStateText}>{t('noAcceptedTasks')}</Text>
            </View>
          ) : (
            acceptedTasks.map(task => (
              <TaskCard key={task.id} task={task} isPending={false} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollView: { padding: 20, paddingBottom: 40 },

  // New styles for header with language switcher
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  heading: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    flex: 1,
  },

  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 12,
  },

  languageButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primary,
    marginLeft: 4,
  },

  section: {
    marginBottom: 30,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginLeft: 8,
  },

  taskCard: {
    backgroundColor: COLORS.bg,
    borderRadius: CARD_RADIUS,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },

  taskHeader: {
    marginBottom: 12,
  },

  taskTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },

  taskTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },

  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  priorityText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.text,
  },

  taskDescription: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 8,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  locationText: {
    fontSize: 14,
    color: COLORS.primary,
    marginLeft: 4,
    fontWeight: "600",
  },

  taskImage: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    marginBottom: 12,
  },

  mapContainer: {
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  miniMap: {
    flex: 1,
  },

  taskActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  mapButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
    marginLeft: 4,
  },

  pendingActions: {
    flexDirection: "row",
    gap: 8,
  },

  acceptButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },

  acceptButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.bg,
    marginLeft: 4,
  },

  declineButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.danger,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },

  declineButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.bg,
    marginLeft: 4,
  },

  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },

  completeButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.bg,
    marginLeft: 4,
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyStateText: {
    fontSize: 16,
    color: COLORS.textMuted,
    marginTop: 12,
    textAlign: "center",
  },
});
