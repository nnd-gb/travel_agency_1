<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PackageFormModal from '../../components/PackageFormModal.vue'
import { state, ui, currentUser, logout, resetData, notify } from '../../store'
import { formatEur } from '../../utils/format'

const route = useRoute()
const router = useRouter()

const kpis = computed(() => {
  const b = state.db.bookings
  return {
    active: b.filter((x) => x.status !== 'Annulée').length,
    pending: b.filter((x) => x.status === 'En attente').length,
    revenue: b.filter((x) => x.status === 'Confirmée').reduce((s, x) => s + x.total, 0),
    published: state.db.packages.filter((p) => p.published).length,
  }
})
const navItems = [
  { to: 'admin-bookings', icon: 'receipt_long', label: 'Réservations' },
  { to: 'admin-packages', icon: 'luggage', label: 'Catalogue forfaits' },
  { to: 'admin-clients', icon: 'group', label: 'Clients' },
]
const initials = computed(() => (currentUser.value?.name || '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase())
const syncLabel = computed(() => ({
  saved: ['cloud_done', 'Synchronisé avec data/db.json', 'text-success'],
  unavailable: ['cloud_off', 'Mode local (localStorage seul)', 'text-warning'],
  error: ['error', 'Échec d’écriture du fichier', 'text-error'],
  idle: ['cloud', 'En attente', 'text-on-surface-variant'],
}[state.sync]))

function signOut() { logout(); router.push('/') }
function reset() {
  if (!confirm('Réinitialiser toutes les données avec le jeu de démonstration ? Les modifications seront perdues.')) return
  resetData(); notify('Données réinitialisées.'); router.push('/connexion')
}
const navBase = 'flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-label-lg whitespace-nowrap transition-colors duration-state-change'
</script>

<template>
  <div class="min-h-screen flex flex-col lg:flex-row">
    <aside class="w-full lg:w-60 shrink-0 bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col justify-between">
      <div class="p-gutter-md flex flex-col gap-gutter-lg">
        <div class="flex items-center gap-gutter-sm pb-gutter-md border-b border-outline-variant">
          <span class="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center font-headline text-title-md font-bold">T</span>
          <div>
            <span class="font-headline text-title-md font-bold block leading-none">Terre &amp; Mer</span>
            <span class="text-label-sm text-secondary block mt-0.5">Console Admin</span>
          </div>
        </div>
        <nav aria-label="Navigation administration" class="flex lg:flex-col gap-gutter-xs overflow-x-auto">
          <router-link v-for="n in navItems" :key="n.to" :to="{ name: n.to }" custom v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :class="[navBase, isActive ? 'bg-surface-container-low text-primary border border-outline-variant' : 'text-on-surface-variant hover:bg-surface-container-low']">
              <span class="material-symbols-outlined text-title-md">{{ n.icon }}</span>{{ n.label }}
            </a>
          </router-link>
        </nav>
      </div>

      <div class="hidden lg:flex p-gutter-md border-t border-outline-variant flex-col gap-gutter-sm">
        <div class="flex items-center gap-1 text-body-sm" :class="syncLabel[2]">
          <span class="material-symbols-outlined text-title-md">{{ syncLabel[0] }}</span>{{ syncLabel[1] }}
        </div>
        <div class="flex items-center gap-gutter-sm">
          <span class="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center text-label-md font-semibold">{{ initials }}</span>
          <div>
            <span class="text-label-md block">{{ currentUser?.name }}</span>
            <span class="text-body-sm text-on-surface-variant block">{{ currentUser?.title || 'Administrateur' }}</span>
          </div>
        </div>
        <router-link to="/" class="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface-container-low hover:border-primary text-label-md">
          <span class="material-symbols-outlined text-title-md">open_in_new</span>Voir portail client
        </router-link>
        <div class="flex justify-between text-label-md">
          <button type="button" class="text-on-surface-variant hover:text-primary" @click="signOut">Déconnexion</button>
          <button type="button" class="text-on-surface-variant hover:text-error" @click="reset">Réinitialiser</button>
        </div>
      </div>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header class="bg-surface-container-lowest border-b border-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-md text-on-surface">{{ route.meta.title }}</h1>
          <p class="text-body-sm text-on-surface-variant">{{ route.meta.subtitle }}</p>
        </div>
        <button type="button" class="btn-primary" @click="ui.packageModal = { open: true, pkg: null }">
          <span class="material-symbols-outlined text-title-md">add</span>Ajouter un forfait
        </button>
      </header>

      <main class="p-gutter-lg flex flex-col gap-gutter-lg">
        <section aria-label="Indicateurs clés" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
          <article class="card p-gutter-md flex flex-col gap-gutter-sm">
            <header class="flex items-center justify-between"><h2 class="text-label-md text-on-surface-variant">Réservations actives</h2><span class="material-symbols-outlined text-secondary text-title-lg">luggage</span></header>
            <p class="font-headline text-headline-lg tabular-nums">{{ kpis.active }}</p>
          </article>
          <article class="card p-gutter-md flex flex-col gap-gutter-sm">
            <header class="flex items-center justify-between"><h2 class="text-label-md text-on-surface-variant">En attente d'action</h2><span class="material-symbols-outlined text-warning text-title-lg">schedule</span></header>
            <div class="flex items-baseline justify-between">
              <p class="font-headline text-headline-lg tabular-nums">{{ kpis.pending }}</p>
              <span v-if="kpis.pending" class="font-mono text-mono-sm text-on-warning-container bg-warning-container px-gutter-xs py-0.5 rounded-sm">À traiter</span>
            </div>
          </article>
          <article class="card p-gutter-md flex flex-col gap-gutter-sm">
            <header class="flex items-center justify-between"><h2 class="text-label-md text-on-surface-variant">Volume confirmé</h2><span class="material-symbols-outlined text-primary text-title-lg">payments</span></header>
            <div class="flex items-baseline justify-between">
              <p class="font-headline text-headline-lg tabular-nums">{{ formatEur(kpis.revenue) }}</p>
              <span class="font-mono text-mono-sm text-on-surface-variant">EUR</span>
            </div>
          </article>
          <article class="card p-gutter-md flex flex-col gap-gutter-sm">
            <header class="flex items-center justify-between"><h2 class="text-label-md text-on-surface-variant">Forfaits publiés</h2><span class="material-symbols-outlined text-secondary text-title-lg">public</span></header>
            <div class="flex items-baseline justify-between">
              <p class="font-headline text-headline-lg tabular-nums">{{ kpis.published }}</p>
              <span class="font-mono text-mono-sm text-success bg-success-container px-gutter-xs py-0.5 rounded-sm">En ligne</span>
            </div>
          </article>
        </section>

        <router-view />
      </main>
    </div>

    <PackageFormModal v-if="ui.packageModal.open" />
  </div>
</template>
