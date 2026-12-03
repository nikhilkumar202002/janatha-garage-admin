import { FileText, LayoutDashboard, SearchCheck } from 'lucide-react'
import { PATHS } from '@/routes/paths'

export const NAV_ITEMS = [
  { label: 'Dashboard', to: PATHS.dashboard, icon: LayoutDashboard, end: true },
  { label: 'Blog Management', to: PATHS.blogs, icon: FileText },
  { label: 'SEO Management', to: PATHS.seo, icon: SearchCheck },
]
