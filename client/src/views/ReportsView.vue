<template>
  <div class="h-full flex flex-col bg-slate-50 dark:bg-slate-950 font-sans">
    
    <!-- Top Bar -->
    <div class="px-4 md:px-8 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row gap-4 md:justify-between md:items-center z-10 sticky top-0">
      <div>
        <h1 class="text-xl md:text-2xl font-black text-slate-800 dark:text-white tracking-tight">Reports</h1>
        <p class="text-slate-400 text-[10px] md:text-xs font-semibold mt-1 flex items-center gap-2">
          <span>Dashboard</span> <span class="text-slate-300">/</span> <span>Reports</span> <span class="text-slate-300">/</span> <span class="text-slate-600 dark:text-slate-200">Dashboard</span>
        </p>
      </div>
      <div class="flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-3 w-full md:w-auto">
        <!-- Date Pickers -->
        <div class="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 shadow-sm text-sm">
          <input type="date" v-model="startDate" @change="fetchData" class="bg-transparent border-none focus:outline-none text-slate-600 dark:text-slate-300 py-2 w-[110px]" />
          <span class="text-slate-400">-</span>
          <input type="date" v-model="endDate" @change="fetchData" class="bg-transparent border-none focus:outline-none text-slate-600 dark:text-slate-300 py-2 w-[110px]" />
        </div>
        <!-- Export Button -->
        <button @click="exportData" class="w-full md:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2 font-bold text-sm shadow-sm transition-colors whitespace-nowrap active:scale-95">
          <Download class="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar bg-slate-50 dark:bg-slate-950 relative">
      <div v-if="isLoading" class="absolute inset-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
        <div class="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-4 font-bold text-slate-600 dark:text-slate-300">Memuat Laporan...</p>
      </div>

      <div class="max-w-[1400px] mx-auto space-y-4 md:space-y-6 pb-20">
        
        <!-- 4 Metric Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default overflow-hidden">
            <div class="w-10 h-10 md:w-12 md:h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
              <ShoppingCart class="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs md:text-sm font-bold text-slate-500 truncate">Total Penjualan</p>
              <div class="flex items-baseline gap-1 mt-1">
                <span class="text-sm md:text-base font-bold text-slate-800 dark:text-white">Rp</span>
                <span class="text-base md:text-xl font-black text-slate-800 dark:text-white">{{ formatNumber(metrics.revenue) }}</span>
              </div>
            </div>
          </div>
          
          <div class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default overflow-hidden">
            <div class="w-10 h-10 md:w-12 md:h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
              <Receipt class="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs md:text-sm font-bold text-slate-500 truncate">Total Transaksi</p>
              <div class="flex items-baseline gap-1 mt-1">
                <span class="text-base md:text-xl font-black text-slate-800 dark:text-white">{{ metrics.transactions }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default overflow-hidden">
            <div class="w-10 h-10 md:w-12 md:h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
              <LineChart class="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs md:text-sm font-bold text-slate-500 truncate">Total Profit</p>
              <div class="flex items-baseline gap-1 mt-1">
                <span class="text-sm md:text-base font-bold text-slate-800 dark:text-white">Rp</span>
                <span class="text-base md:text-xl font-black text-slate-800 dark:text-white">{{ formatNumber(metrics.profit) }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default overflow-hidden">
            <div class="w-10 h-10 md:w-12 md:h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
              <BarChart2 class="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs md:text-sm font-bold text-slate-500 truncate">Rata-rata / Trx</p>
              <div class="flex items-baseline gap-1 mt-1">
                <span class="text-sm md:text-base font-bold text-slate-800 dark:text-white">Rp</span>
                <span class="text-base md:text-xl font-black text-slate-800 dark:text-white">{{ formatNumber(metrics.average) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Section 2: Line Chart & Payment Doughnut -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Line Chart -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow duration-300 p-6 flex flex-col">
            <div class="flex justify-between items-center mb-6">
              <h3 class="font-bold text-slate-800 dark:text-white">Grafik Penjualan</h3>
            </div>
            <div class="flex-1 min-h-[250px] relative">
              <Line v-if="!isLoading && lineChartData.labels.length" :data="lineChartData" :options="lineChartOptions" />
            </div>
          </div>

          <!-- Payment Method Doughnut -->
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col">
            <h3 class="font-bold text-slate-800 dark:text-white mb-6">Metode Pembayaran</h3>
            <div class="relative h-48 mb-6" v-if="paymentMethods.length > 0">
              <Doughnut v-if="!isLoading" :data="paymentChartData" :options="doughnutOptions" />
            </div>
            <div v-else class="h-48 flex items-center justify-center text-slate-400 text-sm">Tidak ada data</div>
            <div class="space-y-3 flex-1 overflow-y-auto no-scrollbar">
              <div class="flex items-center justify-between text-xs font-semibold" v-for="(item, index) in paymentMethods" :key="index">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getChartColor(index) }"></div>
                  <span class="text-slate-600 truncate w-20" :title="item.label">{{ item.label }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-slate-800 w-20 text-right truncate">Rp {{ formatNumberCompact(item.value) }}</span>
                  <span class="text-slate-400 w-8 text-right">{{ item.percentage }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Section 3: Best Sellers & Category Doughnut -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Best Sellers Table -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col overflow-hidden">
            <div class="p-5 border-b border-slate-100 dark:border-slate-800">
              <h3 class="font-bold text-slate-800 dark:text-white">Produk Terlaris</h3>
            </div>
            <div class="overflow-x-auto flex-1">
              <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead class="bg-slate-50/50 dark:bg-slate-800/20 text-xs font-bold text-slate-500">
                  <tr>
                    <th class="px-5 py-3 w-12">#</th>
                    <th class="px-5 py-3">Produk</th>
                    <th class="px-5 py-3">Kategori</th>
                    <th class="px-5 py-3 text-center">Terjual</th>
                    <th class="px-5 py-3 text-right">Penjualan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/50">
                  <tr v-if="bestSellers.length === 0">
                    <td colspan="5" class="px-5 py-8 text-center text-slate-400">Belum ada data penjualan</td>
                  </tr>
                  <tr v-else v-for="(product, index) in bestSellers" :key="index" class="hover:bg-slate-50/50 transition-colors">
                    <td class="px-5 py-3 font-semibold text-slate-800">{{ index + 1 }}</td>
                    <td class="px-5 py-3 font-semibold text-slate-800 flex items-center gap-3">
                      <div class="w-8 h-8 bg-slate-100 rounded flex items-center justify-center text-[10px]">📦</div>
                      {{ product.name }}
                    </td>
                    <td class="px-5 py-3 text-slate-500">{{ product.category }}</td>
                    <td class="px-5 py-3 text-center font-semibold text-slate-700">{{ product.sold }}</td>
                    <td class="px-5 py-3 text-right font-semibold text-slate-700">Rp {{ formatNumber(product.revenue) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Category Doughnut -->
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col">
            <h3 class="font-bold text-slate-800 dark:text-white mb-6">Kategori Terlaris</h3>
            <div class="relative h-48 mb-6" v-if="categoryMethods.length > 0">
              <Doughnut v-if="!isLoading" :data="categoryChartDataObj" :options="doughnutOptions" />
            </div>
            <div v-else class="h-48 flex items-center justify-center text-slate-400 text-sm">Tidak ada data</div>
            <div class="space-y-3 flex-1 overflow-y-auto no-scrollbar">
              <div class="flex items-center justify-between text-xs font-semibold" v-for="(item, index) in categoryMethods" :key="index">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getChartColor(index) }"></div>
                  <span class="text-slate-600 truncate w-20" :title="item.label">{{ item.label }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-slate-800 w-20 text-right truncate">Rp {{ formatNumberCompact(item.value) }}</span>
                  <span class="text-slate-400 w-8 text-right">{{ item.percentage }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Section 4: Bottom Tables -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Daily Summary Table -->
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 class="font-bold text-slate-800 dark:text-white">Ringkasan Harian</h3>
              <span class="text-xs font-bold px-2.5 py-1 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
                {{ activeDailySummary.length }} hari
              </span>
            </div>
            <div class="overflow-x-auto overflow-y-auto no-scrollbar" style="max-height: 280px;">
              <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead class="bg-slate-50/50 dark:bg-slate-800/20 text-xs font-bold text-slate-500 sticky top-0 z-10">
                  <tr>
                    <th class="px-5 py-3">Tanggal</th>
                    <th class="px-5 py-3 text-right">Penjualan</th>
                    <th class="px-5 py-3 text-center">Trx</th>
                    <th class="px-5 py-3 text-right">Profit</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/50">
                  <tr v-if="activeDailySummary.length === 0">
                    <td colspan="4" class="px-5 py-8 text-center text-slate-400">Belum ada transaksi di periode ini</td>
                  </tr>
                  <tr v-else v-for="(day, index) in activeDailySummary" :key="index" class="hover:bg-slate-50/50 transition-colors">
                    <td class="px-5 py-2.5 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">{{ day.date }}</td>
                    <td class="px-5 py-2.5 text-right font-bold text-slate-700 dark:text-slate-300">Rp {{ formatNumber(day.revenue) }}</td>
                    <td class="px-5 py-2.5 text-center">
                      <span class="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-full text-xs font-bold">{{ day.transactions }}</span>
                    </td>
                    <td class="px-5 py-2.5 text-right font-bold text-green-600 dark:text-green-400">Rp {{ formatNumber(day.profit) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Recent Transactions Table -->
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div class="p-5 border-b border-slate-100 dark:border-slate-800">
              <h3 class="font-bold text-slate-800 dark:text-white">Transaksi Terbaru</h3>
            </div>
            <div class="overflow-x-auto flex-1 h-[300px] overflow-y-auto no-scrollbar">
              <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead class="bg-slate-50/50 dark:bg-slate-800/20 text-xs font-bold text-slate-500 sticky top-0">
                  <tr>
                    <th class="px-5 py-3">No. Invoice</th>
                    <th class="px-5 py-3">Kasir</th>
                    <th class="px-5 py-3 text-right">Total</th>
                    <th class="px-5 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/50">
                  <tr v-if="recentTransactions.length === 0">
                    <td colspan="4" class="px-5 py-8 text-center text-slate-400">Belum ada transaksi</td>
                  </tr>
                  <tr v-else v-for="(trx, index) in recentTransactions" :key="index" class="hover:bg-slate-50/50 transition-colors">
                    <td class="px-5 py-3 font-semibold text-slate-800">
                      <div>{{ trx.invoiceNumber }}</div>
                      <div class="text-[10px] text-slate-400 font-normal">{{ trx.time }}</div>
                    </td>
                    <td class="px-5 py-3 text-slate-600">{{ trx.cashier }}</td>
                    <td class="px-5 py-3 text-right font-bold text-slate-700">Rp {{ formatNumber(trx.total) }}</td>
                    <td class="px-5 py-3 text-center">
                      <span class="px-2 py-1 rounded text-[10px] font-bold text-green-600 bg-green-100">{{ trx.status }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { 
  Calendar, ChevronDown, Download, ShoppingCart, 
  Receipt, LineChart, BarChart2, ArrowUp 
} from 'lucide-vue-next'
import { Line, Doughnut } from 'vue-chartjs'
import { 
  Chart as ChartJS, Title, Tooltip, Legend, LineElement, PointElement, 
  CategoryScale, LinearScale, ArcElement 
} from 'chart.js'
import axios from 'axios'

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, ArcElement)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const isLoading = ref(false)

// Dates
const today = new Date()
const thirtyDaysAgo = new Date(today)
thirtyDaysAgo.setDate(today.getDate() - 30)

const startDate = ref(thirtyDaysAgo.toISOString().split('T')[0])
const endDate = ref(today.toISOString().split('T')[0])

// State
const metrics = ref({ revenue: 0, transactions: 0, profit: 0, average: 0 })
const bestSellers = ref([])
const paymentMethods = ref([])
const categoryMethods = ref([])
const dailySummary = ref([])
const recentTransactions = ref([])
const trendData = ref([])

const getHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
})

const formatNumber = (num) => {
  return new Intl.NumberFormat('id-ID').format(num || 0)
}

const formatNumberCompact = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'Jt'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'Rb'
  return num
}

const CHART_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#f97316']
const getChartColor = (index) => CHART_COLORS[index % CHART_COLORS.length]

const fetchData = async () => {
  isLoading.value = true
  try {
    const response = await axios.get(`${API_URL}/reports/dashboard-stats`, {
      params: { startDate: startDate.value, endDate: endDate.value },
      ...getHeaders()
    })
    
    const d = response.data.data
    metrics.value = d.metrics || { revenue: 0, transactions: 0, profit: 0, average: 0 }
    bestSellers.value = d.bestSellers || []
    paymentMethods.value = d.paymentChart || []
    categoryMethods.value = d.categoryChart || []
    dailySummary.value = d.dailySummary || []
    recentTransactions.value = d.recentTransactions || []
    trendData.value = d.trend || []

  } catch (error) {
    console.error('Failed to fetch reports:', error)
  } finally {
    isLoading.value = false
  }
}

const exportData = () => {
  if (dailySummary.value.length === 0) return alert('Tidak ada data untuk diekspor')
  
  let csv = 'Laporan Penjualan KasirZet\n'
  csv += `Periode: ${startDate.value} hingga ${endDate.value}\n\n`
  
  csv += 'Ringkasan Metrik\n'
  csv += `Total Penjualan,Rp ${metrics.value.revenue}\n`
  csv += `Total Transaksi,${metrics.value.transactions}\n`
  csv += `Total Profit,Rp ${metrics.value.profit}\n`
  csv += `Rata-rata/Trx,Rp ${metrics.value.average}\n\n`
  
  csv += 'Ringkasan Harian\n'
  csv += 'Tanggal,Penjualan,Transaksi,Profit\n'
  activeDailySummary.value.forEach(d => {
    csv += `${d.date},${d.revenue},${d.transactions},${d.profit}\n`
  })
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.setAttribute('download', `Laporan_KasirZet_${startDate.value}_${endDate.value}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

onMounted(() => {
  fetchData()
})

// Computed Charts
const activeDailySummary = computed(() => {
  return dailySummary.value.filter(day => day.transactions > 0)
})

const lineChartData = computed(() => {
  return {
    labels: trendData.value.map(t => t.day),
    datasets: [
      {
        label: 'Penjualan',
        backgroundColor: '#3b82f6',
        borderColor: '#3b82f6',
        data: trendData.value.map(t => t.total),
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#3b82f6',
        pointBorderWidth: 2
      }
    ]
  }
})

const paymentChartData = computed(() => {
  return {
    labels: paymentMethods.value.map(p => p.label),
    datasets: [{
      data: paymentMethods.value.map(p => p.value),
      backgroundColor: paymentMethods.value.map((_, i) => getChartColor(i)),
      borderWidth: 0,
      cutout: '70%'
    }]
  }
})

const categoryChartDataObj = computed(() => {
  return {
    labels: categoryMethods.value.map(c => c.label),
    datasets: [{
      data: categoryMethods.value.map(c => c.value),
      backgroundColor: categoryMethods.value.map((_, i) => getChartColor(i)),
      borderWidth: 0,
      cutout: '70%'
    }]
  }
})

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#1e293b', padding: 10 }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: (value) => formatNumberCompact(value),
        color: '#94a3b8',
        font: { size: 11 }
      },
      grid: { color: '#f1f5f9', drawBorder: false }
    },
    x: {
      grid: { display: false, drawBorder: false },
      ticks: { color: '#94a3b8', font: { size: 11 } }
    }
  }
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1e293b',
      callbacks: {
        label: function(context) {
          const raw = context.raw;
          return ' Rp ' + formatNumber(raw);
        }
      }
    }
  }
}

</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
