import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { Alert } from 'react-native';

interface Task {
  id: number;
  title: string;
  description: string | null;
  is_completed: boolean;
  due_date: string | null;
  time_log_id: number | null;
}

interface TaskStore {
  tasks: Task[];
  sessionTasks: Task[];
  isLoading: boolean;
  fetchTasks: () => Promise<void>;
  fetchSessionTasks: (timeLogId: number) => Promise<void>;
  addTask: (title: string, description?: string, timeLogId?: number) => Promise<void>;
  toggleTask: (id: number, is_completed: boolean, timeLogId?: number) => Promise<void>;
  updateTask: (id: number, title: string, timeLogId?: number) => Promise<void>;
  deleteTask: (id: number, timeLogId?: number) => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  sessionTasks: [],
  isLoading: false,

  fetchTasks: async () => {
    set({ isLoading: true });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .is('time_log_id', null) // Only fetch tasks NOT linked to specific history sessions for main view? Or all? User said "only tasks", maybe main view shows daily tasks? Let's assume main view shows general tasks.
      .order('is_completed', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && data) {
        set({ tasks: data, isLoading: false });
    } else {
        set({ isLoading: false });
    }
  },

  fetchSessionTasks: async (timeLogId: number) => {
      set({ isLoading: true });
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('time_log_id', timeLogId)
        .order('created_at', { ascending: true });
      
      if (error) {
          console.error(error);
          if (error.message?.includes('time_log_id') || error.code === 'PGRST204') {
              Alert.alert("Database Error", "The 'time_log_id' column is missing in your 'tasks' table. Please add an integer column named 'time_log_id' to link tasks to sessions.");
          }
           set({ isLoading: false });
      } else if (data) {
          set({ sessionTasks: data, isLoading: false });
      } else {
          set({ isLoading: false });
      }
  },

  addTask: async (title, description = '', timeLogId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title,
        description,
        time_log_id: timeLogId || null,
      });

    if (error) {
        console.error(error);
        if (error.message?.includes('time_log_id') || error.code === '42703') { // 42703 is undefined_column
             Alert.alert("Database Error", "The 'time_log_id' column is missing. Tasks cannot be linked to this session.");
        } else {
            Alert.alert("Error adding task", error.message);
        }
    } else {
       if (timeLogId) {
           get().fetchSessionTasks(timeLogId);
       } else {
           get().fetchTasks();
       }
    }
  },

  toggleTask: async (id, is_completed, timeLogId) => {
      const { error } = await supabase
        .from('tasks')
        .update({ is_completed })
        .eq('id', id);
      
      if (!error) {
          if (timeLogId) {
              get().fetchSessionTasks(timeLogId);
          } else {
              get().fetchTasks();
          }
      }
  },

  updateTask: async (id, title, timeLogId) => {
      const { error } = await supabase
        .from('tasks')
        .update({ title })
        .eq('id', id);

      if (!error) {
          if (timeLogId) {
              get().fetchSessionTasks(timeLogId);
          } else {
              get().fetchTasks();
          }
      }
  },

  deleteTask: async (id, timeLogId) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      
      if (!error) {
          if (timeLogId) {
              get().fetchSessionTasks(timeLogId);
          } else {
              get().fetchTasks();
          }
      }
  }
}));
