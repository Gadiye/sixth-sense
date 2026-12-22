export function normalizeWhatsAppNumber(value: string) {
  return value.replace(/\D/g, "")
}

export function buildWhatsAppUrl(number: string, text: string) {
  const normalized = normalizeWhatsAppNumber(number)
  if (!normalized) return null
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
}
