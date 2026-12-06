<script setup>
import { ref, computed } from 'vue'
import StatusBadge from '../../components/StatusBadge.vue'
import { state, setBookingStatus, notify } from '../../store'
import { formatEur, formatDate } from '../../utils/format'

const filter = ref('all')
const q = ref('')
const FILTERS = [['all', 'Toutes'], ['En attente', 'En attente'], ['Confirmée', 'Confirmées'], ['Annulée', 'Annulées']]

const rows = computed(() => {
  const s = q.value.trim().toLowerCase()
  return state.db.bookings.filter((b) =>
    (filter.value === 'all' || b.status === filter.value) &&
    (!s || [b.ref, b.travelerName, b.packageTitle].some((t) => t.toLowerCase().includes(s))))
})
const chip = (a) => a ? 'bg-primary text-on-primary' : 'border border-outline-variant bg-surface-container-low text-on-surface hover:border-primary'

function set(b, status) {
  if (status === 'Annulée' && !confirm(`Annuler le dossier ${b.ref} ? Les places seront libérées.`)) return
  setBookingStatus(b.ref, status)
  notify(`Dossier ${b.ref} : ${status.toLowerCase()}.`)
}
const clientName = (b) => state.db.users.find((u) => u.id === b.userId)?.name || b.travelerName
</script>

<template>
  <section class="flex flex-col gap-gutter-md">
    <div class="card p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex flex-wrap items-center gap-gutter-xs" role="group">
        <button v-for="[v, l] in FILTERS" :key="v" type="button" class="px-gutter-sm py-1.5 rounded text-label-md" :class="chip(filter === v)" @click="filter = v">{{ l }}</button>
      </div>
      <div class="relative w-full sm:w-72">
        <span class="material-symbols-outlined text-on-surface-variant text-title-md absolute left-gutter-sm top-1/2 -translate-y-1/2 pointer-events-none">search</span>
        <input v-model="q" type="search" placeholder="Rechercher référence, client, séjour..." class="field pl-9 !py-1.5" />
      </div>
    </div>

    <div class="card overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[760px]">
        <thead class="bg-surface-container-low border-b border-outline-variant">
          <tr>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Référence</th>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Client</th>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Forfait</th>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Départ</th>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Montant</th>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Statut</th>
            <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-outline-variant/60">
          <tr v-for="b in rows" :key="b.ref" class="hover:bg-surface-container-low/60 transition-colors duration-state-change">
            <td class="px-gutter-md py-gutter-sm whitespace-nowrap font-mono text-mono-md">{{ b.ref }}</td>
            <td class="px-gutter-md py-gutter-sm whitespace-nowrap text-label-lg">{{ clientName(b) }}</td>
            <td class="px-gutter-md py-gutter-sm text-body-md">
              {{ b.packageTitle }}
              <p v-if="b.notes" class="text-body-sm text-on-surface-variant italic">« {{ b.notes }} »</p>
            </td>
            <td class="px-gutter-md py-gutter-sm whitespace-nowrap text-body-md text-on-surface-variant">{{ formatDate(b.departureDate) }} ({{ b.guests }} pers.)</td>
            <td class="px-gutter-md py-gutter-sm whitespace-nowrap text-right font-mono text-mono-md tabular-nums">{{ formatEur(b.total) }}</td>
            <td class="px-gutter-md py-gutter-sm whitespace-nowrap"><StatusBadge :status="b.status" /></td>
            <td class="px-gutter-md py-gutter-sm whitespace-nowrap text-right">
              <div class="inline-flex items-center gap-gutter-sm">
                <button v-if="b.status === 'En attente'" type="button" class="text-label-md text-success hover:underline" @click="set(b, 'Confirmée')">Confirmer</button>
                <button v-if="b.status !== 'Annulée'" type="button" class="text-label-md text-error hover:underline" @click="set(b, 'Annulée')">Annuler</button>
                <span v-else class="text-body-sm text-on-surface-variant">—</span>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="7" class="px-gutter-md py-gutter-xl text-center text-body-md text-on-surface-variant">Aucune réservation ne correspond.</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
