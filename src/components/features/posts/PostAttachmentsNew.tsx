"use client";

import { PostAttachmentDto } from "@/types/post";
import { AttachmentRenderer } from "@/components/features/fileupload/AttachmentRenderer";

interface PostAttachmentsProps {
    attachments: PostAttachmentDto[];
    onViewAll?: () => void;
}

export function PostAttachmentsNew({ attachments, onViewAll }: PostAttachmentsProps) {
    if (!attachments || attachments.length === 0) {
        return null;
    }

    return (
        <div className="space-y-3">
            <AttachmentRenderer
                attachments={attachments}
                showDownloadButton={true}
                showExternalLink={true}
            />
        </div>
    );
}







