<template>
  <!-- Non-authenticated Layout -->
  <LoginView v-if="!authStore.isAuthenticated" />

  <!-- Authenticated Layout -->
  <div v-else class="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
    <!-- Mobile Sidebar Overlay -->
    <div v-if="isMobileMenuOpen" @click="isMobileMenuOpen = false" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden print:hidden"></div>

    <!-- Sidebar -->
    <aside 
      :class="[
        'fixed inset-y-0 left-0 z-50 w-72 glass border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-500 transform lg:relative lg:translate-x-0 print:hidden',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      ]"
    >
      <!-- Logo Section -->
      <div class="h-24 px-8 flex items-center gap-4 border-b border-slate-100 dark:border-slate-800/50">
        <div class="w-12 h-12 bg-gradient-to-tr from-red-600 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/30 flex-shrink-0 animate-pulse">
          <Zap class="w-7 h-7 text-white fill-current" />
        </div>
        <div class="overflow-hidden">
          <h1 class="text-2xl font-black tracking-tighter text-slate-800 dark:text-white leading-none">Kasir<span class="text-red-500">Zet</span></h1>
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Speed Intelligence</p>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-6 space-y-1 overflow-y-auto no-scrollbar">
        <div v-for="group in menuGroups" :key="group.title" class="mb-8">
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-4 opacity-50">
            {{ group.title }}
          </p>
          <div class="space-y-1">
            <button 
              v-for="item in group.items" 
              :key="item.name"
              @click="handleNav(item.view)"
              :class="[
                'w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative',
                currentView === item.view 
                  ? 'bg-red-500 text-white shadow-xl shadow-red-500/20' 
                  : 'text-slate-500 hover:bg-white dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100 hover:shadow-sm'
              ]"
            >
              <component :is="item.icon" :class="['w-6 h-6 transition-transform group-hover:scale-110', currentView === item.view ? 'text-white' : 'text-slate-400 group-hover:text-red-500']" />
              <span class="font-bold tracking-tight">{{ item.name }}</span>
              <div v-if="currentView === item.view" class="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-white rounded-l-full"></div>
            </button>
          </div>
        </div>
      </nav>

      <!-- Profile -->
      <div class="p-6 border-t border-slate-100 dark:border-slate-800/50">
        <div class="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white font-black text-sm shadow-inner">
            {{ authStore.user?.name?.[0] }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-black text-slate-800 dark:text-white truncate">{{ authStore.user?.name }}</p>
            <p class="text-[10px] font-black text-red-500 uppercase tracking-tighter">{{ authStore.user?.role }}</p>
          </div>
          <button @click="authStore.logout()" class="text-slate-300 hover:text-red-500 transition-colors">
            <LogOut class="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0 relative">
      <!-- Top Mobile Header -->
      <header class="lg:hidden h-20 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 flex items-center justify-between z-30 print:hidden">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center">
            <Zap class="w-6 h-6 text-white fill-current" />
          </div>
          <h2 class="font-black text-lg">Kasir<span class="text-red-500">Zet</span></h2>
        </div>
        <button @click="isMobileMenuOpen = true" class="p-2 text-slate-500">
          <Menu class="w-6 h-6" />
        </button>
      </header>

      <!-- View Content -->
      <main class="flex-1 overflow-hidden relative">
        <transition name="page-fade" mode="out-in">
          <DashboardView v-if="currentView === 'dashboard'" :key="'dashboard'" />
          <POSView v-else-if="currentView === 'pos'" :key="'pos'" />
          <InventoryView v-else-if="currentView === 'inventory'" :key="'inventory'" />
          <CustomersView v-else-if="currentView === 'customers'" :key="'customers'" />
          <ReportsView v-else-if="currentView === 'reports'" :key="'reports'" />
          <SettingsView v-else-if="currentView === 'settings'" :key="'settings'" @navigate="handleNav" />
          <StaffView v-else-if="currentView === 'staff'" :key="'staff'" />
          <SecurityView v-else-if="currentView === 'security'" :key="'security'" />
          <div v-else class="h-full flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div class="w-32 h-32 bg-slate-100 dark:bg-slate-800 rounded-[40px] flex items-center justify-center">
              <Construction class="w-16 h-16 text-slate-300" />
            </div>
            <div>
              <h2 class="text-2xl font-black uppercase tracking-tight">Module Coming Soon</h2>
              <p class="text-slate-400 font-medium max-w-xs mx-auto mt-2">Kami sedang menyiapkan fitur ini untuk Anda. Silakan kembali lagi nanti!</p>
            </div>
            <button @click="currentView = 'dashboard'" class="btn-primary px-10 rounded-2xl">Ke Dashboard</button>
          </div>
        </transition>
      </main>
    </div>
    
    <!-- Global Notifications -->
    <Toast />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { 
  Zap, LayoutDashboard, ShoppingBag, 
  Package, Users, BarChart3, Settings, LogOut, Construction,
  ShieldCheck, HelpCircle, Menu, X
} from 'lucide-vue-next'

import { useAuthStore } from './stores/auth'
import { useSettingsStore } from './stores/settings'
import LoginView from './views/LoginView.vue'
import DashboardView from './views/DashboardView.vue'
import POSView from './views/POSView.vue'
import InventoryView from './views/InventoryView.vue'
import CustomersView from './views/CustomersView.vue'
import ReportsView from './views/ReportsView.vue'
import SettingsView from './views/SettingsView.vue'
import StaffView from './views/StaffView.vue'
import SecurityView from './views/SecurityView.vue'
import Toast from './components/Toast.vue'

const authStore = useAuthStore()
const settingsStore = useSettingsStore()
const currentView = ref(localStorage.getItem('kasirzet_current_view') || 'dashboard')
const isMobileMenuOpen = ref(false)

if (authStore.isAuthenticated) {
  settingsStore.fetchSettings()
}

const handleNav = (view) => {
  currentView.value = view
  localStorage.setItem('kasirzet_current_view', view)
  isMobileMenuOpen.value = false
}

const menuGroups = [
  {
    title: 'Main Menu',
    items: [
      { name: 'Dashboard', icon: LayoutDashboard, view: 'dashboard' },
      { name: 'POS System', icon: ShoppingBag, view: 'pos' },
    ]
  },
  {
    title: 'Management',
    items: [
      { name: 'Inventory', icon: Package, view: 'inventory' },
      { name: 'Customers', icon: Users, view: 'customers' },
      { name: 'Reports', icon: BarChart3, view: 'reports' },
    ]
  },
  {
    title: 'System',
    items: [
      { name: 'Settings', icon: Settings, view: 'settings' },
      { name: 'Security', icon: ShieldCheck, view: 'security' },
    ]
  }
]
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');

:root {
  font-family: 'Outfit', sans-serif;
}

.page-fade-enter-active, .page-fade-leave-active { transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); }
.page-fade-enter-from { opacity: 0; transform: scale(0.98) translateY(10px); }
.page-fade-leave-to { opacity: 0; transform: scale(1.02) translateY(-10px); }

.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
