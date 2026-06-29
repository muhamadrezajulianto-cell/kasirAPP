<template>
  <div class="flex flex-col lg:flex-row h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans animate-in relative">
    <!-- Main Product Section -->
    <div class="flex-1 flex flex-col bg-white dark:bg-slate-900 overflow-hidden border-r border-slate-200 dark:border-slate-800 h-full print:hidden">
      <!-- Top Search & Mobile Toggle -->
      <div class="p-4 md:p-6 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800">
        <div class="relative flex-1 group">
          <Search class="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-red-500 transition-colors" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Cari produk..." 
            class="w-full pl-9 md:pl-10 pr-4 py-2.5 md:py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border-2 border-transparent focus:border-red-500/20 focus:bg-white outline-none transition-all font-bold"
          />
        </div>
        
        <!-- Mobile Cart Toggle -->
        <!-- Mobile Cart & Customer Toggle -->
        <div class="flex items-center gap-2 lg:hidden">
          <button 
            @click="showCustomerModal = true"
            class="p-3 bg-slate-50 dark:bg-slate-800 text-red-500 rounded-xl border border-slate-100 dark:border-slate-700 active:scale-95 transition-transform"
          >
            <User class="w-5 h-5" />
          </button>
          
          <button 
            @click="showMobileCart = true"
            class="relative p-3 bg-red-500 text-white rounded-xl shadow-lg shadow-red-500/20 active:scale-95 transition-transform"
          >
            <ShoppingCart class="w-5 h-5" />
            <div v-if="posStore.cart.length > 0" class="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-[10px] font-black rounded-full border-2 border-white flex items-center justify-center">
              {{ posStore.cart.length }}
            </div>
          </button>
        </div>

        <div class="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 cursor-pointer" @click="showCustomerModal = true">
          <User class="w-4 h-4 text-red-500" />
          <div class="flex flex-col">
            <span class="text-[8px] font-black uppercase tracking-widest text-slate-400">Pembeli</span>
            <span class="text-[10px] font-black text-slate-700 dark:text-white uppercase">{{ posStore.customerName }}</span>
          </div>
        </div>
      </div>

      <!-- Categories Tabs -->
      <div class="flex px-4 md:px-6 py-3 gap-2 overflow-x-auto no-scrollbar bg-white dark:bg-slate-900 border-b border-slate-50 dark:border-slate-800">
        <button 
          v-for="cat in ['Semua', ...categories]" 
          :key="cat"
          @click="selectedCategory = cat"
          :class="[
            'px-5 md:px-8 py-2 rounded-lg whitespace-nowrap font-black text-[10px] uppercase tracking-widest transition-all transform active:scale-95',
            selectedCategory === cat 
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' 
              : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:bg-slate-100'
          ]"
        >
          {{ cat }}
        </button>
      </div>

      <!-- Product Grid -->
      <div class="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar pb-24 md:pb-6">
        <div v-for="group in filteredGroupedProducts" :key="group.name" class="mb-8 space-y-4">
          <div class="flex items-center gap-3">
            <h2 class="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">{{ group.name }}</h2>
            <div class="flex-1 h-px bg-slate-50 dark:bg-slate-800"></div>
          </div>
          
          <div class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
            <div 
              v-for="product in group.products" 
              :key="product.id"
              @click="addToCart(product)"
              class="group relative bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-3 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <div class="aspect-square bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden mb-3 relative group-hover:shadow-inner transition-shadow duration-300">
                <img v-if="product.image" :src="product.image" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div v-else class="w-full h-full flex items-center justify-center text-slate-200 group-hover:text-slate-300 group-hover:scale-110 transition-all duration-500">
                  <Package class="w-8 h-8" />
                </div>
                <div :class="['absolute top-2 right-2 px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter shadow-sm', product.stock > 10 ? 'bg-white/90 text-green-600' : 'bg-red-500 text-white animate-pulse']">
                  {{ product.stock }}
                </div>
              </div>
              <h3 class="font-black text-slate-800 dark:text-white truncate text-[11px] md:text-xs mb-0.5 uppercase tracking-tight group-hover:text-red-500 transition-colors">{{ product.name }}</h3>
              <p class="text-sm font-black text-red-500 group-hover:scale-110 origin-left transition-transform duration-300">Rp{{ formatPrice(product.price) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Side: Checkout (Desktop Sidebar / Mobile Overlay) -->
    <div 
      :class="[
        'fixed lg:relative inset-0 z-[100] lg:z-10 flex flex-col bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-500 lg:translate-x-0 print:hidden',
        showMobileCart ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
      ]"
      class="w-full lg:w-[380px] h-full"
    >
      <!-- Mobile Close Button -->
      <button 
        @click="showMobileCart = false"
        class="lg:hidden absolute top-4 left-4 p-2 bg-slate-100 rounded-full z-10"
      >
        <X class="w-5 h-5 text-slate-500" />
      </button>

      <!-- Cart Header -->
      <div class="p-4 md:p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-2 pl-10 lg:pl-0 cursor-pointer" @click="showCustomerModal = true">
          <div class="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
            <User class="w-4 h-4" v-if="posStore.cart.length === 0 || !showMobileCart" />
            <ShoppingCart class="w-4 h-4" v-else />
          </div>
          <div>
            <h2 class="text-[10px] font-black tracking-tighter uppercase leading-none">{{ posStore.customerName }}</h2>
            <p class="text-[7px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{{ posStore.cart.length }} Items in Cart</p>
          </div>
        </div>
        <button @click="handleClearCart" class="p-2 text-slate-300 hover:text-red-500 transition-all">
          <Trash2 class="w-4 h-4" />
        </button>
      </div>

      <!-- Cart Items -->
      <div class="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
        <div v-if="posStore.cart.length === 0" class="h-full flex flex-col items-center justify-center text-slate-200">
          <ShoppingBag class="w-12 h-12 mb-4 opacity-5" />
          <p class="text-xs font-black text-slate-300 uppercase tracking-widest">Kosong</p>
        </div>

        <div v-for="item in posStore.cart" :key="item.productId" class="group animate-slide-up bg-slate-50/50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
          <div class="flex justify-between items-start mb-2">
            <div class="flex-1 min-w-0 pr-4">
              <h4 class="font-black text-slate-800 dark:text-white uppercase text-[10px] tracking-tight truncate">{{ item.name }}</h4>
              <p class="text-[9px] font-bold text-slate-400">Rp{{ formatPrice(item.price) }}</p>
              <div v-if="item.note" class="text-[8px] font-bold text-red-500 mt-1">Note: {{ item.note }}</div>
            </div>
            <p class="font-black text-[10px] text-slate-900 dark:text-white">Rp{{ formatPrice(item.subtotal) }}</p>
          </div>
          
          <div class="flex items-center justify-between">
            <button @click="openNoteModal(item)" class="text-[8px] font-black px-2 py-1.5 rounded-md bg-white dark:bg-slate-700 text-slate-400 border border-slate-100">
              Note
            </button>
            <div class="flex items-center gap-3 bg-white dark:bg-slate-700 p-0.5 rounded-lg border border-slate-100">
              <button @click="updateQuantity(item.productId, -1)" class="w-6 h-6 flex items-center justify-center text-slate-400"><Minus class="w-3 h-3" /></button>
              <span class="text-[10px] font-black w-3 text-center">{{ item.quantity }}</span>
              <button @click="updateQuantity(item.productId, 1)" class="w-6 h-6 flex items-center justify-center text-red-500"><Plus class="w-3 h-3" /></button>
            </div>
          </div>
        </div>
      </div>

      <!-- Professional Compact Summary -->
      <div class="p-6 pb-10 lg:pb-6 bg-slate-900 dark:bg-black text-white rounded-t-[32px] shadow-2xl relative overflow-hidden">
        <div class="absolute -right-6 -bottom-6 w-32 h-32 bg-red-500/5 blur-[60px] rounded-full"></div>
        
        <div class="space-y-2 mb-4 relative z-10">
          <div class="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
            <span>Subtotal</span>
            <span class="text-slate-300">Rp{{ formatPrice(posStore.subtotal) }}</span>
          </div>
          <div class="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
            <span>Pajak (10%)</span>
            <span class="text-slate-300">Rp{{ formatPrice(posStore.taxAmount) }}</span>
          </div>
        </div>
        
        <div class="flex justify-between items-end pb-6 relative z-10">
          <div>
            <p class="text-[8px] font-black text-red-500 uppercase tracking-[0.3em] mb-0.5">Total Bayar</p>
            <h3 class="text-2xl font-black text-white tracking-tighter leading-none">Rp{{ formatPrice(posStore.total) }}</h3>
          </div>
          <Zap class="w-4 h-4 text-red-500/20 fill-current" />
        </div>

        <button 
          @click="showPaymentModal = true"
          :disabled="posStore.cart.length === 0"
          class="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black text-[10px] shadow-lg transition-all active:scale-95 disabled:opacity-20 flex items-center justify-center gap-2 group uppercase tracking-widest"
        >
          <span>Konfirmasi</span>
          <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>

    <!-- Modals -->
    <div v-if="showPaymentModal" class="fixed inset-0 bg-black/95 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[40px] p-8 animate-in shadow-2xl relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
        <h3 class="text-xl font-black mb-6 text-center uppercase tracking-tighter">Pembayaran</h3>
        <div class="grid grid-cols-2 gap-4 mb-8">
          <button @click="handleCheckout('TUNAI')" class="flex flex-col items-center gap-3 p-6 rounded-3xl border-2 border-slate-50 hover:border-red-500 transition-all">
            <Banknote class="w-8 h-8 text-green-500" />
            <span class="font-black uppercase tracking-widest text-[9px]">Tunai</span>
          </button>
          <button @click="handleCheckout('QRIS')" class="flex flex-col items-center gap-3 p-6 rounded-3xl border-2 border-slate-50 hover:border-red-500 transition-all">
            <QrCode class="w-8 h-8 text-blue-500" />
            <span class="font-black uppercase tracking-widest text-[9px]">QRIS</span>
          </button>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl mb-6 flex justify-between items-center">
          <span class="font-black text-slate-400 uppercase tracking-widest text-[8px]">Tagihan</span>
          <span class="font-black text-xl text-red-500">Rp{{ formatPrice(posStore.total) }}</span>
        </div>
        <button @click="showPaymentModal = false" class="w-full py-2 text-slate-300 font-black uppercase tracking-widest text-[9px]">Batal</button>
      </div>
    </div>

    <div v-if="showNoteModal" class="fixed inset-0 bg-black/60 backdrop-blur-md z-[250] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xs rounded-[32px] p-6 animate-in relative">
        <h3 class="text-lg font-black mb-4 uppercase tracking-tighter">Note</h3>
        <textarea v-model="tempNote" class="w-full h-24 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-bold outline-none resize-none"></textarea>
        <div class="flex gap-3 mt-4">
          <button @click="showNoteModal = false" class="flex-1 py-3 bg-slate-100 text-slate-500 font-black rounded-xl uppercase text-[9px]">Batal</button>
          <button @click="saveNote" class="flex-1 py-3 bg-red-500 text-white font-black rounded-xl uppercase text-[9px]">Simpan</button>
        </div>
      </div>
    </div>

    <!-- Customer Name Modal -->
    <div v-if="showCustomerModal" class="fixed inset-0 bg-black/60 backdrop-blur-md z-[300] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xs rounded-[32px] p-8 animate-in relative shadow-2xl">
        <div class="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mx-auto mb-6">
          <User class="w-8 h-8" />
        </div>
        <h3 class="text-xl font-black mb-2 text-center uppercase tracking-tighter">Nama Pembeli</h3>
        <p class="text-[9px] text-slate-400 font-bold text-center uppercase tracking-widest mb-6">Masukkan nama untuk memulai transaksi</p>
        <input 
          v-model="tempCustomerName" 
          type="text"
          placeholder="Nama pembeli..."
          class="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-bold outline-none border-2 border-transparent focus:border-red-500/20 mb-6 text-center uppercase"
          @keyup.enter="saveCustomerName"
        />
        <div class="flex gap-3">
          <button @click="showCustomerModal = false" class="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-xl uppercase text-[10px]">Batal</button>
          <button @click="saveCustomerName" class="flex-1 py-4 bg-red-500 text-white font-black rounded-xl uppercase text-[10px] shadow-lg shadow-red-500/20 active:scale-95 transition-transform">Simpan</button>
        </div>
      </div>
    </div>

    <!-- Receipt Modal -->
    <ReceiptModal 
      :show="showReceiptModal"
      :transaction="lastTransaction"
      :items="lastTransactionItems"
      :user-name="posStore.userName"
      :customer-name="posStore.customerName"
      @close="closeReceipt"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Search, Filter, ShoppingCart, ShoppingBag, 
  Trash2, Package, Plus, Minus, Banknote, QrCode,
  Zap, ArrowRight, X, User, Printer
} from 'lucide-vue-next'
import { usePOSStore } from '../stores/pos'
import { useInventoryStore } from '../stores/inventory'
import { useToastStore } from '../stores/toast'
import ReceiptModal from '../components/ReceiptModal.vue'

