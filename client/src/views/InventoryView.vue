<template>
  <div class="h-full flex flex-col bg-slate-50 dark:bg-slate-950 p-4 md:p-8 space-y-6 md:space-y-8 animate-in overflow-y-auto no-scrollbar pb-24 md:pb-8">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl md:text-3xl font-black text-slate-800 dark:text-white tracking-tighter">Manajemen <span class="text-red-500">Stok</span></h1>
        <p class="text-[10px] md:text-sm text-slate-500 font-medium">Kelola inventaris dengan presisi.</p>
      </div>
      <button @click="openAddModal" class="w-full md:w-auto btn-primary px-6 py-3.5 rounded-xl shadow-lg shadow-red-500/20 text-xs font-black uppercase tracking-widest">
        <Plus class="w-4 h-4 mr-2" />
        Tambah Produk
      </button>
    </div>

    <!-- Stats Mini Cards -->
    <div class="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
      <div class="card p-4 md:p-6 flex items-center gap-3 md:gap-6 group hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer">
        <div class="w-8 h-8 md:w-12 md:h-12 bg-blue-50 rounded-lg md:rounded-2xl flex items-center justify-center text-blue-500 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"><Package class="w-4 h-4 md:w-6 md:h-6" /></div>
        <div>
          <p class="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-500 transition-colors">Total</p>
          <h3 class="text-sm md:text-xl font-black group-hover:text-blue-500 transition-colors">{{ inventoryStore.products.length }} Item</h3>
        </div>
      </div>
      <div class="card p-4 md:p-6 flex items-center gap-3 md:gap-6 group hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer">
        <div class="w-8 h-8 md:w-12 md:h-12 bg-orange-50 rounded-lg md:rounded-2xl flex items-center justify-center text-orange-500 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"><AlertTriangle class="w-4 h-4 md:w-6 md:h-6" /></div>
        <div>
          <p class="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-500 transition-colors">Kritis</p>
          <h3 class="text-sm md:text-xl font-black group-hover:text-orange-500 transition-colors">{{ lowStockCount }} Item</h3>
        </div>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="card p-4 md:p-6 flex flex-col lg:flex-row gap-4 items-center hover:shadow-md transition-shadow duration-300">
      <div class="relative flex-1 w-full group">
        <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-red-500 transition-colors" />
        <input v-model="searchQuery" type="text" placeholder="Cari SKU/Nama..." class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-bold outline-none border-2 border-transparent focus:border-red-500/20 focus:bg-white dark:focus:bg-slate-900 transition-all shadow-inner" />
      </div>
      <div class="flex gap-2 w-full lg:w-auto">
        <select v-model="filterCategory" class="flex-1 lg:w-40 px-3 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-red-500/20 transition-all cursor-pointer">
          <option value="All">Kategori</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <select v-model="filterStock" class="flex-1 lg:w-40 px-3 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-red-500/20 transition-all cursor-pointer">
          <option value="All">Stok</option>
          <option value="Healthy">Sehat</option>
          <option value="Low">Menipis</option>
        </select>
      </div>
    </div>

    <!-- Inventory Content (Table for Desktop, Cards for Mobile) -->
    <div class="flex-1">
      <!-- Desktop Table -->
      <div class="hidden md:block space-y-8">
        <!-- Section: Available Products -->
        <div class="card overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <div class="px-8 py-4 bg-slate-50/30 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
              <div class="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              Produk Tersedia
            </h2>
            <span class="text-[9px] font-black bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-slate-500">{{ availableProducts.length }} Item</span>
          </div>
          <table class="w-full text-left">
            <thead class="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th class="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Produk</th>
                <th class="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Stok</th>
                <th class="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Harga</th>
                <th class="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50 dark:divide-slate-800">
              <tr v-for="product in availableProducts" :key="product.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/80 transition-colors duration-200 group">
                <td class="px-8 py-5">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-slate-300 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <img v-if="product.image" :src="product.image" class="w-full h-full object-cover rounded-xl" />
                      <Package v-else class="w-5 h-5" />
                    </div>
                    <div>
                      <p class="font-bold text-slate-800 dark:text-white text-sm group-hover:text-red-500 transition-colors duration-300">{{ product.name }}</p>
                      <p class="text-[9px] font-bold text-slate-400">{{ product.sku }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-8 py-5 text-center">
                  <span class="text-xs font-black text-slate-700 dark:text-white">{{ product.stock }} PCS</span>
                </td>
                <td class="px-8 py-5 font-black text-sm group-hover:scale-105 origin-left transition-transform duration-300">Rp{{ formatPrice(product.price) }}</td>
                <td class="px-8 py-5 text-right">
                  <div class="flex justify-end gap-2">
                    <button @click="openEditModal(product)" class="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-all active:scale-90"><Edit3 class="w-4 h-4" /></button>
                    <button @click="handleDelete(product.id)" class="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all active:scale-90"><Trash2 class="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section: Out of Stock Products -->
        <div v-if="outOfStockProducts.length > 0" class="card overflow-hidden hover:shadow-lg transition-shadow duration-300 border-red-100 dark:border-red-900/30">
          <div class="px-8 py-4 bg-red-50/30 dark:bg-red-900/10 border-b border-red-50 dark:border-red-900/30 flex items-center justify-between">
            <h2 class="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 flex items-center gap-2">
              <div class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
              Produk Habis
            </h2>
            <span class="text-[9px] font-black bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full text-red-500">{{ outOfStockProducts.length }} Item</span>
          </div>
          <table class="w-full text-left opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <tbody class="divide-y divide-slate-50 dark:divide-slate-800">
              <tr v-for="product in outOfStockProducts" :key="product.id" class="hover:bg-red-50/30 dark:hover:bg-red-900/5 transition-colors duration-200 group">
                <td class="px-8 py-5">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-slate-300 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <img v-if="product.image" :src="product.image" class="w-full h-full object-cover rounded-xl" />
                      <Package v-else class="w-5 h-5" />
                    </div>
                    <div>
                      <p class="font-bold text-slate-800 dark:text-white text-sm group-hover:text-red-500 transition-colors duration-300">{{ product.name }}</p>
                      <p class="text-[9px] font-bold text-slate-400">{{ product.sku }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-8 py-5 text-center">
                  <span class="text-[10px] font-black text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-1 rounded-full uppercase tracking-widest">HABIS ({{ product.stock }})</span>
                </td>
                <td class="px-8 py-5 font-black text-sm group-hover:scale-105 origin-left transition-transform duration-300">Rp{{ formatPrice(product.price) }}</td>
                <td class="px-8 py-5 text-right">
                  <div class="flex justify-end gap-2">
                    <button @click="openEditModal(product)" class="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-all active:scale-90"><Edit3 class="w-4 h-4" /></button>
                    <button @click="handleDelete(product.id)" class="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all active:scale-90"><Trash2 class="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Mobile Cards -->
      <div class="md:hidden space-y-4">
        <div v-for="product in filteredProducts" :key="product.id" class="card p-4 flex items-center gap-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div class="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <img v-if="product.image" :src="product.image" class="w-full h-full object-cover rounded-xl" />
            <Package v-else class="w-6 h-6 text-slate-200" />
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="font-black text-xs uppercase truncate group-hover:text-red-500 transition-colors">{{ product.name }}</h4>
            <p class="text-[9px] font-bold text-slate-400 mb-1">{{ product.sku }}</p>
            <div class="flex items-center gap-2">
              <span :class="['px-2 py-0.5 rounded text-[8px] font-black uppercase', product.stock > product.minStock ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500']">
                Stok: {{ product.stock }}
              </span>
              <span class="text-[10px] font-black text-slate-800 dark:text-white">Rp{{ formatPrice(product.price) }}</span>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <button @click="openEditModal(product)" class="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-all active:scale-90"><Edit3 class="w-3.5 h-3.5" /></button>
            <button @click="handleDelete(product.id)" class="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all active:scale-90"><Trash2 class="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </div>
    </div>

    <!-- Product Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-slate-900/20 dark:bg-black/40 backdrop-blur-md z-[200] flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[40px] p-6 md:p-10 animate-in shadow-2xl relative overflow-hidden border border-white/10">
        <div class="absolute top-0 left-0 w-full h-2 md:h-3 bg-gradient-to-r from-red-600 to-red-400"></div>
        <div class="flex items-center justify-between mb-6 md:mb-8">
          <h3 class="text-xl md:text-3xl font-black uppercase tracking-tighter">{{ isEditing ? 'Edit' : 'Tambah' }} Produk</h3>
          <button type="button" @click="showModal = false" class="p-2 md:p-3 bg-slate-50 dark:bg-slate-800 rounded-xl md:rounded-2xl text-slate-400 hover:text-red-500 hover:rotate-90 transition-all duration-300 active:scale-90"><X class="w-5 h-5" /></button>
        </div>
        <form @submit.prevent="handleSubmit" class="space-y-4 md:space-y-5">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama</label>
              <input v-model="form.name" required class="form-input transition-all duration-300 hover:shadow-sm focus:shadow-md" />
            </div>
            <div class="space-y-1">
              <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">SKU</label>
              <input v-model="form.sku" required class="form-input transition-all duration-300 hover:shadow-sm focus:shadow-md" />
            </div>
            <div class="space-y-1">
              <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Harga</label>
              <input v-model.number="form.price" type="number" required class="form-input transition-all duration-300 hover:shadow-sm focus:shadow-md" />
            </div>
            <div class="space-y-1">
              <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Stok</label>
              <input v-model.number="form.stock" type="number" required class="form-input transition-all duration-300 hover:shadow-sm focus:shadow-md" />
            </div>
            <div class="md:col-span-2 space-y-1">
              <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Kategori</label>
              <select v-model="form.categoryId" required class="form-input transition-all duration-300 hover:shadow-sm focus:shadow-md cursor-pointer">
                <option value="" disabled>Pilih Kategori</option>
                <option v-for="cat in inventoryStore.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
          </div>
          <div class="flex gap-3 pt-6">
            <button type="submit" class="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all duration-300">Simpan Perubahan</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus, Search, Package, AlertTriangle, Edit3, Trash2, X } from 'lucide-vue-next'
import { useInventoryStore } from '../stores/inventory'
import { useToastStore } from '../stores/toast'

const inventoryStore = useInventoryStore()
const toastStore = useToastStore()

const showModal = ref(false)
const isEditing = ref(false)
const currentEditId = ref(null)
const searchQuery = ref('')
const filterCategory = ref('All')
const filterStock = ref('All')

const form = ref({ name: '', sku: '', categoryId: '', price: 0, costPrice: 0, stock: 0, minStock: 5 })

const formatPrice = (price) => new Intl.NumberFormat('id-ID').format(price)
const categories = computed(() => [...new Set(inventoryStore.products.map(p => p.category?.name || 'Lainnya'))])
const lowStockCount = computed(() => inventoryStore.products.filter(p => p.stock <= p.minStock).length)

const filteredProducts = computed(() => {
  return inventoryStore.products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesCategory = filterCategory.value === 'All' || (p.category?.name || 'Lainnya') === filterCategory.value
    let matchesStock = true
    if (filterStock.value === 'Healthy') matchesStock = p.stock > p.minStock
    if (filterStock.value === 'Low') matchesStock = p.stock <= p.minStock
    return matchesSearch && matchesCategory && matchesStock
  })
})

