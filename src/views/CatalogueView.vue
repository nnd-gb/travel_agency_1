<script setup>
import { ref, computed, onMounted } from 'vue'
import PackageCard from '../components/PackageCard.vue'
import BookingDrawer from '../components/BookingDrawer.vue'
import { CATEGORIES, durationGroup } from '../utils/format'
import { publishedPackages, currentUser, nextDeparture } from '../store'

// Polices du bandeau (Playfair Display italique + DM Sans), chargées une seule fois
onMounted(() => {
  if (document.getElementById('hero-fonts')) return
  const link = document.createElement('link')
  link.id = 'hero-fonts'
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:ital,wght@0,400..700;1,400..700&display=swap'
  document.head.appendChild(link)
})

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
    <!-- ===== HERO ===== -->
    <div class="hero">
      <div class="max-w-7xl mx-auto px-gutter-lg hero-inner">
        <p class="hero-eyebrow"><span class="hero-line"></span>Le voyage, autrement</p>
        <h1 class="hero-title">
          Itinéraires sur mesure,<br />
          <em>souvenirs sans mesure.</em>
        </h1>
        <p class="hero-lead">Des voyages accompagnés, imaginés avec soin et réservés sans friction. Choisissez votre prochaine belle histoire.</p>
        <a href="#collection" class="hero-cta">
          <span class="hero-cta-circle"><span class="material-symbols-outlined">arrow_downward</span></span>
          Découvrir la collection
        </a>
      </div>

      <!-- Médaillon décoratif -->
      <div class="hero-ring" aria-hidden="true">
        <svg class="hero-star" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" />
        </svg>
        <p class="hero-quote">Le monde est vaste.<br />Partons le découvrir.</p>
        <span class="hero-count">01<i></i>06</span>
      </div>
    </div>

    <!-- ===== COLLECTION ===== -->
    <div id="collection" class="max-w-7xl mx-auto px-gutter-lg pt-20 pb-gutter-xl flex flex-col gap-gutter-lg scroll-mt-16">
      <div class="flex flex-wrap items-end justify-between gap-gutter-lg">
        <div>
          <p class="text-label-sm uppercase tracking-[0.22em] text-primary-container font-bold hero-sans">Notre collection</p>
          <h2 class="font-headline text-5xl text-on-surface leading-[1.1] mt-gutter-md">
            Des ailleurs choisis<br />
            <em class="text-primary">pour vous.</em>
          </h2>
        </div>
        <p class="hero-sans text-body-md text-on-surface-variant max-w-xs pb-2">Petits groupes, adresses de charme et rencontres vraies. Il ne vous reste qu'à choisir votre horizon.</p>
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

    <div class="max-w-7xl mx-auto px-gutter-lg pb-gutter-xl">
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

<style scoped>
/* ---- Bandeau d'accueil -------------------------------------------------
   Photo : « Dark ocean waves with golden light reflections » — katsuma tanaka, Unsplash
   (licence Unsplash, usage libre) https://unsplash.com/photos/BT6AXIbfIYo
   Alternative : https://images.unsplash.com/photo-1761610072560-eb91bfd2c16b (NAT, Unsplash)
   Ordre des calques : 1) teinte + dégradés  2) public/hero.jpg si vous en déposez une
   3) photo Unsplash  4) vagues + dégradé « mer » si aucune image ne se charge. */
.hero {
  position: relative;
  min-height: 560px;
  display: flex;
  align-items: center;
  overflow: hidden;
  color: #fff;
  font-family: 'DM Sans', 'Raleway', sans-serif;
  background-color: #0f2f3d;
  background-size: cover;
  background-position: center;
  background-image:
    linear-gradient(90deg, rgba(5, 24, 36, 0.6) 0%, rgba(5, 24, 36, 0.2) 55%, rgba(5, 24, 36, 0) 100%),
    linear-gradient(180deg, rgba(10, 48, 64, 0.38) 0%, rgba(8, 36, 50, 0.5) 100%),
    url('/hero.jpg'),
    url('https://images.unsplash.com/photo-1761399876992-8c8f295ea60e?fm=jpg&q=75&w=2200&auto=format&fit=crop&ixlib=rb-4.1.0'),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 560' preserveAspectRatio='none'%3E%3Cpath d='M0 300C180 255 340 345 560 300S980 245 1180 300 1500 335 1600 295V560H0Z' fill='rgba(255,255,255,.05)'/%3E%3Cpath d='M0 370C220 330 400 410 640 365S1040 320 1260 370 1500 400 1600 360V560H0Z' fill='rgba(8,34,48,.35)'/%3E%3Cpath d='M0 440C260 405 460 475 700 435S1100 400 1320 445 1500 470 1600 440V560H0Z' fill='rgba(4,22,32,.45)'/%3E%3C/svg%3E"),
    radial-gradient(ellipse 55% 75% at 100% 0%, rgba(232, 214, 206, 0.9), rgba(232, 214, 206, 0) 70%),
    linear-gradient(180deg, #7f8b88 0%, #4b616a 24%, #1d4455 52%, #0d2d3b 100%);
}
.hero-inner { position: relative; z-index: 1; padding-top: 4rem; padding-bottom: 4rem; width: 100%; }
.hero-sans { font-family: 'DM Sans', 'Raleway', sans-serif; }

.hero-eyebrow {
  display: flex; align-items: center; gap: 0.75rem;
  font-size: 11px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase;
  color: rgba(255, 255, 255, 0.9);
}
.hero-line { display: inline-block; width: 26px; height: 1px; background: rgba(255, 255, 255, 0.75); }

.hero-title {
  margin-top: 1.5rem;
  font-family: 'Playfair Display', serif;
  font-weight: 500;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  line-height: 1.08;
  letter-spacing: -0.01em;
}
.hero-title em { font-style: italic; font-weight: 500; color: #e3c4a0; }

.hero-lead { margin-top: 1.5rem; max-width: 33rem; font-size: 1.0625rem; line-height: 1.75; color: rgba(255, 255, 255, 0.92); }

.hero-cta {
  margin-top: 2.25rem; display: inline-flex; align-items: center; gap: 0.9rem;
  font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #fff;
}
.hero-cta-circle {
  width: 34px; height: 34px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.75);
  display: inline-flex; align-items: center; justify-content: center; transition: background-color 150ms ease-out;
}
.hero-cta-circle .material-symbols-outlined { font-size: 18px; }
.hero-cta:hover .hero-cta-circle { background: rgba(255, 255, 255, 0.18); }

/* médaillon décoratif à droite (masqué sur petits écrans) */
.hero-ring {
  display: none; position: absolute; right: 7%; bottom: -70px; width: 320px; height: 320px;
  border: 1px solid rgba(255, 255, 255, 0.28); border-radius: 9999px;
}
.hero-star { position: absolute; left: 30px; top: 22px; color: #e3c4a0; }
.hero-quote {
  position: absolute; left: 30px; top: 66px;
  font-family: 'Playfair Display', serif; font-style: italic; font-size: 1.05rem; line-height: 1.7;
}
.hero-count {
  position: absolute; right: 38px; top: 178px; display: flex; align-items: center; gap: 0.7rem;
  font-family: 'Playfair Display', serif; font-size: 0.75rem; color: rgba(255, 255, 255, 0.8);
}
.hero-count i { display: inline-block; width: 44px; height: 1px; background: rgba(255, 255, 255, 0.6); }
@media (min-width: 1024px) { .hero-ring { display: block; } }
</style>
