import { Editor } from '@tiptap/react';
import {
  Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Heading3,
  List, ListOrdered, CheckSquare, Quote, Code, Minus, Table,
  Link2, Image, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Undo2, Redo2, Palette, Brush,
} from 'lucide-react';
import { useCallback, useRef } from 'react';

interface ToolbarProps {
  editor: Editor | null;
}

type ToolbarGroup = {
  items: ToolbarItem[];
};

type ToolbarItem = {
  icon: React.ReactNode;
  label: string;
  action: () => void;
  isActive?: boolean;
  type?: 'button' | 'color' | 'select';
};

export function EditorToolbar({ editor }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const bgColorInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      editor.chain().focus().setImage({ src: ev.target?.result as string }).run();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [editor]);

  const addLink = useCallback(() => {
    if (!editor) return;
    const url = window.prompt('URL:');
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }, [editor]);

  const addTable = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  if (!editor) return null;

  const groups: ToolbarGroup[] = [
    {
      items: [
        { icon: <Undo2 size={16} />, label: 'Desfazer', action: () => editor.chain().focus().undo().run() },
        { icon: <Redo2 size={16} />, label: 'Refazer', action: () => editor.chain().focus().redo().run() },
      ],
    },
    {
      items: [
        { icon: <Bold size={16} />, label: 'Negrito', action: () => editor.chain().focus().toggleBold().run(), isActive: editor.isActive('bold') },
        { icon: <Italic size={16} />, label: 'Itálico', action: () => editor.chain().focus().toggleItalic().run(), isActive: editor.isActive('italic') },
        { icon: <Underline size={16} />, label: 'Sublinhado', action: () => editor.chain().focus().toggleUnderline().run(), isActive: editor.isActive('underline') },
        { icon: <Strikethrough size={16} />, label: 'Tachado', action: () => editor.chain().focus().toggleStrike().run(), isActive: editor.isActive('strike') },
      ],
    },
    {
      items: [
        { icon: <Heading1 size={16} />, label: 'Título 1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), isActive: editor.isActive('heading', { level: 1 }) },
        { icon: <Heading2 size={16} />, label: 'Título 2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), isActive: editor.isActive('heading', { level: 2 }) },
        { icon: <Heading3 size={16} />, label: 'Título 3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), isActive: editor.isActive('heading', { level: 3 }) },
      ],
    },
    {
      items: [
        { icon: <List size={16} />, label: 'Lista', action: () => editor.chain().focus().toggleBulletList().run(), isActive: editor.isActive('bulletList') },
        { icon: <ListOrdered size={16} />, label: 'Lista numerada', action: () => editor.chain().focus().toggleOrderedList().run(), isActive: editor.isActive('orderedList') },
        { icon: <CheckSquare size={16} />, label: 'Checklist', action: () => editor.chain().focus().toggleTaskList().run(), isActive: editor.isActive('taskList') },
      ],
    },
    {
      items: [
        { icon: <Quote size={16} />, label: 'Citação', action: () => editor.chain().focus().toggleBlockquote().run(), isActive: editor.isActive('blockquote') },
        { icon: <Code size={16} />, label: 'Código', action: () => editor.chain().focus().toggleCodeBlock().run(), isActive: editor.isActive('codeBlock') },
        { icon: <Minus size={16} />, label: 'Linha horizontal', action: () => editor.chain().focus().setHorizontalRule().run() },
      ],
    },
    {
      items: [
        { icon: <Table size={16} />, label: 'Tabela', action: addTable },
        { icon: <Link2 size={16} />, label: 'Link', action: addLink },
        { icon: <Image size={16} />, label: 'Imagem', action: () => fileInputRef.current?.click() },
      ],
    },
    {
      items: [
        { icon: <AlignLeft size={16} />, label: 'Alinhar esquerda', action: () => editor.chain().focus().setTextAlign('left').run(), isActive: editor.isActive({ textAlign: 'left' }) },
        { icon: <AlignCenter size={16} />, label: 'Centralizar', action: () => editor.chain().focus().setTextAlign('center').run(), isActive: editor.isActive({ textAlign: 'center' }) },
        { icon: <AlignRight size={16} />, label: 'Alinhar direita', action: () => editor.chain().focus().setTextAlign('right').run(), isActive: editor.isActive({ textAlign: 'right' }) },
        { icon: <AlignJustify size={16} />, label: 'Justificar', action: () => editor.chain().focus().setTextAlign('justify').run(), isActive: editor.isActive({ textAlign: 'justify' }) },
      ],
    },
    {
      items: [
        { icon: <Palette size={16} />, label: 'Cor do texto', action: () => colorInputRef.current?.click() },
        { icon: <Brush size={16} />, label: 'Cor de fundo', action: () => bgColorInputRef.current?.click() },
      ],
    },
  ];

  const ToolbarButton = ({ item }: { item: ToolbarItem }) => (
    <button
      onClick={item.action}
      title={item.label}
      className={`p-1.5 rounded-md transition-colors
        ${item.isActive
          ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100'
          : 'text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-neutral-200 dark:hover:bg-neutral-800'
        }`}
    >
      {item.icon}
    </button>
  );

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-neutral-100 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-sm overflow-x-auto sticky top-0 z-10">
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-800 mx-1" />}
          {group.items.map((item, ii) => (
            <ToolbarButton key={ii} item={item} />
          ))}
        </div>
      ))}

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
      <input ref={colorInputRef} type="color" className="hidden"
        onChange={(e) => editor.chain().focus().setColor(e.target.value).run()} />
      <input ref={bgColorInputRef} type="color" className="hidden"
        onChange={(e) => editor.chain().focus().toggleHighlight({ color: e.target.value }).run()} />
    </div>
  );
}
