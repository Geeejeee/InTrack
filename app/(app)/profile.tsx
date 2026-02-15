import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Image } from 'react-native';
import { TextInput, Button, Title, Text, ActivityIndicator, useTheme, IconButton, Avatar } from 'react-native-paper';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

export default function Profile() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();
  const theme = useTheme();

  const [profile, setProfile] = useState({
      full_name: '',
      company_name: '',
      total_internship_hours: 300,
      weekly_goal_hours: 40,
  });
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
        fetchProfile();
        setAvatarUri(user.user_metadata?.avatar_url || null);
    }
  }, [user]);

  async function fetchProfile() {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user?.id)
      .single();

    if (error) {
        console.log('Error fetching profile:', error.message);
    } else {
        setProfile(data);
    }
    setLoading(false);
  }

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  async function updateProfile() {
      setUpdating(true);
      
      // Update basic profile fields
      const { error: profileError } = await supabase
        .from('profiles')
        .update(profile)
        .eq('id', user?.id);
      
      // Update avatar URL in user metadata (using local URI for now, would be S3 URL in prod)
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { avatar_url: avatarUri }
      });

      if (profileError || metadataError) {
          Alert.alert('Error', profileError?.message || metadataError?.message);
      } else {
          Alert.alert('Success', 'Profile updated!');
      }
      setUpdating(false);
  }

  if (loading) {
      return (
          <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
      );
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      {/* Custom Header */}
      <View style={styles.header}>
        <IconButton icon="arrow-left" iconColor={theme.colors.onBackground} onPress={() => {
            if (router.canGoBack()) {
                router.back();
            } else {
                router.replace('/(app)/dashboard');
            }
        }} />
        <Title style={{ color: theme.colors.onBackground, marginLeft: 10 }}>Profile Settings</Title>
      </View>

      <View style={styles.avatarContainer}>
        <TouchableOpacity onPress={pickImage}>
            {avatarUri ? (
                <Avatar.Image size={100} source={{ uri: avatarUri }} style={{ backgroundColor: theme.colors.primary }} />
            ) : (
                <Avatar.Text size={100} label={(profile.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase()} style={{ backgroundColor: theme.colors.primary }} />
            )}
            <View style={{ position: 'absolute', bottom: 0, right: 0, backgroundColor: theme.colors.surface, borderRadius: 15, padding: 4 }}>
                <IconButton icon="camera" size={16} iconColor={theme.colors.primary} style={{ margin: 0 }} />
            </View>
        </TouchableOpacity>
        <Text variant="titleMedium" style={{ color: theme.colors.onBackground, marginTop: 10 }}>
            {user?.email}
        </Text>
      </View>
      
      <View style={styles.formSection}>
        <TextInput
            mode="outlined"
            label="Full Name"
            value={profile.full_name || ''}
            onChangeText={(text) => setProfile({...profile, full_name: text})}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
            textColor={theme.colors.onSurface}
            outlineColor={theme.colors.outline}
            activeOutlineColor={theme.colors.primary}
        />
        <TextInput
            mode="outlined"
            label="Company Name"
            value={profile.company_name || ''}
            onChangeText={(text) => setProfile({...profile, company_name: text})}
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
            textColor={theme.colors.onSurface}
            outlineColor={theme.colors.outline}
            activeOutlineColor={theme.colors.primary}
        />
        
        <Title style={[styles.subtitle, { color: theme.colors.primary }]}>Internship Goals</Title>
        <TextInput
            mode="outlined"
            label="Total Internship Hours"
            value={String(profile.total_internship_hours || '')}
            onChangeText={(text) => setProfile({...profile, total_internship_hours: Number(text)})}
            keyboardType="numeric"
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
            textColor={theme.colors.onSurface}
            outlineColor={theme.colors.outline}
            activeOutlineColor={theme.colors.primary}
        />
        <TextInput
            mode="outlined"
            label="Weekly Goal (Hours)"
            value={String(profile.weekly_goal_hours || '')}
            onChangeText={(text) => setProfile({...profile, weekly_goal_hours: Number(text)})}
            keyboardType="numeric"
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
            textColor={theme.colors.onSurface}
            outlineColor={theme.colors.outline}
            activeOutlineColor={theme.colors.primary}
        />

        <Button 
            mode="contained" 
            onPress={updateProfile} 
            loading={updating} 
            style={styles.button}
            buttonColor={theme.colors.primary}
            textColor={theme.colors.onPrimary}
        >
            Save Changes
        </Button>
        
        <Button 
            mode="outlined" 
            onPress={() => router.push('/(app)/reports')} 
            style={[styles.button, { marginTop: 10, borderColor: theme.colors.primary }]}
            textColor={theme.colors.primary}
            icon="file-chart"
        >
            Export Report
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  loading: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
      marginLeft: -10,
  },
  avatarContainer: {
      alignItems: 'center',
      marginBottom: 30,
  },
  formSection: {
      gap: 10,
  },
  subtitle: {
      fontSize: 18,
      marginTop: 20,
      marginBottom: 10,
      fontWeight: 'bold',
  },
  input: {
    marginBottom: 10,
  },
  button: {
    marginTop: 20,
    paddingVertical: 5,
  },
});
