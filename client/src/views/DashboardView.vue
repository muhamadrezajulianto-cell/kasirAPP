<template>
  <div class="h-full flex flex-col overflow-y-auto lg:overflow-hidden no-scrollbar bg-slate-50 dark:bg-slate-950 p-4 md:p-6 space-y-4 md:space-y-6 animate-in pb-10 lg:pb-6">
    <!-- Compact Header -->
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">
          Intelligence <span class="text-red-500">Dashboard</span>
        </h1>
        <p class="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time Analytics KasirZet</p>
      </div>
      <div class="flex items-center gap-2">
        <div class="hidden sm:flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 md:px-4 md:py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden">
          <Calendar class="w-3.5 h-3.5 md:w-4 md:h-4 text-red-500 z-10" />
          <input 
            type="date" 
            v-model="selectedDate" 
            @change="fetchStats"
            class="bg-transparent text-[9px] md:text-[10px] font-black text-slate-500 uppercase outline-none cursor-pointer z-10 w-24 md:w-28 text-center"
          />
        </div>
        <button @click="fetchStats" class="p-2 md:p-3 bg-red-500 text-white rounded-xl shadow-lg shadow-red-500/20 active:scale-90 transition-transform">
          <RefreshCw :class="['w-3.5 h-3.5 md:w-4 md:h-4', loading ? 'animate-spin' : '']" />
        </button>
      </div>
    </div>

    <!-- Compact Stats Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <div v-for="stat in statsDisplay" :key="stat.label" class="group relative p-4 md:p-5 bg-white dark:bg-slate-900 rounded-[24px] md:rounded-[32px] shadow-sm hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 border border-slate-100 dark:border-slate-800 overflow-hidden cursor-pointer">
        <!-- Decorative Background Icon on Hover -->
        <div class="absolute -right-4 -bottom-4 opacity-0 group-hover:opacity-10 group-hover:scale-150 transition-all duration-500 pointer-events-none">
          <component :is="stat.icon" class="w-24 h-24 text-slate-900 dark:text-white" />
        </div>

        <div class="flex items-center justify-between mb-4 relative z-10">
          <div :class="`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${stat.gradient}`">
            <component :is="stat.icon" class="w-4 h-4" />
          </div>
          <div class="text-[8px] font-black text-green-500 bg-green-50 px-2 py-0.5 rounded-full group-hover:bg-green-100 transition-colors">+{{ stat.trend }}%</div>
        </div>
        <p class="text-slate-400 text-[8px] font-black uppercase tracking-widest relative z-10 group-hover:text-slate-500 transition-colors">{{ stat.label }}</p>
        <h3 class="text-lg md:text-xl font-black mt-0.5 text-slate-800 dark:text-white relative z-10 tracking-tight group-hover:text-red-500 transition-colors">
          {{ stat.prefix }}{{ stat.value }}{{ stat.suffix }}
        </h3>
      </div>
    </div>

    <!-- Balanced Content Row -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
      <!-- Main Chart (7 columns) -->
      <div class="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 class="text-sm md:text-base font-black tracking-tight uppercase">Performa Penjualan</h2>
            <p class="text-[8px] text-slate-400 font-black uppercase tracking-widest mt-0.5">Statistik Penjualan Harian</p>
          </div>
          <div class="relative">
            <select v-model="chartRange" @change="fetchStats" class="appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 text-[9px] md:text-[10px] font-black uppercase rounded-xl px-4 py-2 pr-8 outline-none cursor-pointer hover:border-red-500/30 focus:border-red-500 transition-colors">
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
              <option value="month">Bulan Ini</option>
            </select>
            <ChevronRight class="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
          </div>
        </div>
        <div class="flex-1 min-h-[180px] md:min-h-[220px] w-full relative">
          <Line v-if="!loading" :data="chartData" :options="chartOptions" />
          <div v-else class="h-full flex items-center justify-center"><Loader2 class="w-8 h-8 animate-spin text-red-500" /></div>
        </div>
      </div>

      <!-- Side Column (4 columns) -->
      <div class="lg:col-span-4 flex flex-col gap-4 md:gap-6">
        <!-- Compact Stock Card -->
        <div class="relative rounded-[32px] p-5 md:p-6 bg-slate-900 text-white overflow-hidden group hover:shadow-2xl hover:shadow-red-500/20 transition-all duration-300 cursor-pointer flex-shrink-0">
          <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 group-hover:opacity-20 transition-all duration-500">
            <ShieldAlert class="w-14 h-14 md:w-16 md:h-16 text-red-500" />
          </div>
          <div class="relative z-10">
            <h2 class="text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-3 md:mb-4 flex items-center gap-2 group-hover:text-red-400 transition-colors">
              <div class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
              Stock Alert
            </h2>
            <p class="text-lg md:text-xl font-black mb-1 group-hover:scale-105 origin-left transition-transform duration-300">{{ dashboardData.lowStock }} <span class="text-[9px] md:text-[10px] text-slate-500 font-medium lowercase">items kritis</span></p>
            <button @click="showLowStockModal = true" class="w-full mt-3 md:mt-4 py-2.5 md:py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-black text-[8px] md:text-[9px] uppercase tracking-widest transition-all hover:shadow-lg hover:shadow-red-500/40 active:scale-95">Kelola Stok</button>
          </div>
        </div>

        <!-- Top Products - Refined visibility -->
        <div class="bg-white dark:bg-slate-900 rounded-[32px] p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-shadow duration-300 flex-1 flex flex-col min-h-0">
          <div class="flex items-center justify-between mb-4 md:mb-6">
            <div class="flex items-center gap-2">
              <TrendingUp class="w-3.5 h-3.5 md:w-4 md:h-4 text-red-500" />
              <h2 class="text-[9px] md:text-[10px] font-black uppercase tracking-widest">Top Sellers</h2>
            </div>
            <button @click="showTopProductsModal = true" class="text-[8px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 hover:underline transition-colors">Lihat Semua</button>
          </div>
          <div class="space-y-3 flex-1 overflow-y-auto no-scrollbar">
            <div v-for="(p, i) in dashboardData.topProducts.slice(0, 3)" :key="p.name" class="flex items-center gap-3 group/item hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-2xl transition-colors cursor-pointer">
              <div :class="['w-6 h-6 md:w-7 md:h-7 rounded-lg flex items-center justify-center font-black text-[9px] md:text-[10px] transition-transform duration-300 group-hover/item:scale-110', i === 0 ? 'bg-red-500 text-white shadow-sm' : 'bg-slate-50 text-slate-400']">
                {{ i + 1 }}
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="font-bold text-[9px] md:text-[10px] uppercase truncate text-slate-800 dark:text-white group-hover/item:text-red-500 transition-colors">{{ p.name }}</h4>
                <p class="text-[7px] md:text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{{ p.sales }} Sold</p>
              </div>
              <p class="font-black text-[9px] md:text-[10px] group-hover/item:scale-110 transition-transform duration-300">Rp{{ formatValue(p.revenue) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals with Premium Design -->
    <div v-if="showLowStockModal" class="fixed inset-0 bg-slate-900/20 dark:bg-black/40 backdrop-blur-md z-[200] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[40px] md:rounded-[60px] p-6 md:p-12 shadow-2xl animate-in relative overflow-hidden border border-white/10">
        <div class="absolute top-0 left-0 w-full h-2 md:h-3 bg-gradient-to-r from-red-600 to-red-400"></div>
        <div class="flex items-center justify-between mb-8 md:mb-12">
          <div>
            <h3 class="text-xl md:text-3xl font-black tracking-tighter uppercase">Inventory Alert</h3>
            <p class="text-[8px] md:text-[10px] font-black text-red-500 uppercase tracking-widest mt-1">Item dengan stok kritis (≤5)</p>
          </div>
          <button @click="showLowStockModal = false" class="p-3 md:p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl md:rounded-3xl text-slate-400 hover:text-red-500 hover:rotate-90 transition-all duration-300 active:scale-90"><X class="w-5 h-5 md:w-6 md:h-6" /></button>
        </div>
        <div class="max-h-[300px] md:max-h-[400px] overflow-y-auto no-scrollbar space-y-3 md:space-y-4 pr-2">
          <div v-for="p in lowStockProducts" :key="p.id" class="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-6 bg-slate-50 dark:bg-slate-800 rounded-[24px] md:rounded-[32px] border border-slate-100 dark:border-slate-700 gap-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <div class="flex items-center gap-3 md:gap-4 min-w-0">
              <div class="w-10 h-10 md:w-12 md:h-12 bg-red-100 dark:bg-red-500/20 rounded-xl md:rounded-2xl flex items-center justify-center text-red-500 flex-shrink-0"><Package class="w-5 h-5 md:w-6 md:h-6" /></div>
              <div class="min-w-0">
                <h4 class="font-black text-xs md:text-sm uppercase truncate text-slate-800 dark:text-white">{{ p.name }}</h4>
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-red-500 animate-pulse"></span>
                  <p class="text-[8px] md:text-[10px] font-black text-red-500 uppercase">Sisa {{ p.stock }} pcs</p>
                </div>
              </div>
            </div>
            
            <div class="flex items-center gap-2 bg-white dark:bg-slate-700 p-1.5 md:p-2 rounded-xl md:rounded-2xl shadow-sm self-end sm:self-auto w-full sm:w-auto justify-between sm:justify-start">
              <input 
                v-model.number="restockAmounts[p.id]" 
                type="number" 
                placeholder="0"
                class="w-12 md:w-16 bg-transparent border-none text-center font-black text-[10px] md:text-xs outline-none"
              />
              <button 
                @click="handleRestock(p)"
                :disabled="!restockAmounts[p.id] || restockAmounts[p.id] <= 0"
                class="px-3 md:px-4 py-1.5 md:py-2 bg-red-500 text-white rounded-lg md:rounded-xl text-[8px] md:text-[9px] font-black uppercase shadow-md shadow-red-500/20 disabled:opacity-20 hover:bg-red-600 active:scale-95 transition-all"
              >
                Restok
              </button>
            </div>
          </div>
          <div v-if="lowStockProducts.length === 0" class="text-center py-10 md:py-20">
            <CheckCircle2 class="w-12 h-12 md:w-16 md:h-16 text-green-500 mx-auto mb-4 animate-bounce" />
            <p class="text-[10px] md:text-xs font-black uppercase text-slate-300">Semua Stok Aman Terkendali</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Products Modal -->
    <div v-if="showTopProductsModal" class="fixed inset-0 bg-slate-900/20 dark:bg-black/40 backdrop-blur-md z-[200] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[40px] md:rounded-[60px] p-6 md:p-12 shadow-2xl animate-in relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-2 md:h-3 bg-gradient-to-r from-blue-600 to-indigo-400"></div>
        <div class="flex items-center justify-between mb-8 md:mb-12">
          <h3 class="text-xl md:text-3xl font-black tracking-tighter uppercase">Leaderboard Produk</h3>
          <button @click="showTopProductsModal = false" class="p-3 md:p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl md:rounded-3xl text-slate-400 hover:text-blue-500 hover:rotate-90 transition-all duration-300 active:scale-90"><X class="w-5 h-5 md:w-6 md:h-6" /></button>
        </div>
        <div class="max-h-[350px] md:max-h-[450px] overflow-y-auto no-scrollbar space-y-3 md:space-y-4 pr-2">
          <div v-for="(p, i) in dashboardData.topProducts" :key="p.name" class="flex items-center gap-4 md:gap-5 p-4 md:p-6 bg-slate-50 dark:bg-slate-800 rounded-[24px] md:rounded-[32px] border border-slate-100 dark:border-slate-700 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-default">
            <div :class="['w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl flex items-center justify-center font-black text-[10px] md:text-xs shadow-md transition-transform duration-300 hover:scale-110 hover:rotate-6', i === 0 ? 'bg-red-500 text-white' : 'bg-white text-slate-400']">{{ i + 1 }}</div>
            <div class="flex-1 min-w-0">
              <h4 class="font-black text-xs md:text-sm uppercase truncate">{{ p.name }}</h4>
              <p class="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase tracking-widest">{{ p.sales }} Transaksi Terjual</p>
            </div>
            <div class="text-right">
              <p class="font-black text-sm md:text-base text-red-500 hover:scale-110 transition-transform duration-300 origin-right">Rp{{ formatValue(p.revenue) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { 
  Banknote, ShoppingBag, TrendingUp, Calendar, AlertCircle, 
  RefreshCw, Loader2, Zap, X, ArrowRight, ShieldAlert, 
  Package, CheckCircle2, ChevronRight, AlertTriangle, Users, User
} from 'lucide-vue-next'
import { Line } from 'vue-chartjs'
import { 
  Chart as ChartJS, Title, Tooltip, Legend, LineElement, 
  PointElement, CategoryScale, LinearScale, Filler 
} from 'chart.js'
import axios from 'axios'
// import { io } from 'socket.io-client'

import { useInventoryStore } from '../stores/inventory'
import { useToastStore } from '../stores/toast'

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
// const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
const currentDate = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

const inventoryStore = useInventoryStore()
const toastStore = useToastStore()

const loading = ref(false)
const showLowStockModal = ref(false)
const showTopProductsModal = ref(false)
const showCustomerListModal = ref(false)
const dashboardData = ref({ revenue: 0, transactions: 0, lowStock: 0, topProducts: [], trend: [], profit: 0 })
const lowStockProducts = ref([])
const restockAmounts = ref({})
const customers = ref([])
const selectedCustomerHistory = ref(null)
const selectedCustomerName = ref('')

// Filters
const selectedDate = ref(new Date().toISOString().split('T')[0])
const chartRange = ref('7d')

const getStartDate = (range, selectedDay) => {
  const d = new Date(selectedDay)
  if (range === '7d') { d.setDate(d.getDate() - 6); return d.toISOString().split('T')[0] }
  if (range === '30d') { d.setDate(d.getDate() - 29); return d.toISOString().split('T')[0] }
  if (range === 'month') { d.setDate(1); return d.toISOString().split('T')[0] }
  return d.toISOString().split('T')[0]
}

const statsDisplay = computed(() => [
  { label: 'Total Revenue', value: formatValue(dashboardData.value.revenue), icon: Banknote, prefix: 'Rp', trend: 12.5, gradient: 'bg-gradient-to-br from-red-500 to-pink-500', color: 'text-red-500' },
  { label: 'Transactions', value: dashboardData.value.transactions, icon: ShoppingBag, suffix: '', trend: 8.2, gradient: 'bg-gradient-to-br from-blue-500 to-indigo-500', color: 'text-blue-500' },
  { label: 'Critical Items', value: dashboardData.value.lowStock, icon: ShieldAlert, suffix: '', trend: 4.1, gradient: 'bg-gradient-to-br from-orange-500 to-yellow-500', color: 'text-orange-500' },
  { label: 'Growth Rate', value: '88', icon: TrendingUp, suffix: '%', trend: 5.3, gradient: 'bg-gradient-to-br from-purple-500 to-violet-500', color: 'text-purple-500' },
])

const formatValue = (val) => {
  if (val >= 1000000) return (val / 1000000).toFixed(1) + 'jt'
  if (val >= 1000) return (val / 1000).toFixed(0) + 'rb'
  return val
}

const chartData = computed(() => ({
  labels: dashboardData.value.trend.map(t => t.day),
  datasets: [{
    label: 'Penjualan',
    fill: true,
    backgroundColor: (context) => {
      const chart = context.chart;
      const {ctx, chartArea} = chart;
      if (!chartArea) return null;
      const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0)');
      gradient.addColorStop(0.5, 'rgba(239, 68, 68, 0.05)');
      gradient.addColorStop(1, 'rgba(239, 68, 68, 0.3)');
      return gradient;
    },
    borderColor: '#ef4444',
    borderWidth: 4,
    borderCapStyle: 'round',
    borderJoinStyle: 'round',
    pointBackgroundColor: '#ef4444',
    pointBorderColor: '#fff',
    pointBorderWidth: 3,
    pointRadius: 4,
    pointHoverRadius: 8,
    pointHoverBackgroundColor: '#ef4444',
    pointHoverBorderColor: '#fff',
    pointHoverBorderWidth: 4,
    tension: 0.45,
    data: dashboardData.value.trend.map(t => t.total)
  }]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#0f172a',
      padding: 16,
      titleFont: { size: 12, weight: 'bold', family: 'Inter' },
      bodyFont: { size: 14, weight: '900', family: 'Inter' },
      cornerRadius: 16,
      displayColors: false,
      caretSize: 6,
      callbacks: { 
        label: (c) => `Rp ${new Intl.NumberFormat('id-ID').format(c.raw)}`,
        title: (c) => `Data ${c[0].label}`
      }
    }
  },
  interaction: {
    intersect: false,
    mode: 'index',
  },
  scales: {
    y: { 
      display: false,
      beginAtZero: true 
    },
    x: {
      grid: { 
        display: true,
        color: 'rgba(148, 163, 184, 0.05)',
        drawBorder: false
      },
      ticks: { 
        font: { size: 9, weight: '900' }, 
        color: '#94a3b8', 
        padding: 10,
        autoSkip: true,
        maxRotation: 0
      }
    }
  }
}

const handleRestock = async (product) => {
  const amount = restockAmounts.value[product.id]
  if (!amount || amount <= 0) return

  try {
    const updatedProduct = {
      ...product,
      stock: product.stock + amount
    }
    const success = await inventoryStore.updateProduct(product.id, updatedProduct)
    if (success) {
      toastStore.success(`Berhasil restok ${product.name}!`)
      restockAmounts.value[product.id] = 0
      fetchStats() // Refresh dashboard stats
    }
  } catch (error) {
    toastStore.error('Gagal melakukan restok')
  }
}

const fetchStats = async () => {
  loading.value = true
  showLowStockModal.value = false
  showTopProductsModal.value = false
  restockAmounts.value = {}

  try {
    const endDate = selectedDate.value
    const startDate = getStartDate(chartRange.value, selectedDate.value)

    const [reportRes, prodRes, custRes] = await Promise.all([
      axios.get(`${API_URL}/reports/dashboard-stats`, {
        params: { startDate, endDate },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
      axios.get(`${API_URL}/products`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }),
      axios.get(`${API_URL}/customers`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    ])

    const d = reportRes.data.data
    const allProducts = prodRes.data.data
    lowStockProducts.value = allProducts.filter(p => p.stock <= 5)
    customers.value = custRes.data.data

    dashboardData.value = {
      revenue: d.metrics?.revenue || 0,
      transactions: d.metrics?.transactions || 0,
      profit: d.metrics?.profit || 0,
      lowStock: lowStockProducts.value.length,
      topProducts: (d.bestSellers || []).map(p => ({ name: p.name, sales: p.sold, revenue: p.revenue })),
      trend: d.trend || []
    }
  } catch (e) {
    console.error('Fetch error', e)
    toastStore.error('Gagal memuat data dashboard')
  } finally {
    loading.value = false
  }
}

const fetchCustomerHistory = async (customer) => {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/customers/${customer.id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
    selectedCustomerHistory.value = res.data.data;
    selectedCustomerName.value = customer.name;
  } catch (e) {
    toastStore.error('Gagal mengambil riwayat');
  } finally {
    loading.value = false
  }
}

// let socket = null
let pollingInterval = null

onMounted(() => {
  fetchStats()
  
  // Auto-refresh setiap 15 detik sebagai pengganti Socket.io di PHP hosting
  pollingInterval = setInterval(() => {
    fetchStats()
  }, 15000)
})

onUnmounted(() => {
  if (pollingInterval) clearInterval(pollingInterval)
})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.animate-in { animation: fadeIn 0.8s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>
