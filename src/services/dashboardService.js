import { dashboardApi } from './api/dashboard.api'
import { dashboardMock } from './mock/dashboard.mock'

/**
 * Pages import this module only. Switching from the mock service to the
 * Laravel API is a configuration change (VITE_USE_MOCK_API=false) — the
 * mock is never used in production builds.
 */
const useMock = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API !== 'false'

export const dashboardService = useMock ? dashboardMock : dashboardApi
