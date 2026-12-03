import { cn } from '@/utils/cn'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'
import { TableSkeleton } from './Skeleton'

/**
 * Generic table.
 * columns: [{ key, header, render?(row), className?, headerClassName?, hideBelow?: 'sm'|'md'|'lg' }]
 */
const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' }

export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  isLoading,
  error,
  onRetry,
  empty,
  skeletonRows = 5,
  caption,
}) {
  if (isLoading && !rows?.length) return <TableSkeleton rows={skeletonRows} columns={Math.min(columns.length, 5)} />
  if (error) return <ErrorState message={error.message} onRetry={onRetry} />
  if (!rows?.length) return empty ?? <EmptyState title="No records found" />

  return (
    <div className={cn('overflow-x-auto transition-opacity', isLoading && 'pointer-events-none opacity-60')} aria-busy={isLoading || undefined}>
      <table className="w-full text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-zinc-100 bg-zinc-50/60">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-3 py-3 text-xs font-medium sm:px-5 tracking-wide whitespace-nowrap text-zinc-500 uppercase',
                  HIDE[column.hideBelow],
                  column.headerClassName,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {rows.map((row) => (
            <tr key={row[rowKey]} className="transition-colors hover:bg-zinc-50/70">
              {columns.map((column) => (
                <td key={column.key} className={cn('px-3 py-3.5 align-middle text-zinc-700 sm:px-5', HIDE[column.hideBelow], column.className)}>
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
