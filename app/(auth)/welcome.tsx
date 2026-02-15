import React from 'react';
import { View, StyleSheet, Image, Dimensions } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

export default function Welcome() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style="light" />
      
      {/* Hero Image Section */}
      <View style={styles.heroContainer}>
        {/* Placeholder for the "plant" image from the design */}
        <Image
          source={require('../../assets/close-up-clock-with-time-change.jpg')}
          style={styles.heroImage}
          resizeMode="cover"
        />
      </View>

      {/* Content Section */}
      <View style={[styles.contentContainer, { backgroundColor: theme.colors.background }]}>
        
        {/* Logo and Branding */}
        <View style={styles.logoContainer}>
            <Image 
                source={require('../../assets/IntrackLogo.png')}
                style={styles.logo}
                resizeMode="contain"
            />
            <Text variant="headlineMedium" style={[styles.brandText, { color: theme.colors.onSurface }]}>
              InTrack
            </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <Button 
            mode="contained" 
            onPress={() => router.push('/(auth)/login')}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Login
          </Button>

          <Button 
            mode="outlined" 
            onPress={() => router.push('/(auth)/signup')}
            style={[styles.button, styles.registerButton, { borderColor: theme.colors.outline }]}
            contentStyle={styles.buttonContent}
            labelStyle={[styles.buttonLabel, { color: theme.colors.onSurface }]}
            theme={{ colors: { outline: theme.colors.onSurface } }} 
          >
            Register
          </Button>
        </View>

        {/* Footer Text */}
        <Text variant="labelSmall" style={{ color: theme.colors.outline, marginTop: 30, opacity: 0.6 }}>
            Made by Geeejeee
        </Text>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroContainer: {
    height: height * 0.55, // Takes up top ~55% of screen
    width: '100%',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    flex: 1,
    marginTop: -20, // Overlap slightly if rounded corners desired, or just 0
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 10,
  },
  brandText: {
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  button: {
    borderRadius: 10,
  },
  registerButton: {
    borderWidth: 1,
  },
  buttonContent: {
    height: 50,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
});
