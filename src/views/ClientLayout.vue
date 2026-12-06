<script setup>
import { useRouter } from 'vue-router'
import { currentUser, isAdmin, activeUserBookingCount, logout, notify } from '../store'

const router = useRouter()
const tabBase = 'px-gutter-md py-gutter-sm rounded text-label-lg transition-colors duration-state-change inline-flex items-center gap-gutter-sm'
function signOut() {
  logout()
  notify('Vous êtes déconnecté.')
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div class="max-w-7xl mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <div class="flex items-center gap-gutter-xl">
          <router-link to="/" class="flex items-center gap-gutter-sm text-on-surface">
            <span class="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center font-headline text-title-md font-bold">T</span>
            <div>
              <span class="font-headline text-title-md font-bold text-on-surface block leading-none">Terre &amp; Mer</span>
              <span class="text-label-sm text-on-surface-variant block mt-0.5">Voyages d'auteur</span>
            </div>
          </router-link>

          <nav aria-label="Navigation client" class="flex items-center gap-gutter-xs">
            <router-link to="/" custom v-slot="{ href, navigate, isExactActive }">
              <a :href="href" @click="navigate" :class="[tabBase, isExactActive ? 'bg-surface-container-low text-primary border border-outline-variant' : 'text-on-surface-variant hover:bg-surface-container-low']">Explorer les séjours</a>
            </router-link>
            <router-link :to="{ name: 'reservations' }" custom v-slot="{ href, navigate, isActive }">
              <a :href="href" @click="navigate" :class="[tabBase, isActive ? 'bg-surface-container-low text-primary border border-outline-variant' : 'text-on-surface-variant hover:bg-surface-container-low']">
                Mes réservations
                <span v-if="currentUser && !isAdmin" class="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary text-label-sm tabular-nums">{{ activeUserBookingCount }}</span>
              </a>
            </router-link>
          </nav>
        </div>

        <div class="flex items-center gap-gutter-md">
          <template v-if="currentUser">
            <div class="hidden sm:flex items-center gap-gutter-sm text-on-surface-variant">
              <span class="material-symbols-outlined text-title-md text-secondary">person</span>
              <span class="text-label-lg text-on-surface">{{ currentUser.name }}</span>
            </div>
            <button type="button" @click="signOut" class="text-label-md text-on-surface-variant hover:text-primary">Déconnexion</button>
          </template>
          <router-link v-else :to="{ name: 'login' }" class="text-label-lg text-primary hover:underline">Connexion</router-link>

          <router-link to="/admin" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface-container-low text-on-surface hover:border-primary transition-colors duration-state-change">
            <span class="material-symbols-outlined text-title-md text-secondary">admin_panel_settings</span>
            <span class="text-label-md">Espace Admin</span>
          </router-link>
        </div>
      </div>
    </header>

    <main class="flex-1"><router-view /></main>

    <footer class="bg-surface-container-low border-t border-outline-variant mt-gutter-xl">
      <div class="max-w-7xl mx-auto px-gutter-lg py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md text-body-sm text-on-surface-variant">
        <span>© 2027 Terre &amp; Mer Voyages · Application Vue.js</span>
        <span>Conseillers joignables du lundi au samedi · 9h–19h</span>
      </div>
    </footer>
  </div>
</template>
