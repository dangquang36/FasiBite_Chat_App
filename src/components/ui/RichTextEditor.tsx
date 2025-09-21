"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { HorizontalRule } from "@tiptap/extension-horizontal-rule";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import {
    Bold, Italic, Strikethrough, Heading1, Heading2, Heading3, List, ListOrdered,
    Quote, Code, Smile, Underline as UnderlineIcon, AlignLeft, AlignCenter,
    AlignRight, AlignJustify, Highlighter, Undo, Redo, Link as LinkIcon,
    Minus, Table as TableIcon, ChevronDown, Indent, Outdent, CheckSquare,
    Type, Hash, PilcrowIcon, CodeIcon, ListIcon, X
} from "lucide-react";
import { Button } from "./button";
import { useState, useEffect } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./dropdown-menu";
import { cn } from "@/lib/utils";

interface LinkPreview {
    url: string;
    title?: string;
    description?: string;
    image?: string;
    favicon?: string;
    domain?: string;
}

interface RichTextEditorProps {
    value?: string;
    onChange?: (jsonString: string) => void;
    placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
    const [isEditorReady, setIsEditorReady] = useState(false);
    const [linkPreviews, setLinkPreviews] = useState<LinkPreview[]>([]);
    const [isLoadingPreview, setIsLoadingPreview] = useState(false);
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

