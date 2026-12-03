const trimSlash = (value = '') => value.replace(/\/+$/, '')

export const env = {
  apiBaseUrl: trimSlash(import.meta.env.VITE_API_BASE_URL || '/api'),
  publicSiteUrl: trimSlash(import.meta.env.VITE_PUBLIC_SITE_URL || 'https://domaindude.in/janathagarrage'),
  /**
   * The mock data service only ever runs in development. Production builds
   * always use the real API, whatever VITE_USE_MOCK_API says.
   */
  useMockApi: import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API !== 'false',
}
