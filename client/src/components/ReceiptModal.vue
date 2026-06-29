<template>
  <div v-if="show" id="receipt-modal-root" class="fixed inset-0 bg-black/80 backdrop-blur-xl z-[500] flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white text-slate-900 w-full max-w-sm rounded-3xl p-6 md:p-8 animate-in shadow-2xl relative my-8">
      <!-- Print Area -->
      <div id="receipt-print" class="receipt-container">
        <div class="receipt-header">
          <h2 class="receipt-title">{{ settingsStore.settingsData?.informasi_toko || 'KASIR ZET' }}</h2>
          <p class="receipt-subtitle">Premium POS System</p>
          <p class="receipt-address">Jl. Digital No. 123, Indonesia</p>
          <div class="receipt-divider"></div>
        </div>

        <div class="receipt-info">
          <div class="info-row"><span>No:</span> <span class="info-value">{{ transaction?.invoiceNumber }}</span></div>
          <div class="info-row"><span>Tgl:</span> <span>{{ formatDate(transaction?.createdAt) }}</span></div>
          <div class="info-row"><span>Ksr:</span> <span class="uppercase">{{ userName || 'Staff' }}</span></div>
          <div class="info-row border-top"><span>Cust:</span> <span class="info-value uppercase">{{ customerName || 'Pelanggan' }}</span></div>
        </div>

        <div class="receipt-divider"></div>

        <div class="receipt-items">
          <div v-for="item in normalizedItems" :key="item.id || item.productId" class="item-row">
            <div class="item-main">
              <span class="item-name">{{ item.name }}</span>
              <span class="item-total">Rp{{ formatPrice(item.subtotal) }}</span>
            </div>
            <div v-if="item.note" class="item-note">- {{ item.note }}</div>
            <div class="item-details">
              <span>{{ item.quantity }} x Rp{{ formatPrice(item.price) }}</span>
            </div>
          </div>
        </div>

        <div class="receipt-divider"></div>

        <div class="receipt-summary">
          <div class="summary-row"><span>Subtotal</span> <span>Rp{{ formatPrice(transaction?.totalAmount) }}</span></div>
          <div class="summary-row"><span>Pajak (10%)</span> <span>Rp{{ formatPrice(transaction?.tax) }}</span></div>
          <div class="summary-row total-row">
            <span>TOTAL</span> 
            <span>Rp{{ formatPrice(transaction?.payableAmount) }}</span>
          </div>
          <div class="summary-row payment-info"><span>Bayar ({{ transaction?.paymentMethod }})</span> <span>Rp{{ formatPrice(transaction?.paidAmount) }}</span></div>
          <div class="summary-row"><span>Kembali</span> <span>Rp{{ formatPrice(transaction?.changeAmount) }}</span></div>
        </div>

        <div class="receipt-footer">
          <div class="receipt-divider"></div>
          <p class="thanks">{{ settingsStore.settingsData?.tampilan_struk || 'TERIMA KASIH' }}</p>
          <p class="disclaimer">Barang yang sudah dibeli tidak dapat ditukar/dikembalikan</p>
          <p class="powered">Powered by KasirZet</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="mt-8 flex gap-3 print:hidden">
        <button @click="printReceipt" class="flex-1 py-4 bg-slate-900 text-white font-black rounded-xl uppercase text-[9px] flex items-center justify-center gap-2 active:scale-95 transition-transform">
          <Printer class="w-4 h-4" /> Cetak Struk
        </button>
        <button @click="$emit('close')" class="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-xl uppercase text-[9px] active:scale-95 transition-transform">Selesai</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Printer } from 'lucide-vue-next'
import { useSettingsStore } from '../stores/settings'

const settingsStore = useSettingsStore()

const props = defineProps({
  show: Boolean,
  transaction: Object,
  items: Array,
  userName: String,
  customerName: String
})

const emit = defineEmits(['close'])

const formatPrice = (price) => new Intl.NumberFormat('id-ID').format(price || 0)
const formatDate = (date) => {
  if (!date) return new Date().toLocaleString('id-ID')
  return new Date(date).toLocaleString('id-ID')
}

