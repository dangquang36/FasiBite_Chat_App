"use client";

import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Link from "@tiptap/extension-link";
import { useEffect, useState } from "react";
import { LinkPreviewCard } from "./LinkPreviewCard";

interface LinkPreview {
    url: string;
    title?: string;
    description?: string;
    image?: string;
    favicon?: string;
    domain?: string;
}

interface RichTextViewerProps {
    value?: string | null;
}

export function RichTextViewer({ value }: RichTextViewerProps) {
    const [linkPreviews, setLinkPreviews] = useState<LinkPreview[]>([]);
    const [isLoadingPreviews, setIsLoadingPreviews] = useState(false);
    
    if (!value) return null;

    let html = "";
    let isJson = false;
    let contentJson: any = null;

    try {
        contentJson = JSON.parse(value);
        isJson = true;
        html = generateHTML(contentJson, [
            StarterKit,
            TextAlign.configure({
                types: ['heading', 'paragraph'],
                alignments: ['left', 'center', 'right', 'justify'],
                defaultAlignment: 'left',
            }),
            Underline,
            Highlight.configure({
                multicolor: true,
            }),
            Link.configure({
                openOnClick: true,
                HTMLAttributes: {
                    class: 'text-[#5865f2] hover:text-[#4752c4] underline decoration-[#5865f2] hover:decoration-[#4752c4] transition-colors',
                },
            }),
        ]);
    } catch (error) {
        // If it's not JSON, treat as HTML
        html = value;
    }

    // Extract URLs from content for preview generation
    useEffect(() => {
        if (isJson && contentJson) {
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
            
            if (contentJson.content) {
                contentJson.content.forEach(extractUrls);
            }
            
            // Generate previews for URLs
            if (urls.length > 0) {
                generateLinkPreviews([...new Set(urls)]); // Remove duplicates
            }
        }
    }, [value]);
    
    // Function to generate link previews
    const generateLinkPreviews = async (urls: string[]) => {
        setIsLoadingPreviews(true);
        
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
            setLinkPreviews(validPreviews);
        } catch (error) {
            console.error('Error generating link previews:', error);
        } finally {
            setIsLoadingPreviews(false);
        }
    };

    return (
        <div className="space-y-3">
            {/* Rich Text Content */}
            <div
                className="prose prose-sm dark:prose-invert max-w-none [&_p]:my-1 [&_h1]:my-2 [&_h2]:my-2 [&_ul]:my-1 [&_ol]:my-1 [&_blockquote]:my-1 [&_pre]:my-1 [&_a]:text-[#5865f2] [&_a:hover]:text-[#4752c4] [&_a]:underline [&_a]:break-all [&_a]:font-mono [&_a]:decoration-[#5865f2] [&_a:hover]:decoration-[#4752c4]"
                style={{
                    // Force text alignment to work
                    textAlign: 'inherit'
                }}
                dangerouslySetInnerHTML={{ __html: html }}
            />
            
            {/* Link Previews */}
            {linkPreviews.length > 0 && (
                <div className="space-y-3 mt-4">
                    {linkPreviews.map((preview, index) => (
                        <LinkPreviewCard
                            key={index}
                            url={preview.url}
                            title={preview.title}
                            description={preview.description}
                            image={preview.image}
                            favicon={preview.favicon}
                            domain={preview.domain}
                            className="w-full max-w-lg"
                        />
                    ))}
                </div>
            )}
            
            {/* Loading State */}
            {isLoadingPreviews && (
                <div className="flex items-center gap-2 p-3 bg-[#2b2d31] rounded-lg border border-[#4f545c]">
                    <div className="w-4 h-4 border-2 border-[#5865f2] border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-[#b5bac1] text-sm">Loading link preview...</span>
                </div>
            )}
        </div>
    );
}



