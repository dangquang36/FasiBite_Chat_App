"use client";

import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Paperclip, X, FileImage, FileVideo, File, Upload, CheckCircle } from "lucide-react";
import { uploadFile, FileUploadResponse } from "@/lib/api/customer/community";
import { toast } from "sonner";

interface FileUploadProps {
    onFilesChange: (files: FileUploadResponse[]) => void;
    maxFiles?: number;
    acceptedTypes?: string[];
    maxSize?: number; // in MB
}

export function FileUpload({
    onFilesChange,
    maxFiles = 5,
    acceptedTypes = ["image/*", "video/*", "application/pdf", "text/*"],
    maxSize = 10
}: FileUploadProps) {
    const [uploadedFiles, setUploadedFiles] = useState<FileUploadResponse[]>([]);
    const [previewFiles, setPreviewFiles] = useState<Array<{ file: File; preview: string }>>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const uploadMutation = useMutation({
        mutationFn: (file: File) => uploadFile(file, "PostAttachment"),
        onSuccess: (uploadedFile) => {
            const newFiles = [...uploadedFiles, uploadedFile];
            setUploadedFiles(newFiles);
            onFilesChange(newFiles);
            toast.success(`Đã tải lên ${uploadedFile.fileName}`);
        },
        onError: (error: any) => {
            toast.error("Không thể tải lên file");
            console.error("Upload error:", error);
        },
    });

    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;

        const fileArray = Array.from(files);

        // Current counts by type across both uploaded and preview files
        const currentImageCount = [...uploadedFiles.map(f => f.fileType), ...previewFiles.map(f => f.file.type)].filter(t => t.startsWith('image/')).length;
        const currentVideoCount = [...uploadedFiles.map(f => f.fileType), ...previewFiles.map(f => f.file.type)].filter(t => t.startsWith('video/')).length;
        const currentOtherCount = [...uploadedFiles.map(f => f.fileType), ...previewFiles.map(f => f.file.type)].filter(t => !t.startsWith('image/') && !t.startsWith('video/')).length;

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

            // Enforce per-type limits: 5 images, 3 videos, 6 other files
            if (file.type.startsWith('image/')) {
                if (currentImageCount + previewFiles.filter(f => f.file.type.startsWith('image/')).length >= 5) {
                    toast.error("Tối đa 5 ảnh");
                    continue;
                }
            } else if (file.type.startsWith('video/')) {
                if (currentVideoCount + previewFiles.filter(f => f.file.type.startsWith('video/')).length >= 3) {
                    toast.error("Tối đa 3 video");
                    continue;
                }
            } else {
                if (currentOtherCount + previewFiles.filter(f => !f.file.type.startsWith('image/') && !f.file.type.startsWith('video/')).length >= 6) {
                    toast.error("Tối đa 6 tệp");
                    continue;
                }
            }

            // Create preview for images and videos
            if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
                const preview = URL.createObjectURL(file);
                setPreviewFiles(prev => [...prev, { file, preview }]);
            } else {
                // Upload non-media files immediately
                uploadMutation.mutate(file);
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

    const removeFile = (fileId: number) => {
        const newFiles = uploadedFiles.filter(f => f.fileId !== fileId);
        setUploadedFiles(newFiles);
        onFilesChange(newFiles);
    };

    const removePreviewFile = (index: number) => {
        const fileToRemove = previewFiles[index];
        URL.revokeObjectURL(fileToRemove.preview); // Clean up object URL
        setPreviewFiles(prev => prev.filter((_, i) => i !== index));
    };

    const uploadPreviewFile = (index: number) => {
        const previewFile = previewFiles[index];
        uploadMutation.mutate(previewFile.file);
        removePreviewFile(index);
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
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                    Kéo thả file vào đây hoặc
                </p>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadMutation.isPending}
                >
                    <Paperclip className="h-4 w-4 mr-2" />
                    Chọn file
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                    Hỗ trợ: Ảnh, Video, PDF, Text (Tối đa {maxSize}MB/file; 5 ảnh, 3 video, 6 tệp khác)
                </p>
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
            {uploadMutation.isPending && (
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                        <span>Đang tải lên...</span>
                    </div>
                    <Progress value={uploadMutation.progress || 0} className="h-2" />
                </div>
            )}

            {/* Preview Files (Images/Videos) in horizontal grid */}
            {previewFiles.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium">Preview ({previewFiles.length})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {previewFiles.map((previewFile, index) => (
                            <div key={index} className="relative group rounded-lg overflow-hidden border">
                                {previewFile.file.type.startsWith('image/') ? (
                                    <img src={previewFile.preview} alt={previewFile.file.name} className="w-full h-40 object-cover" />
                                ) : (
                                    <video src={previewFile.preview} controls className="w-full h-40 object-cover" />
                                )}
                                <div className="absolute top-2 right-2 flex gap-1">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => uploadPreviewFile(index)}
                                        disabled={uploadMutation.isPending}
                                        className="h-7 px-2"
                                    >
                                        <Upload className="h-3 w-3" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removePreviewFile(index)}
                                        className="h-7 w-7 text-muted-foreground hover:text-destructive bg-black/40 text-white"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-xs px-2 py-1 truncate">
                                    {previewFile.file.name} • {formatFileSize(previewFile.file.size)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium">Files đã tải lên ({uploadedFiles.length})</h4>
                    <div className="space-y-2">
                        {uploadedFiles.map((file) => (
                            <Card key={file.fileId} className="p-3">
                                <CardContent className="p-0">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            {getFileIcon(file.fileType)}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">{file.fileName}</p>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Badge variant="secondary" className="text-xs">
                                                        {file.fileType.split('/')[0]}
                                                    </Badge>
                                                    <span>{formatFileSize(file.fileSize)}</span>
                                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeFile(file.fileId)}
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
}
