import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Platform, KeyboardAvoidingView, ScrollView } from 'react-native';
import { TextInput, Button, Text, useTheme, Checkbox } from 'react-native-paper';
import { Link, useRouter, Stack } from 'expo-router';
import { supabase } from '../../services/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const router = useRouter();
  const theme = useTheme();

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [usernameError, setUsernameError] = useState('');

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  async function signUpWithEmail() {
    // Reset errors
    setEmailError('');
    setPasswordError('');
    setUsernameError('');
    
    let isValid = true;

    if (!username.trim()) {
        setUsernameError('Username is required');
        isValid = false;
    }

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
    } else if (password.length < 8) {
        setPasswordError('Password must be at least 8 characters');
        isValid = false;
    }

    if (!agreeToTerms) {
      alert("Please agree to the Terms and Privacy.");
      return;
    }

    if (!isValid) return;

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username,
        },
      },
    });

    if (error) {
      alert(error.message);
    } else {
      alert('Check your email for the confirmation link!');
      router.replace('/(auth)/login');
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
             <Text variant="headlineMedium" style={{ marginLeft: 20, fontWeight: 'bold', color: theme.colors.primary }}>Register</Text>
          </View>

          {/* Illustration Placeholder */}
          <View style={styles.illustrationContainer}>
             <Image 
                source={require('../../assets/IntrackLogo.png')} 
                style={styles.illustration}
                resizeMode="contain"
             />
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Text style={[styles.label, { color: theme.colors.onSurface }]}>Username</Text>
            <TextInput
              mode="outlined"
              placeholder="username"
              value={username}
              onChangeText={(text) => {
                  setUsername(text);
                  if (text.trim()) setUsernameError('');
              }}
              autoCapitalize="none"
              style={[styles.input, { backgroundColor: theme.colors.surfaceVariant }]}
              theme={{ roundness: 10 }}
              outlineColor="transparent"
              activeOutlineColor={theme.colors.primary}
              error={!!usernameError}
            />
            {usernameError ? <Text style={{ color: theme.colors.error, fontSize: 12 }}>{usernameError}</Text> : null}

            <Text style={[styles.label, { color: theme.colors.onSurface }]}>E-mail</Text>
            <TextInput
              mode="outlined"
              placeholder="example@email.com"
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
                  if (text.length >= 8) setPasswordError('');
              }}
              secureTextEntry={!showPassword}
              right={<TextInput.Icon icon={showPassword ? "eye" : "eye-off"} onPress={() => setShowPassword(!showPassword)} />}
              style={[styles.input, { backgroundColor: theme.colors.surfaceVariant }]}
              theme={{ roundness: 10 }}
              outlineColor="transparent"
              activeOutlineColor={theme.colors.primary}
              error={!!passwordError}
            />
            {passwordError ? (
                <Text style={{ color: theme.colors.error, fontSize: 12 }}>{passwordError}</Text>
            ) : (
                <Text style={{ color: password.length >= 8 ? theme.colors.primary : theme.colors.onSurfaceVariant, fontSize: 12 }}>
                    {password.length > 0 && password.length < 8 ? `${8 - password.length} more characters needed` : ''}
                </Text>
            )}

            <View style={styles.checkboxWrapper}>
               <View style={styles.checkboxContainer}>
                <Checkbox
                  status={agreeToTerms ? 'checked' : 'unchecked'}
                  onPress={() => setAgreeToTerms(!agreeToTerms)}
                  color={theme.colors.primary}
                />
                <Text style={{ color: theme.colors.onSurface }}>I agree with </Text>
                <TouchableOpacity>
                   <Text style={{ color: theme.colors.primary }}>Terms</Text>
                </TouchableOpacity>
                <Text style={{ color: theme.colors.onSurface }}> and </Text>
                <TouchableOpacity>
                   <Text style={{ color: theme.colors.primary }}>Privacy</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Button 
              mode="contained" 
              onPress={signUpWithEmail} 
              loading={loading} 
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              Sign Up
            </Button>

            <View style={styles.footer}>
              <Text style={{ color: theme.colors.onSurface }}>I already have an account. </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity>
                  <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Sign In</Text>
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
  checkboxWrapper: {
    marginTop: 10,
    marginBottom: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -8, // Adjust for checkbox padding
    flexWrap: 'wrap',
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
