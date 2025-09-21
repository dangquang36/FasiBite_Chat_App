"use client";

import { useState } from "react";
import { FileUploadResponse } from "@/lib/api/customer/community";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageViewer } from "./ImageViewer";

interface AttachmentRendererProps {
    attachments: FileUploadResponse[];
    className?: string;
    showDownloadButton?: boolean;
    showExternalLink?: boolean;
    onBackToPost?: () => void;
}

export function AttachmentRenderer({
    attachments,
    className = "",
    showDownloadButton = true,
    showExternalLink = true,
    onBackToPost
}: AttachmentRendererProps) {
    const [viewingImage, setViewingImage] = useState<{ url: string; name: string } | null>(null);
    if (!attachments || attachments.length === 0) {
        return null;
    }

    const renderAttachment = (attachment: FileUploadResponse) => {
        const isImage = attachment.fileType.startsWith('image/');
        const isVideo = attachment.fileType.startsWith('video/');
        const isDocument = !isImage && !isVideo;

        if (isImage) {
            return (
                <div key={attachment.fileId} className="relative group">
                    <img
                        src={attachment.storageUrl}
                        alt={attachment.fileName}
                        className="w-full h-auto max-h-80 object-cover cursor-pointer transition-transform group-hover:scale-105"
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
                <div key={attachment.fileId} className="relative group">
                    <video
                        src={attachment.storageUrl}
                        controls
                        className="w-full h-auto max-h-80 object-cover cursor-pointer transition-transform group-hover:scale-105"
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

    return (
        <div className={`space-y-3 ${className}`}>
            {/* Images */}
            {images.length > 0 && (
                <div className="space-y-2">
                    {images.length === 1 ? (
                        renderAttachment(images[0])
                    ) : images.length === 2 ? (
                        <div className="grid grid-cols-2 gap-2">
                            {images.map(img => (
                                <div key={img.fileId} className="relative group aspect-square">
                                    {renderAttachment(img)}
                                </div>
                            ))}
                        </div>
                    ) : images.length === 3 ? (
                        <div className="grid grid-cols-2 gap-2">
                            <div className="col-span-2">
                                {renderAttachment(images[0])}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {images.slice(1).map(renderAttachment)}
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">
                            {images.slice(0, 4).map((img, index) => (
                                <div key={img.fileId} className="relative group aspect-square">
                                    {renderAttachment(img)}
                                    {index === 3 && images.length > 4 && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                                            <span className="text-white font-semibold">
                                                +{images.length - 4} ảnh khác
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Videos */}
            {videos.length > 0 && (
                <div className="space-y-2">
                    {videos.map(renderAttachment)}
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


