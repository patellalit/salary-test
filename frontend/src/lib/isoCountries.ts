import countries from 'i18n-iso-countries'
import en from 'i18n-iso-countries/langs/en.json'

countries.registerLocale(en as unknown as import('i18n-iso-countries').LocaleData)

export type CountryOption = { code: string; label: string }

/** ISO 3166-1 alpha-2 options for selects (English labels). */
export function getCountryOptions(): CountryOption[] {
  const names = countries.getNames('en', { select: 'official' })
  return Object.entries(names)
    .map(([code, name]) => ({ code, label: `${name} (${code})` }))
    .sort((a, b) => a.label.localeCompare(b.label))
}
