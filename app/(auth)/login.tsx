import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Platform, KeyboardAvoidingView, ScrollView } from 'react-native';
import { TextInput, Button, Text, useTheme, Checkbox } from 'react-native-paper';
import { Link, useRouter, Stack } from 'expo-router';
import { supabase } from '../../services/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();
  const theme = useTheme();

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  async function signInWithEmail() {
    // Reset errors
    setEmailError('');
    setPasswordError('');
    
    let isValid = true;

    if (!email.trim()) {
        setEmailError('Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        setEmailError('Invalid email format');
        isValid = false;
    }

    if (!password) {
        setPasswordError('Password is required');
        isValid = false;
    }

    if (!isValid) return;

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
             <TouchableOpacity onPress={() => {
                 if (router.canGoBack()) {
                     router.back();
                 } else {
                     router.replace('/(auth)/welcome');
                 }
             }} style={[styles.backButton, { backgroundColor: theme.colors.surfaceVariant }]}>
                <Text style={[styles.backText, { color: theme.colors.onSurface }]}>{'<'}</Text>
             </TouchableOpacity>
             <Text variant="headlineMedium" style={{ marginLeft: 20, fontWeight: 'bold', color: theme.colors.primary }}>Login</Text>
          </View>

          {/* Illustration Placeholder */}
          <View style={styles.illustrationContainer}>
            {/* You can replace this with an actual Image component later */}
             <Image 
                source={require('../../assets/IntrackLogo.png')} 
                style={styles.illustration}
                resizeMode="contain"
             />
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Text style={[styles.label, { color: theme.colors.onSurface }]}>Email</Text>
            <TextInput
              mode="outlined"
              placeholder="email@gmail.com"
              value={email}
              onChangeText={(text) => {
                  setEmail(text);
                  if (validateEmail(text)) setEmailError('');
              }}
              autoCapitalize="none"
              style={[styles.input, { backgroundColor: theme.colors.surfaceVariant }]}
              theme={{ roundness: 10 }}
              outlineColor="transparent"
              activeOutlineColor={theme.colors.primary}
              error={!!emailError}
            />
            {emailError ? <Text style={{ color: theme.colors.error, fontSize: 12 }}>{emailError}</Text> : null}

            <Text style={[styles.label, { color: theme.colors.onSurface }]}>Password</Text>
            <TextInput
              mode="outlined"
              placeholder="at least 8 characters"
              value={password}
              onChangeText={(text) => {
                  setPassword(text);
                  if (text) setPasswordError('');
              }}
              secureTextEntry={!showPassword}
              right={<TextInput.Icon icon={showPassword ? "eye" : "eye-off"} onPress={() => setShowPassword(!showPassword)} />}
              style={[styles.input, { backgroundColor: theme.colors.surfaceVariant }]}
              theme={{ roundness: 10 }}
              outlineColor="transparent"
              activeOutlineColor={theme.colors.primary}
              error={!!passwordError}
            />
            {passwordError ? <Text style={{ color: theme.colors.error, fontSize: 12 }}>{passwordError}</Text> : null}

            <View style={styles.row}>
              <View style={styles.checkboxContainer}>
                <Checkbox
                  status={rememberMe ? 'checked' : 'unchecked'}
                  onPress={() => setRememberMe(!rememberMe)}
                  color={theme.colors.primary}
                />
                <Text style={{ color: theme.colors.onSurface }}>Remember Me</Text>
              </View>
              <TouchableOpacity>
                <Text style={{ color: theme.colors.primary }}>Forgot Password ?</Text>
              </TouchableOpacity>
            </View>

            <Button 
              mode="contained" 
              onPress={signInWithEmail} 
              loading={loading} 
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              Login
            </Button>

            <View style={styles.footer}>
              <Text style={{ color: theme.colors.onSurface }}>Don't have an account ? </Text>
              <Link href="/(auth)/signup" asChild>
                <TouchableOpacity>
                  <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Sign Up</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  header: {
    marginTop: 10,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)', // Light background for visibility
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20, // Oval shape
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 30,
    height: 200,
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  formContainer: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    marginBottom: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -8, // Adjust for checkbox padding
  },
  button: {
    borderRadius: 10,
    marginTop: 10,
  },
  buttonContent: {
    height: 50,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
});
