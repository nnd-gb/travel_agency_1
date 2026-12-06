<script setup>
import { reactive, ref } from 'vue'
import { ui, savePackage, notify } from '../store'
import { CATEGORIES } from '../utils/format'

const editing = ui.packageModal.pkg
const form = reactive({
  id: editing?.id || null,
  title: editing?.title || '',
  country: editing?.country || '',
  category: editing?.category || 'Culture',
  durationDays: editing?.durationDays || 6,
  price: editing?.price || 1890,
  image: editing?.image || '',
  description: editing?.description || '',
  highlights: (editing?.highlights || []).join('\n'),
  itinerary: (editing?.itinerary || []).map((s) => `${s.label} | ${s.text}`).join('\n'),
  departures: (editing?.departures || [{ id: '', date: '', spots: 8 }]).map((d) => ({ ...d })),
  published: editing ? editing.published : true,
})
const error = ref('')

const addDeparture = () => form.departures.push({ id: '', date: '', spots: 8 })
const removeDeparture = (i) => form.departures.splice(i, 1)
const close = () => (ui.packageModal = { open: false, pkg: null })

function submit() {
  const deps = form.departures.filter((d) => d.date).map((d) => ({ id: d.id || `${form.title}-${d.date}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), date: d.date, spots: Math.max(0, Number(d.spots) || 0) }))
  if (!deps.length) { error.value = 'Ajoutez au moins une date de départ.'; return }
  savePackage({
    id: form.id, title: form.title.trim(), country: form.country.trim(), category: form.category,
    durationDays: Number(form.durationDays), price: Number(form.price), image: form.image.trim(),
    description: form.description.trim(),
    highlights: form.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
    itinerary: form.itinerary.split('\n').map((s) => s.trim()).filter(Boolean).map((line, i) => {
      const [a, ...rest] = line.split('|')
      return rest.length ? { label: a.trim(), text: rest.join('|').trim() } : { label: `Étape ${i + 1}`, text: line }
    }),
    departures: deps, published: form.published,
  })
  notify(editing ? 'Forfait mis à jour.' : 'Forfait ajouté au catalogue.')
  close()
}
</script>

<template>
  <div class="fixed inset-0 z-40 bg-on-surface/40 flex items-center justify-center p-gutter-md" @click.self="close">
    <div class="w-full max-w-2xl max-h-[92vh] flex flex-col bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
        <h2 class="font-headline text-headline-sm text-on-surface">{{ editing ? 'Modifier le forfait' : 'Nouveau forfait voyage' }}</h2>
        <button type="button" @click="close" aria-label="Fermer" class="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant hover:bg-surface-container-low"><span class="material-symbols-outlined text-title-md">close</span></button>
      </div>

      <form @submit.prevent="submit" class="p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
        <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Titre du forfait</span><input v-model="form.title" required placeholder="Ex. Lisbonne & Vallée du Douro" class="field" /></label>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Destination</span><input v-model="form.country" required placeholder="Portugal" class="field" /></label>
          <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Catégorie</span>
            <select v-model="form.category" class="field"><option v-for="c in CATEGORIES" :key="c.value" :value="c.value">{{ c.label }}</option></select>
          </label>
          <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Durée (jours)</span><input v-model.number="form.durationDays" type="number" min="2" max="30" required class="field tabular-nums" /></label>
          <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Tarif par personne (€)</span><input v-model.number="form.price" type="number" min="200" step="10" required class="field tabular-nums" /></label>
        </div>
        <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Image (URL)</span><input v-model="form.image" type="url" placeholder="https://..." class="field" /></label>
        <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Description</span><textarea v-model="form.description" rows="2" required class="field"></textarea></label>
        <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Points forts (un par ligne)</span><textarea v-model="form.highlights" rows="3" class="field"></textarea></label>
        <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Itinéraire (une étape par ligne : « Jours 1–3 | Description »)</span><textarea v-model="form.itinerary" rows="3" class="field"></textarea></label>

        <div class="flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between">
            <span class="text-label-md">Dates de départ et places</span>
            <button type="button" class="text-label-md text-primary hover:underline" @click="addDeparture">+ Ajouter une date</button>
          </div>
          <div v-for="(d, i) in form.departures" :key="i" class="grid grid-cols-12 gap-gutter-sm items-center">
            <input v-model="d.date" type="date" class="field col-span-6" />
            <input v-model.number="d.spots" type="number" min="0" class="field col-span-4 tabular-nums" aria-label="Places" />
            <button type="button" class="col-span-2 text-label-md text-error hover:underline" @click="removeDeparture(i)">Retirer</button>
          </div>
        </div>

        <label class="flex items-center gap-gutter-sm"><input v-model="form.published" type="checkbox" class="rounded border-outline-variant text-primary focus:ring-primary" /><span class="text-body-md">Publier immédiatement sur le portail client</span></label>
        <p v-if="error" class="text-body-sm text-error">{{ error }}</p>

        <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button type="button" class="btn-outline" @click="close">Annuler</button>
          <button type="submit" class="btn-primary">{{ editing ? 'Enregistrer' : 'Publier le forfait' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
