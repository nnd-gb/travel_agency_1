<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register, notify } from '../store'

const router = useRouter()
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

function submit() {
  if (password.value.length < 6) { error.value = 'Le mot de passe doit contenir au moins 6 caractères.'; return }
  const res = register({ name: name.value, email: email.value, password: password.value })
  if (res.error) { error.value = res.error; return }
  notify('Compte créé, bienvenue !')
  router.push('/')
}
</script>

<template>
  <div class="max-w-md mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
    <div>
      <h1 class="font-headline text-headline-lg">Créer un compte</h1>
      <p class="text-body-md text-on-surface-variant mt-gutter-xs">Réservez vos séjours et suivez vos dossiers en ligne.</p>
    </div>
    <form @submit.prevent="submit" class="card p-gutter-lg flex flex-col gap-gutter-md">
      <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Nom complet</span><input v-model="name" required class="field" /></label>
      <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Email</span><input v-model="email" type="email" required class="field" /></label>
      <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Mot de passe</span><input v-model="password" type="password" required class="field" /></label>
      <p v-if="error" class="text-body-sm text-error">{{ error }}</p>
      <button type="submit" class="btn-primary w-full">Créer mon compte</button>
      <p class="text-body-sm text-on-surface-variant text-center">Déjà inscrit ? <router-link :to="{ name: 'login' }" class="text-primary hover:underline">Se connecter</router-link></p>
    </form>
  </div>
</template>
