<script setup>
import { ref, computed } from 'vue'
import BookingDrawer from '../components/BookingDrawer.vue'
import { formatEur, formatDate, categoryLabel } from '../utils/format'
import { packageById, upcomingDepartures, currentUser, toggleFavorite, notify, isAdmin } from '../store'

const props = defineProps({ id: String })
const pkg = computed(() => packageById(props.id))
const visible = computed(() => pkg.value && (pkg.value.published || isAdmin.value))
const deps = computed(() => (pkg.value ? upcomingDepartures(pkg.value) : []))
const open = ref(false)
const imgOk = ref(true)
const isFav = computed(() => !!currentUser.value?.favorites?.includes(props.id))
const canBook = computed(() => deps.value.some((d) => d.spots > 0))
function fav() { if (!toggleFavorite(props.id)) notify('Connectez-vous avec un compte client pour ajouter des favoris.', 'error') }
</script>

<template>
  <div v-if="!visible" class="max-w-3xl mx-auto px-gutter-lg py-gutter-xl text-center">
    <h1 class="font-headline text-headline-md">Séjour introuvable</h1>
    <router-link to="/" class="btn-primary mt-gutter-md">Retour au catalogue</router-link>
  </div>

  <div v-else>
    <div class="relative h-72 md:h-96 bg-surface-container-high overflow-hidden">
      <img v-if="imgOk && pkg.image" :src="pkg.image" :alt="pkg.title" @error="imgOk = false" class="w-full h-full object-cover" />
      <div v-else class="w-full h-full bg-gradient-to-br from-secondary-container to-surface-variant"></div>
      <div class="absolute inset-0 bg-gradient-to-t from-on-surface/70 to-transparent"></div>
      <div class="absolute bottom-0 inset-x-0">
        <div class="max-w-7xl mx-auto px-gutter-lg pb-gutter-lg text-on-primary">
          <router-link to="/" class="inline-flex items-center gap-1 text-label-md opacity-90 hover:opacity-100"><span class="material-symbols-outlined text-title-md">arrow_back</span>Tous les séjours</router-link>
          <p class="text-label-sm uppercase tracking-wider mt-gutter-sm opacity-90">{{ pkg.country }} · {{ categoryLabel(pkg.category) }}</p>
          <h1 class="font-headline text-display-lg-mobile md:text-display-lg">{{ pkg.title }}</h1>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-gutter-lg py-gutter-xl grid grid-cols-1 lg:grid-cols-3 gap-gutter-xl">
      <div class="lg:col-span-2 flex flex-col gap-gutter-xl">
        <section>
          <p class="text-body-lg text-on-surface-variant text-pretty">{{ pkg.description }}</p>
        </section>

        <section v-if="pkg.highlights?.length">
          <h2 class="font-headline text-headline-md mb-gutter-md">Les points forts</h2>
          <ul class="grid sm:grid-cols-2 gap-gutter-sm">
            <li v-for="h in pkg.highlights" :key="h" class="card p-gutter-md flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-title-md text-secondary">check_circle</span>
              <span class="text-body-md">{{ h }}</span>
            </li>
          </ul>
        </section>

        <section v-if="pkg.itinerary?.length">
          <h2 class="font-headline text-headline-md mb-gutter-md">L'itinéraire</h2>
          <ol class="flex flex-col gap-gutter-sm">
            <li v-for="(s, i) in pkg.itinerary" :key="i" class="card p-gutter-md flex gap-gutter-md">
              <span class="font-mono text-mono-md text-primary shrink-0 w-24">{{ s.label }}</span>
              <span class="text-body-md text-on-surface">{{ s.text }}</span>
            </li>
          </ol>
        </section>
      </div>

      <aside class="lg:sticky lg:top-24 self-start flex flex-col gap-gutter-md">
        <div class="card p-gutter-lg flex flex-col gap-gutter-md">
          <div class="flex items-end justify-between">
            <div>
              <span class="text-body-sm text-on-surface-variant block">À partir de</span>
              <span class="font-mono text-headline-md text-on-surface font-semibold tabular-nums">{{ formatEur(pkg.price) }}</span>
              <span class="text-body-sm text-on-surface-variant"> / voyageur</span>
            </div>
            <span class="font-mono text-mono-sm bg-surface-container-low border border-outline-variant px-gutter-sm py-gutter-xs rounded-sm">{{ pkg.durationDays }} jours</span>
          </div>

          <div>
            <h3 class="text-label-md text-on-surface mb-gutter-xs">Prochains départs</h3>
            <ul class="divide-y divide-outline-variant/60 border border-outline-variant rounded">
              <li v-for="d in deps" :key="d.id" class="flex items-center justify-between px-gutter-md py-gutter-sm text-body-md">
                <span>{{ formatDate(d.date) }}</span>
                <span class="tabular-nums text-body-sm" :class="d.spots === 0 ? 'text-error font-medium' : d.spots <= 3 ? 'text-warning font-medium' : 'text-on-surface-variant'">{{ d.spots === 0 ? 'Complet' : d.spots + ' place' + (d.spots > 1 ? 's' : '') }}</span>
              </li>
              <li v-if="!deps.length" class="px-gutter-md py-gutter-sm text-body-sm text-on-surface-variant">Aucun départ programmé.</li>
            </ul>
          </div>

          <button type="button" class="btn-primary w-full" :disabled="!canBook" @click="open = true">Réserver ce séjour</button>
          <button type="button" class="btn-outline w-full" @click="fav">
            <span class="material-symbols-outlined text-title-md text-primary" :class="{ filled: isFav }">favorite</span>{{ isFav ? 'Dans vos favoris' : 'Ajouter aux favoris' }}
          </button>
          <p class="text-body-sm text-on-surface-variant">Aucun paiement en ligne : votre conseiller confirme sous 24h.</p>
        </div>
      </aside>
    </div>

    <BookingDrawer v-if="open" :pkg="pkg" @close="open = false" />
  </div>
</template>
