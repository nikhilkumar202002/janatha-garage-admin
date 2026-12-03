import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useState } from 'react'
import { cn } from '@/utils/cn'
import { ImageDialog, LinkDialog } from './EditorDialogs'
import EditorToolbar from './EditorToolbar'

const isEmptyDoc = (editor) => editor.isEmpty

/**
 * TipTap editor used as an uncontrolled-on-mount, onChange-reporting input.
 * `value` is only read on first render; pass a `key` to load new content.
 */
export default function RichTextEditor({ value, onChange, onBlur, onUploadImage, placeholder = 'Start writing your article…', error, id }) {
  const [dialog, setDialog] = useState(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          HTMLAttributes: { rel: 'noopener noreferrer', target: null },
        },
      }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: 'prose-content tiptap min-h-[360px] px-5 py-4',
        ...(id ? { id } : {}),
        'aria-label': 'Article content',
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    onUpdate: ({ editor: instance }) => onChange?.(isEmptyDoc(instance) ? '' : instance.getHTML()),
    onBlur: () => onBlur?.(),
  })

  if (!editor) return null

  const openLink = () => setDialog({ type: 'link', url: editor.getAttributes('link').href ?? '' })

  return (
    <div
      className={cn(
        'rounded-lg border bg-white transition-colors focus-within:ring-4',
        error ? 'border-red-400 focus-within:ring-red-500/15' : 'border-zinc-200 focus-within:border-brand-400 focus-within:ring-brand-500/15',
      )}
    >
      <EditorToolbar editor={editor} onLink={openLink} onImage={() => setDialog({ type: 'image' })} />
      <EditorContent editor={editor} />

      {dialog?.type === 'link' && (
        <LinkDialog
          open
          initialUrl={dialog.url}
          onClose={() => setDialog(null)}
          onSubmit={({ url, newTab }) => {
            const chain = editor.chain().focus().extendMarkRange('link')
            if (!url) chain.unsetLink().run()
            else chain.setLink({ href: url, target: newTab ? '_blank' : null }).run()
            setDialog(null)
          }}
        />
      )}
      {dialog?.type === 'image' && (
        <ImageDialog
          open
          onUpload={onUploadImage}
          onClose={() => setDialog(null)}
          onSubmit={({ src, alt }) => {
            editor.chain().focus().setImage({ src, alt }).run()
            setDialog(null)
          }}
        />
      )}
    </div>
  )
}