    const initialContent = (() => {
        if (!value) return undefined;
        try {
            return JSON.parse(value);
        } catch {
            return { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: value }] }] };
        }
    })();

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                // Keep default list functionality enabled
                horizontalRule: false,
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            Underline,
            Highlight.configure({
                multicolor: true,
            }),
            Placeholder.configure({
                placeholder: placeholder || 'Type a message...',
            }),
            Link.configure({
                openOnClick: true,
                autolink: true,
                linkOnPaste: true,
                validate: href => /^https?:\/\//i.test(href) || href.startsWith("/"),
                HTMLAttributes: {
                    class: 'text-[#5865f2] hover:text-[#4752c4] underline decoration-[#5865f2] hover:decoration-[#4752c4] transition-colors cursor-pointer',
                },
            }),
            // Table extensions
            Table.configure({
                resizable: true,
                HTMLAttributes: {
                    class: 'my-custom-table',
                },
            }),
            TableRow,
            TableHeader,
            TableCell,
            HorizontalRule,
            // Don't include ListItem separately since StarterKit already includes it
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
        ],
        content: initialContent,
        immediatelyRender: false,
        enableInputRules: true,
        enablePasteRules: true,
        autofocus: false,
        editorProps: {
            attributes: {
                class: "min-h-[200px] w-full rounded-md bg-[#313338] text-[#dbdee1] px-4 py-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5865f2] focus-visible:ring-offset-2 prose prose-sm prose-invert max-w-none [&_*]:text-[#dbdee1] [&_code]:bg-[#1e1f22] [&_code]:text-[#00d4aa] [&_pre]:bg-[#1e1f22] [&_blockquote]:border-l-[#4f545c] [&_table]:border-[#4f545c] [&_td]:border-[#4f545c] [&_th]:border-[#4f545c] [&_a]:text-[#5865f2] [&_a]:underline [&_a:hover]:text-[#4752c4] [&_a]:decoration-[#5865f2] [&_a:hover]:decoration-[#4752c4] [&_a]:break-all [&_a]:font-mono",
                spellcheck: 'false',
            },
            handleKeyDown: (view, event) => {
                // Ensure keyboard shortcuts work
                return false;
            },
        },
        onUpdate: ({ editor }) => {
            const content = editor.getJSON();
            onChange?.(JSON.stringify(content));

            // Extract URLs from content for preview generation
            extractAndPreviewLinks(content);
        },
        onCreate: ({ editor }) => {
            // Ensure editor is properly focused when created
            setIsEditorReady(true);
            // Small delay to ensure DOM is ready
            requestAnimationFrame(() => {
                if (editor && !editor.isDestroyed) {
                    editor.commands.focus('end');
                }
            });
        },
        onDestroy: () => {
            setIsEditorReady(false);
        },
    });

    // Function to extract URLs from editor content
    const extractAndPreviewLinks = async (content: any) => {
        const urls: string[] = [];

        // Recursively search for links in content
        const extractUrls = (node: any) => {
            if (node.marks) {
                const linkMark = node.marks.find((mark: any) => mark.type === 'link');
                if (linkMark && linkMark.attrs.href) {
                    const href = linkMark.attrs.href;
                    // Only include http/https URLs
                    if (href.startsWith('http://') || href.startsWith('https://')) {
                        urls.push(href);
                    }
                }
            }
            if (node.content) {
                node.content.forEach(extractUrls);
            }
        };

        if (content.content) {
            content.content.forEach(extractUrls);
        }

        // Remove duplicates
        const uniqueUrls = [...new Set(urls)];

        // Generate previews for new URLs
        const newUrls = uniqueUrls.filter(url => !linkPreviews.some(preview => preview.url === url));
        if (newUrls.length > 0) {
            generateLinkPreviews(newUrls);
        }

        // Remove previews for URLs no longer in content
        setLinkPreviews(prev => prev.filter(preview => uniqueUrls.includes(preview.url)));
    };

    // Function to generate link previews
    const generateLinkPreviews = async (urls: string[]) => {
        setIsLoadingPreview(true);

        try {
            const previews = await Promise.all(
                urls.map(async (url) => {
                    try {
                        const urlObj = new URL(url);
                        const domain = urlObj.hostname;

                        // Special handling for common domains
                        let title = domain;
                        let description = url;

                        if (domain.includes('youtube.com') || domain.includes('youtu.be')) {
                            title = 'YouTube Video';
                            description = 'Watch this video on YouTube';
                        } else if (domain.includes('twitter.com') || domain.includes('x.com')) {
                            title = 'Tweet on X';
                            description = 'View this post on X (formerly Twitter)';
                        } else if (domain.includes('github.com')) {
                            title = 'GitHub Repository';
                            description = 'View this repository on GitHub';
                        } else if (domain.includes('google.com')) {
                            title = 'Google';
                            description = 'Search results or Google service';
                        }

                        return {
                            url,
                            title,
                            description,
                            domain,
                            favicon: `https://${domain}/favicon.ico`
                        };
                    } catch {
                        return null;
                    }
                })
            );

            const validPreviews = previews.filter(Boolean) as LinkPreview[];
            setLinkPreviews(prev => [...prev, ...validPreviews]);
        } catch (error) {
            console.error('Error generating link previews:', error);
        } finally {
            setIsLoadingPreview(false);
        }
    };

    // Keep editor content in sync when `value` changes (e.g., when opening edit dialog)
    useEffect(() => {
        if (!editor) return;
        if (value == null) return;
        try {
            const json = JSON.parse(value);
            editor.commands.setContent(json, { emitUpdate: false });
        } catch {
            // treat as plain text
            editor.commands.setContent({
                type: "doc",
                content: [{ type: "paragraph", content: [{ type: "text", text: value }] }],
            }, { emitUpdate: false });
        }
    }, [value, editor]);

    // Handle emoji picker focus management
    useEffect(() => {
        if (!isEmojiPickerOpen && editor && !editor.isDestroyed) {
            // When emoji picker closes, ensure editor regains focus
            const timer = setTimeout(() => {
                editor.commands.focus();
            }, 150);
            return () => clearTimeout(timer);
        }
    }, [isEmojiPickerOpen, editor]);

    if (!editor || !isEditorReady) {
        return (
            <div className="space-y-0 bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-600 min-h-[250px] flex items-center justify-center">
                <div className="text-slate-600 dark:text-slate-400 text-sm">Loading editor...</div>
            </div>
        );
    }

    const emojis = ["😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😎", "😢", "😡", "👍", "👏", "🙏", "🔥", "💯", "🎉"];

    // Function to insert emoji while preserving cursor position
    const insertEmojiSafely = (emoji: string) => {
        if (!editor || editor.isDestroyed) {
            console.error('Editor not available for emoji insertion');
            return false;
        }

        try {
            const { from, to } = editor.state.selection;
            console.log('Current selection:', { from, to });

            // Insert emoji at current cursor position without changing focus
            const result = editor.chain().insertContentAt(from, emoji).run();

            if (result) {
                console.log(`Successfully inserted emoji: ${emoji}`);
                // Position cursor right after the inserted emoji
                const newPosition = from + emoji.length;
                editor.commands.setTextSelection(newPosition);

                // Trigger onChange to ensure state is updated
                const content = editor.getJSON();
                onChange?.(JSON.stringify(content));
            } else {
                console.warn(`Failed to insert emoji: ${emoji}`);
            }

            return result;
        } catch (error) {
            console.error('Error during emoji insertion:', error);
            return false;
        }
    };

    const insertTable = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
        }
    };

    const addColumnBefore = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().addColumnBefore().run();
        }
    };
    const addColumnAfter = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().addColumnAfter().run();
        }
    };
    const deleteColumn = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().deleteColumn().run();
        }
    };
    const addRowBefore = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().addRowBefore().run();
        }
    };
    const addRowAfter = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().addRowAfter().run();
        }
    };
    const deleteRow = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().deleteRow().run();
        }
    };
    const deleteTable = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().deleteTable().run();
        }
    };
    const mergeCells = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().mergeCells().run();
        }
    };
    const splitCell = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().splitCell().run();
        }
    };

    const toggleTaskList = () => {
        if (editor && !editor.isDestroyed) {
            editor.chain().focus().toggleTaskList().run();
        }
    };

    return (
        <div className="space-y-0 bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden">
            {/* Discord-style toolbar */}
            <div className="flex items-center justify-between p-2 border-b border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700">
                <div className="flex items-center gap-1">
                    {/* Remove Paragraph dropdown and other complex features */}

                    {/* Text Formatting - Essential only */}
                    <div className="flex items-center gap-0.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().toggleBold().run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive('bold') && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                        >
                            <Bold className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().toggleItalic().run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive('italic') && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                        >
                            <Italic className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().toggleUnderline().run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive('underline') && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                        >
                            <UnderlineIcon className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().toggleStrike().run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive('strike') && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                        >
                            <Strikethrough className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Separator */}
                    <div className="w-px h-6 bg-[#4f545c] mx-2" />

                    {/* Lists */}
                    <div className="flex items-center gap-0.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().toggleBulletList().run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive('bulletList') && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                        >
                            <List className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().toggleOrderedList().run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive('orderedList') && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                        >
                            <ListOrdered className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Separator */}
                    <div className="w-px h-6 bg-[#4f545c] mx-2" />

                    {/* Text Alignment */}
                    <div className="flex items-center gap-0.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().setTextAlign('left').run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive({ textAlign: 'left' }) && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                            title="Căn trái"
                        >
                            <AlignLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().setTextAlign('center').run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive({ textAlign: 'center' }) && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                            title="Căn giữa"
                        >
                            <AlignCenter className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().setTextAlign('right').run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive({ textAlign: 'right' }) && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                            title="Căn phải"
                        >
                            <AlignRight className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                if (editor && !editor.isDestroyed) {
                                    editor.chain().focus().setTextAlign('justify').run();
                                }
                            }}
                            className={cn(
                                "h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600",
                                editor?.isActive({ textAlign: 'justify' }) && "text-indigo-600 dark:text-indigo-400 bg-slate-200 dark:bg-slate-600"
                            )}
                            title="Căn đều"
                        >
                            <AlignJustify className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Separator */}
                    <div className="w-px h-6 bg-[#4f545c] mx-2" />

                    {/* Emoji */}
                    <Popover open={isEmojiPickerOpen} onOpenChange={setIsEmojiPickerOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600 relative z-10"
                            >
                                <Smile className="h-4 w-4" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent
                            align="start"
                            className="w-64 bg-[#1e1f22] border-[#4f545c] grid grid-cols-8 gap-1 p-3"
                            onOpenAutoFocus={(e) => e.preventDefault()}
                            onCloseAutoFocus={(e) => {
                                e.preventDefault();
                                // Return focus to editor after closing
                                if (editor && !editor.isDestroyed) {
                                    editor.commands.focus();
                                }
                            }}
                        >
                            {emojis.map((e) => (
                                <button
                                    key={e}
                                    className="text-lg hover:scale-110 transition hover:bg-[#404249] rounded p-1 focus:outline-none focus:ring-1 focus:ring-[#5865f2] relative z-10"
                                    type="button"
                                    onMouseDown={(event) => {
                                        // Prevent default but allow event processing
                                        event.preventDefault();
                                        event.stopPropagation();

                                        // Process emoji insertion immediately on mousedown
                                        // This ensures it happens before any focus/blur events
                                        const success = insertEmojiSafely(e);

                                        if (success) {
                                            // Only close picker if insertion was successful
                                            setTimeout(() => {
                                                setIsEmojiPickerOpen(false);
                                            }, 100);
                                        } else {
                                            console.warn('Emoji insertion failed, keeping picker open');
                                        }
                                    }}
                                    onClick={(event) => {
                                        // Prevent any additional handling that might interfere
                                        event.preventDefault();
                                        event.stopPropagation();
                                    }}
                                    // Prevent any pointer events that might interfere
                                    style={{ pointerEvents: 'auto' }}
                                >
                                    {e}
                                </button>
                            ))}
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Right side controls */}
                <div className="flex items-center gap-0.5">
                    {/* Remove all right side controls to simplify */}
                </div>
            </div>

            {/* Editor Content */}
            <div className="p-3 min-h-[120px] max-h-[400px] overflow-y-auto">
                <EditorContent
                    editor={editor}
                    className="prose prose-sm dark:prose-invert max-w-none focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[80px] [&_.ProseMirror]:text-slate-900 [&_.ProseMirror]:dark:text-slate-100 [&_.ProseMirror]:placeholder:text-slate-500 [&_.ProseMirror]:dark:placeholder:text-slate-400"
                />
            </div>

            {/* Link Previews */}
            {linkPreviews.length > 0 && (
                <div className="p-4 space-y-3 border-t border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700">
                    <div className="text-slate-600 dark:text-slate-400 text-xs font-semibold tracking-wide uppercase">Link Previews</div>
                    {linkPreviews.map((preview, index) => (
                        <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-600 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-200 cursor-pointer group"
                            onClick={() => window.open(preview.url, '_blank')}
                        >
                            {/* Favicon */}
                            <div className="flex-shrink-0 mt-0.5">
                                {preview.favicon ? (
                                    <img
                                        src={preview.favicon}
                                        alt=""
                                        className="w-5 h-5 rounded-sm"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="w-5 h-5 bg-slate-200 dark:bg-slate-600 rounded-sm flex items-center justify-center">
                                        <LinkIcon className="w-3 h-3 text-slate-600 dark:text-slate-400" />
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="text-slate-900 dark:text-slate-100 font-semibold text-sm line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                    {preview.title || preview.domain}
                                </div>
                                <div className="text-slate-600 dark:text-slate-400 text-xs font-medium mt-0.5">
                                    {preview.domain}
                                </div>
                                {preview.description && preview.description !== preview.url && (
                                    <div className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 line-clamp-2 leading-4">
                                        {preview.description.length > 100 ? `${preview.description.substring(0, 100)}...` : preview.description}
                                    </div>
                                )}
                                {/* Show truncated URL if no description */}
                                {!preview.description || preview.description === preview.url ? (
                                    <div className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 font-mono">
                                        {preview.url.length > 50 ? `${preview.url.substring(0, 50)}...` : preview.url}
                                    </div>
                                ) : null}
                            </div>

                            {/* Remove button */}
                            <button
                                className="flex-shrink-0 p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setLinkPreviews(prev => prev.filter((_, i) => i !== index));
                                }}
                                title="Remove preview"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}

                    {isLoadingPreview && (
                        <div className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-600">
                            <div className="w-5 h-5 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-slate-600 dark:text-slate-400 text-sm font-medium">Generating preview...</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}