const availableProducts = computed(() => filteredProducts.value.filter(p => p.stock > 0))
const outOfStockProducts = computed(() => filteredProducts.value.filter(p => p.stock <= 0))

const openAddModal = () => {
  isEditing.value = false
  form.value = { name: '', sku: '', categoryId: '', price: 0, costPrice: 0, stock: 0, minStock: 5 }
  showModal.value = true
}

const openEditModal = (product) => {
  isEditing.value = true
  currentEditId.value = product.id
  form.value = { ...product, categoryId: product.categoryId }
  showModal.value = true
}

const handleSubmit = async () => {
  const success = isEditing.value 
    ? await inventoryStore.updateProduct(currentEditId.value, form.value)
    : await inventoryStore.addProduct(form.value)
  
  if (success) {
    showModal.value = false
    toastStore.success('Berhasil!')
  }
}

const handleDelete = async (id) => {
  if (confirm('Hapus produk?')) {
    const result = await inventoryStore.deleteProduct(id)
    if (result.success) {
      toastStore.success('Dihapus!')
    } else {
      toastStore.error(result.message)
    }
  }
}

onMounted(() => {
  inventoryStore.fetchProducts()
  inventoryStore.fetchCategories()
})
</script>

<style scoped>
.card { @apply bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl md:rounded-[32px] shadow-sm; }
.form-input { @apply w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-bold outline-none border-2 border-transparent focus:border-red-500/10; }
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
