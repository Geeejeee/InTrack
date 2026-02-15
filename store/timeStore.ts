import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { differenceInMinutes } from 'date-fns';
import { Alert } from 'react-native';

interface TimeLog {
  id: number;
  clock_in: string;
  clock_out: string | null;
  duration_minutes: number | null;
  description: string | null;
  image_uri: string | null;
}

interface TimeStore {
  currentSession: TimeLog | null;
  logs: TimeLog[];
  isLoading: boolean;
  totalInternshipHours: number;
  fetchLogs: () => Promise<void>;
  clockIn: () => Promise<void>;
  clockOut: (description?: string) => Promise<void>;
  checkCurrentSession: () => Promise<void>;
  updateLog: (id: number, updates: Partial<TimeLog>) => Promise<void>;
  deleteLog: (id: number) => Promise<void>;
  deleteLogs: (ids: number[]) => Promise<void>;
}

export const useTimeStore = create<TimeStore>((set, get) => ({
  currentSession: null,
  logs: [],
  isLoading: false,
  totalInternshipHours: 0, 

  fetchLogs: async () => {
    set({ isLoading: true });
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            set({ isLoading: false });
            return;
        }

        const { data, error } = await supabase
          .from('time_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data) {
            // Calculate total hours
            const totalMinutes = data.reduce((acc, log) => acc + (log.duration_minutes || 0), 0);
            set({ logs: data, totalInternshipHours: Math.round((totalMinutes / 60) * 10) / 10 });
        }
    } catch (e) {
        console.error(e);
    } finally {
        set({ isLoading: false });
    }
  },

  checkCurrentSession: async () => {
      // No loading state for background check to avoid flickering
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data, error } = await supabase
        .from('time_logs')
        .select('*')
        .eq('user_id', user.id)
        .is('clock_out', null)
        .order('clock_in', { ascending: false })
        .limit(1)
        .single();
      
      if (data) {
          set({ currentSession: data });
      } else {
          set({ currentSession: null });
      }
  },

  clockIn: async () => {
    set({ isLoading: true });
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            set({ isLoading: false });
            return;
        }

        const { data, error } = await supabase
          .from('time_logs')
          .insert({
            user_id: user.id,
            clock_in: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) {
          console.error(error);
          Alert.alert("Error", error.message);
        } else {
          set({ currentSession: data });
          await get().fetchLogs();
        }
    } finally {
        set({ isLoading: false });
    }
  },

  clockOut: async (description = '') => {
    set({ isLoading: true });
    try {
        const { currentSession } = get();
        if (!currentSession) {
            set({ isLoading: false });
            return;
        }

        const clockOutTime = new Date();
        const clockInTime = new Date(currentSession.clock_in);
        const duration = differenceInMinutes(clockOutTime, clockInTime);

        const { error } = await supabase
          .from('time_logs')
          .update({
            clock_out: clockOutTime.toISOString(),
            duration_minutes: duration,
            description,
          })
          .eq('id', currentSession.id);

        if (error) {
           console.error(error);
           Alert.alert("Error", error.message);
        } else {
           set({ currentSession: null });
           await get().fetchLogs();
        }
    } finally {
        set({ isLoading: false });
    }
  },
  updateLog: async (id: number, updates: Partial<TimeLog>) => {
    set({ isLoading: true });
    try {
        const { error } = await supabase
          .from('time_logs')
          .update(updates)
          .eq('id', id);

        if (error) {
          console.error(error);
          if (error.message?.includes('image_uri') || error.code === 'PGRST204') {
              Alert.alert("Database Error", "The 'image_uri' column is missing in your Supabase database. Please add a text column named 'image_uri' to the 'time_logs' table.");
          } else {
              Alert.alert("Error updating log", error.message);
          }
        } else {
          await get().fetchLogs();
        }
    } finally {
        set({ isLoading: false });
    }
  },

  deleteLog: async (id: number) => {
      set({ isLoading: true });
      // Optimistic update
      const previousLogs = get().logs;
      set({ logs: previousLogs.filter(log => log.id !== id) });
      
      try {
          // 2. Delete the log
          const { error, count } = await supabase
            .from('time_logs')
            .delete({ count: 'exact' })
            .eq('id', id);
          
          if (error) {
              console.error(error);
              Alert.alert(`Error deleting log: ${error.message}`);
              set({ logs: previousLogs });
          } else if (count === 0) {
              Alert.alert("Warning", "No logs were deleted. Check RLS Policies.");
              set({ logs: previousLogs });
          } else {
              await get().fetchLogs();
          }
      } catch (e) {
          console.error(e);
          set({ logs: previousLogs });
      } finally {
          set({ isLoading: false });
      }
  },

  deleteLogs: async (ids: number[]) => {
      set({ isLoading: true });
      // Optimistic update
      const previousLogs = get().logs;
      set({ logs: previousLogs.filter(log => !ids.includes(log.id)) });

      try {
          // 2. Delete the logs
          const { error, count } = await supabase
            .from('time_logs')
            .delete({ count: 'exact' })
            .in('id', ids);
          
          if (error) {
              console.error(error);
              Alert.alert(`Error deleting logs: ${error.message}`);
              set({ logs: previousLogs });
          } else if (count === 0) {
              Alert.alert("Warning", "No logs were deleted. Check RLS Policies.");
              set({ logs: previousLogs });
          } else {
              await get().fetchLogs();
          }
      } catch (e) {
          console.error(e);
          set({ logs: previousLogs });
      } finally {
          set({ isLoading: false });
      }
  },
}));
