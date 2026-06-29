import { defineStore } from 'pinia';
import axios from 'axios';
import { useSettingsStore } from './settings';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const usePOSStore = defineStore('pos', {
  state: () => ({
    products: [],
    cart: [],
    loading: false,
    discount: 0,
    customerName: 'Pelanggan',
  }),
  getters: {
    taxRate() {
      const settingsStore = useSettingsStore();
      const taxStr = settingsStore.settingsData?.pajak_biaya_layanan || '0';
      const num = parseFloat(taxStr.replace('%', ''));
      return isNaN(num) ? 0 : num / 100;
    },
    subtotal: (state) => state.cart.reduce((total, item) => total + (item.price * item.quantity), 0),
    taxAmount() {
      return Math.round(this.subtotal * this.taxRate);
    },
    total() {
      const settingsStore = useSettingsStore();
      let totalValue = this.subtotal + this.taxAmount - this.discount;
      
      const shouldRound = settingsStore.settingsData?.pembulatan_diskon === 'true';
      if (shouldRound) {
        // Round to nearest 100
        totalValue = Math.round(totalValue / 100) * 100;
      }
      return totalValue;
    }
  },
  actions: {
    async fetchProducts() {
      this.loading = true;
      try {
        const response = await axios.get(`${API_URL}/products`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        this.products = response.data.data;
      } catch (error) {
        console.error('Failed to fetch products', error);
      } finally {
        this.loading = false;
      }
    },
    addToCart(product) {
      const existing = this.cart.find(item => item.productId === product.id);
      if (existing) {
        existing.quantity += 1;
        existing.subtotal = existing.quantity * existing.price;
      } else {
        this.cart.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          subtotal: product.price,
          note: ''
        });
      }
    },
    updateNote(productId, note) {
      const item = this.cart.find(i => i.productId === productId);
      if (item) item.note = note;
    },
    removeFromCart(productId) {
      this.cart = this.cart.filter(item => item.productId !== productId);
    },
    clearCart() {
      this.cart = [];
      this.discount = 0;
    },
    async checkout(paymentData) {
      try {
        const payload = {
          items: this.cart,
          totalAmount: this.subtotal,
          discount: this.discount,
          tax: this.taxAmount,
          payableAmount: this.total,
          customerName: this.customerName,
          ...paymentData
        };
        const response = await axios.post(`${API_URL}/transactions`, payload, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        this.clearCart();
        return response.data.data;
      } catch (error) {
        throw error.response?.data?.message || 'Checkout failed';
      }
    }
  }
});
