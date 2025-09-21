"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Paperclip, X, FileImage, FileVideo, File, Upload, CheckCircle } from "lucide-react";
import { uploadFiles, FileUploadResponse } from "@/lib/api/customer/community";
import { toast } from "sonner";

interface FileUploadPreviewProps {
    onFilesChange: (files: File[]) => void;
    maxFiles?: number;
    acceptedTypes?: string[];
    maxSize?: number; // in MB
    resetKey?: number; // For external reset
}

export function FileUploadPreview({
    onFilesChange,
    maxFiles = 5,
    acceptedTypes = ["image/*", "video/*", "application/pdf", "text/*"],
    maxSize = 10,
    resetKey = 0
}: FileUploadPreviewProps) {
    const [previewFiles, setPreviewFiles] = useState<Array<{ file: File; preview: string }>>([]);
    const [uploadedFiles, setUploadedFiles] = useState<FileUploadResponse[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Upload mutation
    const uploadMutation = useMutation({
        mutationFn: (files: File[]) => uploadFiles(files, "PostContext"),
        onSuccess: (uploadedFiles) => {
            setUploadedFiles(prev => [...prev, ...uploadedFiles]);
            toast.success(`Đã tải lên ${uploadedFiles.length} file thành công`);
            setIsUploading(false);
            setUploadProgress(0);
        },
        onError: (error: any) => {
            toast.error("Không thể tải lên file");
            console.error("Upload error:", error);
            setIsUploading(false);
            setUploadProgress(0);
        },
    });

    // Reset files when resetKey changes
    useEffect(() => {
        if (resetKey > 0) {
            // Clean up object URLs
            previewFiles.forEach(file => URL.revokeObjectURL(file.preview));
            setPreviewFiles([]);
            setUploadedFiles([]);
            onFilesChange([]);
        }
    }, [resetKey]); // Remove onFilesChange from dependencies

    // Notify parent component when files change
    useEffect(() => {
        onFilesChange(previewFiles.map(f => f.file));
    }, [previewFiles, onFilesChange]);

    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;

        const fileArray = Array.from(files);

        // Current counts by type
        let currentImageCount = previewFiles.filter(f => f.file.type.startsWith('image/')).length;
        let currentVideoCount = previewFiles.filter(f => f.file.type.startsWith('video/')).length;
        let currentOtherCount = previewFiles.filter(f => !f.file.type.startsWith('image/') && !f.file.type.startsWith('video/')).length;

        // Process each file
        for (const file of fileArray) {
            // Check file size
            if (file.size > maxSize * 1024 * 1024) {
                toast.error(`File ${file.name} quá lớn. Kích thước tối đa: ${maxSize}MB`);
                continue;
            }

            // Check file type
            const isValidType = acceptedTypes.some(type => {
                if (type.endsWith('/*')) {
                    return file.type.startsWith(type.slice(0, -1));
                }
                return file.type === type;
            });

            if (!isValidType) {
                toast.error(`File ${file.name} không được hỗ trợ`);
                continue;
            }

            // Enforce per-type limits: 4 images, 1 video, 3 other files
            if (file.type.startsWith('image/')) {
                if (currentImageCount >= 4) {
                    toast.error("Tối đa 4 ảnh");
                    continue;
                }
            } else if (file.type.startsWith('video/')) {
                if (currentVideoCount >= 1) {
                    toast.error("Tối đa 1 video");
                    continue;
                }
            } else {
                if (currentOtherCount >= 3) {
                    toast.error("Tối đa 3 tệp");
                    continue;
                }
            }

            // Create preview
            const preview = URL.createObjectURL(file);
            setPreviewFiles(prev => [...prev, { file, preview }]);

            // Update counts for next iteration
            if (file.type.startsWith('image/')) {
                currentImageCount++;
            } else if (file.type.startsWith('video/')) {
                currentVideoCount++;
            } else {
                currentOtherCount++;
            }
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        handleFileSelect(e.dataTransfer.files);
    };

    const uploadFilesToServer = async () => {
        if (previewFiles.length === 0) return;

        setIsUploading(true);
        setUploadProgress(0);

        try {
            const filesToUpload = previewFiles.map(pf => pf.file);
            await uploadMutation.mutateAsync(filesToUpload);

            // Clear preview files after successful upload
            previewFiles.forEach(file => URL.revokeObjectURL(file.preview));
            setPreviewFiles([]);
        } catch (error) {
            console.error("Upload failed:", error);
        }
    };

    const removeFile = (index: number) => {
        const fileToRemove = previewFiles[index];
        URL.revokeObjectURL(fileToRemove.preview); // Clean up object URL
        setPreviewFiles(prev => prev.filter((_, i) => i !== index));
    };

    const getFileIcon = (fileType: string) => {
        if (fileType.startsWith('image/')) return <FileImage className="h-4 w-4" />;
        if (fileType.startsWith('video/')) return <FileVideo className="h-4 w-4" />;
        return <File className="h-4 w-4" />;
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="space-y-3">
            {/* Upload Area */}
            <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${isDragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 hover:border-primary/50'
                    }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <Paperclip className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                    Kéo thả file vào đây hoặc
                </p>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Paperclip className="h-4 w-4 mr-2" />
                    Chọn file
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={acceptedTypes.join(',')}
                    onChange={(e) => handleFileSelect(e.target.files)}
                    className="hidden"
                />
            </div>

            {/* Upload Progress */}
            {isUploading && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span>Đang tải lên...</span>
                        <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="w-full" />
                </div>
            )}

            {/* Upload Button - Hidden per user preference */}
            {/* {previewFiles.length > 0 && !isUploading && (
                <div className="flex justify-center">
                    <Button
                        onClick={uploadFilesToServer}
                        disabled={uploadMutation.isPending}
                        className="w-full"
                    >
                        <Upload className="h-4 w-4 mr-2" />
                        Tải lên {previewFiles.length} file
                    </Button>
                </div>
            )} */}

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-green-600 dark:text-green-400">
                        ✅ Đã tải lên ({uploadedFiles.length})
                    </h4>
                    <div className="space-y-1">
                        {uploadedFiles.map((file, index) => (
                            <div key={index} className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950/20 rounded-lg">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <span className="text-sm truncate">{file.fileName}</span>
                                <Badge variant="secondary" className="text-xs">
                                    {file.fileType.split('/')[0]}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Preview Files */}
            {previewFiles.length > 0 && (() => {
                const media = previewFiles.filter(p => p.file.type.startsWith('image/') || p.file.type.startsWith('video/'));
                const others = previewFiles.filter(p => !p.file.type.startsWith('image/') && !p.file.type.startsWith('video/'));
                return (
                    <div className="space-y-4">
                        {/* Media grid: 3 per row, wrap to next line */}
                        {media.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Ảnh/Video đã chọn ({media.length})</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {media.map((previewFile, index) => (
                                        <div key={index} className="relative group rounded-lg overflow-hidden border">
                                            {previewFile.file.type.startsWith('image/') ? (
                                                <img src={previewFile.preview} alt={previewFile.file.name} className="w-full h-40 object-cover" />
                                            ) : (
                                                <video src={previewFile.preview} controls className="w-full h-40 object-cover" />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeFile(previewFiles.indexOf(previewFile))}
                                                className="absolute top-2 right-2 h-8 w-8 inline-flex items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition"
                                                aria-label="Remove"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-xs px-2 py-1 truncate">
                                                {previewFile.file.name}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Other files list */}
                        {others.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Tệp khác ({others.length})</h4>
                                <div className="space-y-2">
                                    {others.map((previewFile, index) => (
                                        <Card key={index} className="p-3">
                                            <CardContent className="p-0">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                                        {getFileIcon(previewFile.file.type)}
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium truncate">{previewFile.file.name}</p>
                                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                                <Badge variant="secondary" className="text-xs">{previewFile.file.type.split('/')[0]}</Badge>
                                                                <span>{formatFileSize(previewFile.file.size)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeFile(previewFiles.indexOf(previewFile))}
                                                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })()}
        </div>
    );
}
