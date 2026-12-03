const trimSlash = (value = '') => value.replace(/\/+$/, '')

export const env = {
  apiBaseUrl: trimSlash(import.meta.env.VITE_API_BASE_URL || '/api'),
  publicSiteUrl: trimSlash(import.meta.env.VITE_PUBLIC_SITE_URL || 'https://domaindude.in/janathagarrage'),
}
