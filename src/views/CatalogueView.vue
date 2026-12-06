<script setup>
import { ref, computed } from 'vue'
import PackageCard from '../components/PackageCard.vue'
import BookingDrawer from '../components/BookingDrawer.vue'
import { CATEGORIES, durationGroup } from '../utils/format'
import { publishedPackages, currentUser, nextDeparture } from '../store'

const query = ref('')
const duration = ref('all')
const budget = ref(99999)
const category = ref('all')
const sort = ref('default')
const onlyFavs = ref(false)
const bookingPkg = ref(null)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = publishedPackages.value.filter((p) =>
    (!q || [p.title, p.country, p.description, ...(p.highlights || [])].some((t) => t.toLowerCase().includes(q))) &&
    (category.value === 'all' || p.category === category.value) &&
    (duration.value === 'all' || durationGroup(p.durationDays) === duration.value) &&
    p.price <= budget.value &&
    (!onlyFavs.value || currentUser.value?.favorites?.includes(p.id)))
  const by = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'duration': (a, b) => a.durationDays - b.durationDays,
    'date': (a, b) => (nextDeparture(a)?.date || '9').localeCompare(nextDeparture(b)?.date || '9'),
  }[sort.value]
  return by ? [...list].sort(by) : list
})

function reset() { query.value = ''; duration.value = 'all'; budget.value = 99999; category.value = 'all'; sort.value = 'default'; onlyFavs.value = false }
const chip = (active) => active
  ? 'px-gutter-md py-1.5 rounded border border-primary bg-primary text-on-primary text-label-md transition-colors duration-state-change'
  : 'px-gutter-md py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary text-label-md transition-colors duration-state-change'
</script>

<template>
  <section>
    <div class="bg-surface-container-low border-b border-outline-variant">
      <div class="max-w-7xl mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div class="max-w-2xl">
          <h1 class="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">Itinéraires sur mesure, réservés sans friction</h1>
          <p class="text-body-lg text-on-surface-variant text-pretty mt-gutter-sm">Parcourez notre collection de séjours accompagnés, filtrez selon vos dates et réservez votre place en quelques clics.</p>
        </div>

        <div class="card p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <label class="md:col-span-5 flex flex-col gap-gutter-xs">
            <span class="text-label-md text-on-surface">Destination ou mot-clé</span>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined text-on-surface-variant text-title-md absolute left-gutter-sm pointer-events-none">search</span>
              <input v-model="query" type="search" placeholder="Kyoto, Marrakech, Santorin, Patagonie..." class="field pl-9" />
            </div>
          </label>
          <label class="md:col-span-3 flex flex-col gap-gutter-xs">
            <span class="text-label-md text-on-surface">Durée souhaitée</span>
            <select v-model="duration" class="field">
              <option value="all">Toutes les durées</option>
              <option value="short">Court séjour (5–7 jours)</option>
              <option value="medium">Circuit (8–10 jours)</option>
              <option value="long">Grand voyage (11+ jours)</option>
            </select>
          </label>
          <label class="md:col-span-2 flex flex-col gap-gutter-xs">
            <span class="text-label-md text-on-surface">Budget max</span>
            <select v-model.number="budget" class="field">
              <option :value="99999">Sans limite</option>
              <option :value="2000">Jusqu'à 2 000 €</option>
              <option :value="3000">Jusqu'à 3 000 €</option>
              <option :value="4500">Jusqu'à 4 500 €</option>
            </select>
          </label>
          <div class="md:col-span-2"><button type="button" class="btn-outline w-full" @click="reset">Réinitialiser</button></div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-gutter-md">
          <div class="flex flex-wrap items-center gap-gutter-sm" role="group">
            <button type="button" :class="chip(category === 'all')" @click="category = 'all'">Tous les voyages</button>
            <button v-for="c in CATEGORIES" :key="c.value" type="button" :class="chip(category === c.value)" @click="category = c.value">{{ c.label }}</button>
            <button v-if="currentUser?.role === 'client'" type="button" :class="chip(onlyFavs)" @click="onlyFavs = !onlyFavs" class="inline-flex items-center gap-1">
              <span class="material-symbols-outlined text-title-md" :class="{ filled: onlyFavs }">favorite</span>Favoris
            </button>
          </div>
          <div class="flex items-center gap-gutter-md">
            <p class="text-body-sm text-on-surface-variant tabular-nums">{{ filtered.length }} forfait{{ filtered.length > 1 ? 's' : '' }} disponible{{ filtered.length > 1 ? 's' : '' }}</p>
            <select v-model="sort" aria-label="Trier" class="field !w-auto !py-1 text-body-sm">
              <option value="default">Trier : pertinence</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
              <option value="duration">Durée</option>
              <option value="date">Prochain départ</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-gutter-lg py-gutter-xl">
      <div v-if="filtered.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
        <PackageCard v-for="p in filtered" :key="p.id" :pkg="p" @book="bookingPkg = $event" />
      </div>
      <div v-else class="card p-gutter-xl text-center">
        <span class="material-symbols-outlined text-headline-lg text-on-surface-variant mb-gutter-sm">travel_explore</span>
        <h2 class="font-headline text-headline-sm text-on-surface">Aucun forfait ne correspond à ces critères</h2>
        <p class="text-body-md text-on-surface-variant mt-gutter-xs mb-gutter-md">Élargissez votre budget ou réinitialisez les filtres pour afficher toute la collection.</p>
        <button type="button" class="btn-primary" @click="reset">Afficher tous les séjours</button>
      </div>
    </div>

    <BookingDrawer v-if="bookingPkg" :pkg="bookingPkg" @close="bookingPkg = null" />
  </section>
</template>
