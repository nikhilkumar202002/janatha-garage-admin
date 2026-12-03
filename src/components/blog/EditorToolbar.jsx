import { useEditorState } from '@tiptap/react'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Underline,
  Undo2,
  Unlink,
} from 'lucide-react'
import { cn } from '@/utils/cn'

function ToolButton({ icon: Icon, label, active, disabled, onClick }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active ?? undefined}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        'flex size-8 items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-35',
        active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  )
}

const Divider = () => <span className="mx-1 h-5 w-px bg-zinc-200" aria-hidden="true" />

export default function EditorToolbar({ editor, onLink, onImage }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      paragraph: e.isActive('paragraph'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      h4: e.isActive('heading', { level: 4 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      blockquote: e.isActive('blockquote'),
      link: e.isActive('link'),
      left: e.isActive({ textAlign: 'left' }),
      center: e.isActive({ textAlign: 'center' }),
      right: e.isActive({ textAlign: 'right' }),
      justify: e.isActive({ textAlign: 'justify' }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })

  const chain = () => editor.chain().focus()

  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-16 z-10 flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-zinc-200 bg-white/95 px-2 py-1.5 backdrop-blur">
      <ToolButton icon={Pilcrow} label="Paragraph" active={state.paragraph} onClick={() => chain().setParagraph().run()} />
      <ToolButton icon={Heading2} label="Heading 2" active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()} />
      <ToolButton icon={Heading3} label="Heading 3" active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()} />
      <ToolButton icon={Heading4} label="Heading 4" active={state.h4} onClick={() => chain().toggleHeading({ level: 4 }).run()} />
      <Divider />
      <ToolButton icon={Bold} label="Bold (Ctrl+B)" active={state.bold} onClick={() => chain().toggleBold().run()} />
      <ToolButton icon={Italic} label="Italic (Ctrl+I)" active={state.italic} onClick={() => chain().toggleItalic().run()} />
      <ToolButton icon={Underline} label="Underline (Ctrl+U)" active={state.underline} onClick={() => chain().toggleUnderline().run()} />
      <Divider />
      <ToolButton icon={List} label="Bulleted list" active={state.bulletList} onClick={() => chain().toggleBulletList().run()} />
      <ToolButton icon={ListOrdered} label="Numbered list" active={state.orderedList} onClick={() => chain().toggleOrderedList().run()} />
      <ToolButton icon={Quote} label="Quote" active={state.blockquote} onClick={() => chain().toggleBlockquote().run()} />
      <Divider />
      <ToolButton icon={AlignLeft} label="Align left" active={state.left} onClick={() => chain().setTextAlign('left').run()} />
      <ToolButton icon={AlignCenter} label="Align centre" active={state.center} onClick={() => chain().setTextAlign('center').run()} />
      <ToolButton icon={AlignRight} label="Align right" active={state.right} onClick={() => chain().setTextAlign('right').run()} />
      <ToolButton icon={AlignJustify} label="Justify" active={state.justify} onClick={() => chain().setTextAlign('justify').run()} />
      <Divider />
      <ToolButton icon={Link2} label="Insert link" active={state.link} onClick={onLink} />
      <ToolButton icon={Unlink} label="Remove link" disabled={!state.link} onClick={() => chain().extendMarkRange('link').unsetLink().run()} />
      <ToolButton icon={ImagePlus} label="Insert image" onClick={onImage} />
      <Divider />
      <ToolButton icon={Undo2} label="Undo (Ctrl+Z)" disabled={!state.canUndo} onClick={() => chain().undo().run()} />
      <ToolButton icon={Redo2} label="Redo (Ctrl+Shift+Z)" disabled={!state.canRedo} onClick={() => chain().redo().run()} />
    </div>
  )
}
