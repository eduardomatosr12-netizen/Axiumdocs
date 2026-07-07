import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import CharacterCount from '@tiptap/extension-character-count';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import Dropcursor from '@tiptap/extension-dropcursor';
import { FileHandler } from '@tiptap/extension-file-handler';
import { SpellcheckExtension } from './SpellcheckExtension';

export function getExtensions() {
  return [
    StarterKit.configure({
      history: { depth: 100 },
      heading: { levels: [1, 2, 3, 4, 5, 6] },
    }),
    Underline,
    Link.configure({
      openOnClick: true,
      HTMLAttributes: { class: 'text-blue-500 underline hover:text-blue-600 cursor-pointer' },
    }),
    Image.configure({
      inline: false,
      allowBase64: true,
      HTMLAttributes: { class: 'max-w-full h-auto rounded-lg my-4 mx-auto block' },
    }),
    Table.configure({ resizable: true }),
    TableRow,
    TableCell,
    TableHeader,
    TaskList.configure({ HTMLAttributes: { class: 'not-prose' } }),
    TaskItem.configure({ nested: true, HTMLAttributes: { class: 'flex items-start gap-2 my-1' } }),
    Placeholder.configure({ placeholder: 'Comece a escrever…' }),
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TextStyle,
    Color,
    CharacterCount,
    HorizontalRule,
    Dropcursor,
    SpellcheckExtension,
    FileHandler.configure({
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'],
      onDrop: (editor, files) => {
        files.forEach((file) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            editor.chain().focus().setImage({ src: e.target?.result as string }).run();
          };
          reader.readAsDataURL(file);
        });
      },
    }),
  ];
}
