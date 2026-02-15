import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, Title, ActivityIndicator, useTheme, IconButton, Checkbox, Card } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTimeStore } from '../../../store/timeStore';
import { useTaskStore } from '../../../store/taskStore';
import { format } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';

import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

// ... existing code

export default function SessionDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();
  
  const { logs, fetchLogs, updateLog, deleteLog } = useTimeStore();
  const { sessionTasks, fetchSessionTasks, addTask, toggleTask, deleteTask } = useTaskStore();

  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Edit States
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  // Task Editing
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  
  const { updateTask } = useTaskStore();

  const startEditTask = (task: any) => {
      setEditingTaskId(task.id);
      setEditingTitle(task.title);
  };

  const cancelEditTask = () => {
      setEditingTaskId(null);
      setEditingTitle('');
  };

  const saveEditTask = async (taskId: number) => {
      if (!editingTitle.trim()) return;
      await updateTask(taskId, editingTitle, Number(id));
      setEditingTaskId(null);
      setEditingTitle('');
  };

  // Picker States
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
     loadSession();
  }, [id, logs]);

  const loadSession = async () => {
      setLoading(true);
      if (logs.length === 0) await fetchLogs();
      
      const foundSession = logs.find(l => String(l.id) === id);
      if (foundSession) {
          setSession(foundSession);
          setDescription(foundSession.description || '');
          setStartTime(new Date(foundSession.clock_in));
          setEndTime(foundSession.clock_out ? new Date(foundSession.clock_out) : null);
          setImageUri(foundSession.image_uri || null);
          
          await fetchSessionTasks(Number(id));
      }
      setLoading(false);
  };

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
      if (!session) return;
      
      let updates: any = { description, image_uri: imageUri };
      updates.clock_in = startTime.toISOString();

      if (endTime) {
          // ensure end time is after start time day-wise if needed, but for now trust the picker date/time or logic
          // If the picker only sets time, we need to make sure the date part is correct relative to start time.
          // The picker returns a full Date object.
          
          let finalEndTime = new Date(endTime);

          if (finalEndTime < startTime) {
             // If end time is earlier than start time, assume it's next day? 
             // Or user just picked a wrong time. Let's assume user picks correctly or we can add a check.
             // For simplicity, we just save what is picked.
          }
           updates.clock_out = finalEndTime.toISOString();
           
           const diffMs = finalEndTime.getTime() - startTime.getTime();
           updates.duration_minutes = Math.floor(diffMs / 1000 / 60);
      } else {
          updates.clock_out = null;
          updates.duration_minutes = null;
      }

      await updateLog(session.id, updates);
      Alert.alert("Success", "Session updated");
      router.back();
  };

  const onStartTimeChange = (event: any, selectedDate?: Date) => {
      setShowStartPicker(false);
      if (selectedDate) {
          setStartTime(selectedDate);
      }
  };

  const onEndTimeChange = (event: any, selectedDate?: Date) => {
      setShowEndPicker(false);
      if (selectedDate) {
          setEndTime(selectedDate);
      }
  };

  const handleAddTask = async () => {
      if (!newTaskTitle.trim()) return;
      await addTask(newTaskTitle, '', Number(id));
      setNewTaskTitle('');
  };

  if (loading || !session) {
      return (
          <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
      );
  }

