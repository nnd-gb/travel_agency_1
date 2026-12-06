<script setup>
import { ui } from './store'
</script>

<template>
  <router-view />
  <Transition enter-active-class="transition duration-surface-enter" enter-from-class="opacity-0 translate-y-2" leave-active-class="transition duration-surface-exit" leave-to-class="opacity-0">
    <div v-if="ui.toast" :key="ui.toast.id" role="status"
      class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded shadow-lg text-body-md"
      :class="ui.toast.type === 'error' ? 'bg-error text-on-error' : 'bg-inverse-surface text-inverse-on-surface'">
      <span class="material-symbols-outlined text-title-md">{{ ui.toast.type === 'error' ? 'error' : 'check_circle' }}</span>
      {{ ui.toast.message }}
    </div>
  </Transition>
</template>
