import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { TextInput, Button, Title, Card, Checkbox, IconButton, FAB, Text, useTheme } from 'react-native-paper';
import { useTaskStore } from '../../store/taskStore';
import { useRouter } from 'expo-router';

export default function Tasks() {
  const { tasks, fetchTasks, addTask, toggleTask, deleteTask, isLoading } = useTaskStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const router = useRouter();
  const theme = useTheme();

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAddTask = async () => {
      if (!newTaskTitle.trim()) return;
      await addTask(newTaskTitle);
      setNewTaskTitle('');
      setIsAdding(false);
  };

  const renderItem = ({ item }: { item: any }) => (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content style={styles.cardContent}>
          <View style={styles.row}>
              <Checkbox
                status={item.is_completed ? 'checked' : 'unchecked'}
                onPress={() => toggleTask(item.id, !item.is_completed)}
                color={theme.colors.primary}
              />
              <View style={styles.taskText}>
                  <Text 
                    variant="bodyLarge" 
                    style={[
                        { color: item.is_completed ? theme.colors.onSurfaceDisabled : theme.colors.onSurface },
                        item.is_completed && styles.completedTask
                    ]}
                  >
                    {item.title}
                  </Text>
              </View>
              <IconButton icon="delete" iconColor={theme.colors.error} onPress={() => deleteTask(item.id)} />
          </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.headerContainer}>
        <IconButton icon="arrow-left" onPress={() => router.back()} iconColor={theme.colors.onBackground} />
        <Title style={{ color: theme.colors.onBackground, flex: 1 }}>Daily Tasks</Title>
        <IconButton icon="history" onPress={() => router.push('/(app)/history')} iconColor={theme.colors.primary} />
      </View>

      {isAdding && (
          <View style={styles.inputContainer}>
              <TextInput
                mode="outlined"
                label="New Task"
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
                right={<TextInput.Icon icon="check" onPress={handleAddTask} />}
                style={[styles.input, { backgroundColor: theme.colors.surface }]}
                outlineColor={theme.colors.outline}
                activeOutlineColor={theme.colors.primary}
              />
              <Button onPress={() => setIsAdding(false)} textColor={theme.colors.error}>Cancel</Button>
          </View>
      )}

      <FlatList
        data={tasks}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshing={isLoading}
        onRefresh={fetchTasks}
      />

      <FAB
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        icon="plus"
        color={theme.colors.onPrimary}
        onPress={() => setIsAdding(true)}
        visible={!isAdding}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginLeft: -10,
  },
  list: {
      paddingBottom: 80,
  },
  card: {
      marginBottom: 10,
      elevation: 2,
  },
  cardContent: {
      paddingVertical: 5,
  },
  row: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  taskText: {
      flex: 1,
      marginLeft: 10,
  },
  completedTask: {
      textDecorationLine: 'line-through',
  },
  inputContainer: {
      marginBottom: 20,
  },
  input: {
      marginBottom: 10,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
