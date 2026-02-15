import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Card, Title, useTheme, IconButton, ActivityIndicator, SegmentedButtons, Checkbox, Button } from 'react-native-paper';
import { useTimeStore } from '../../store/timeStore';
import { useRouter } from 'expo-router';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

export default function History() {
  const { logs, fetchLogs, isLoading, deleteLogs } = useTimeStore();
  const router = useRouter();
  const theme = useTheme();
  
  const [filter, setFilter] = useState('all'); // all | week | month
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
      // ... same filter logic
      if (filter === 'all') return true;
      
      const logDate = new Date(log.clock_in);
      const now = new Date();
      let start, end;
      
      if (filter === 'week') {
          start = startOfWeek(now, { weekStartsOn: 1 });
          end = endOfWeek(now, { weekStartsOn: 1 });
      } else {
          start = startOfMonth(now);
          end = endOfMonth(now);
      }
      
      return isWithinInterval(logDate, { start, end });
  });

  const toggleSelectionMode = () => {
      setIsSelectionMode(!isSelectionMode);
      setSelectedIds([]);
  };

  const toggleSelection = (id: number) => {
      if (selectedIds.includes(id)) {
          setSelectedIds(selectedIds.filter(sid => sid !== id));
      } else {
          setSelectedIds([...selectedIds, id]);
      }
  };

  const handleDeleteSelected = () => {
      Alert.alert(
          "Delete Selected",
          `Are you sure you want to delete ${selectedIds.length} sessions?`,
          [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: async () => {
                  await deleteLogs(selectedIds);
                  setIsSelectionMode(false);
                  setSelectedIds([]);
              }}
          ]
      );
  };

  const renderItem = ({ item }: { item: any }) => {
    const date = new Date(item.clock_in);
    const dateString = format(date, 'MMM d, yyyy');
    const timeString = format(date, 'h:mm a');
    
    const isOngoing = !item.clock_out;
    const statusText = isOngoing ? "Ongoing" : "Recorded";
    const statusColor = isOngoing ? theme.colors.primary : theme.colors.onSurfaceVariant;
    
    const duration = item.duration_minutes 
        ? `${Math.floor(item.duration_minutes / 60)}h ${item.duration_minutes % 60}m` 
        : '...';

    const isSelected = selectedIds.includes(item.id);

    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            {isSelectionMode && (
                <Checkbox
                    status={isSelected ? 'checked' : 'unchecked'}
                    onPress={() => toggleSelection(item.id)}
                    color={theme.colors.error}
                />
            )}
            <Card 
                style={[styles.card, { backgroundColor: theme.colors.surface, flex: 1, marginLeft: isSelectionMode ? 0 : 0 }]} 
                onPress={() => isSelectionMode ? toggleSelection(item.id) : router.push(`/(app)/history/${item.id}`)}
                onLongPress={toggleSelectionMode}
            >
                <Card.Content style={styles.cardContent}>
                    <View style={styles.row}>
                        <View>
                            <Text variant="titleMedium" style={{ color: theme.colors.onSurface }}>{dateString}</Text>
                            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Started at {timeString}</Text>
                            <Text variant="labelSmall" style={{ color: statusColor, fontWeight: 'bold', marginTop: 4 }}>{statusText}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text variant="titleMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>{duration}</Text>
                            {item.description && (
                                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>{item.description}</Text>
                            )}
                            {!isSelectionMode && <IconButton icon="pencil" size={16} iconColor={theme.colors.onSurfaceDisabled} />}
                        </View>
                    </View>
                </Card.Content>
            </Card>
        </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <IconButton icon="arrow-left" iconColor={theme.colors.onBackground} onPress={() => router.back()} />
            <Title style={{ color: theme.colors.onBackground, marginLeft: 10 }}>History</Title>
        </View>
        <Button 
            mode={isSelectionMode ? "contained" : "text"} 
            onPress={toggleSelectionMode} 
            textColor={isSelectionMode ? theme.colors.onError : theme.colors.primary}
            buttonColor={isSelectionMode ? theme.colors.error : undefined}
        >
            {isSelectionMode ? "Cancel" : "Select"}
        </Button>
      </View>

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'all', label: 'All' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
        style={{ marginBottom: 15 }}
        theme={{ colors: { secondaryContainer: theme.colors.primaryContainer, onSecondaryContainer: theme.colors.onPrimaryContainer } }}
      />
      
      {isLoading && logs.length === 0 ? (
           <View style={styles.loading}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
           </View>
      ) : (
          <FlatList
            data={filteredLogs}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshing={isLoading}
            onRefresh={fetchLogs}
            ListEmptyComponent={
                <Text style={{ textAlign: 'center', marginTop: 20, color: theme.colors.onSurfaceVariant }}>No history found.</Text>
            }
          />
      )}

      {isSelectionMode && selectedIds.length > 0 && (
          <View style={[styles.bulkDeleteFooter, { backgroundColor: theme.colors.surface }]}>
              <Text style={{ color: theme.colors.onSurface }}>{selectedIds.length} Selected</Text>
              <IconButton icon="delete" iconColor={theme.colors.error} size={30} onPress={handleDeleteSelected} />
          </View>
      )}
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
      justifyContent: 'space-between',
      marginBottom: 20,
      marginLeft: -10,
  },
  list: {
      paddingBottom: 80, // Space for footer
  },
  card: {
      marginBottom: 0,
      elevation: 1,
  },
  cardContent: {
      paddingVertical: 10,
  },
  row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
  },
  loading: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
  },
  bulkDeleteFooter: {
      position: 'absolute',
      bottom: 20,
      left: 20,
      right: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 50,
      elevation: 5,
  }
});
