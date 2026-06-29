<template>
  <div class="h-full flex flex-col bg-slate-50 dark:bg-slate-950 overflow-y-auto no-scrollbar">
    <!-- Header -->
    <div class="px-8 py-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center sticky top-0 z-10">
      <div>
        <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
          <div class="w-9 h-9 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30">
            <ShieldCheck class="w-5 h-5 text-white" />
          </div>
          Keamanan
        </h1>
        <p class="text-slate-500 text-sm mt-1 ml-12">Kelola kunci perangkat, password, dan akses pengguna</p>
      </div>
    </div>

    <div class="flex-1 p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full pb-16">

      <!-- Stats Row -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="stat in stats" :key="stat.label"
          class="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div :class="`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`">
            <component :is="stat.icon" class="w-5 h-5" />
          </div>
          <p class="text-2xl font-black text-slate-800 dark:text-white">{{ stat.value }}</p>
          <p class="text-xs text-slate-400 font-medium mt-0.5">{{ stat.label }}</p>
        </div>
      </div>

      <!-- === SECTION: Device Keys === -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
              <Smartphone class="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 class="font-bold text-slate-800 dark:text-white text-sm">Kunci Perangkat (Device Key)</h2>
              <p class="text-xs text-slate-400">Digunakan kasir untuk login pertama kali</p>
            </div>
          </div>
          <button @click="generateKey" :disabled="isGenerating"
            class="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-blue-500/20">
            <Plus class="w-4 h-4" />
            {{ isGenerating ? 'Membuat...' : 'Buat Kunci Baru' }}
          </button>
        </div>

        <!-- New Key Alert -->
        <div v-if="newKeyAlert"
          class="mx-6 mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
          <CheckCircle class="w-5 h-5 text-green-500 flex-shrink-0" />
          <div class="flex-1">
            <p class="text-sm font-bold text-green-700 dark:text-green-400">Kunci berhasil dibuat!</p>
            <p class="text-lg font-black text-green-800 dark:text-green-300 tracking-widest mt-1">{{ newKeyAlert }}</p>
          </div>
          <button @click="copyKey(newKeyAlert)" class="p-2 bg-green-100 dark:bg-green-800 rounded-lg hover:bg-green-200 transition-colors">
            <Copy class="w-4 h-4 text-green-600 dark:text-green-300" />
          </button>
        </div>

        <!-- Keys Table -->
        <div class="p-4">
          <div v-if="isLoadingKeys" class="text-center py-8 text-slate-400 text-sm">Memuat kunci...</div>
          <div v-else-if="deviceKeys.length === 0" class="text-center py-10 text-slate-400">
            <Key class="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p class="text-sm">Belum ada kunci perangkat. Buat kunci baru untuk kasir.</p>
          </div>
          <div v-else class="space-y-2">
            <div v-for="key in deviceKeys" :key="key.id"
              class="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
              <div :class="`w-2.5 h-2.5 rounded-full flex-shrink-0 ${key.isUsed ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'}`"></div>
              <code class="flex-1 text-sm font-mono font-bold text-slate-700 dark:text-slate-200 tracking-widest">{{ key.key }}</code>
              <span :class="`text-xs font-bold px-2 py-0.5 rounded-full ${key.isUsed ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400'}`">
                {{ key.isUsed ? 'Aktif' : 'Belum Dipakai' }}
              </span>
              <span class="text-xs text-slate-400 hidden md:block">{{ formatDate(key.createdAt) }}</span>
              <button @click="revokeKey(key)"
                class="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- === SECTION: Ganti Password === -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <div class="w-8 h-8 bg-orange-100 dark:bg-orange-900/40 rounded-lg flex items-center justify-center">
            <Lock class="w-4 h-4 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h2 class="font-bold text-slate-800 dark:text-white text-sm">Ganti Password</h2>
            <p class="text-xs text-slate-400">Ubah password akun Anda saat ini</p>
          </div>
        </div>
        <div class="p-6 space-y-4 max-w-md">
          <div>
            <label class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Password Lama</label>
            <div class="relative">
              <input :type="showCurrentPw ? 'text' : 'password'" v-model="pwForm.current"
                placeholder="Masukkan password lama"
                class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 pr-10" />
              <button @click="showCurrentPw = !showCurrentPw" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <Eye v-if="!showCurrentPw" class="w-4 h-4" /><EyeOff v-else class="w-4 h-4" />
              </button>
            </div>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Password Baru</label>
            <div class="relative">
              <input :type="showNewPw ? 'text' : 'password'" v-model="pwForm.new"
                placeholder="Minimal 6 karakter"
                class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 pr-10" />
              <button @click="showNewPw = !showNewPw" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <Eye v-if="!showNewPw" class="w-4 h-4" /><EyeOff v-else class="w-4 h-4" />
              </button>
            </div>
            <!-- Password strength -->
            <div class="flex gap-1 mt-2">
              <div v-for="i in 4" :key="i"
                :class="`h-1 flex-1 rounded-full transition-all ${pwStrength >= i ? pwStrengthColor : 'bg-slate-200 dark:bg-slate-700'}`"></div>
            </div>
            <p class="text-xs mt-1" :class="pwStrengthColor.replace('bg-', 'text-')">{{ pwStrengthLabel }}</p>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Konfirmasi Password Baru</label>
            <input :type="showNewPw ? 'text' : 'password'" v-model="pwForm.confirm"
              placeholder="Ulangi password baru"
              :class="`w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 ${pwForm.confirm && pwForm.new !== pwForm.confirm ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'}`" />
            <p v-if="pwForm.confirm && pwForm.new !== pwForm.confirm" class="text-xs text-red-500 mt-1">Password tidak cocok</p>
          </div>
          <button @click="changePassword" :disabled="isSavingPw || !canSavePw"
            class="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-md shadow-orange-500/20 flex items-center justify-center gap-2">
            <Save class="w-4 h-4" />
            {{ isSavingPw ? 'Menyimpan...' : 'Simpan Password Baru' }}
          </button>
        </div>
      </div>

      <!-- === SECTION: Staff Accounts === -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <div class="w-8 h-8 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex items-center justify-center">
            <Users class="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 class="font-bold text-slate-800 dark:text-white text-sm">Akun Pengguna Aktif</h2>
            <p class="text-xs text-slate-400">Daftar semua akun yang memiliki akses ke toko ini</p>
          </div>
        </div>
        <div class="p-4">
          <div v-if="isLoadingSessions" class="text-center py-8 text-slate-400 text-sm">Memuat...</div>
          <div v-else class="space-y-2">
            <div v-for="user in staffSessions" :key="user.id"
              class="flex items-center gap-4 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <div :class="`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-white flex-shrink-0 ${user.role === 'ADMIN' ? 'bg-gradient-to-br from-red-500 to-orange-500' : 'bg-gradient-to-br from-slate-600 to-slate-800'}`">
                {{ user.name?.[0]?.toUpperCase() }}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2 truncate">
                  {{ user.name }}
                  <span v-if="user.id === authStore.user?.id" class="text-[10px] bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-1.5 py-0.5 rounded-full font-bold">Anda</span>
                </p>
                <p class="text-xs text-slate-400 truncate">{{ user.email }}</p>
              </div>
              <span :class="`text-xs font-bold px-2.5 py-1 rounded-full ${user.role === 'ADMIN' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`">
                {{ user.role }}
              </span>
              <span class="text-xs text-slate-400 hidden md:block">Sejak {{ formatDate(user.createdAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- === SECTION: Security Tips === -->
      <div class="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/10 dark:to-orange-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl p-5 flex gap-4">
        <ShieldAlert class="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
        <div>
          <p class="text-sm font-bold text-red-700 dark:text-red-400 mb-2">Tips Keamanan</p>
          <ul class="text-xs text-red-600/80 dark:text-red-300/70 space-y-1.5">
            <li class="flex items-start gap-1.5"><span class="mt-0.5">•</span> Ganti password secara berkala dan jangan bagikan ke orang lain.</li>
            <li class="flex items-start gap-1.5"><span class="mt-0.5">•</span> Hapus Device Key yang tidak lagi dipakai untuk mencegah akses tidak sah.</li>
            <li class="flex items-start gap-1.5"><span class="mt-0.5">•</span> Setiap Device Key hanya boleh digunakan di satu perangkat kasir.</li>
            <li class="flex items-start gap-1.5"><span class="mt-0.5">•</span> Gunakan password minimal 8 karakter dengan kombinasi huruf dan angka.</li>
          </ul>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import axios from 'axios'
import {
  ShieldCheck, ShieldAlert, Smartphone, Key, Lock, Users,
  Plus, Trash2, Copy, CheckCircle, Eye, EyeOff, Save
} from 'lucide-vue-next'

const authStore = useAuthStore()
const toastStore = useToastStore()
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const getHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

// State
const deviceKeys = ref([])
const staffSessions = ref([])
const overview = ref({ totalKeys: 0, usedKeys: 0, unusedKeys: 0, totalStaff: 0 })
const isLoadingKeys = ref(true)
const isLoadingSessions = ref(true)
const isGenerating = ref(false)
const newKeyAlert = ref('')
const isSavingPw = ref(false)
const showCurrentPw = ref(false)
const showNewPw = ref(false)
const pwForm = ref({ current: '', new: '', confirm: '' })

// Stats cards
const stats = computed(() => [
  { label: 'Total Kunci', value: overview.value.totalKeys, icon: Key, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' },
  { label: 'Kunci Aktif', value: overview.value.usedKeys, icon: Smartphone, color: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400' },
  { label: 'Belum Dipakai', value: overview.value.unusedKeys, icon: ShieldCheck, color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-400' },
  { label: 'Total Pengguna', value: overview.value.totalStaff, icon: Users, color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400' },
])

// Password strength
const pwStrength = computed(() => {
  const p = pwForm.value.new
  if (!p) return 0
  let s = 0
  if (p.length >= 6) s++
  if (p.length >= 10) s++
  if (/[A-Z]/.test(p) || /[0-9]/.test(p)) s++
  if (/[^a-zA-Z0-9]/.test(p)) s++
  return s
})
const pwStrengthColor = computed(() => {
  const map = { 0: 'bg-slate-300', 1: 'bg-red-400', 2: 'bg-yellow-400', 3: 'bg-blue-400', 4: 'bg-green-500' }
  return map[pwStrength.value] || 'bg-slate-300'
})
const pwStrengthLabel = computed(() => {
  const map = { 0: '', 1: 'Lemah', 2: 'Cukup', 3: 'Kuat', 4: 'Sangat Kuat' }
  return map[pwStrength.value] || ''
})
const canSavePw = computed(() =>
  pwForm.value.current && pwForm.value.new.length >= 6 && pwForm.value.new === pwForm.value.confirm
)

// Data fetching
const fetchAll = async () => {
  try {
    const [keysRes, sessionsRes, overviewRes] = await Promise.all([
      axios.get(`${API_URL}/security/device-keys`, { headers: getHeaders() }),
      axios.get(`${API_URL}/security/sessions`, { headers: getHeaders() }),
      axios.get(`${API_URL}/security/overview`, { headers: getHeaders() }),
    ])
    deviceKeys.value = keysRes.data.data
    staffSessions.value = sessionsRes.data.data
    overview.value = overviewRes.data.data
  } catch (e) {
    toastStore.error('Gagal memuat data keamanan.')
  } finally {
    isLoadingKeys.value = false
    isLoadingSessions.value = false
  }
}

const generateKey = async () => {
  isGenerating.value = true
  newKeyAlert.value = ''
  try {
    const res = await axios.post(`${API_URL}/security/device-keys`, {}, { headers: getHeaders() })
    newKeyAlert.value = res.data.data.key
    toastStore.success(`Kunci baru: ${res.data.data.key}`)
    await fetchAll()
  } catch (e) {
    toastStore.error(e.response?.data?.message || 'Gagal membuat kunci.')
  } finally {
    isGenerating.value = false
  }
}

const revokeKey = async (key) => {
  if (!confirm(`Hapus kunci "${key.key}"? Perangkat yang memakai kunci ini tidak bisa login lagi.`)) return
  try {
    await axios.delete(`${API_URL}/security/device-keys/${key.id}`, { headers: getHeaders() })
    toastStore.success('Kunci berhasil dihapus.')
    deviceKeys.value = deviceKeys.value.filter(k => k.id !== key.id)
    overview.value.totalKeys--
    if (key.isUsed) overview.value.usedKeys--
    else overview.value.unusedKeys--
  } catch (e) {
    toastStore.error(e.response?.data?.message || 'Gagal menghapus kunci.')
  }
}

const copyKey = (key) => {
  navigator.clipboard.writeText(key).then(() => toastStore.success('Kunci disalin!'))
}

const changePassword = async () => {
  if (!canSavePw.value) return
  isSavingPw.value = true
  try {
    await axios.put(`${API_URL}/security/change-password`, {
      currentPassword: pwForm.value.current,
      newPassword: pwForm.value.new,
    }, { headers: getHeaders() })
    toastStore.success('Password berhasil diubah!')
    pwForm.value = { current: '', new: '', confirm: '' }
  } catch (e) {
    toastStore.error(e.response?.data?.message || 'Gagal mengganti password.')
  } finally {
    isSavingPw.value = false
  }
}

const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

onMounted(fetchAll)
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
