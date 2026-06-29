<template>
  <div :class="['animate-pulse bg-slate-200 dark:bg-slate-800 rounded-lg', className]"></div>
</template>

<script setup>
defineProps({
  className: {
    type: String,
    default: ''
  }
})
</script>
