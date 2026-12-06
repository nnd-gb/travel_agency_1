<script setup>
import { STATUS_CLASS } from '../utils/format'
defineProps({ status: String })
</script>
<template>
  <span class="inline-flex items-center px-gutter-sm py-0.5 rounded-sm text-label-sm" :class="STATUS_CLASS[status]">{{ status }}</span>
</template>