const posStore = usePOSStore()
const inventoryStore = useInventoryStore()
const toastStore = useToastStore()

const searchQuery = ref('')
const selectedCategory = ref('Semua')
const showMobileCart = ref(false)
const showPaymentModal = ref(false)
const showNoteModal = ref(false)
const showCustomerModal = ref(false)
const showReceiptModal = ref(false)
const editingItem = ref(null)
const tempNote = ref('')
const tempCustomerName = ref('')
const lastTransaction = ref(null)
const lastTransactionItems = ref([])

const formatPrice = (price) => new Intl.NumberFormat('id-ID').format(price)

const categories = computed(() => {
  return [...new Set(inventoryStore.products.map(p => p.category?.name || 'Lainnya'))]
})

const filteredGroupedProducts = computed(() => {
  const groups = {}
  inventoryStore.products.forEach(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const catName = p.category?.name || 'Lainnya'
    const matchesCategory = selectedCategory.value === 'Semua' || catName === selectedCategory.value

    if (matchesSearch && matchesCategory && p.stock > 0) {
      if (!groups[catName]) groups[catName] = []
      groups[catName].push(p)
    }
  })
  return Object.keys(groups).map(name => ({ name, products: groups[name] }))
})

const addToCart = (product) => {
  if (product.stock <= 0) {
    toastStore.error('Stok produk habis!')
    return
  }
  
  // Langsung kurangi stok visual
  product.stock -= 1
  
  posStore.addToCart(product)
  toastStore.success(`${product.name} ditambah`)
}

