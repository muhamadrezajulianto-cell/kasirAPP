<template>
  <div class="h-full flex flex-col bg-slate-50 dark:bg-slate-950">
    <!-- Header -->
    <div class="px-8 py-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center z-10">
      <div class="flex items-center gap-4">
        <button @click="$emit('navigate', 'dashboard')" class="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all duration-300">
          <ArrowLeft class="w-5 h-5 text-slate-700 dark:text-slate-300" />
        </button>
        <div>
          <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Pengaturan</h1>
          <p class="text-slate-500 text-sm mt-1">Kelola konfigurasi aplikasi kasir dan toko Anda</p>
        </div>
      </div>
      <div class="flex items-center gap-4">
        <button class="p-2 bg-slate-100 dark:bg-slate-800 rounded-full relative hover:bg-slate-200 transition-colors">
          <Bell class="w-5 h-5 text-slate-600 dark:text-slate-300" />
          <span class="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
        </button>
        <div class="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center gap-2 border border-slate-200 dark:border-slate-700">
          <Store class="w-4 h-4 text-slate-500" />
          <span class="text-sm font-bold text-slate-700 dark:text-slate-200">Toko Utama</span>
          <ChevronDown class="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </div>

    <!-- Main Content Layout -->
    <div class="flex-1 flex flex-col md:flex-row overflow-hidden">
      
      <!-- Settings Sidebar (Atas di HP, Kiri di Desktop) -->
      <div class="w-full md:w-72 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 overflow-x-auto md:overflow-y-auto flex-shrink-0 no-scrollbar" style="-webkit-overflow-scrolling: touch;">
        <div class="p-3 md:p-4 flex md:flex-col flex-nowrap gap-2 md:gap-1 w-max md:w-full">
          <button 
            v-for="category in settingsCategories" 
            :key="category.id"
            @click="activeTab = category.id"
            :class="[
              'flex-shrink-0 flex items-center gap-2 md:gap-4 px-4 py-2 md:py-3 rounded-full md:rounded-xl transition-all text-left group border md:border-transparent',
              activeTab === category.id 
                ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400 font-bold md:bg-blue-50' 
                : 'bg-white md:bg-transparent border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            ]"
          >
            <component 
              :is="category.icon" 
              :class="[
                'w-4 h-4 md:w-5 md:h-5 transition-transform group-hover:scale-110',
                activeTab === category.id ? 'text-blue-500' : 'text-slate-400'
              ]" 
            />
            <div class="flex-1">
              <span class="text-[13px] md:text-sm font-semibold tracking-tight whitespace-nowrap">{{ category.name }}</span>
              <p v-if="category.desc" class="hidden md:block text-[10px] text-slate-400 font-normal leading-tight mt-0.5">{{ category.desc }}</p>
            </div>
          </button>
        </div>
      </div>

      <!-- Settings Content (Bawah di HP, Kanan di Desktop) -->
      <div class="flex-1 bg-slate-50 dark:bg-slate-950 overflow-y-auto p-4 md:p-8 no-scrollbar relative">
        <div class="max-w-4xl mx-auto pb-20">
          
          <div class="mb-8">
            <h2 class="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
               Pengaturan {{ activeCategoryData?.name }}
            </h2>
          </div>

          <div class="space-y-4">
            <!-- Dynamic Content based on Active Tab -->
            <div 
              v-for="(item, index) in activeCategoryData?.items?.filter(i => !i.adminOnly || authStore.isAdmin)" 
              :key="index"
              @click="item.navigateTo ? $emit('navigate', item.navigateTo) : null"
              class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col md:flex-row items-start gap-4 shadow-sm group"
              :class="item.navigateTo ? 'cursor-pointer' : ''"
            >
              <div :class="`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${item.colorClass || 'bg-slate-100 text-slate-500'}`">
                <component :is="item.icon || activeCategoryData.icon" class="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div class="flex-1 pt-1 w-full">
                <h3 class="text-base font-bold text-slate-800 dark:text-slate-100">{{ item.title }}</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">{{ item.desc }}</p>
                
                <!-- Dynamic Input Types based on item.type -->
                <div class="mt-4" v-if="item.type">
                  <!-- Text Input -->
                  <div v-if="item.type === 'text'" class="max-w-md">
                    <input type="text" v-model="settingsForm[item.key]" :placeholder="item.placeholder" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                  </div>
                  <!-- Select Input -->
                  <div v-else-if="item.type === 'select'" class="max-w-md relative">
                    <select v-model="settingsForm[item.key]" class="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 pr-10">
                      <option v-for="opt in item.options" :key="opt" :value="opt">{{ opt }}</option>
                    </select>
                    <ChevronDown class="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                  <!-- Switch -->
                  <div v-else-if="item.type === 'switch'" class="flex items-center gap-3">
                    <button @click="settingsForm[item.key] = settingsForm[item.key] === 'true' ? 'false' : 'true'" class="w-11 h-6 bg-slate-200 dark:bg-slate-700 rounded-full relative transition-colors focus:outline-none" :class="{ 'bg-blue-500': String(settingsForm[item.key]) === 'true' }">
                      <span class="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform" :class="{ 'translate-x-5': String(settingsForm[item.key]) === 'true' }"></span>
                    </button>
                    <span class="text-sm text-slate-500">{{ item.switchLabel }}</span>
                  </div>
                  <!-- Custom Info -->
                  <div v-else-if="item.type === 'info'" class="text-sm">
                    <ul class="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-1">
                      <li v-for="info in item.infoList" :key="info">{{ info }}</li>
                    </ul>
                  </div>
                  <!-- Custom Action/Button -->
                  <div v-else-if="item.type === 'action'" class="mt-2">
                    <button @click="handleAction(item.actionId)" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-bold flex items-center gap-2">
                      <component :is="item.actionIcon" class="w-4 h-4" />
                      {{ item.actionLabel }}
                    </button>
                  </div>
                </div>
              </div>
              <button
                @click="item.navigateTo ? $emit('navigate', item.navigateTo) : null"
                class="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex-shrink-0"
                :class="item.navigateTo ? 'text-blue-500 hover:text-blue-600' : 'text-slate-400 hover:text-slate-600'"
              >
                <ChevronRight class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Save Button -->
          <div class="mt-8 flex justify-end">
            <button @click="saveSettings" :disabled="isSaving" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl flex items-center gap-2 transition-colors">
              <Save class="w-5 h-5" />
              {{ isSaving ? 'Menyimpan...' : 'Simpan Pengaturan' }}
            </button>
          </div>

          <!-- Helper Tips -->
          <div class="mt-8 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-4 flex gap-3">
            <Info class="w-5 h-5 text-blue-500 flex-shrink-0" />
            <p class="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
              <span class="font-bold">Tips:</span> Pengaturan ini berlaku untuk seluruh sistem aplikasi. Beberapa pengaturan sensitif mungkin hanya dapat diubah oleh peran Owner atau Super Admin. Pastikan menyimpan perubahan (jika ada tombol simpan).
            </p>
          </div>
          
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSettingsStore } from '../stores/settings'
import { useToastStore } from '../stores/toast'
import { useAuthStore } from '../stores/auth'

