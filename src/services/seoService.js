import { seoApi } from './api/seo.api'
import { seoMock } from './mock/seo.mock'

/**
 * Pages import this module only. Switching from the mock service to the
 * Laravel API is a configuration change (VITE_USE_MOCK_API=false) — the
 * mock is never used in production builds.
 */
const useMock = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API !== 'false'

export const seoService = useMock ? seoMock : seoApi
