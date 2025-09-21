// src/types/post.ts

export interface PostAuthorDto {
    userId: string; // Guid
    fullName: string;
    avatarUrl?: string | null;
}

export interface PostAttachmentDto {
    fileId: number;
    fileName: string;
    storageUrl: string;
    fileType: string;
    fileSize: number; // long
}

/**
 * @description Represents a single post summary in a group's post list.
 * @response_from GET /api/v1/groups/{groupId}/posts
 */
export interface PostSummaryDto {
    postId: number;
    title?: string | null;
    contentHtml?: string | null; // Added for content display
    contentJson?: string | null; // Added for Tiptap JSON content
    author: PostAuthorDto;
    likeCount: number;
    commentCount: number;
    createdAt: string; // ISO Date String
    isPinned: boolean;
    isLikedByCurrentUser: boolean;
    attachments: PostAttachmentDto[]; // <-- This array now contains all attachment info

    // --- NEW PERMISSION FLAGS ---
    canEdit: boolean;
    canDelete: boolean;
    canPin: boolean;
    // --------------------------
}
