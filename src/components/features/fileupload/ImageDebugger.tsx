"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";

interface ImageDebuggerProps {
    file: {
        fileId: number;
        fileName: string;
        storageUrl: string;
        fileType: string;
        fileSize: number;
    };
}

export function ImageDebugger({ file }: ImageDebuggerProps) {
    const [imageStatus, setImageStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState<string>('');

    const handleImageLoad = () => {
        setImageStatus('success');
        setErrorMessage('');
        console.log('✅ Image loaded successfully:', file.fileName, file.storageUrl);
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        setImageStatus('error');
        setErrorMessage('Failed to load image');
        console.error('❌ Image load error:', file.fileName, file.storageUrl, e);
    };

    const testUrl = () => {
        const link = document.createElement('a');
        link.href = file.storageUrl;
        link.download = file.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const retryLoad = () => {
        setImageStatus('loading');
        setErrorMessage('');
    };

    return (
        <Card className="border-2 border-dashed border-muted-foreground/25">
            <CardContent className="p-4">
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm">Image Debug Info</h4>
                        <Badge variant={imageStatus === 'success' ? 'default' : imageStatus === 'error' ? 'destructive' : 'secondary'}>
                            {imageStatus === 'loading' && <RefreshCw className="w-3 h-3 mr-1 animate-spin" />}
                            {imageStatus === 'success' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {imageStatus === 'error' && <AlertCircle className="w-3 h-3 mr-1" />}
                            {imageStatus.toUpperCase()}
                        </Badge>
                    </div>

                    <div className="space-y-2 text-xs">
                        <div><strong>File ID:</strong> {file.fileId}</div>
                        <div><strong>File Name:</strong> {file.fileName}</div>
                        <div><strong>File Type:</strong> {file.fileType}</div>
                        <div><strong>File Size:</strong> {(file.fileSize / 1024).toFixed(2)} KB</div>
                        <div className="break-all"><strong>URL:</strong> {file.storageUrl}</div>
                    </div>

                    {errorMessage && (
                        <div className="text-red-500 text-xs bg-red-50 dark:bg-red-950/20 p-2 rounded">
                            {errorMessage}
                        </div>
                    )}

                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={testUrl}>
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Test URL
                        </Button>
                        <Button size="sm" variant="outline" onClick={retryLoad}>
                            <RefreshCw className="w-3 h-3 mr-1" />
                            Retry
                        </Button>
                    </div>

                    <div className="relative">
                        <img
                            src={file.storageUrl}
                            alt={file.fileName}
                            className="w-full h-32 object-cover rounded border"
                            onLoad={handleImageLoad}
                            onError={handleImageError}
                            crossOrigin="anonymous"
                            loading="lazy"
                        />
                        {imageStatus === 'loading' && (
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                <RefreshCw className="w-6 h-6 animate-spin text-white" />
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}