const updateQuantity = (productId, delta) => {
  const item = posStore.cart.find(i => i.productId === productId)
  const product = inventoryStore.products.find(p => p.id === productId)
  if (item && product) {
    if (delta > 0 && product.stock <= 0) {
      toastStore.error('Stok tidak mencukupi!')
      return
    }
    
    // Update stok visual
    if (delta > 0) {
      product.stock -= 1
      item.quantity += 1
    } else {
      product.stock += 1
      item.quantity -= 1
    }
    
    if (item.quantity <= 0) {
      handleRemoveFromCart(productId)
    } else {
      item.subtotal = item.quantity * item.price
    }
  }
}

const handleRemoveFromCart = (productId) => {
  const item = posStore.cart.find(i => i.productId === productId)
  const product = inventoryStore.products.find(p => p.id === productId)
  if (item && product) {
    product.stock += item.quantity // Kembalikan stok
  }
  posStore.removeFromCart(productId)
}

const handleClearCart = async () => {
  posStore.clearCart()
  await inventoryStore.fetchProducts() // Reset stok visual ke data asli DB
  toastStore.success('Keranjang dikosongkan')
}

const openNoteModal = (item) => {
  editingItem.value = item
  tempNote.value = item.note || ''
  showNoteModal.value = true
}

const saveNote = () => {
  if (editingItem.value) {
    posStore.updateNote(editingItem.value.productId, tempNote.value)
    showNoteModal.value = false
    toastStore.success('Catatan disimpan')
  }
}