// Normalize items because POS and History might use different field names
const normalizedItems = computed(() => {
  return props.items?.map(item => ({
    ...item,
    name: item.name || item.productName // Support both formats
  })) || []
})

const printReceipt = () => {
  window.print()
}
</script>

<style scoped>
@media print {
  /* Reset page settings */
  @page {
    margin: 0;
    size: auto;
  }

  /* Force the body to be white and handle visibility */
  html, body {
    background: white !important;
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
    overflow: visible !important;
  }

  /* Hide ALL content by default using visibility */
  body * {
    visibility: hidden !important;
    background-color: transparent !important;
    background-image: none !important;
    border: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    animation: none !important;
  }

  /* Specifically ensure the receipt and its contents are visible */
  #receipt-print, #receipt-print * {
    visibility: visible !important;
  }

  /* Center the receipt on the page */
  #receipt-print {
    display: block !important;
    width: 80mm !important;
    margin: 40px auto !important; /* Center horizontally with top margin */
    background-color: white !important;
    padding: 20px !important;
    position: relative !important;
    z-index: 9999999 !important;
    box-shadow: none !important;
    border: none !important;
  }

  /* Ensure parents don't block the receipt or show background decorations */
  #app, #receipt-modal-root, .bg-white, .shadow-2xl, .animate-in {
    visibility: visible !important;
    background: transparent !important;
    box-shadow: none !important;
    display: block !important;
    position: static !important;
    width: auto !important;
    height: auto !important;
    border: none !important;
    backdrop-filter: none !important;
  }

  /* Maintain layout for items */
  #receipt-print .info-row, 
  #receipt-print .item-main, 
  #receipt-print .summary-row {
    display: flex !important;
    justify-content: space-between !important;
  }

  /* Explicitly hide the UI buttons */
  .print\:hidden, button, .mt-8 {
    display: none !important;
    visibility: hidden !important;
  }
}

.receipt-container {
  font-family: 'Courier New', Courier, monospace;
  color: #000;
  background: white;
  padding: 15px;
  width: 100%;
}

.receipt-header {
  text-align: center;
  margin-bottom: 10px;
}

.receipt-title {
  font-size: 18px;
  font-weight: 900;
  margin-bottom: 2px;
}

.receipt-subtitle {
  font-size: 10px;
  font-weight: bold;
}

.receipt-address {
  font-size: 9px;
  opacity: 0.8;
}

.receipt-divider {
  border-bottom: 1px dashed #000;
  margin: 10px 0;
}

.receipt-info {
  font-size: 11px;
  line-height: 1.4;
}

.info-row {
  display: flex;
  justify-content: space-between;
}

.info-value {
  font-weight: bold;
}

.info-row.border-top {
  border-top: 1px dashed #eee;
  padding-top: 4px;
  margin-top: 4px;
}

.receipt-items {
  margin: 15px 0;
}

.item-row {
  margin-bottom: 8px;
}

.item-main {
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  font-size: 12px;
}

.item-name {
  text-transform: uppercase;
}

.item-note {
  font-size: 10px;
  font-style: italic;
  margin-left: 10px;
  opacity: 0.7;
}

.item-details {
  font-size: 10px;
  opacity: 0.6;
}

.receipt-summary {
  font-size: 11px;
  line-height: 1.6;
}

.summary-row {
  display: flex;
  justify-content: space-between;
}

.total-row {
  font-size: 16px;
  font-weight: 900;
  border-top: 2px solid #000;
  margin-top: 8px;
  padding-top: 4px;
}

.payment-info {
  margin-top: 8px;
}

.receipt-footer {
  text-align: center;
  margin-top: 20px;
}

.thanks {
  font-weight: 900;
  font-size: 14px;
  margin-bottom: 4px;
}

.disclaimer {
  font-size: 9px;
  opacity: 0.7;
}

.powered {
  font-size: 8px;
  margin-top: 15px;
  font-weight: bold;
}

.animate-in {
  animation: fadeIn 0.4s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
