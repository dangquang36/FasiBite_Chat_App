"use client";

import { PostAttachmentDto } from "@/types/post";
import { ExternalLink, Plus } from "lucide-react";

interface PostAttachmentsDebugProps {
    attachments: PostAttachmentDto[];
    onViewAll?: () => void;
}

export function PostAttachmentsDebug({ attachments, onViewAll }: PostAttachmentsDebugProps) {
    if (!attachments || attachments.length === 0) {
        console.log('No attachments to display');
        return null;
    }

    console.log('PostAttachmentsDebug - attachments:', attachments);

    // Separate media files from other files
    const mediaFiles = attachments.filter(file =>
        file.fileType.startsWith('image/') || file.fileType.startsWith('video/')
    );
    const otherFiles = attachments.filter(file =>
        !file.fileType.startsWith('image/') && !file.fileType.startsWith('video/')
    );

    console.log('Media files:', mediaFiles);
    console.log('Other files:', otherFiles);

    if (mediaFiles.length === 0) return null;

    const renderMediaGrid = (files: PostAttachmentDto[], showAll: boolean = false) => {
        const displayFiles = showAll ? files : files.slice(0, 4);
        const remainingCount = files.length - 4;

        if (files.length === 0) return null;

        if (files.length === 1) {
            const file = files[0];
            const isImage = file.fileType.startsWith('image/');
            const isVideo = file.fileType.startsWith('video/');

            return (
                <div className="relative group">
                    {isImage ? (
                        <div className="relative overflow-hidden rounded-lg border">
                            <img
                                src={file.storageUrl}
                                alt={file.fileName}
                                className="w-full h-auto max-h-80 object-cover cursor-pointer transition-transform group-hover:scale-105"
                                onError={(e) => {
                                    console.error('❌ Image load error:', file.storageUrl);
                                    e.currentTarget.style.display = 'none';
                                }}
                                onLoad={() => {
                                    console.log('✅ Image loaded successfully:', file.storageUrl);
                                }}
                                onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = file.storageUrl;
                                    link.download = file.fileName;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                }}
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                                <ExternalLink className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </div>
                    ) : isVideo ? (
                        <div className="relative overflow-hidden rounded-lg border">
                            <video
                                src={file.storageUrl}
                                controls
                                muted
                                playsInline
                                preload="metadata"
                                onError={(e) => {
                                    console.error('❌ Video load error:', file.storageUrl);
                                    e.currentTarget.style.display = 'none';
                                }}
                                onLoad={() => {
                                    console.log('✅ Video loaded successfully:', file.storageUrl);
                                }}
                                className="w-full h-auto max-h-80 object-cover bg-black"
                            />
                        </div>
                    ) : null}
                </div>
            );
        }

        // For multiple files, show grid
        return (
            <div className="grid grid-cols-2 gap-2">
                {displayFiles.map((file, index) => {
                    const isImage = file.fileType.startsWith('image/');
                    const isVideo = file.fileType.startsWith('video/');
                    const isLastItem = index === displayFiles.length - 1;

                    return (
                        <div key={file.fileId} className="relative group">
                            {isImage ? (
                                <div className="relative overflow-hidden rounded-lg border aspect-square">
                                    <img
                                        src={file.storageUrl}
                                        alt={file.fileName}
                                        className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                                        onError={(e) => {
                                            console.error('❌ Image load error:', file.storageUrl);
                                            e.currentTarget.style.display = 'none';
                                        }}
                                        onLoad={() => {
                                            console.log('✅ Image loaded successfully:', file.storageUrl);
                                        }}
                                        onClick={() => {
                                            const link = document.createElement('a');
                                            link.href = file.storageUrl;
                                            link.download = file.fileName;
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                        }}
                                    />
                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                        <ExternalLink className="w-4 h-4 text-white" />
                                    </div>
                                    {isLastItem && remainingCount > 0 && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                            <div className="text-white text-center">
                                                <Plus className="w-6 h-6 mx-auto mb-1" />
                                                <span className="text-sm font-medium">+{remainingCount}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : isVideo ? (
                                <div className="relative overflow-hidden rounded-lg border aspect-square">
                                    <video
                                        src={file.storageUrl}
                                        controls
                                        muted
                                        playsInline
                                        preload="metadata"
                                        onError={(e) => {
                                            console.error('❌ Video load error:', file.storageUrl);
                                            e.currentTarget.style.display = 'none';
                                        }}
                                        onLoad={() => {
                                            console.log('✅ Video loaded successfully:', file.storageUrl);
                                        }}
                                        className="w-full h-full object-cover bg-black"
                                    />
                                    {isLastItem && remainingCount > 0 && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                            <div className="text-white text-center">
                                                <Plus className="w-6 h-6 mx-auto mb-1" />
                                                <span className="text-sm font-medium">+{remainingCount}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="mt-3 space-y-3">
            {/* Media Files */}
            {mediaFiles.length > 0 && (
                <div className="space-y-2">
                    {mediaFiles.length <= 4 ? (
                        renderMediaGrid(mediaFiles)
                    ) : (
                        <div className="space-y-2">
                            {renderMediaGrid(mediaFiles, false)}
                            {onViewAll && (
                                <button
                                    onClick={onViewAll}
                                    className="w-full border border-dashed border-muted-foreground/25 rounded-lg p-3 text-muted-foreground hover:bg-muted/50 transition-colors"
                                >
                                    <Plus className="w-4 h-4 mr-2 inline" />
                                    Xem tất cả {mediaFiles.length} ảnh/video
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Other Files */}
            {otherFiles.length > 0 && (
                <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground mb-2">Tệp đính kèm</div>
                    {otherFiles.map((file) => (
                        <div key={file.fileId} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <span className="text-lg">📁</span>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{file.fileName}</p>
                                <p className="text-xs text-muted-foreground">
                                    {file.fileType} • {(file.fileSize / 1024).toFixed(1)} KB
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = file.storageUrl;
                                    link.download = file.fileName;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                }}
                                className="text-blue-500 hover:text-blue-600 text-sm"
                            >
                                Tải xuống
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}