const saveCustomerName = () => {
  if (tempCustomerName.value.trim()) {
    posStore.customerName = tempCustomerName.value
    showCustomerModal.value = false
    toastStore.success(`Pembeli: ${posStore.customerName}`)
  } else {
    toastStore.error('Nama pembeli harus diisi')
  }
}

const handleCheckout = async (method) => {
  try {
    // Simpan data untuk struk sebelum di clear
    lastTransactionItems.value = [...posStore.cart]
    
    const result = await posStore.checkout({
      paymentMethod: method,
      paidAmount: posStore.total,
      changeAmount: 0,
      customerName: posStore.customerName
    })
    
    lastTransaction.value = {
      invoiceNumber: result.invoiceNumber,
      totalAmount: posStore.subtotal,
      tax: posStore.taxAmount,
      payableAmount: posStore.total,
      paidAmount: posStore.total,
      changeAmount: 0
    }

    showPaymentModal.value = false
    showMobileCart.value = false
    showReceiptModal.value = true
    
    toastStore.success('Transaksi Berhasil!')
    await inventoryStore.fetchProducts()
  } catch (error) {
    toastStore.error(error)
  }
}

const printReceipt = () => {
  window.print()
}

const closeReceipt = () => {
  showReceiptModal.value = false
  posStore.customerName = 'Pelanggan'
  tempCustomerName.value = ''
  // Tidak otomatis muncul modal lagi, tapi tawarkan di corner (user request)
}

onMounted(() => {
  inventoryStore.fetchProducts()
  // Hilangkan auto-modal buyer name (user request)
  // if (posStore.customerName === 'Umum') {
  //   showCustomerModal.value = true
  // }
})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.animate-in { animation: fadeIn 0.5s ease-out; }
.animate-slide-up { animation: slideUp 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>
