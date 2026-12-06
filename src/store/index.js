import { reactive, computed } from 'vue'
import seed from '../../data/db.seed.json'
import { durationGroup } from '../utils/format'

const DB_KEY = 'terremer_db'
const SESSION_KEY = 'terremer_session'

export const state = reactive({
  ready: false,
  db: { users: [], packages: [], bookings: [] },
  userId: null,
  source: '', // 'file' | 'localStorage' | 'seed'
  sync: 'idle', // 'idle' | 'saved' | 'unavailable' | 'error'
})

export const ui = reactive({
  toast: null,
  packageModal: { open: false, pkg: null },
})

const clone = (o) => JSON.parse(JSON.stringify(o))
const safeLS = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* ignore */ } },
  del: (k) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}

/* ------------------------------------------------------------------ */
/*  Démarrage : data/db.json  ->  localStorage  ->  state              */
/* ------------------------------------------------------------------ */
export async function initStore() {
  let fileDb = null
  try {
    const r = await fetch('/api/db', { cache: 'no-store' })
    if (r.ok) fileDb = await r.json()
  } catch { /* pas de serveur de fichier (hébergement statique) */ }

  if (fileDb && Array.isArray(fileDb.packages)) {
    // Le fichier fait foi : on écrase le localStorage à chaque lancement
    state.db = fileDb
    state.source = 'file'
    state.sync = 'saved'
  } else {
    const ls = safeLS.get(DB_KEY)
    if (ls) { state.db = JSON.parse(ls); state.source = 'localStorage' }
    else { state.db = clone(seed); state.source = 'seed' }
    state.sync = 'unavailable'
  }
  safeLS.set(DB_KEY, JSON.stringify(state.db))

  const sid = safeLS.get(SESSION_KEY)
  if (sid && state.db.users.some((u) => u.id === sid)) state.userId = sid
  state.ready = true
}

/* ------------------------------------------------------------------ */
/*  Sauvegarde : localStorage immédiat + réécriture du fichier         */
/* ------------------------------------------------------------------ */
let timer = null
export function persist() {
  const json = JSON.stringify(state.db, null, 2)
  safeLS.set(DB_KEY, json)
  clearTimeout(timer)
  timer = setTimeout(async () => {
    try {
      const r = await fetch('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: json })
      state.sync = r.ok ? 'saved' : 'error'
      if (r.ok) state.source = 'file'
    } catch { state.sync = 'unavailable' }
  }, 120)
}

export function notify(message, type = 'success') {
  ui.toast = { message, type, id: Date.now() }
  const id = ui.toast.id
  setTimeout(() => { if (ui.toast && ui.toast.id === id) ui.toast = null }, 3500)
}

/* ------------------------------------------------------------------ */
/*  Lecture                                                            */
/* ------------------------------------------------------------------ */
export const currentUser = computed(() => state.db.users.find((u) => u.id === state.userId) || null)
export const isAdmin = computed(() => currentUser.value?.role === 'admin')
export const isClient = computed(() => currentUser.value?.role === 'client')

export const publishedPackages = computed(() => state.db.packages.filter((p) => p.published))
export const packageById = (id) => state.db.packages.find((p) => p.id === id)
export const userBookings = computed(() => state.db.bookings.filter((b) => b.userId === state.userId))
export const activeUserBookingCount = computed(() => userBookings.value.filter((b) => b.status !== 'Annulée').length)

export const today = () => new Date().toISOString().slice(0, 10)
export const upcomingDepartures = (pkg) =>
  [...(pkg.departures || [])].filter((d) => d.date >= today()).sort((a, b) => a.date.localeCompare(b.date))
export const nextDeparture = (pkg) => upcomingDepartures(pkg).find((d) => d.spots > 0) || null
export { durationGroup }

/* ------------------------------------------------------------------ */
/*  Authentification                                                   */
/* ------------------------------------------------------------------ */
export function login(email, password) {
  const u = state.db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password)
  if (!u) return null
  state.userId = u.id
  safeLS.set(SESSION_KEY, u.id)
  return u
}
export function logout() {
  state.userId = null
  safeLS.del(SESSION_KEY)
}
export function register({ name, email, password }) {
  if (state.db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) return { error: 'Un compte existe déjà avec cet email.' }
  const user = { id: 'u-' + Date.now().toString(36), role: 'client', name: name.trim(), email: email.trim(), password, favorites: [] }
  state.db.users.push(user)
  persist()
  login(email, password)
  return { user }
}