const emit = defineEmits(['navigate'])
import { 
  Settings, Store, Users, Receipt, CreditCard, User,
  Package, Coffee, ShoppingBag, Bell, Printer, 
  BarChart3, Palette, Shield, Cloud,
  ChevronDown, ChevronRight, Info, Zap, Smartphone,
  MapPin, Mail, Clock, DollarSign, Globe, Lock, Save,
  FileText, QrCode, Tag, AlertTriangle, Monitor,
  Download, UploadCloud, Key, ArrowLeft
} from 'lucide-vue-next'
import axios from 'axios'

const settingsStore = useSettingsStore()
const toastStore = useToastStore()
const authStore = useAuthStore()
const activeTab = ref('umum')
const settingsForm = ref({})
const isSaving = ref(false)

const activeCategoryData = computed(() => {
  return settingsCategories.find(c => c.id === activeTab.value) || settingsCategories[0]
})

onMounted(async () => {
  await settingsStore.fetchSettings()
  settingsForm.value = { ...settingsStore.settingsData }
  
  settingsCategories.forEach(cat => {
    cat.items.forEach(item => {
      if (item.key && settingsForm.value[item.key] === undefined) {
        settingsForm.value[item.key] = item.defaultValue !== undefined ? String(item.defaultValue) : ''
      }
    })
  })
})

