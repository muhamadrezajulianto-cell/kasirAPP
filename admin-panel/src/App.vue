<template>
  <Toast />
  <!-- cPanel Auth Overlay -->
  <div v-if="!isAuthenticated" class="h-screen flex items-center justify-center bg-slate-950 font-sans p-4">
    <div class="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full max-w-sm shadow-2xl">
      <div class="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/20">
        <ShieldAlert class="w-8 h-8 text-white" />
      </div>
      <h2 class="text-xl font-black text-white text-center mb-1">Akses Terbatas</h2>
      <p class="text-sm text-slate-400 text-center mb-8">Masukkan Master Key Super Admin</p>
      
      <form @submit.prevent="verifyAuthKey">
        <div class="space-y-4">
          <input 
            v-model="inputKey" 
            type="password" 
            placeholder="Super Admin Key" 
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-center font-mono tracking-widest"
            required
          />
          <button type="submit" class="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl transition-colors">
            Masuk cPanel
          </button>
        </div>
      </form>
    </div>
  </div>

  <div v-else class="h-screen flex bg-slate-900 text-slate-100 font-sans overflow-hidden">
    <!-- Sidebar Super Admin -->
    <aside class="w-64 bg-slate-950 border-r border-slate-800 flex flex-col">
      <div class="h-20 flex items-center px-6 border-b border-slate-800 gap-3">
        <div class="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Server class="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 class="font-black text-lg tracking-tight">Super<span class="text-indigo-400">Panel</span></h1>
          <p class="text-[10px] text-slate-500 uppercase tracking-widest font-bold">KasirZet SaaS</p>
        </div>
      </div>
      
      <div class="p-4 flex-1">
        <p class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 px-2">Management</p>
        <button class="w-full flex items-center gap-3 px-4 py-3 bg-indigo-500/10 text-indigo-400 rounded-xl font-bold">
          <Building2 class="w-5 h-5" />
          Klien & Toko
        </button>
      </div>

      <div class="p-6 border-t border-slate-800">
        <button @click="logout" class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-bold transition-colors">
          <LogOut class="w-4 h-4" />
          Keluar (Logout)
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col h-screen relative">
      <!-- Header -->
      <header class="h-20 px-8 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-md">
        <div>
          <h2 class="text-xl font-black text-white">Daftar Klien (Toko)</h2>
          <p class="text-sm text-slate-400 mt-1">Kelola database toko dan generate Device Key</p>
        </div>
        <button @click="showAddModal = true" class="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-indigo-500/20 text-sm">
          <Plus class="w-4 h-4" />
          Toko Baru
        </button>
      </header>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-8 no-scrollbar">
        
        <div v-if="loading" class="flex justify-center py-20">
          <div class="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>

        <div v-else class="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <!-- Store Card -->
          <div v-for="outlet in outlets" :key="outlet.id" class="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden flex flex-col shadow-xl">
            <!-- Card Header -->
            <div class="p-6 border-b border-slate-700 flex justify-between items-start">
              <div class="flex gap-4">
                <div class="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-inner">
                  <Store class="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 class="text-lg font-black text-white">{{ outlet.name }}</h3>
                  <div class="flex items-center gap-2 text-sm text-slate-400 mt-1">
                    <MapPin class="w-3.5 h-3.5" />
                    {{ outlet.address || 'Alamat belum diatur' }}
                  </div>
                  <div class="flex items-center gap-2 text-sm text-slate-400 mt-0.5">
                    <Phone class="w-3.5 h-3.5" />
                    {{ outlet.phone || '-' }}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="px-3 py-1 bg-slate-900 text-slate-300 rounded-lg text-xs font-bold border border-slate-700">
                  ID: {{ outlet.id.substring(0, 8) }}...
                </span>
                <button @click="confirmDeleteOutlet(outlet)" class="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Hapus Toko">
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Card Body: Users & Keys -->
            <div class="p-6 flex-1 flex flex-col gap-6 bg-slate-800/50">
              
              <!-- Users Info -->
              <div>
                <h4 class="text-xs font-black uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                  <User class="w-4 h-4" /> Pengguna Terdaftar ({{ outlet.users?.length || 0 }})
                </h4>
                <div v-if="outlet.users?.length === 0" class="text-sm text-slate-500 italic py-2 text-center bg-slate-900/50 rounded-xl border border-dashed border-slate-700">
                  Belum ada user — bagikan Key agar klien bisa mendaftar
                </div>
                <div v-else class="space-y-2">
                  <div v-for="u in outlet.users" :key="u.email" class="bg-slate-900 rounded-xl p-3 flex items-center gap-3 border border-slate-700">
                    <div class="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
                      :class="u.role === 'ADMIN' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'">
                      {{ u.name[0]?.toUpperCase() }}
                    </div>
                    <div class="flex-1">
                      <p class="font-bold text-sm text-white">{{ u.name }}</p>
                      <p class="text-xs text-slate-400">{{ u.email }}</p>
                    </div>
                    <span class="text-[10px] px-2 py-1 rounded font-black tracking-widest"
                      :class="u.role === 'ADMIN' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'">{{ u.role }}</span>
                  </div>
                </div>
              </div>

              <!-- Device Keys -->
              <div>
                <div class="flex justify-between items-center mb-3">
                  <h4 class="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Key class="w-4 h-4" /> Device Keys
                  </h4>
                  <button @click="generateKey(outlet.id)" :disabled="generatingKey === outlet.id" class="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 disabled:opacity-50">
                    <Zap class="w-3 h-3" /> {{ generatingKey === outlet.id ? 'Membuat...' : 'Buat Key' }}
                  </button>
                </div>
                
                <div v-if="outlet.deviceKeys.length === 0" class="text-sm text-slate-500 italic py-2 text-center bg-slate-900/50 rounded-xl border border-dashed border-slate-700">
                  Belum ada key
                </div>
                
                <div v-else class="space-y-2 max-h-[260px] overflow-y-auto no-scrollbar pr-1">
                  <div v-for="key in outlet.deviceKeys" :key="key.id" class="flex items-center justify-between bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-700">
                    <div class="flex items-center gap-3">
                      <span class="font-mono font-bold text-sm text-emerald-400 tracking-wider">{{ key.key }}</span>
                      <span v-if="key.isUsed" class="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px] font-bold border border-slate-700 flex items-center gap-1">
                        <MonitorSmartphone class="w-3 h-3" /> Terpakai
                      </span>
                      <span v-else class="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[10px] font-bold border border-emerald-500/20">
                        Siap Pakai
                      </span>
                    </div>
                    <div class="flex items-center gap-1">
                      <button @click="copyToClipboard(key.key)" class="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors" title="Copy">
                        <Copy class="w-4 h-4" />
                      </button>
                      <button @click="handleDeleteKey(key.id)" class="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-500/10 rounded-lg transition-colors" title="Hapus Key">
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
            </div>
          </div>
          
        </div>
      </div>
    </main>

    <!-- Add Outlet Modal -->
    <Transition name="modal-fade">
      <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showAddModal = false"></div>
        <div class="relative bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg border border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
          
          <div class="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950">
            <div>
              <h2 class="text-xl font-black text-white">Daftarkan Toko Baru</h2>
              <p class="text-sm text-slate-400 mt-1">Buat database terpisah untuk klien baru</p>
            </div>
            <button @click="showAddModal = false" class="p-2 text-slate-500 hover:text-slate-300">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-6">
            <div v-if="formError" class="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-bold">
              {{ formError }}
            </div>

            <div class="space-y-4">
              <h3 class="text-sm font-black text-indigo-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <Store class="w-4 h-4" /> Informasi Toko (Outlet)
              </h3>
              
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-400">Nama Toko *</label>
                <input v-model="form.outletName" type="text" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="Misal: Toko Baju Sejahtera" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-400">Alamat</label>
                <input v-model="form.address" type="text" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="Alamat lengkap" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold text-slate-400">Telepon</label>
                <input v-model="form.phone" type="text" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="08xxxxxxxxxx" />
              </div>
            </div>

            <!-- Info Box -->
            <div class="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex gap-3">
              <Key class="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <p class="text-xs text-indigo-300 leading-relaxed">
                Setelah toko dibuat, klik <strong>"Buat Key"</strong> di kartu toko untuk mendapatkan <strong>Device Key</strong>. Bagikan key tersebut ke klien. Klien akan mendaftar sendiri (email + password) saat login pertama kali menggunakan key tersebut.
              </p>
            </div>

          </div>

          <div class="p-6 border-t border-slate-800 bg-slate-950 flex gap-3">
            <button @click="showAddModal = false" class="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors">Batal</button>
            <button @click="submitOutlet" :disabled="creating" class="flex-1 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
              <span v-if="creating" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              {{ creating ? 'Memproses...' : 'Daftarkan Toko' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Server, Building2, LogOut, Plus, Store, MapPin, Phone, User, Key, Zap, Copy, X, MonitorSmartphone, ShieldAlert, Trash2 } from 'lucide-vue-next'
import { useToastStore } from './stores/toast'
import Toast from './components/Toast.vue'

const toast = useToastStore()
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Auth State
const isAuthenticated = ref(false)
const inputKey = ref('')
const savedKey = ref(localStorage.getItem('super_admin_key') || '')

const outlets = ref([])
const loading = ref(true)
const showAddModal = ref(false)
const creating = ref(false)
const generatingKey = ref(null)
const formError = ref('')
const deleteOutletTarget = ref(null)

const form = ref({
  outletName: '',
  address: '',
  phone: ''
})

const getHeaders = () => {
  return { headers: { 'x-super-admin-key': savedKey.value } }
}

const verifyAuthKey = () => {
  savedKey.value = inputKey.value
  localStorage.setItem('super_admin_key', inputKey.value)
  isAuthenticated.value = true
  fetchOutlets()
}

const logout = () => {
  localStorage.removeItem('super_admin_key')
  isAuthenticated.value = false
  inputKey.value = ''
  toast.success('Berhasil logout dari cPanel')
}

const fetchOutlets = async () => {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/cpanel/outlets`, getHeaders())
    outlets.value = res.data.data
  } catch (err) {
    console.error(err)
    if (err.response?.status === 403) {
      toast.error('Master Key salah atau kedaluwarsa')
      isAuthenticated.value = false
      localStorage.removeItem('super_admin_key')
      inputKey.value = ''
    } else {
      toast.error('Gagal mengambil data toko')
    }
  } finally {
    loading.value = false
  }
}

const submitOutlet = async () => {
  formError.value = ''
  if (!form.value.outletName) {
    formError.value = 'Nama Toko wajib diisi'
    return
  }

  creating.value = true
  try {
    await axios.post(`${API_URL}/cpanel/outlets`, form.value, getHeaders())
    toast.success('Toko berhasil didaftarkan! Sekarang buat Key untuk klien.')
    showAddModal.value = false
    form.value = { outletName: '', address: '', phone: '' }
    await fetchOutlets()
  } catch (err) {
    formError.value = err.response?.data?.message || 'Terjadi kesalahan pada server'
  } finally {
    creating.value = false
  }
}

const generateKey = async (outletId) => {
  generatingKey.value = outletId
  try {
    const res = await axios.post(`${API_URL}/cpanel/device-key`, { outletId }, getHeaders())
    toast.success(`Berhasil membuat Key: ${res.data.data.key}`)
    await fetchOutlets()
  } catch (err) {
    toast.error('Gagal membuat kunci perangkat')
  } finally {
    generatingKey.value = null
  }
}

const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text)
  toast.success('Kode berhasil disalin!')
}

const handleDeleteKey = async (keyId) => {
  if (!confirm('Hapus Device Key ini?')) return
  try {
    await axios.delete(`${API_URL}/cpanel/device-key/${keyId}`, getHeaders())
    toast.success('Device Key berhasil dihapus')
    await fetchOutlets()
  } catch (err) {
    const errMsg = err.response?.data?.message || err.message || 'Gagal menghapus key';
    toast.error(errMsg);
    alert('DEBUG ERROR (Key): ' + errMsg);
    console.error('Delete Key Error:', err.response?.data || err);
  }
}

const confirmDeleteOutlet = (outlet) => {
  // Confirmation for outlet deletion
  if (!confirm(`HAPUS TOKO "${outlet.name}" beserta SEMUA datanya (produk, transaksi, user)? Tindakan ini tidak bisa dibatalkan!`)) return
  handleDeleteOutlet(outlet.id)
}

const handleDeleteOutlet = async (outletId) => {
  try {
    await axios.delete(`${API_URL}/cpanel/outlets/${outletId}`, getHeaders())
    toast.success('Toko berhasil dihapus')
    await fetchOutlets()
  } catch (err) {
    const errMsg = err.response?.data?.message || err.message || 'Gagal menghapus toko';
    toast.error(errMsg);
    alert('DEBUG ERROR (Toko): ' + errMsg);
    console.error('Delete Outlet Error:', err.response?.data || err);
  }
}

onMounted(() => {
  if (savedKey.value) {
    isAuthenticated.value = true
    fetchOutlets()
  }
})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
</style>
