<template>
  <div class="h-full flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 animate-in">
    <!-- Header & Stats Bar -->
    <div class="p-4 md:p-6 space-y-6 print:hidden">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">
            Customer <span class="text-red-500">Database</span>
          </h1>
          <p class="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Manajemen & Riwayat Pelanggan</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="relative group">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-red-500 transition-colors" />
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Cari pelanggan..." 
              class="pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase outline-none focus:border-red-500 transition-all w-full sm:w-48 md:w-64"
            />
          </div>
          <button @click="fetchCustomers" class="p-2.5 bg-red-500 text-white rounded-xl shadow-lg shadow-red-500/20 active:scale-90 transition-transform flex-shrink-0">
            <RefreshCw :class="['w-4 h-4', loading ? 'animate-spin' : '']" />
          </button>
        </div>
      </div>

      <!-- Quick Stats (Visible on Mobile/Tablet) -->
      <div class="grid grid-cols-2 gap-3 sm:hidden">
        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div class="w-8 h-8 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
            <Users class="w-4 h-4" />
          </div>
          <div>
            <p class="text-[7px] font-black text-slate-400 uppercase tracking-widest">Total</p>
            <p class="text-xs font-black">{{ totalCustomersCount }} Users</p>
          </div>
        </div>
        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div class="w-8 h-8 bg-green-500/10 text-green-500 rounded-xl flex items-center justify-center">
            <TrendingUp class="w-4 h-4" />
          </div>
          <div>
            <p class="text-[7px] font-black text-slate-400 uppercase tracking-widest">Revenue</p>
            <p class="text-xs font-black">Rp{{ formatPrice(totalRevenue) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col lg:flex-row gap-6 min-h-0 px-4 md:px-6 pb-6 print:hidden">
      <!-- Left: Customer List -->
      <div class="lg:w-1/3 flex flex-col gap-3 overflow-y-auto no-scrollbar">
        <div 
          v-for="c in filteredCustomers" 
          :key="c.id"
          @click="selectCustomer(c)"
          :class="[
            'p-4 rounded-[28px] border transition-all cursor-pointer group relative overflow-hidden',
            selectedCustomerId === c.id 
              ? 'bg-red-500 border-red-500 text-white shadow-xl shadow-red-500/20' 
              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:shadow-lg'
          ]"
        >
          <div class="flex items-center gap-4 relative z-10">
            <div :class="['w-10 h-10 rounded-2xl flex items-center justify-center shadow-inner', selectedCustomerId === c.id ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-800 text-red-500']">
              <User class="w-5 h-5" />
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="font-black text-[11px] uppercase truncate tracking-tight">{{ c.name }}</h4>
              <p :class="['text-[8px] font-bold uppercase tracking-widest mt-0.5', selectedCustomerId === c.id ? 'text-white/60' : 'text-slate-400']">
                {{ c.totalTransactions }} Transaksi
              </p>
            </div>
            <div class="flex flex-col items-end gap-1">
              <p class="font-black text-[11px]">Rp{{ formatPrice(c.totalSpent) }}</p>
              <ChevronRight :class="['w-3.5 h-3.5 transition-transform opacity-40', selectedCustomerId === c.id ? 'rotate-90 opacity-100' : 'group-hover:translate-x-1']" />
            </div>
          </div>
        </div>

        <div v-if="filteredCustomers.length === 0" class="flex flex-col items-center justify-center py-20 text-slate-300">
          <Users class="w-12 h-12 mb-4 opacity-10" />
          <p class="text-[10px] font-black uppercase tracking-widest">Tidak ada pelanggan</p>
        </div>
      </div>

      <!-- Right: Customer Details (Desktop) -->
      <div class="hidden lg:flex flex-1 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex-col">
        <div v-if="selectedCustomerHistory" class="flex flex-col h-full">
          <!-- Detail Header -->
          <div class="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-500/20">
                <User class="w-7 h-7" />
              </div>
              <div>
                <h3 class="text-2xl font-black uppercase tracking-tighter">{{ selectedCustomerName }}</h3>
                <div class="flex items-center gap-3 mt-1">
                  <span class="px-2 py-0.5 bg-green-500/10 text-green-500 rounded text-[8px] font-black uppercase tracking-widest">Active Customer</span>
                  <span class="text-[9px] font-bold text-slate-400 uppercase">{{ historyCount }} Total Orders</span>
                </div>
              </div>
            </div>
            <div class="text-right">
              <p class="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Lifetime Value</p>
              <p class="text-xl font-black text-red-500">Rp{{ formatPrice(totalLifetimeValue) }}</p>
            </div>
          </div>

          <!-- History List -->
          <div class="flex-1 overflow-y-auto p-8 space-y-4 no-scrollbar">
            <div v-for="t in selectedCustomerHistory" :key="t.id" class="group bg-slate-50 dark:bg-slate-800/50 rounded-[32px] border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div class="p-6">
                <div class="flex justify-between items-start mb-6">
                  <div>
                    <p class="text-[9px] font-black text-red-500 uppercase tracking-widest mb-1">{{ t.invoiceNumber }}</p>
                    <div class="flex items-center gap-2">
                      <Calendar class="w-3 h-3 text-slate-400" />
                      <p class="text-[10px] font-bold text-slate-500">{{ formatDateFull(t.createdAt) }}</p>
                    </div>
                  </div>
                  <div class="text-right flex flex-col items-end gap-2">
                    <button @click="reprintReceipt(t)" class="p-2 bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-red-500 rounded-lg transition-all active:scale-90 group-hover:bg-red-500 group-hover:text-white shadow-sm">
                      <Printer class="w-4 h-4" />
                    </button>
                    <div>
                      <p class="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Transaksi</p>
                      <p class="text-lg font-black tracking-tight">Rp{{ formatPrice(t.payableAmount) }}</p>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- Items -->
                  <div class="space-y-3">
                    <p class="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-2">Item Dibeli</p>
                    <div v-for="item in t.items" :key="item.id" class="flex items-center gap-3 bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-50 dark:border-slate-700">
                      <div class="w-8 h-8 bg-slate-50 dark:bg-slate-700 rounded-lg flex items-center justify-center text-slate-400">
                        <Package class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-[10px] font-black uppercase truncate">{{ item.productName }}</p>
                        <p class="text-[9px] font-bold text-slate-400">{{ item.quantity }} x Rp{{ formatPrice(item.price) }}</p>
                      </div>
                      <p class="text-[10px] font-black">Rp{{ formatPrice(item.subtotal) }}</p>
                    </div>
                  </div>
                  
                  <!-- Payment Details -->
                  <div class="bg-white/50 dark:bg-slate-900/50 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                    <div class="space-y-2">
                      <p class="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-2">Rincian Pembayaran</p>
                      <div class="flex justify-between text-[10px] font-bold">
                        <span class="text-slate-400">Metode</span>
                        <span class="uppercase">{{ t.paymentMethod }}</span>
                      </div>
                      <div class="flex justify-between text-[10px] font-bold">
                        <span class="text-slate-400">Subtotal</span>
                        <span>Rp{{ formatPrice(t.totalAmount) }}</span>
                      </div>
                      <div v-if="t.discount > 0" class="flex justify-between text-[10px] font-bold text-green-500">
                        <span>Diskon</span>
                        <span>-Rp{{ formatPrice(t.discount) }}</span>
                      </div>
                    </div>
                    <div class="mt-4 pt-4 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between items-end">
                      <span class="text-[10px] font-black uppercase">Paid</span>
                      <span class="text-base font-black text-red-500">Rp{{ formatPrice(t.paidAmount) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="h-full flex flex-col items-center justify-center p-8 text-center">
          <div class="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-[32px] flex items-center justify-center mb-6 border border-slate-100 dark:border-slate-800 shadow-inner">
            <MousePointerClick class="w-10 h-10 text-slate-200" />
          </div>
          <h4 class="text-lg font-black uppercase tracking-tight">Pilih Pelanggan</h4>
          <p class="text-slate-400 text-xs max-w-xs mx-auto mt-2 font-medium">Pilih salah satu pelanggan untuk melihat riwayat lengkap.</p>
        </div>
      </div>
    </div>

    <!-- Mobile Drawer (Full screen overlay) -->
    <Transition name="drawer">
      <div v-if="showMobileDetails && selectedCustomerHistory" class="fixed inset-0 z-50 lg:hidden flex flex-col bg-white dark:bg-slate-950 print:hidden">
        <!-- Drawer Header -->
        <div class="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-3">
            <button @click="showMobileDetails = false" class="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
              <ChevronRight class="w-5 h-5 rotate-180" />
            </button>
            <div>
              <h3 class="text-sm font-black uppercase tracking-tight truncate max-w-[200px]">{{ selectedCustomerName }}</h3>
              <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{{ historyCount }} Transactions</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Value</p>
            <p class="text-xs font-black text-red-500">Rp{{ formatPrice(totalLifetimeValue) }}</p>
          </div>
        </div>

        <!-- Drawer Content -->
        <div class="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar pb-24">
          <div v-for="t in selectedCustomerHistory" :key="t.id" class="bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800 p-5 space-y-4">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-[8px] font-black text-red-500 uppercase tracking-widest mb-1">{{ t.invoiceNumber }}</p>
                <p class="text-[10px] font-bold text-slate-500">{{ formatDateFull(t.createdAt) }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button @click="reprintReceipt(t)" class="p-2 bg-white dark:bg-slate-800 text-red-500 rounded-xl border border-slate-100 dark:border-slate-700 active:scale-90">
                  <Printer class="w-4 h-4" />
                </button>
                <p class="text-sm font-black tracking-tight">Rp{{ formatPrice(t.payableAmount) }}</p>
              </div>
            </div>

            <!-- Compact Items List -->
            <div class="space-y-2">
              <div v-for="item in t.items" :key="item.id" class="flex justify-between items-center text-[10px]">
                <div class="flex gap-2 items-center min-w-0">
                  <span class="font-black text-slate-300">{{ item.quantity }}x</span>
                  <span class="font-bold truncate uppercase">{{ item.productName }}</span>
                </div>
                <span class="font-black ml-2">Rp{{ formatPrice(item.subtotal) }}</span>
              </div>
            </div>

            <!-- Compact Payment Info -->
            <div class="pt-3 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <span class="text-[8px] font-black uppercase text-slate-400">{{ t.paymentMethod }}</span>
              <div class="flex items-center gap-1">
                <span class="text-[8px] font-black uppercase text-slate-400">Paid:</span>
                <span class="text-[10px] font-black text-red-500">Rp{{ formatPrice(t.paidAmount) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Close Button (Bottom FAB) -->
        <div class="absolute bottom-6 left-1/2 -translate-x-1/2">
          <button @click="showMobileDetails = false" class="bg-red-500 text-white px-6 py-3 rounded-2xl shadow-xl shadow-red-500/30 flex items-center gap-2 active:scale-95 transition-transform">
            <X class="w-4 h-4" />
            <span class="text-[10px] font-black uppercase tracking-widest">Tutup Riwayat</span>
          </button>
        </div>
      </div>
    </Transition>

    <!-- Receipt Modal for Reprinting -->
    <ReceiptModal 
      :show="showReceiptModal"
      :transaction="reprintTransaction"
      :items="reprintItems"
      :user-name="reprintTransaction?.user?.name || 'Staff'"
      :customer-name="selectedCustomerName"
      @close="showReceiptModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  User, Search, RefreshCw, ChevronRight, 
  Users, Calendar, Package, MousePointerClick,
  X, TrendingUp, Coins, Printer
} from 'lucide-vue-next'
import axios from 'axios'
import { useToastStore } from '../stores/toast'
import ReceiptModal from '../components/ReceiptModal.vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const toastStore = useToastStore()

const loading = ref(false)
const searchQuery = ref('')
const customers = ref([])
const selectedCustomerId = ref('')
const selectedCustomerName = ref('')
const selectedCustomerHistory = ref(null)
const showMobileDetails = ref(false)
const showReceiptModal = ref(false)
const reprintTransaction = ref(null)
const reprintItems = ref([])

const formatPrice = (price) => new Intl.NumberFormat('id-ID').format(price)
const formatDate = (date) => new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
const formatDateFull = (date) => new Date(date).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })

const filteredCustomers = computed(() => {
  return customers.value.filter(c => 
    c.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const historyCount = computed(() => selectedCustomerHistory.value?.length || 0)
const totalLifetimeValue = computed(() => {
  if (!selectedCustomerHistory.value) return 0
  return selectedCustomerHistory.value.reduce((sum, t) => sum + t.payableAmount, 0)
})

const totalRevenue = computed(() => {
  return customers.value.reduce((sum, c) => sum + (c.totalSpent || 0), 0)
})

const totalCustomersCount = computed(() => customers.value.length)

const fetchCustomers = async () => {
  loading.value = true
  // Reset selection on refresh to clear potential bugs/stale data
  selectedCustomerId.value = ''
  selectedCustomerName.value = ''
  selectedCustomerHistory.value = null
  
  try {
    const res = await axios.get(`${API_URL}/customers`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    customers.value = res.data.data
  } catch (error) {
    toastStore.error('Gagal mengambil data pelanggan')
  } finally {
    loading.value = false
  }
}

const selectCustomer = async (customer) => {
  selectedCustomerId.value = customer.id
  selectedCustomerName.value = customer.name
  showMobileDetails.value = true
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/customers/${customer.id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    selectedCustomerHistory.value = res.data.data
  } catch (error) {
    toastStore.error('Gagal mengambil riwayat transaksi')
  } finally {
    loading.value = false
  }
}

const reprintReceipt = (transaction) => {
  reprintTransaction.value = transaction
  reprintItems.value = transaction.items
  showReceiptModal.value = true
}

onMounted(() => {
  fetchCustomers()
})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.animate-in { animation: fadeIn 0.6s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

/* Drawer Transitions */
.drawer-enter-active,
.drawer-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.drawer-enter-from,
.drawer-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
