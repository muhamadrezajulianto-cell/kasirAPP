import { defineStore } from 'pinia';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const useInventoryStore = defineStore('inventory', {
  state: () => ({
    products: [],
    categories: [],
    loading: false,
    error: null,
  }),
  actions: {
    async fetchProducts() {
      this.loading = true;
      try {
        const response = await axios.get(`${API_URL}/products`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        this.products = response.data.data;
      } catch (error) {
        this.error = 'Failed to load products';
      } finally {
        this.loading = false;
      }
    },
    async fetchCategories() {
      try {
        const response = await axios.get(`${API_URL}/categories`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        this.categories = response.data.data;
      } catch (error) {
        console.error('Failed to load categories', error);
        alert('Gagal memuat kategori: ' + error.message);
      }
    },
    async addProduct(productData) {
      try {
        await axios.post(`${API_URL}/products`, productData, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        // Refresh dari server supaya sinkron dengan PHP
        await this.fetchProducts();
        return true;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to add product';
        return false;
      }
    },
    async deleteProduct(id) {
      try {
        await axios.delete(`${API_URL}/products/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        this.products = this.products.filter(p => p.id !== id);
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Gagal menghapus produk' };
      }
    },
    async updateProduct(id, productData) {
      try {
        await axios.put(`${API_URL}/products/${id}`, productData, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        // Selalu refresh dari server supaya data sinkron
        await this.fetchProducts();
        return true;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to update product';
        return false;
      }
    }
  }
});
