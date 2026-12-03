import { authApi } from './api/auth.api'
import { authMock } from './mock/auth.mock'

/**
 * Pages import this module only. Switching from the mock service to the
 * Laravel API is a configuration change (VITE_USE_MOCK_API=false) — the
 * mock is never used in production builds.
 */
const useMock = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API !== 'false'

export const authService = useMock ? authMock : authApi
