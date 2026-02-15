import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Title, useTheme, IconButton } from 'react-native-paper';
import { useTaskStore } from '../../store/taskStore';
import { useRouter } from 'expo-router';

export default function AddTask() {
  const router = useRouter();
  const theme = useTheme();
  const { addTask } = useTaskStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!title.trim()) {
        Alert.alert('Error', 'Please enter a task title');
        return;
    }
    setLoading(true);
    await addTask(title, description);
    setLoading(false);
    
    // Reset and go back/feedback
    setTitle('');
    setDescription('');
    Alert.alert('Success', 'Task added successfully');
    router.back(); // Or navigate to tasks
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Title style={{ color: theme.colors.onBackground, marginBottom: 20 }}>New Task</Title>
      
      <TextInput
        label="Task Title"
        value={title}
        onChangeText={setTitle}
        mode="outlined"
        style={[styles.input, { backgroundColor: theme.colors.surface }]}
        textColor={theme.colors.onSurface}
      />
      <TextInput
        label="Description (Optional)"
        value={description}
        onChangeText={setDescription}
        mode="outlined"
        multiline
        numberOfLines={3}
        style={[styles.input, { backgroundColor: theme.colors.surface }]}
        textColor={theme.colors.onSurface}
      />

      <Button 
        mode="contained" 
        onPress={handleAdd} 
        loading={loading}
        style={styles.button}
        buttonColor={theme.colors.primary}
        textColor={theme.colors.onPrimary}
      >
        Add Task
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    paddingVertical: 5,
  },
});
