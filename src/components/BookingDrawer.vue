<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { formatEur, formatDate } from '../utils/format'
import { upcomingDepartures, currentUser, isClient, createBooking, notify } from '../store'

const props = defineProps({ pkg: Object })
const emit = defineEmits(['close'])
const router = useRouter()

const departures = computed(() => upcomingDepartures(props.pkg).filter((d) => d.spots > 0))
const departureId = ref(departures.value[0]?.id || '')
const guests = ref(2)
const name = ref(currentUser.value?.name || '')
const notes = ref('')
const error = ref('')

const dep = computed(() => departures.value.find((d) => d.id === departureId.value))
const maxGuests = computed(() => Math.min(8, dep.value?.spots || 1))
watch(departureId, () => { if (guests.value > maxGuests.value) guests.value = maxGuests.value })
const total = computed(() => props.pkg.price * Math.max(1, Number(guests.value) || 1))

function submit() {
  error.value = ''
  const res = createBooking({
    packageId: props.pkg.id, departureId: departureId.value,
    guests: Math.max(1, Number(guests.value) || 1), travelerName: name.value, notes: notes.value,
  })
  if (res.error) { error.value = res.error; return }
  notify(`Demande ${res.booking.ref} enregistrée.`)
  emit('close')
  router.push({ name: 'reservations' })
}
</script>

<template>
  <div class="fixed inset-0 z-40 bg-on-surface/40 flex justify-end" @click.self="$emit('close')">
    <aside class="w-full max-w-md bg-surface-container-lowest border-l border-outline-variant h-full flex flex-col overflow-y-auto">
      <div class="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
        <div>
          <span class="text-label-sm text-secondary uppercase">Demande de réservation</span>
          <h2 class="font-headline text-headline-sm text-on-surface">{{ pkg.title }}</h2>
        </div>
        <button type="button" @click="$emit('close')" aria-label="Fermer" class="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant hover:bg-surface-container-low">
          <span class="material-symbols-outlined text-title-md">close</span>
        </button>
      </div>

      <!-- Connexion requise -->
      <div v-if="!isClient" class="p-gutter-lg flex flex-col gap-gutter-md">
        <div class="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
          <p class="text-body-md text-on-surface">Connectez-vous avec un compte client pour envoyer une demande de réservation.</p>
        </div>
        <router-link :to="{ name: 'login', query: { redirect: $route.fullPath } }" class="btn-primary" @click="$emit('close')">Se connecter</router-link>
        <router-link :to="{ name: 'register' }" class="btn-outline" @click="$emit('close')">Créer un compte</router-link>
      </div>

      <form v-else @submit.prevent="submit" class="p-gutter-lg flex flex-col gap-gutter-md">
        <div class="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex items-center justify-between">
          <div>
            <span class="text-body-sm text-on-surface-variant block">Tarif par voyageur</span>
            <span class="font-mono text-title-lg font-semibold text-on-surface tabular-nums">{{ formatEur(pkg.price) }}</span>
          </div>
          <span class="font-mono text-mono-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs rounded-sm">{{ pkg.durationDays }} jours</span>
        </div>

        <label class="flex flex-col gap-gutter-xs">
          <span class="text-label-md text-on-surface">Date de départ souhaitée</span>
          <select v-model="departureId" class="field" required>
            <option v-for="d in departures" :key="d.id" :value="d.id">{{ formatDate(d.date) }} ({{ d.spots }} place{{ d.spots > 1 ? 's' : '' }} restante{{ d.spots > 1 ? 's' : '' }})</option>
          </select>
        </label>

        <label class="flex flex-col gap-gutter-xs">
          <span class="text-label-md text-on-surface">Nombre de voyageurs</span>
          <input v-model.number="guests" type="number" min="1" :max="maxGuests" class="field tabular-nums" required />
        </label>

        <label class="flex flex-col gap-gutter-xs">
          <span class="text-label-md text-on-surface">Voyageur principal</span>
          <input v-model="name" type="text" required class="field" />
        </label>

        <label class="flex flex-col gap-gutter-xs">
          <span class="text-label-md text-on-surface">Précisions (régime, chambre, vol)</span>
          <textarea v-model="notes" rows="2" placeholder="Optionnel : préférence de literie ou départ depuis Lyon..." class="field"></textarea>
        </label>

        <div class="border-t border-outline-variant pt-gutter-md flex items-center justify-between">
          <span class="text-body-md text-on-surface-variant">Total estimé</span>
          <span class="font-mono text-headline-sm text-primary font-semibold tabular-nums">{{ formatEur(total) }}</span>
        </div>

        <p v-if="error" class="text-body-sm text-error">{{ error }}</p>
        <p class="text-body-sm text-on-surface-variant">Aucun règlement immédiat : votre conseiller confirme la disponibilité sous 24h.</p>
        <button type="submit" class="btn-primary w-full" :disabled="!departures.length">Confirmer la demande</button>
      </form>
    </aside>
  </div>
</template>
