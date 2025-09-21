"use client";

import { useState } from 'react';
import { ExternalLink, LinkIcon } from 'lucide-react';

interface LinkPreviewCardProps {
    url: string;
    title?: string;
    description?: string;
    image?: string;
    favicon?: string;
    domain?: string;
    className?: string;
}

export function LinkPreviewCard({ 
    url, 
    title, 
    description, 
    image, 
    favicon, 
    domain,
    className = ""
}: LinkPreviewCardProps) {
    const [imageError, setImageError] = useState(false);
    const [faviconError, setFaviconError] = useState(false);

    const handleClick = () => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const displayDomain = domain || (() => {
        try {
            return new URL(url).hostname;
        } catch {
            return url;
        }
    })();

    return (
        <div 
            className={`flex bg-[#2b2d31] rounded-lg border border-[#4f545c] hover:border-[#5865f2] transition-colors cursor-pointer overflow-hidden max-w-lg ${className}`}
            onClick={handleClick}
        >
            {/* Image Section */}
            {image && !imageError && (
                <div className="flex-shrink-0 w-24 h-20">
                    <img
                        src={image}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={() => setImageError(true)}
                    />
                </div>
            )}
            
            {/* Content Section */}
            <div className="flex-1 p-3 min-w-0">
                {/* Header with favicon and domain */}
                <div className="flex items-center gap-2 mb-2">
                    {favicon && !faviconError ? (
                        <img 
                            src={favicon} 
                            alt=""
                            className="w-4 h-4 flex-shrink-0 rounded-sm"
                            onError={() => setFaviconError(true)}
                        />
                    ) : (
                        <LinkIcon className="w-4 h-4 text-[#b5bac1] flex-shrink-0" />
                    )}
                    <span className="text-[#b5bac1] text-xs font-medium truncate">{displayDomain}</span>
                    <ExternalLink className="w-3 h-3 text-[#87898c] ml-auto flex-shrink-0" />
                </div>
                
                {/* Title */}
                {title && (
                    <div className="text-[#5865f2] font-semibold text-sm line-clamp-1 mb-1 hover:text-[#4752c4] transition-colors">
                        {title}
                    </div>
                )}
                
                {/* Description */}
                {description && (
                    <div className="text-[#b5bac1] text-xs line-clamp-2 leading-4">
                        {description.length > 120 ? `${description.substring(0, 120)}...` : description}
                    </div>
                )}
                
                {/* Fallback URL with truncation */}
                {!title && !description && (
                    <div className="text-[#5865f2] text-xs font-mono">
                        {url.length > 60 ? `${url.substring(0, 60)}...` : url}
                    </div>
                )}
            </div>
        </div>
    );
}