const handleDelete = () => {
      Alert.alert(
          "Delete Session",
          "Are you sure you want to delete this session? This cannot be undone.",
          [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: async () => {
                  if (session) {
                      await deleteLog(session.id);
                      Alert.alert("Success", "Session deleted successfully.", [
                          { text: "OK", onPress: () => router.replace('/(app)/history') }
                      ]);
                  }
              }}
          ]
      );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" iconColor={theme.colors.onBackground} onPress={() => router.back()} />
        <Title style={{ color: theme.colors.onBackground, marginLeft: 10 }}>Session Details</Title>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
                <Title style={{ color: theme.colors.onSurface, marginBottom: 15 }}>Edit Time</Title>
                
                <TouchableOpacity onPress={() => setShowStartPicker(true)} style={{ marginBottom: 15 }}>
                    <TextInput
                        label="Start Time"
                        value={format(startTime, 'MMM d, yyyy - hh:mm a')}
                        editable={false}
                        mode="outlined"
                        style={[styles.input, { backgroundColor: theme.colors.surface }]}
                        textColor={theme.colors.onSurface}
                        right={<TextInput.Icon icon="clock-outline" />}
                    />
                </TouchableOpacity>
                {showStartPicker && (
                    <DateTimePicker
                        value={startTime}
                        mode="time" 
                        is24Hour={false}
                        display="default"
                        onChange={onStartTimeChange}
                    />
                )}

                <TouchableOpacity onPress={() => setShowEndPicker(true)} style={{ marginBottom: 15 }}>
                    <TextInput
                        label="End Time"
                        value={endTime ? format(endTime, 'MMM d, yyyy - hh:mm a') : 'Ongoing'}
                        editable={false}
                        mode="outlined"
                        style={[styles.input, { backgroundColor: theme.colors.surface }]}
                        textColor={theme.colors.onSurface}
                        right={<TextInput.Icon icon="clock-outline" />}
                    />
                </TouchableOpacity>
                {showEndPicker && (
                    <DateTimePicker
                        value={endTime || new Date()}
                        mode="time"
                        is24Hour={false}
                        display="default"
                        onChange={onEndTimeChange}
                    />
                )}

                <TextInput
                    label="Description"
                    value={description}
                    onChangeText={setDescription}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: theme.colors.surface }]}
                    textColor={theme.colors.onSurface}
                />
                <View style={{ marginTop: 20 }}>
                    <Title style={{ color: theme.colors.onSurface, marginBottom: 10 }}>Session Photo</Title>
                    {imageUri ? (
                        <View style={{ marginBottom: 10 }}>
                            <Image source={{ uri: imageUri }} style={{ width: '100%', height: 200, borderRadius: 10 }} />
                            <Button mode="outlined" onPress={() => setImageUri(null)} style={{ marginTop: 5 }} textColor={theme.colors.error}>
                                Remove Photo
                            </Button>
                        </View>
                    ) : (
                        <Button mode="outlined" onPress={pickImage} icon="camera" textColor={theme.colors.primary} style={{ borderColor: theme.colors.primary }}>
                            Add Photo
                        </Button>
                    )}
                </View>
            </Card.Content>
        </Card>

        <Title style={{ color: theme.colors.onBackground, marginTop: 20, marginBottom: 10 }}>Tasks Completed</Title>
        
        <View style={styles.addTaskContainer}>
            <TextInput
                label="Add a task..."
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
                mode="outlined"
                style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: theme.colors.surface }]}
                textColor={theme.colors.onSurface}
            />
            <IconButton icon="plus" mode="contained" containerColor={theme.colors.primary} iconColor={theme.colors.onPrimary} onPress={handleAddTask} />
        </View>

        {sessionTasks.map(task => (
            <Card key={task.id} style={[styles.taskCard, { backgroundColor: theme.colors.surfaceVariant }]}>
                <Card.Content style={styles.taskRow}>
                    <Checkbox
                        status={task.is_completed ? 'checked' : 'unchecked'}
                        onPress={() => toggleTask(task.id, !task.is_completed, Number(id))}
                        color={theme.colors.primary}
                    />
                    
                    {editingTaskId === task.id ? (
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                            <TextInput
                                value={editingTitle}
                                onChangeText={setEditingTitle}
                                mode="outlined"
                                style={[styles.input, { flex: 1, height: 40, marginBottom: 0, backgroundColor: theme.colors.surface }]}
                                dense
                            />
                            <IconButton icon="check" size={20} iconColor={theme.colors.primary} onPress={() => saveEditTask(task.id)} />
                            <IconButton icon="close" size={20} iconColor={theme.colors.error} onPress={cancelEditTask} />
                        </View>
                    ) : (
                        <>
                            <Text style={[styles.taskText, { color: theme.colors.onSurfaceVariant, textDecorationLine: task.is_completed ? 'line-through' : 'none' }]}>
                                {task.title}
                            </Text>
                            <IconButton icon="pencil" size={20} iconColor={theme.colors.onSurfaceVariant} onPress={() => startEditTask(task)} />
                            <IconButton icon="delete" size={20} iconColor={theme.colors.error} onPress={() => deleteTask(task.id, Number(id))} />
                        </>
                    )}
                </Card.Content>
            </Card>
        ))}
        
        <Button 
            mode="outlined" 
            onPress={handleDelete} 
            textColor={theme.colors.error} 
            style={{ marginTop: 30, borderColor: theme.colors.error }}
            icon="delete"
        >
            Delete Session
        </Button>

        {/* Add padding at bottom for scroll */}
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.colors.background, borderTopColor: theme.colors.outline }]}>
        <Button mode="contained" onPress={handleSave} style={styles.button} buttonColor={theme.colors.primary}>
            Save Changes
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  loading: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
      paddingHorizontal: 20,
  },
  scroll: {
      paddingHorizontal: 20,
      paddingBottom: 20,
  },
  card: {
      marginBottom: 20,
  },
  input: {
      marginBottom: 10,
  },
  button: {
      marginTop: 0,
      width: '100%',
  },
  addTaskContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 15,
  },
  taskCard: {
      marginBottom: 10,
  },
  taskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 5,
  },
  taskText: {
      flex: 1,
      marginLeft: 10,
      fontSize: 16,
  },
  footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 20,
      borderTopWidth: 1,
  },
});
