import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { useEffect } from 'react';

export default function Index() {
  const { session, isLoading, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  if (isLoading) {
      return null; // Or a splash screen
  }

  if (session) {
    return <Redirect href="/(app)/dashboard" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
