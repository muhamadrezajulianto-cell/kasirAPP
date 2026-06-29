<template>
  <div class="h-full flex flex-col bg-slate-50 dark:bg-slate-950">
    <!-- Header -->
    <div class="px-6 md:px-8 py-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Profil Akun</h1>
        <p class="text-slate-500 text-sm mt-1">Detail informasi akun Anda</p>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar">
      <div class="max-w-3xl mx-auto">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
          <div class="flex flex-col md:flex-row gap-8 items-start">
            
            <!-- Avatar -->
            <div class="w-32 h-32 rounded-3xl flex items-center justify-center font-black text-5xl flex-shrink-0 shadow-inner"
              :class="roleColor(authStore.user?.role)"
            >
              {{ authStore.user?.name?.[0]?.toUpperCase() || 'U' }}
            </div>

            <!-- Info Details -->
            <div class="flex-1 space-y-6 w-full">
              <div>
                <h2 class="text-2xl font-black text-slate-800 dark:text-white">{{ authStore.user?.name || 'User' }}</h2>
                <div class="flex items-center gap-3 mt-2">
                  <span class="px-3 py-1 text-xs font-black rounded-lg uppercase tracking-widest" :class="roleBadge(authStore.user?.role)">
                    {{ authStore.user?.role || 'USER' }}
                  </span>
                </div>
              </div>

              <div class="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                    <Mail class="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email</p>
                    <p class="text-slate-800 dark:text-slate-200 font-medium">{{ authStore.user?.email || '-' }}</p>
                  </div>
                </div>

                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                    <Store class="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Outlet ID</p>
                    <p class="text-slate-800 dark:text-slate-200 font-mono text-sm">{{ authStore.user?.outletId || '-' }}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { User, Mail, Store } from 'lucide-vue-next'

const authStore = useAuthStore()

const roleColor = (role) => {
  if (role === 'ADMIN') return 'bg-red-100 text-red-600 dark:bg-red-900/30'
  if (role === 'OWNER') return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30'
  return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
}

const roleBadge = (role) => {
  if (role === 'ADMIN') return 'bg-red-100 text-red-600 dark:bg-red-900/30'
  if (role === 'OWNER') return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30'
  return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
