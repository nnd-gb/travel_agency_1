export const formatEur = (v) => Number(v || 0).toLocaleString('fr-FR') + ' €'

export const formatDate = (iso) =>
  iso ? new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

export const CATEGORIES = [
  { value: 'Culture', label: 'Culture & Patrimoine' },
  { value: 'Littoral', label: 'Îles & Littoral' },
  { value: 'Nature', label: 'Grands Espaces' },
  { value: 'Gastronomie', label: 'Art de vivre' },
]
export const categoryLabel = (v) => CATEGORIES.find((c) => c.value === v)?.label || v

export const durationGroup = (days) => (days <= 7 ? 'short' : days <= 10 ? 'medium' : 'long')

export const STATUS_CLASS = {
  'Confirmée': 'bg-success-container text-on-success-container',
  'En attente': 'bg-warning-container text-on-warning-container',
  'Annulée': 'bg-error-container text-on-error-container',
}
