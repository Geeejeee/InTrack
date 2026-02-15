import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';

export default function Logout() {
  const { signOut } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      await signOut();
      // Router redirect is handled by the _layout.tsx auth check, 
      // but we can force it here just in case or to be explicit.
      router.replace('/(auth)/login');
    };
    performLogout();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' }}>
      <ActivityIndicator size="large" color="#4CAF50" />
    </View>
  );
}
