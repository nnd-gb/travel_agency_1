<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login, notify } from '../store'

const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')

function submit() {
  const u = login(email.value, password.value)
  if (!u) { error.value = 'Email ou mot de passe incorrect.'; return }
  notify(`Bienvenue ${u.name.split(' ')[0]} !`)
  const redirect = route.query.redirect
  if (u.role === 'admin') router.push(typeof redirect === 'string' && redirect.startsWith('/admin') ? redirect : '/admin')
  else router.push(typeof redirect === 'string' && !redirect.startsWith('/admin') ? redirect : '/')
}
function fill(e, p) { email.value = e; password.value = p; error.value = '' }
</script>

<template>
  <div class="max-w-md mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
    <div>
      <h1 class="font-headline text-headline-lg">Connexion</h1>
      <p class="text-body-md text-on-surface-variant mt-gutter-xs">
        {{ route.query.need === 'admin' ? "L'espace administration est réservé à l'équipe de l'agence." : 'Accédez à vos réservations et à vos favoris.' }}
      </p>
    </div>

    <form @submit.prevent="submit" class="card p-gutter-lg flex flex-col gap-gutter-md">
      <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Email</span><input v-model="email" type="email" required autocomplete="username" class="field" /></label>
      <label class="flex flex-col gap-gutter-xs"><span class="text-label-md">Mot de passe</span><input v-model="password" type="password" required autocomplete="current-password" class="field" /></label>
      <p v-if="error" class="text-body-sm text-error">{{ error }}</p>
      <button type="submit" class="btn-primary w-full">Se connecter</button>
      <p class="text-body-sm text-on-surface-variant text-center">Pas encore de compte ? <router-link :to="{ name: 'register' }" class="text-primary hover:underline">Créer un compte</router-link></p>
    </form>

    <div class="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
      <span class="text-label-md text-on-surface">Comptes de démonstration</span>
      <button type="button" class="text-left text-body-sm hover:text-primary" @click="fill('admin@terremer.fr', 'admin123')"><strong>Admin</strong> · admin@terremer.fr / admin123</button>
      <button type="button" class="text-left text-body-sm hover:text-primary" @click="fill('camille.laurent@mail.fr', 'client123')"><strong>Client</strong> · camille.laurent@mail.fr / client123</button>
      <span class="text-body-sm text-on-surface-variant">Les identifiants sont lus dans <code class="font-mono">data/db.json</code>.</span>
    </div>
  </div>
</template>
