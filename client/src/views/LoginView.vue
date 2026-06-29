<template>
  <div
    class="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
    <!-- Background Elements -->
    <div class="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
      <div class="absolute -top-24 -left-24 w-96 h-96 bg-red-600 rounded-full blur-[120px]"></div>
      <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600 rounded-full blur-[120px]"></div>
    </div>

    <div
      class="w-full max-w-[1100px] bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl border border-white dark:border-slate-800 flex overflow-hidden relative z-10 animate-in">
      <!-- Left Side: Branding -->
      <div class="hidden lg:flex flex-1 bg-slate-900 p-16 flex-col justify-between relative overflow-hidden">
        <div class="absolute inset-0 opacity-20">
          <div
            class="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-600 via-transparent to-transparent">
          </div>
        </div>

        <div class="relative z-10 flex items-center gap-4">
          <div
            class="w-12 h-12 bg-gradient-to-tr from-red-600 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/50">
            <Zap class="w-7 h-7 text-white fill-current" />
          </div>
          <h1 class="text-3xl font-black tracking-tighter text-white">Kasir<span class="text-red-500">Zet</span></h1>
        </div>

        <div class="relative z-10">
          <h2 class="text-6xl font-black text-white leading-[1.1] tracking-tighter mb-6">
            Bisnis Anda, <br /> <span class="text-red-500 italic">Kecepatan</span> Kami.
          </h2>
          <p class="text-slate-400 text-lg font-medium max-w-md">
            Kelola transaksi, inventaris, dan tim Anda dalam satu aplikasi kasir tercanggih dan tercepat di kelasnya.
          </p>
        </div>

        <div class="relative z-10 flex items-center gap-6">
          <div class="flex -space-x-4">
            <div v-for="i in 4" :key="i"
              class="w-12 h-12 rounded-2xl border-4 border-slate-900 bg-slate-800 flex items-center justify-center text-xs font-black text-slate-400">
              {{ i }}
            </div>
          </div>
          <p class="text-sm font-black text-slate-400 uppercase tracking-widest">+10k Mitra KasirZet</p>
        </div>
      </div>

      <!-- Right Side: Form -->
      <div class="w-full lg:w-[480px] p-12 lg:p-20 flex flex-col justify-center bg-white dark:bg-slate-900">
        <div class="mb-12">
          <h3 class="text-4xl font-black text-slate-800 dark:text-white tracking-tight mb-3">Selamat Datang</h3>
          <p class="text-slate-500 font-medium">Masuk atau daftar otomatis di <span
              class="font-bold text-red-500">KasirZet</span> dengan Device Key Anda.</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-6">
          <div v-if="authStore.error"
            class="p-4 bg-red-50 text-red-600 rounded-2xl text-xs font-black border border-red-100 animate-fade-in flex items-center gap-3">
            <XCircle class="w-5 h-5 flex-shrink-0" />
            {{ authStore.error }}
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Nama Lengkap <span class="text-slate-300">(untuk pendaftaran baru)</span></label>
            <div class="relative group">
              <User
                class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-red-500 transition-colors" />
              <input v-model="form.name" type="text" placeholder="Nama Anda"
                class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent rounded-2xl focus:border-red-500/20 focus:bg-white outline-none transition-all font-bold" />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Alamat Email</label>
            <div class="relative group">
              <Mail
                class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-red-500 transition-colors" />
              <input v-model="form.email" type="email" required placeholder="contoh@gmail.com"
                class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent rounded-2xl focus:border-red-500/20 focus:bg-white outline-none transition-all font-bold" />
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex justify-between px-2">
              <label class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Kata Sandi</label>
              <a href="#" class="text-[10px] font-black text-red-500 hover:underline uppercase tracking-widest">Lupa
                Sandi?</a>
            </div>
            <div class="relative group">
              <Lock
                class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-red-500 transition-colors" />
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" required placeholder="••••••••"
                class="w-full pl-12 pr-12 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent rounded-2xl focus:border-red-500/20 focus:bg-white outline-none transition-all font-bold" />
              <button type="button" @click="showPassword = !showPassword"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                <Eye v-if="!showPassword" class="w-5 h-5" />
                <EyeOff v-else class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Kode Akses (Device Key)</label>
            <div class="relative group">
              <Zap
                class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-red-500 transition-colors" />
              <input v-model="form.deviceKey" type="text" required placeholder="Contoh: KSR-ABC123XYZ"
                class="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent rounded-2xl focus:border-red-500/20 focus:bg-white outline-none transition-all font-bold uppercase" />
            </div>
          </div>

          <button type="submit" :disabled="authStore.loading"
            class="w-full py-5 bg-gradient-to-r from-red-600 to-red-500 hover:to-red-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-red-500/30 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 mt-4">
            <Loader2 v-if="authStore.loading" class="w-6 h-6 animate-spin" />
            {{ authStore.loading ? 'Menghubungkan...' : 'MASUK SEKARANG' }}
          </button>
        </form>

        <p class="mt-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
          Pertama kali? Cukup isi semua field & login. Akun otomatis terdaftar.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Zap, Mail, Lock, Eye, EyeOff, Loader2, XCircle, User } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const showPassword = ref(false)
const form = ref({ name: '', email: '', password: '', deviceKey: '', deviceId: '' })

// Generate atau ambil Device ID dari localStorage
onMounted(() => {
  let storedDeviceId = localStorage.getItem('deviceId')
  if (!storedDeviceId) {
    storedDeviceId = 'DEV-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36)
    localStorage.setItem('deviceId', storedDeviceId)
  }
  form.value.deviceId = storedDeviceId
})

const handleLogin = async () => {
  await authStore.login(form.value)
}
</script>
