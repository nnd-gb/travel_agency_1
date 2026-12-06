<script setup>
import { state, ui, togglePublish, deletePackage, notify } from '../../store'
import { formatEur, categoryLabel } from '../../utils/format'

const totalSpots = (p) => (p.departures || []).reduce((s, d) => s + d.spots, 0)
function remove(p) {
  if (!confirm(`Supprimer définitivement « ${p.title} » ? Les réservations existantes sont conservées.`)) return
  deletePackage(p.id)
  notify('Forfait supprimé.')
}
</script>

<template>
  <section class="card overflow-x-auto">
    <table class="w-full text-left border-collapse min-w-[820px]">
      <thead class="bg-surface-container-low border-b border-outline-variant">
        <tr>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Forfait</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Destination</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Durée</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Tarif</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Départs / places</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant">Visibilité</th>
          <th class="px-gutter-md py-gutter-sm text-label-md text-on-surface-variant text-right">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-outline-variant/60">
        <tr v-for="p in state.db.packages" :key="p.id" class="hover:bg-surface-container-low/60 transition-colors duration-state-change">
          <td class="px-gutter-md py-gutter-sm">
            <span class="text-label-lg block">{{ p.title }}</span>
            <span class="text-body-sm text-on-surface-variant">{{ categoryLabel(p.category) }}</span>
          </td>
          <td class="px-gutter-md py-gutter-sm text-body-md text-on-surface-variant">{{ p.country }}</td>
          <td class="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">{{ p.durationDays }} jours</td>
          <td class="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">{{ formatEur(p.price) }}</td>
          <td class="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">{{ p.departures?.length || 0 }} / {{ totalSpots(p) }}</td>
          <td class="px-gutter-md py-gutter-sm">
            <span class="inline-flex items-center px-gutter-sm py-0.5 rounded-sm text-label-sm" :class="p.published ? 'bg-success-container text-on-success-container' : 'bg-surface-container text-on-surface-variant'">{{ p.published ? 'Publié' : 'Brouillon' }}</span>
          </td>
          <td class="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-gutter-md">
              <button type="button" class="text-label-md text-primary hover:underline" @click="ui.packageModal = { open: true, pkg: p }">Modifier</button>
              <button type="button" class="text-label-md text-primary hover:underline" @click="togglePublish(p.id)">{{ p.published ? 'Masquer' : 'Publier' }}</button>
              <button type="button" class="text-label-md text-error hover:underline" @click="remove(p)">Supprimer</button>
            </div>
          </td>
        </tr>
        <tr v-if="!state.db.packages.length"><td colspan="7" class="px-gutter-md py-gutter-xl text-center text-body-md text-on-surface-variant">Aucun forfait. Cliquez sur « Ajouter un forfait ».</td></tr>
      </tbody>
    </table>
  </section>
</template>
