import { createRouter, createWebHistory } from 'vue-router'
import { isAdmin, isClient, currentUser } from './store'
import ClientLayout from './views/ClientLayout.vue'
import AdminLayout from './views/admin/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      component: ClientLayout,
      children: [
        { path: '', name: 'catalogue', component: () => import('./views/CatalogueView.vue') },
        { path: 'sejour/:id', name: 'sejour', component: () => import('./views/PackageDetailView.vue'), props: true },
        { path: 'mes-reservations', name: 'reservations', component: () => import('./views/MyBookingsView.vue'), meta: { requiresClient: true } },
        { path: 'connexion', name: 'login', component: () => import('./views/LoginView.vue') },
        { path: 'inscription', name: 'register', component: () => import('./views/RegisterView.vue') },
      ],
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAdmin: true },
      redirect: '/admin/reservations',
      children: [
        { path: 'reservations', name: 'admin-bookings', component: () => import('./views/admin/AdminBookings.vue'), meta: { title: 'Opérations & Réservations', subtitle: 'Pilotage quotidien des demandes clients et du catalogue Terre & Mer' } },
        { path: 'forfaits', name: 'admin-packages', component: () => import('./views/admin/AdminPackages.vue'), meta: { title: 'Catalogue des forfaits', subtitle: 'Créez, modifiez et publiez les séjours proposés aux voyageurs' } },
        { path: 'clients', name: 'admin-clients', component: () => import('./views/admin/AdminClients.vue'), meta: { title: 'Répertoire des voyageurs', subtitle: 'Comptes clients et valeur des dossiers' } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  if (to.matched.some((r) => r.meta.requiresAdmin) && !isAdmin.value) {
    return { name: 'login', query: { redirect: to.fullPath, need: 'admin' } }
  }
  if (to.meta.requiresClient && !isClient.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if ((to.name === 'login' || to.name === 'register') && currentUser.value) {
    return isAdmin.value ? '/admin' : '/'
  }
})

export default router
