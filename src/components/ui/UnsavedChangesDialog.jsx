import ConfirmDialog from './ConfirmDialog'

/** Pairs with useUnsavedChangesWarning(): shown when navigation is blocked. */
export default function UnsavedChangesDialog({ blocker }) {
  if (!blocker) return null
  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title="Discard unsaved changes?"
      description="You have changes that haven't been saved. If you leave this page, they will be lost."
      confirmLabel="Leave page"
      cancelLabel="Keep editing"
      onConfirm={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    />
  )
}
