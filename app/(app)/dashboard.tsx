import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Button, Card, Title, Paragraph, ActivityIndicator, ProgressBar, useTheme, Avatar, IconButton } from 'react-native-paper';
import { useAuthStore } from '../../store/authStore';
import { useTimeStore } from '../../store/timeStore';
import { useRouter } from 'expo-router';
import { differenceInSeconds } from 'date-fns';
import { supabase } from '../../services/supabase';

export default function Dashboard() {
  const { signOut, user } = useAuthStore();
  const { currentSession, clockIn, clockOut, fetchLogs, checkCurrentSession, totalInternshipHours, isLoading } = useTimeStore();
  const router = useRouter();
  const theme = useTheme();
  
  const [loading, setLoading] = useState(false);
  const [elapsedTime, setElapsedTime] = useState('00:00:00');
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    fetchLogs();
    checkCurrentSession();
    fetchProfileName();
  }, []);

  const fetchProfileName = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user?.id)
        .single();
      
      if (data?.full_name) {
          setFullName(data.full_name);
      }
  };

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentSession) {
      const updateTimer = () => {
        const start = new Date(currentSession.clock_in);
        const now = new Date();
        const diff = differenceInSeconds(now, start);
        
        const hours = Math.floor(diff / 3600);
        const minutes = Math.floor((diff % 3600) / 60);
        const seconds = diff % 60;
        
        setElapsedTime(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      };
      
      updateTimer(); // Initial update
      interval = setInterval(updateTimer, 1000);
    } else {
      setElapsedTime('00:00:00');
    }
    return () => clearInterval(interval);
  }, [currentSession]);

  const handleClockAction = async () => {
      setLoading(true);
      if (currentSession) {
          await clockOut();
      } else {
          await clockIn();
      }
      setLoading(false);
  };

  const internshipGoal = 300; // Mock goal
  const progress = Math.min(totalInternshipHours / internshipGoal, 1);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      {/* Header Section */}
      <View style={styles.header}>
          <View>
            <Text variant="titleMedium" style={{ color: theme.colors.onBackground, fontWeight: 'bold' }}>Hello,</Text>
            <Text variant="headlineSmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
              {fullName || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Intern'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(app)/profile')}>
            {user?.user_metadata?.avatar_url ? (
                <Avatar.Image size={45} source={{ uri: user.user_metadata.avatar_url }} style={{ backgroundColor: theme.colors.primary }} />
            ) : (
                <Avatar.Text size={45} label={(user?.email?.[0] || 'U').toUpperCase()} style={{ backgroundColor: theme.colors.primary }} />
            )}
          </TouchableOpacity>
      </View>

      {/* Timer Section (Centered) */}
      <View style={styles.timerContainer}>
         <Text variant="displayLarge" style={{ color: theme.colors.onBackground, fontFamily: 'monospace', fontWeight: 'bold', fontSize: 40 }}>
            {elapsedTime.replace(/:/g, ' : ')} 
         </Text>
         <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant, marginTop: 10 }}>
            {currentSession ? 'Tracking Time...' : 'Ready to Start?'}
         </Text>
      </View>

      {/* Clock In/Out Button (Large Pill) */}
      <Button 
        mode="contained" 
        onPress={handleClockAction} 
        loading={loading || isLoading}
        contentStyle={{ height: 55 }}
        style={[styles.clockBtn, { backgroundColor: currentSession ? theme.colors.error : theme.colors.primary }]}
        labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
        icon={currentSession ? "stop" : "play"}
      >
        {currentSession ? 'Clock Out' : 'Clock In'}
      </Button>

      {/* Spacer to push Progress to bottom if needed, but space-between handles it */}
      
      {/* Progress Section (Bottom) */}
      <TouchableOpacity activeOpacity={0.8} onPress={() => router.push('/(app)/history')}>
        <View style={[styles.progressCard, { backgroundColor: '#1E1E1E' }]}> 
          {/* Using a specific dark card color or theme surface, assuming dark mode theme is #121212 bg */}
            <View style={{ padding: 20 }}>
                <View style={styles.progressRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                         <Avatar.Icon size={30} icon="chart-bar" style={{ backgroundColor: theme.colors.primary, marginRight: 10 }} color="white" />
                         <Text variant="titleMedium" style={{ color: 'white' }}>Internship Progress</Text>
                    </View>
                    <IconButton icon="chevron-right" iconColor="gray" size={20} />
                </View>
                
                <View style={styles.progressRow}>
                    <Text variant="titleMedium" style={{ color: 'white', fontWeight: 'bold' }}>
                        {Math.floor(totalInternshipHours)}h {Math.round((totalInternshipHours % 1) * 60)}m
                    </Text>
                    <Text variant="bodyMedium" style={{ color: 'gray' }}>of {internshipGoal} Hours Goal</Text>
                </View>

                <ProgressBar progress={progress} color={theme.colors.primary} style={styles.progressBar} />
                <Text variant="labelSmall" style={{ color: 'gray', marginTop: 10, textAlign: 'right' }}>{Math.round(progress * 100)}% Completed</Text>
            </View>
        </View>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30, // Add bottom padding for the tab bar/screen edge
    justifyContent: 'space-between',
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
  },
  card: {
    marginBottom: 20,
    borderRadius: 20,
    elevation: 2,
  },
  timerContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 40,
  },
  clockBtn: {
      borderRadius: 50, // Pill shape
      paddingVertical: 10,
      width: '80%',
      alignSelf: 'center',
      elevation: 5,
  },
  progressCard: {
      borderRadius: 20,
      elevation: 2,
      paddingVertical: 10,
  },
  progressRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
  },
  progressText: {
      fontWeight: 'bold',
  },
  progressInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 10,
  },
  progressBar: {
      height: 12,
      borderRadius: 6,
      backgroundColor: '#333', // Darker background for the bar track
  },
  sectionTitle: { // Kept for potential future use, though not used now
      marginBottom: 15,
      fontWeight: 'bold',
  },
  actionGrid: { // Kept for potential future use, though not used now
      flexDirection: 'row',
      gap: 15,
  },
  actionCard: { // Kept for potential future use, though not used now
      flex: 1,
      borderRadius: 20,
      elevation: 2,
  },
  actionContent: { // Kept for potential future use, though not used now
      alignItems: 'center',
      paddingVertical: 15,
  },
});
