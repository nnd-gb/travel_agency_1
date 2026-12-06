<script setup>
import { ref, computed } from 'vue'
import { formatEur, formatDate, categoryLabel } from '../utils/format'
import { nextDeparture, currentUser, isClient, toggleFavorite, notify } from '../store'

const props = defineProps({ pkg: Object })
defineEmits(['book'])

const imgOk = ref(true)
const next = computed(() => nextDeparture(props.pkg))
const isFav = computed(() => !!currentUser.value?.favorites?.includes(props.pkg.id))

function fav() {
  if (!toggleFavorite(props.pkg.id)) notify('Connectez-vous avec un compte client pour ajouter des favoris.', 'error')
}
</script>

<template>
  <article class="card overflow-hidden flex flex-col justify-between h-full relative">
    <div>
      <router-link :to="{ name: 'sejour', params: { id: pkg.id } }" class="block relative aspect-[16/10] bg-surface-container-high overflow-hidden">
        <img v-if="imgOk && pkg.image" :src="pkg.image" :alt="pkg.title" @error="imgOk = false" loading="lazy" class="w-full h-full object-cover" />
        <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary-container to-surface-variant">
          <span class="material-symbols-outlined text-display-lg text-secondary">landscape</span>
        </div>
      </router-link>
      <button type="button" @click="fav" :aria-pressed="isFav" :title="isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'"
        class="absolute top-gutter-sm right-gutter-sm w-9 h-9 rounded-full bg-surface-container-lowest/90 border border-outline-variant flex items-center justify-center hover:border-primary">
        <span class="material-symbols-outlined text-title-md text-primary" :class="{ filled: isFav }">favorite</span>
      </button>
      <div class="p-gutter-md flex flex-col gap-gutter-sm">
        <header class="flex items-start justify-between gap-gutter-sm">
          <div>
            <p class="text-label-sm text-secondary uppercase tracking-wider">{{ pkg.country }} · {{ categoryLabel(pkg.category) }}</p>
            <h2 class="font-headline text-headline-sm text-on-surface mt-0.5">
              <router-link :to="{ name: 'sejour', params: { id: pkg.id } }" class="hover:text-primary">{{ pkg.title }}</router-link>
            </h2>
          </div>
          <span class="font-mono text-mono-sm bg-surface-container-low text-on-surface px-gutter-sm py-gutter-xs rounded-sm border border-outline-variant shrink-0 tabular-nums">{{ pkg.durationDays }} jours</span>
        </header>
        <p class="text-body-md text-on-surface-variant text-pretty">{{ pkg.description }}</p>
        <div class="flex items-center justify-between text-body-sm text-on-surface-variant pt-gutter-xs">
          <span v-if="next">Prochain départ : <strong class="text-on-surface font-medium">{{ formatDate(next.date) }}</strong></span>
          <span v-else>Aucun départ ouvert</span>
          <span v-if="next" class="tabular-nums" :class="{ 'text-error font-medium': next.spots <= 3 }">{{ next.spots }} place{{ next.spots > 1 ? 's' : '' }}</span>
        </div>
      </div>
    </div>
    <footer class="px-gutter-md py-gutter-sm bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
      <div>
        <span class="text-body-sm text-on-surface-variant block">À partir de</span>
        <span class="font-mono text-title-lg text-on-surface font-semibold tabular-nums">{{ formatEur(pkg.price) }}</span>
      </div>
      <button type="button" class="btn-primary" :disabled="!next" @click="$emit('book', pkg)">Réserver ce séjour</button>
    </footer>
  </article>
</template>
