<script setup>
import { reactive, ref } from 'vue'
import StatusBadge from '../components/StatusBadge.vue'
import { formatEur, formatDate } from '../utils/format'
import { userBookings, setBookingStatus, updateBooking, notify } from '../store'

const editing = ref(null)
const form = reactive({ guests: 1, notes: '', travelerName: '' })
const error = ref('')

function startEdit(b) { editing.value = b.ref; Object.assign(form, { guests: b.guests, notes: b.notes || '', travelerName: b.travelerName }); error.value = '' }
function save(b) {
  const res = updateBooking(b.ref, { guests: Math.max(1, Number(form.guests) || 1), notes: form.notes, travelerName: form.travelerName })
  if (res.error) { error.value = res.error; return }
  editing.value = null
  notify('Dossier mis à jour.')
}
function cancel(b) {
  if (!confirm(`Annuler le dossier ${b.ref} ?`)) return
  setBookingStatus(b.ref, 'Annulée')
  notify(`Dossier ${b.ref} annulé.`)
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
    <div class="flex flex-wrap items-end justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg text-on-surface">Mes réservations</h1>
        <p class="text-body-md text-on-surface-variant mt-gutter-xs">Suivez l'état de vos dossiers et ajustez vos demandes avant le départ (aucun paiement en ligne requis).</p>
      </div>
      <router-link to="/" class="btn-outline"><span class="material-symbols-outlined text-title-md">add</span>Nouvelle réservation</router-link>
    </div>

    <div v-if="!userBookings.length" class="card p-gutter-xl text-center">
      <span class="material-symbols-outlined text-headline-lg text-on-surface-variant">luggage</span>
      <h2 class="font-headline text-headline-sm mt-gutter-sm">Aucune réservation pour le moment</h2>
      <router-link to="/" class="btn-primary mt-gutter-md">Découvrir les séjours</router-link>
    </div>

    <div class="grid grid-cols-1 gap-gutter-md">
      <article v-for="b in userBookings" :key="b.ref" class="card p-gutter-md flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-center justify-between gap-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <div class="flex items-center gap-gutter-sm">
              <span class="font-mono text-mono-sm text-on-surface-variant">{{ b.ref }}</span>
              <StatusBadge :status="b.status" />
            </div>
            <h3 class="font-headline text-headline-sm text-on-surface">{{ b.packageTitle }}</h3>
            <p class="text-body-md text-on-surface-variant">Départ le {{ formatDate(b.departureDate) }} · {{ b.guests }} voyageur{{ b.guests > 1 ? 's' : '' }} · {{ b.travelerName }}</p>
            <p v-if="b.notes" class="text-body-sm text-on-surface-variant italic">« {{ b.notes }} »</p>
          </div>
          <div class="flex items-center gap-gutter-lg">
            <div class="text-right">
              <span class="text-body-sm text-on-surface-variant block">Montant estimé</span>
              <span class="font-mono text-title-lg text-on-surface font-semibold tabular-nums">{{ formatEur(b.total) }}</span>
            </div>
            <div class="flex flex-col gap-gutter-xs items-end">
              <button v-if="b.status === 'En attente'" type="button" @click="startEdit(b)" class="px-gutter-sm py-gutter-xs rounded border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low">Modifier</button>
              <button v-if="b.status !== 'Annulée'" type="button" @click="cancel(b)" class="px-gutter-sm py-gutter-xs rounded border border-outline-variant text-label-md text-error hover:bg-error-container/40 transition-colors duration-state-change">Annuler le dossier</button>
            </div>
          </div>
        </div>

        <form v-if="editing === b.ref" @submit.prevent="save(b)" class="border-t border-outline-variant pt-gutter-md grid md:grid-cols-12 gap-gutter-md items-end">
          <label class="md:col-span-3 flex flex-col gap-gutter-xs"><span class="text-label-md">Voyageurs</span><input v-model.number="form.guests" type="number" min="1" max="8" class="field tabular-nums" required /></label>
          <label class="md:col-span-4 flex flex-col gap-gutter-xs"><span class="text-label-md">Voyageur principal</span><input v-model="form.travelerName" class="field" required /></label>
          <label class="md:col-span-5 flex flex-col gap-gutter-xs"><span class="text-label-md">Précisions</span><input v-model="form.notes" class="field" /></label>
          <p v-if="error" class="md:col-span-12 text-body-sm text-error">{{ error }}</p>
          <div class="md:col-span-12 flex gap-gutter-sm justify-end">
            <button type="button" class="btn-outline" @click="editing = null">Fermer</button>
            <button type="submit" class="btn-primary">Enregistrer</button>
          </div>
        </form>
      </article>
    </div>
  </div>
</template>
