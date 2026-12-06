<script setup>
import { computed } from 'vue'
import { state } from '../../store'
import { formatEur } from '../../utils/format'

const clients = computed(() => state.db.users.filter((u) => u.role === 'client').map((u) => {
  const mine = state.db.bookings.filter((b) => b.userId === u.id && b.status !== 'Annulée')
  return { ...u, count: mine.length, total: mine.reduce((s, b) => s + b.total, 0) }
}))
</script>

<template>
  <section class="card overflow-x-auto">
    <table class="w-full text-left border-collapse min-w-[640px]">
      <thead class="bg-surface-container-low border-b border-outline-variant">
        <tr>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Voyageur</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Email</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Dossiers</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Total cumulé</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-outline-variant/60">
        <tr v-for="c in clients" :key="c.id" class="hover:bg-surface-container-low/60">
          <td class="px-gutter-md py-gutter-sm text-body-md font-medium">{{ c.name }}</td>
          <td class="px-gutter-md py-gutter-sm text-body-md text-on-surface-variant">{{ c.email }}</td>
          <td class="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">{{ c.count }}</td>
          <td class="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">{{ formatEur(c.total) }}</td>
        </tr>
        <tr v-if="!clients.length"><td colspan="4" class="px-gutter-md py-gutter-xl text-center text-body-md text-on-surface-variant">Aucun client inscrit.</td></tr>
      </tbody>
    </table>
  </section>
</template>