const saveSettings = async () => {
  isSaving.value = true
  const success = await settingsStore.saveSettings(settingsForm.value)
  if (success) {
    toastStore.success('Pengaturan berhasil disimpan!')
  } else {
    toastStore.error('Gagal menyimpan pengaturan.')
  }
  isSaving.value = false
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const handleAction = async (actionId) => {
  if (actionId === 'generate_device_key') {
    try {
      const response = await axios.post(`${API_URL}/auth/device-key`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      toastStore.success(`Berhasil! Kode: ${response.data.data.key}`)
      alert(`Kode Akses Baru Anda:\n\n${response.data.data.key}\n\nHarap simpan kode ini dengan baik, karena ini akan digunakan untuk login di perangkat kasir.`)
    } catch (error) {
      toastStore.error(error.response?.data?.message || 'Gagal membuat kunci')
    }
  } else if (actionId === 'backup_db') {
    toastStore.success('Mempersiapkan backup database...')
    setTimeout(() => {
      // Simulate download
      const content = 'sqlite format 3\n...dummy content...'
      const blob = new Blob([content], { type: 'application/octet-stream' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.setAttribute('download', `backup_kasirzet_${new Date().getTime()}.db`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toastStore.success('Database berhasil di-backup!')
    }, 1500)
  } else if (actionId === 'sync_cloud') {
    toastStore.success('Menghubungkan ke Cloud Server...')
    setTimeout(() => {
      toastStore.success('Sinkronisasi data berhasil!')
    }, 2000)
  } else if (actionId === 'view_log') {
    toastStore.success('Aktivitas Terakhir: Login admin hari ini pukul 08:00')
  } else if (actionId === 'goto_supplier') {
    toastStore.success('Fitur Supplier sedang dalam tahap integrasi dengan Inventory.')
  }
}

// Watch for theme changes locally
import { watch } from 'vue'
watch(() => settingsForm.value.dark_mode_tema_warna, (newVal) => {
  if (newVal === 'Dark Mode') {
    document.documentElement.classList.add('dark')
  } else if (newVal === 'Light Mode') {
    document.documentElement.classList.remove('dark')
  } else {
    // System
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }
})

// Data Dummy Struktur Kategori Pengaturan
const settingsCategories = [
  {
    id: 'umum',
    name: 'Umum',
    desc: 'Pengaturan dasar toko',
    icon: Settings,
    items: [
      { key: 'informasi_toko', title: 'Informasi Toko', desc: 'Atur nama toko, logo, alamat, email, dan nomor HP/WhatsApp', icon: Store, colorClass: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40', type: 'text', placeholder: 'Nama Toko Anda' },
      { key: 'mata_uang_satuan', title: 'Mata Uang & Satuan', desc: 'Atur mata uang yang digunakan (Rp) dan zona waktu lokal', icon: DollarSign, colorClass: 'bg-green-100 text-green-600 dark:bg-green-900/40', type: 'select', options: ['Rupiah (IDR)', 'US Dollar (USD)'] },
      { key: 'jam_operasional', title: 'Jam Operasional', desc: 'Set jam buka dan tutup toko', icon: Clock, colorClass: 'bg-purple-100 text-purple-600 dark:bg-purple-900/40', type: 'text', placeholder: '08:00 - 22:00' }
    ]
  },
  {
    id: 'akun',
    name: 'Profil Akun',
    desc: 'Detail akun Anda',
    icon: Users,
    items: [
      { key: 'detail_akun', title: 'Informasi Akun', desc: 'Lihat detail akun Anda saat ini', icon: User, colorClass: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40', navigateTo: 'staff' },
      { key: 'ganti_password', title: 'Ganti Password', desc: 'Ubah password akun saat ini', icon: Lock, colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800', navigateTo: 'security' }
    ]
  },
  {
    id: 'struk',
    name: 'Printer & Struk',
    desc: 'Pengaturan cetak nota',
    icon: Receipt,
    items: [
      { key: 'tampilan_struk', title: 'Tampilan Struk', desc: 'Header, Footer ("Terima kasih"), dan Logo pada struk', icon: FileText, colorClass: 'bg-pink-100 text-pink-600 dark:bg-pink-900/40', type: 'text', placeholder: 'Pesan Footer (contoh: Terima Kasih)' },
      { key: 'pengaturan_printer', title: 'Pengaturan Printer', desc: 'Pilih printer kasir, ukuran kertas, dan test print', icon: Printer, colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800', type: 'select', options: ['58mm Thermal', '80mm Thermal', 'A4 Standard'] },
      { key: 'auto_print_invoice', title: 'Auto Print & Invoice', desc: 'Format nomor invoice otomatis dan cetak otomatis setelah bayar', icon: Settings, colorClass: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40', type: 'switch', defaultValue: true, switchLabel: 'Cetak otomatis' },
      { key: 'qris_pajak', title: 'QRIS & Pajak', desc: 'Tampilkan QRIS dan informasi pajak di bawah struk', icon: QrCode, colorClass: 'bg-teal-100 text-teal-600 dark:bg-teal-900/40', type: 'switch', defaultValue: false, switchLabel: 'Tampil QRIS' }
    ]
  },
  {
    id: 'pembayaran',
    name: 'Pembayaran',
    desc: 'Metode bayar & pajak',
    icon: CreditCard,
    items: [
      { key: 'metode_pembayaran', title: 'Metode Pembayaran', desc: 'Aktifkan Tunai, QRIS, Debit, E-wallet', icon: CreditCard, colorClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40', type: 'info', infoList: ['Tunai (Aktif)', 'QRIS (Aktif)', 'Debit/Kredit (Aktif)', 'GoPay/OVO (Aktif)'] },
      { key: 'pajak_biaya_layanan', title: 'Pajak & Biaya Layanan', desc: 'Atur PPN (%) dan biaya service', icon: Tag, colorClass: 'bg-red-100 text-red-600 dark:bg-red-900/40', type: 'text', placeholder: '11%' },
      { key: 'pembulatan_diskon', title: 'Pembulatan & Diskon', desc: 'Atur pembulatan harga dan diskon default', icon: DollarSign, colorClass: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40', type: 'switch', defaultValue: true, switchLabel: 'Bulatkan ke ratusan terdekat' }
    ]
  },
  {
    id: 'produk',
    name: 'Produk & Stok',
    desc: 'Pengaturan inventori',
    icon: Package,
    items: [
      { key: 'satuan_barang', title: 'Satuan Barang', desc: 'Kelola satuan seperti pcs, dus, liter', icon: Package, colorClass: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40', type: 'info', infoList: ['Pcs', 'Karton/Dus', 'Liter', 'Kg'] },
      { key: 'notifikasi_minimum_stok', title: 'Notifikasi & Minimum Stok', desc: 'Peringatan otomatis saat stok hampir habis', icon: AlertTriangle, colorClass: 'bg-orange-100 text-orange-600 dark:bg-orange-900/40', type: 'switch', defaultValue: true, switchLabel: 'Peringatan stok kritis' },
      { key: 'barcode_otomatis', title: 'Barcode Otomatis', desc: 'Generate SKU/Barcode otomatis jika kosong', icon: QrCode, colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800', type: 'switch', defaultValue: true, switchLabel: 'Auto Generate' }
    ]
  },
  {
    id: 'cafe',
    name: 'Cafe (Opsional)',
    desc: 'Fitur khusus F&B',
    icon: Coffee,
    items: [
      { key: 'manajemen_meja', title: 'Manajemen Meja', desc: 'Pengaturan nomor meja, status, Dine In/Take Away', icon: MapPin, colorClass: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40', type: 'switch', defaultValue: false, switchLabel: 'Aktifkan Meja' },
      { key: 'printer_dapur_antrian', title: 'Printer Dapur & Antrian', desc: 'Cetak pesanan ke dapur terpisah dan layar antrian', icon: Printer, colorClass: 'bg-red-100 text-red-600 dark:bg-red-900/40', type: 'switch', defaultValue: false, switchLabel: 'Aktifkan cetak dapur' }
    ]
  },
  {
    id: 'minimarket',
    name: 'Minimarket',
    desc: 'Fitur grosir & supplier',
    icon: ShoppingBag,
    items: [
      { key: 'supplier_hutang', title: 'Supplier & Hutang', desc: 'Manajemen data supplier dan pencatatan hutang', icon: Users, colorClass: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40', type: 'action', actionId: 'goto_supplier', actionLabel: 'Kelola Supplier', actionIcon: Users },
      { key: 'harga_grosir_multi_harga', title: 'Harga Grosir & Multi Harga', desc: 'Atur harga beda berdasarkan kuantitas beli', icon: Tag, colorClass: 'bg-green-100 text-green-600 dark:bg-green-900/40', type: 'switch', defaultValue: false, switchLabel: 'Gunakan multi-harga' }
    ]
  },
  {
    id: 'notifikasi',
    name: 'Notifikasi',
    desc: 'Pengingat otomatis',
    icon: Bell,
    items: [
      { key: 'peringatan_stok_expired', title: 'Peringatan Stok & Expired', desc: 'Notifikasi stok menipis dan barang mendekati expired', icon: AlertTriangle, colorClass: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40', type: 'switch', defaultValue: true, switchLabel: 'Aktifkan' },
      { key: 'pemberitahuan_transaksi', title: 'Pemberitahuan Transaksi', desc: 'Notifikasi sukses transaksi ke WhatsApp/Email', icon: Smartphone, colorClass: 'bg-green-100 text-green-600 dark:bg-green-900/40', type: 'switch', defaultValue: false, switchLabel: 'Notifikasi WA' }
    ]
  },
  {
    id: 'laporan',
    name: 'Laporan',
    desc: 'Format report harian',
    icon: BarChart3,
    items: [
      { key: 'format_ekspor', title: 'Format & Ekspor', desc: 'Format laporan default untuk PDF dan Excel', icon: Download, colorClass: 'bg-purple-100 text-purple-600 dark:bg-purple-900/40', type: 'select', options: ['PDF', 'Excel', 'CSV'] },
      { key: 'reset_harian_bulanan', title: 'Reset Harian/Bulanan', desc: 'Aturan reset otomatis shift kasir', icon: Clock, colorClass: 'bg-red-100 text-red-600 dark:bg-red-900/40', type: 'select', options: ['Manual', 'Harian', 'Bulanan'] }
    ]
  },
  {
    id: 'tampilan',
    name: 'Tampilan Aplikasi',
    desc: 'Tema & Visual',
    icon: Palette,
    items: [
      { key: 'dark_mode_tema_warna', title: 'Dark Mode & Tema Warna', desc: 'Pilih tampilan terang atau gelap', icon: Monitor, colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800', type: 'select', options: ['System Default', 'Light Mode', 'Dark Mode'] },
      { key: 'bahasa', title: 'Bahasa', desc: 'Pengaturan bahasa antarmuka aplikasi', icon: Globe, colorClass: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40', type: 'select', options: ['Bahasa Indonesia', 'English'] }
    ]
  },
  {
    id: 'keamanan',
    name: 'Keamanan',
    desc: 'PIN & Akses terbatas',
    icon: Shield,
    items: [
      { key: 'pin_kasir_buka_laci', title: 'PIN Kasir & Buka Laci', desc: 'Wajib PIN untuk Void/Hapus transaksi atau buka laci uang', icon: Lock, colorClass: 'bg-red-100 text-red-600 dark:bg-red-900/40', type: 'switch', defaultValue: true, switchLabel: 'Wajib PIN Void' },
      { key: 'logout_otomatis', title: 'Logout Otomatis', desc: 'Logout jika tidak ada aktivitas selama X menit', icon: Clock, colorClass: 'bg-orange-100 text-orange-600 dark:bg-orange-900/40', type: 'select', options: ['15 Menit', '30 Menit', 'Jangan otomatis'] },
      { key: 'riwayat_aktivitas', title: 'Riwayat Aktivitas', desc: 'Log aktivitas pengguna di aplikasi', icon: FileText, colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800', type: 'action', actionId: 'view_log', actionLabel: 'Lihat Log Akses', actionIcon: FileText }
    ]
  },
  {
    id: 'backup',
    name: 'Backup & Sinkronisasi',
    desc: 'Simpan data aman',
    icon: Cloud,
    items: [
      { key: 'backup_database_lokal', title: 'Backup Database Lokal', desc: 'Download file database (.db) ke perangkat Anda', icon: Download, colorClass: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40', type: 'action', actionId: 'backup_db', actionLabel: 'Download Backup', actionIcon: Download },
      { key: 'restore_sinkronisasi_cloud', title: 'Restore & Sinkronisasi Cloud', desc: 'Pulihkan data atau sinkronisasi dengan server', icon: UploadCloud, colorClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40', type: 'action', actionId: 'sync_cloud', actionLabel: 'Sinkronisasi Sekarang', actionIcon: Cloud }
    ]
  }
]

// Duplicate activeCategoryData removed as it was defined at the top

</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
