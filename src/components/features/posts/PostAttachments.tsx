"use client";

import { useState } from "react";
import { PostAttachmentDto } from "@/types/post";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageViewer } from "@/components/features/fileupload/ImageViewer";

interface PostAttachmentsProps {
    attachments: PostAttachmentDto[];
    className?: string;
    showDownloadButton?: boolean;
    showExternalLink?: boolean;
    onViewAll?: () => void;
    showViewAll?: boolean;
    onBackToPost?: () => void;
}

export function PostAttachments({
    attachments,
    className = "",
    showDownloadButton = true,
    showExternalLink = true,
    onViewAll,
    showViewAll = true,
    onBackToPost
}: PostAttachmentsProps) {
    const [viewingImage, setViewingImage] = useState<{ url: string; name: string } | null>(null);
    if (!attachments || attachments.length === 0) {
        return null;
    }

    const renderAttachment = (attachment: PostAttachmentDto) => {
        const isImage = attachment.fileType.startsWith('image/');
        const isVideo = attachment.fileType.startsWith('video/');
        const isDocument = !isImage && !isVideo;

        if (isImage) {
            return (
                <div key={attachment.fileId} className="relative group h-full">
                    <img
                        src={attachment.storageUrl}
                        alt={attachment.fileName}
                        className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                        onError={(e) => {
                            console.error('❌ Image load error for:', attachment.fileName, 'URL:', attachment.storageUrl);
                            e.currentTarget.style.background = '#f3f4f6';
                            e.currentTarget.style.display = 'flex';
                            e.currentTarget.style.alignItems = 'center';
                            e.currentTarget.style.justifyContent = 'center';
                            e.currentTarget.innerHTML = `
                                <div style="text-align: center; color: #666; font-size: 14px;">
                                    <div style="font-size: 24px; margin-bottom: 8px;">📷</div>
                                    <div>Không thể tải ảnh</div>
                                    <div style="font-size: 12px; margin-top: 4px;">${attachment.fileName}</div>
                                </div>
                            `;
                        }}
                        onLoad={() => {
                            console.log('✅ Image loaded successfully:', attachment.fileName, 'URL:', attachment.storageUrl);
                        }}
                        onClick={() => {
                            setViewingImage({
                                url: attachment.storageUrl,
                                name: attachment.fileName
                            });
                        }}
                    />
                    {showExternalLink && (
                        <div className="absolute top-2 right-2 bg-black bg-opacity-50 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <ExternalLink className="w-4 h-4 text-white" />
                        </div>
                    )}
                </div>
            );
        }

        if (isVideo) {
            return (
                <div key={attachment.fileId} className="relative group h-full">
                    <video
                        src={attachment.storageUrl}
                        controls
                        className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                        onError={(e) => {
                            console.error('❌ Video load error for:', attachment.fileName, 'URL:', attachment.storageUrl);
                            e.currentTarget.style.background = '#f3f4f6';
                            e.currentTarget.style.display = 'flex';
                            e.currentTarget.style.alignItems = 'center';
                            e.currentTarget.style.justifyContent = 'center';
                            e.currentTarget.innerHTML = `
                                <div style="text-align: center; color: #666; font-size: 14px;">
                                    <div style="font-size: 24px; margin-bottom: 8px;">🎥</div>
                                    <div>Không thể tải video</div>
                                    <div style="font-size: 12px; margin-top: 4px;">${attachment.fileName}</div>
                                </div>
                            `;
                        }}
                        onLoad={() => {
                            console.log('✅ Video loaded successfully:', attachment.fileName, 'URL:', attachment.storageUrl);
                        }}
                    />
                </div>
            );
        }

        if (isDocument) {
            return (
                <div key={attachment.fileId} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                            📄
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{attachment.fileName}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {attachment.fileType.split('/')[1]?.toUpperCase() || 'FILE'} •
                                {(attachment.fileSize / 1024).toFixed(1)} KB
                            </p>
                        </div>
                    </div>
                    {showDownloadButton && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                const link = document.createElement('a');
                                link.href = attachment.storageUrl;
                                link.download = attachment.fileName;
                                link.target = '_blank';
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                            }}
                            className="ml-2"
                        >
                            <Download className="h-4 w-4 mr-1" />
                            Tải xuống
                        </Button>
                    )}
                </div>
            );
        }

        return null;
    };

    // Group attachments by type for better layout
    const images = attachments.filter(a => a.fileType.startsWith('image/'));
    const videos = attachments.filter(a => a.fileType.startsWith('video/'));
    const documents = attachments.filter(a => !a.fileType.startsWith('image/') && !a.fileType.startsWith('video/'));

    // Combine images and videos for unified grid layout
    const mediaItems = [...images, ...videos];
    const hasOnlyMedia = documents.length === 0;

    return (
        <div className={`space-y-3 ${className}`}>
            {/* Mixed Media Grid Layout */}
            {mediaItems.length > 0 && (
                <div className="space-y-2">
                    {mediaItems.length === 1 ? (
                        // Single media item - full width with max height
                        <div className="relative group rounded-lg overflow-hidden max-h-96">
                            {renderAttachment(mediaItems[0])}
                        </div>
                    ) : mediaItems.length === 2 ? (
                        // Two media items - side by side, no overlay
                        <div className="grid grid-cols-2 gap-2 rounded-lg overflow-hidden">
                            {mediaItems.map(item => (
                                <div key={item.fileId} className="relative group aspect-square">
                                    {renderAttachment(item)}
                                </div>
                            ))}
                        </div>
                    ) : (
                        // Three or more media items - show only 2 with +X overlay on second
                        <div className="grid grid-cols-2 gap-2 rounded-lg overflow-hidden">
                            <div className="relative group aspect-square">
                                {renderAttachment(mediaItems[0])}
                            </div>
                            <div
                                className="relative group cursor-pointer aspect-square overflow-hidden"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    console.log('Plus overlay clicked, calling onViewAll');
                                    onViewAll?.();
                                }}
                            >
                                <div className="absolute inset-0 z-10">
                                    {renderAttachment(mediaItems[1])}
                                </div>
                                <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center hover:bg-opacity-60 transition-all duration-200 z-30">
                                    <div className="text-white text-center select-none pointer-events-none">
                                        <div className="text-5xl font-bold mb-2">
                                            +{mediaItems.length - 1}
                                        </div>
                                        <div className="text-base font-medium">
                                            Xem tất cả
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Documents */}
            {documents.length > 0 && (
                <div className="space-y-2">
                    {documents.map(renderAttachment)}
                </div>
            )}

            {/* Image Viewer Modal */}
            {viewingImage && (
                <ImageViewer
                    isOpen={!!viewingImage}
                    onClose={() => setViewingImage(null)}
                    imageUrl={viewingImage.url}
                    imageName={viewingImage.name}
                    onBackToPost={onBackToPost}
                    showBackButton={!!onBackToPost}
                />
            )}
        </div>
    );
}


