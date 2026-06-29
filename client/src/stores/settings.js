import { defineStore } from 'pinia';
import axios from 'axios';
import { useAuthStore } from './auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    settingsData: {},
    loading: false,
    error: null,
  }),
  actions: {
    async fetchSettings() {
      this.loading = true;
      this.error = null;
      try {
        const authStore = useAuthStore();
        const response = await axios.get(`${API_URL}/settings`, {
          headers: { Authorization: `Bearer ${authStore.token}` }
        });
        
        if (response.data.success) {
          this.settingsData = response.data.data;
        }
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch settings';
        console.error('Error fetching settings:', error);
      } finally {
        this.loading = false;
      }
    },
    async saveSettings(updates) {
      this.loading = true;
      this.error = null;
      try {
        const authStore = useAuthStore();
        const response = await axios.put(`${API_URL}/settings`, updates, {
          headers: { Authorization: `Bearer ${authStore.token}` }
        });
        
        if (response.data.success) {
          // Update local state with saved changes
          this.settingsData = { ...this.settingsData, ...updates };
          return true;
        }
        return false;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to save settings';
        console.error('Error saving settings:', error);
        return false;
      } finally {
        this.loading = false;
      }
    }
  }
});
