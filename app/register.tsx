// app/register.tsx
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedPressable from './components/AnimatedPressable';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Link } from 'expo-router';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const onRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing info', 'Name, email, and password are required.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Use at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (cred.user && name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
    } catch (e: any) {
      const msg =
        e.code === 'auth/email-already-in-use' ? 'Email already in use.' :
        e.code === 'auth/invalid-email' ? 'Please enter a valid email.' :
        e.code === 'auth/operation-not-allowed' ? 'Enable Email/Password in Firebase Console.' :
        e.message;
      Alert.alert('Registration failed', msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#F6F6C9', '#F0E68C', '#DAD1C2', '#E6E6FA', '#D8BFD8']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <MotiView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400 }}
        style={styles.header}
      >
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Start your civic journey</Text>
      </MotiView>

      <View style={styles.card}>
        <View style={styles.inputRow}>
          <Ionicons name="person-outline" size={20} color="#8B4513" />
          <TextInput
            placeholder="Full name"
            placeholderTextColor="#6D4C41"
            autoCapitalize="words"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputRow}>
          <Ionicons name="mail-outline" size={20} color="#8B4513" />
          <TextInput
            placeholder="Email"
            placeholderTextColor="#6D4C41"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputRow}>
          <Ionicons name="lock-closed-outline" size={20} color="#8B4513" />
          <TextInput
            placeholder="Password"
            placeholderTextColor="#6D4C41"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <AnimatedPressable onPress={onRegister} style={styles.primaryBtn}>
          <LinearGradient colors={['#FFCF9E', '#FFB88C']} style={styles.btnGradient}>
            <Text style={styles.btnText}>{busy ? 'Creating…' : 'Register'}</Text>
          </LinearGradient>
        </AnimatedPressable>

        <Link href="/login" style={styles.linkText}>Back to Login</Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { marginTop: 12, marginBottom: 24 },
  title: {
    fontSize: 26, fontWeight: '700', color: '#654321',
    textShadowColor: 'rgba(255,255,255,0.5)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16, color: '#8B4513', marginTop: 2,
    textShadowColor: 'rgba(255,255,255,0.3)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 1,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20, padding: 20, marginTop: 10,
    shadowColor: 'rgba(139,69,19,0.3)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)',
  },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 14,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  input: { marginLeft: 10, flex: 1, color: '#654321', fontSize: 16, fontWeight: '500' },
  primaryBtn: { marginTop: 6, borderRadius: 16, overflow: 'hidden' },
  btnGradient: { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 16, fontWeight: '700', color: '#5D4037', textShadowColor: 'rgba(255,255,255,0.4)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 1 },
  linkText: { marginTop: 14, color: '#8B4513', fontWeight: '700', textAlign: 'center' },
});
