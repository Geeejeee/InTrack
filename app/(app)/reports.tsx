import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { Button, Title, Text, ActivityIndicator, useTheme, IconButton, Card, SegmentedButtons } from 'react-native-paper';
import { useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useTimeStore } from '../../store/timeStore';
import { useTaskStore } from '../../store/taskStore';
import { useAuthStore } from '../../store/authStore';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { supabase } from '../../services/supabase';

export default function Reports() {
  const router = useRouter();
  const theme = useTheme();
  const { logs, fetchLogs } = useTimeStore();
  const { tasks, fetchTasks } = useTaskStore();         // Assuming basic tasks
  const { user } = useAuthStore();
  
  const [loading, setLoading] = useState(false);
  const [range, setRange] = useState('week'); // week | month

    const generatePdf = async () => {
    setLoading(true);
    try {
        // Filter Data
        const now = new Date();
        let start, end;
        
        if (range === 'week') {
            start = startOfWeek(now, { weekStartsOn: 1 }); // Monday
            end = endOfWeek(now, { weekStartsOn: 1 });
        } else {
            start = startOfMonth(now);
            end = endOfMonth(now);
        }

        const filteredLogs = logs.filter(log => {
            const logDate = new Date(log.clock_in);
            return isWithinInterval(logDate, { start, end });
        });

        // Fetch Tasks for these logs
        const logIds = filteredLogs.map(l => l.id);
        const { data: tasksData, error: tasksError } = await supabase
            .from('tasks')
            .select('*')
            .in('time_log_id', logIds);

        const tasksByLog: Record<number, any[]> = {};
        if (tasksData) {
            tasksData.forEach(task => {
                if (!tasksByLog[task.time_log_id]) {
                    tasksByLog[task.time_log_id] = [];
                }
                tasksByLog[task.time_log_id].push(task);
            });
        }

        // Calculate Totals
        const totalMinutes = filteredLogs.reduce((acc, log) => acc + (log.duration_minutes || 0), 0);
        const totalHours = Math.floor(totalMinutes / 60);
        const remainingMinutes = totalMinutes % 60;

        // Fetch Profile for Company Name
        const { data: profile } = await supabase
            .from('profiles')
            .select('company_name')
            .eq('id', user?.id)
            .single();

        const companyName = profile?.company_name || 'Not Specified';

        // HTML Content
        const html = `
          <html>
            <head>
              <style>
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
                h1 { color: #4CAF50; }
                .header { margin-bottom: 30px; border-bottom: 2px solid #eee; padding-bottom: 10px; }
                .stat-box { background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: left; vertical-align: top; }
                th { background-color: #f2f2f2; }
                .footer { margin-top: 50px; font-size: 12px; color: #888; text-align: center; }
                .task-list { margin: 0; padding-left: 15px; font-size: 0.9em; color: #666; }
                .task-list li { margin-bottom: 2px; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>Internship Report</h1>
                <p><strong>Intern:</strong> ${user?.user_metadata?.full_name || user?.email}</p>
                <p><strong>Company:</strong> ${companyName}</p>
                <p><strong>Period:</strong> ${format(start, 'MMM d, yyyy')} - ${format(end, 'MMM d, yyyy')}</p>
                <p><strong>Generated:</strong> ${format(now, 'PPpp')}</p>
              </div>

              <div class="stat-box">
                <h2>Summary</h2>
                <p><strong>Total Hours:</strong> ${totalHours}h ${remainingMinutes}m</p>
                <p><strong>Sessions Recorded:</strong> ${filteredLogs.length}</p>
              </div>

              <h2>Detailed Logs</h2>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Duration</th>
                    <th>Description & Tasks</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredLogs.map(log => {
                    const sessionTasks = tasksByLog[log.id] || [];
                    const tasksHtml = sessionTasks.length > 0 
                        ? `<ul class="task-list">${sessionTasks.map(t => `<li>${t.is_completed ? '☑' : '☐'} ${t.title}</li>`).join('')}</ul>`
                        : '';
                    
                    return `
                    <tr>
                      <td>${format(new Date(log.clock_in), 'MMM d')}</td>
                      <td>${format(new Date(log.clock_in), 'HH:mm')} - ${log.clock_out ? format(new Date(log.clock_out), 'HH:mm') : 'Ongoing'}</td>
                      <td>${log.duration_minutes ? Math.floor(log.duration_minutes / 60) + 'h ' + (log.duration_minutes % 60) + 'm' : '-'}</td>
                      <td>
                        <strong>${log.description || 'No description'}</strong>
                        ${tasksHtml}
                      </td>
                    </tr>
                  `}).join('')}
                </tbody>
              </table>
              
              <div class="footer">
                Generated by InTrack App
              </div>
            </body>
          </html>
        `;

        // Generate PDF
        const { uri } = await Print.printToFileAsync({ html });
        
        // Share
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });

    } catch (error: any) {
        Alert.alert('Error', error.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" iconColor={theme.colors.onBackground} onPress={() => {
            if (router.canGoBack()) {
                router.back();
            } else {
                router.replace('/(app)/dashboard');
            }
        }} />
        <Title style={{ color: theme.colors.onBackground, marginLeft: 10 }}>Generate Report</Title>
      </View>

      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
            <Title style={{ color: theme.colors.onSurface, marginBottom: 15 }}>Select Range</Title>
            <SegmentedButtons
                value={range}
                onValueChange={setRange}
                buttons={[
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' },
                ]}
                style={styles.segment}
                theme={{ colors: { secondaryContainer: theme.colors.primaryContainer, onSecondaryContainer: theme.colors.onPrimaryContainer } }}
            />
            
            <View style={styles.infoBox}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>
                    Generating report for:
                </Text>
                <Text variant="titleMedium" style={{ color: theme.colors.primary, marginTop: 5 }}>
                    {range === 'week' ? 'Current Week' : 'Current Month'}
                </Text>
            </View>

            <Button 
                mode="contained" 
                onPress={generatePdf} 
                loading={loading}
                icon="file-pdf-box"
                style={styles.button}
                buttonColor={theme.colors.primary}
                textColor={theme.colors.onPrimary}
            >
                Generate & Share PDF
            </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
      marginLeft: -10,
  },
  card: {
      marginBottom: 20,
  },
  segment: {
      marginBottom: 20,
  },
  infoBox: {
      alignItems: 'center',
      marginBottom: 30,
      padding: 15,
      backgroundColor: 'rgba(255,255,255,0.05)',
      borderRadius: 8,
  },
  button: {
    paddingVertical: 5,
  },
});