export function toggleFavorite(pkgId) {
  const u = currentUser.value
  if (!u || u.role !== 'client') return false
  u.favorites = u.favorites || []
  const i = u.favorites.indexOf(pkgId)
  if (i >= 0) u.favorites.splice(i, 1); else u.favorites.push(pkgId)
  persist()
  return true
}

/* ------------------------------------------------------------------ */
/*  Réservations                                                       */
/* ------------------------------------------------------------------ */
function nextRef() {
  const year = new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0)
  const max = state.db.bookings.reduce((m, b) => Math.max(m, parseInt(b.ref.split('-')[2], 10) || 0), 0)
  return `TM-${year}-${String(max + 1).padStart(4, '0')}`
}

export function createBooking({ packageId, departureId, guests, travelerName, notes }) {
  const pkg = packageById(packageId)
  const dep = pkg?.departures.find((d) => d.id === departureId)
  if (!pkg || !dep) return { error: 'Séjour ou date introuvable.' }
  if (guests < 1 || guests > dep.spots) return { error: `Il ne reste que ${dep.spots} place(s) à cette date.` }
  dep.spots -= guests
  const booking = {
    ref: nextRef(), userId: state.userId, travelerName: travelerName.trim(),
    packageId, packageTitle: pkg.title, departureId, departureDate: dep.date,
    guests, pricePerPerson: pkg.price, total: pkg.price * guests,
    status: 'En attente', notes: notes || '', createdAt: new Date().toISOString(),
  }
  state.db.bookings.unshift(booking)
  persist()
  return { booking }
}

export function updateBooking(ref, { guests, notes, travelerName }) {
  const b = state.db.bookings.find((x) => x.ref === ref)
  if (!b || b.status !== 'En attente') return { error: 'Ce dossier ne peut plus être modifié.' }
  const dep = packageById(b.packageId)?.departures.find((d) => d.id === b.departureId)
  const diff = guests - b.guests
  if (dep) {
    if (diff > dep.spots) return { error: `Il ne reste que ${dep.spots} place(s) supplémentaire(s).` }
    dep.spots -= diff
  }
  b.guests = guests
  b.total = b.pricePerPerson * guests
  b.notes = notes
  b.travelerName = travelerName
  persist()
  return { booking: b }
}

export function setBookingStatus(ref, status) {
  const b = state.db.bookings.find((x) => x.ref === ref)
  if (!b || b.status === status) return
  if (status === 'Annulée') {
    const dep = packageById(b.packageId)?.departures.find((d) => d.id === b.departureId)
    if (dep) dep.spots += b.guests // on libère les places
  }
  b.status = status
  persist()
}

/* ------------------------------------------------------------------ */
/*  Catalogue (admin)                                                  */
/* ------------------------------------------------------------------ */
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function savePackage(data) {
  if (data.id && packageById(data.id)) {
    Object.assign(packageById(data.id), data)
    state.db.bookings.filter((b) => b.packageId === data.id).forEach((b) => (b.packageTitle = data.title))
  } else {
    let id = slug(data.title) || 'sejour'
    while (packageById(id)) id += '-2'
    state.db.packages.unshift({ ...data, id })
  }
  persist()
}
export function deletePackage(id) {
  state.db.packages = state.db.packages.filter((p) => p.id !== id)
  persist()
}
export function togglePublish(id) {
  const p = packageById(id)
  if (p) { p.published = !p.published; persist() }
}

export function resetData() {
  state.db = clone(seed)
  persist()
  logout()
}
