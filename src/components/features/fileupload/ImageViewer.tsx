"use client";

import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, X } from "lucide-react";

interface ImageViewerProps {
    isOpen: boolean;
    onClose: () => void;
    imageUrl: string;
    imageName: string;
    onBackToPost?: () => void;
    showBackButton?: boolean;
}

export function ImageViewer({
    isOpen,
    onClose,
    imageUrl,
    imageName,
    onBackToPost,
    showBackButton = true
}: ImageViewerProps) {
    const [isLoading, setIsLoading] = useState(true);


    const handleImageLoad = () => {
        setIsLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="max-w-[99vw] max-h-[99vh] p-0 bg-black/95 border-none rounded-2xl"
                showCloseButton={false}
                onEscapeKeyDown={onClose}
                onPointerDownOutside={onClose}
            >
                <div className="relative w-full h-full flex flex-col">
                    {/* Close button with high z-index */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="absolute top-4 right-4 z-50 text-white hover:bg-white/20 bg-black/50 rounded-full w-8 h-8 p-0"
                    >
                        <X className="h-4 w-4" />
                    </Button>

                    {/* Header with controls */}
                    <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4 rounded-t-2xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {showBackButton && onBackToPost && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={onBackToPost}
                                        className="text-white hover:bg-white/20"
                                    >
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        Quay lại bài đăng
                                    </Button>
                                )}
                                <span className="text-white text-sm truncate max-w-md">
                                    {imageName}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Empty div to maintain layout balance */}
                            </div>
                        </div>
                    </div>

                    {/* Image container */}
                    <div className="flex-1 flex items-center justify-center p-4 pt-20">
                        {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-white text-lg">Đang tải ảnh...</div>
                            </div>
                        )}

                        <img
                            src={imageUrl}
                            alt={imageName}
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                            onLoad={handleImageLoad}
                            onError={(e) => {
                                console.error('❌ Image load error in viewer:', imageName, 'URL:', imageUrl);
                                e.currentTarget.style.display = 'none';
                                setIsLoading(false);
                            }}
                        />
                    </div>

                    {/* Footer with image info */}
                    <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-4 rounded-b-2xl">
                        <div className="text-center">
                            {/* Empty footer - no text */}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
