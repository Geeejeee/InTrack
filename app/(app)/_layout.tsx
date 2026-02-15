import { Redirect, Tabs } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useTimeStore } from '../../store/timeStore';
import { ActivityIndicator, View, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

export default function AppLayout() {
  const { session, isLoading: authLoading, initialize } = useAuthStore();
  const { currentSession, clockIn, clockOut, checkCurrentSession, isLoading: timeLoading } = useTimeStore();
  const theme = useTheme();
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    initialize();
    checkCurrentSession();
  }, []);

  const handleClockAction = async () => {
    if (actionLoading || timeLoading) return;
    setActionLoading(true);
    try {
        if (currentSession) {
            await clockOut();
        } else {
            await clockIn();
        }
    } catch (error) {
        Alert.alert("Error", "Failed to update session.");
    } finally {
        setActionLoading(false);
    }
  };

  if (authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1E1E1E', // Dark background
          borderTopColor: '#333',
          height: 60,
          paddingBottom: 5,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: '#888',
        tabBarShowLabel: true,
        tabBarLabelStyle: {
            fontSize: 10,
            marginBottom: 5,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-variant" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          href: '/(app)/history', // Ensure it points to history
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="clock-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '', 
          tabBarIcon: ({ color, size }) => (
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: currentSession ? theme.colors.error : theme.colors.primary,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 20,
                elevation: 5,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 3,
                opacity: (actionLoading || timeLoading) ? 0.7 : 1,
              }}
            >
              {(actionLoading || timeLoading) ? (
                  <ActivityIndicator size="small" color="#FFF" />
              ) : (
                  <MaterialCommunityIcons name={currentSession ? "stop" : "play"} size={30} color="#FFF" />
              )}
            </View>
          ),
          tabBarLabel: () => null,
        }}
        listeners={{
            tabPress: (e) => {
                e.preventDefault();
                handleClockAction();
            },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="logout"
        options={{
          title: 'Logout',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="logout" size={24} color={color} />
          ),
        }}
      />
      
      {/* Hidden Routes */}
      <Tabs.Screen
        name="tasks"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="history/[id]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
            href: null,
            tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}
