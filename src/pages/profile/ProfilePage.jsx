import { LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { Card, CardBody, CardHeader, PageHeader } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { initials } from '@/utils/format'

export default function ProfilePage() {
  const { user } = useAuth()
  const rows = [
    { icon: UserRound, label: 'Name', value: user?.name },
    { icon: Mail, label: 'Email', value: user?.email },
    { icon: ShieldCheck, label: 'Role', value: user?.role ?? 'Administrator' },
  ]

  return (
    <>
      <PageHeader title="Profile" description="Your admin account details." />
      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-500 text-lg font-semibold text-white">
              {initials(user?.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-zinc-900">{user?.name}</p>
              <p className="truncate text-sm text-zinc-500">{user?.email}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Account information" description="Account details are managed by the site administrator." />
          <dl className="divide-y divide-zinc-100">
            {rows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-3.5">
                <Icon className="size-4 text-zinc-400" aria-hidden="true" />
                <dt className="w-24 text-[13px] text-zinc-500">{label}</dt>
                <dd className="min-w-0 truncate text-sm font-medium text-zinc-900">{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <p className="flex items-center gap-2 text-xs text-zinc-500">
          <LogOut className="size-3.5" aria-hidden="true" />
          Use “Log out” in the sidebar or profile menu to end your session.
        </p>
      </div>
    </>
  )
}
