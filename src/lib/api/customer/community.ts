import apiClient from "../apiClient";
import { PagedResult, ApiResponse } from "@/types/api.types";
import { GroupFilterType } from "@/types/customer/group";
import { PostSummaryDto, PostAttachmentDto } from "@/types/post";

/**
 * Represents a group item in the user's groups list
 */
export interface MyGroupListItemDto {
    groupId: string;
    groupName: string;
    description?: string;
    avatarUrl?: string;
    groupType: string;
    privacy: string;
    conversationId: number;
}

/**
 * Parameters for fetching user's groups
 */
export interface GetMyGroupsParams {
    pageParam: number;
    pageSize?: number;
    searchTerm?: string;
    filterType?: GroupFilterType;
}

/**
 * Fetches the current user's groups with pagination, search, and filtering
 */
export async function getMyGroups(
    params: GetMyGroupsParams
): Promise<PagedResult<MyGroupListItemDto>> {
    const { pageParam, pageSize = 12, searchTerm, filterType } = params;

    const searchParams = new URLSearchParams({
        pageNumber: pageParam.toString(),
        pageSize: pageSize.toString(),
    });

    if (searchTerm && searchTerm.trim()) {
        searchParams.append("searchTerm", searchTerm.trim());
    }

    if (filterType && filterType !== GroupFilterType.All) {
        searchParams.append("filterType", filterType);
    }

    try {
        const response = await apiClient.get(
            `/me/groups?${searchParams.toString()}`
        );
        const apiResponse = response.data as ApiResponse<PagedResult<MyGroupListItemDto>>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error fetching my groups:", error);
        throw error;
    }
}

// Re-export commonly used types and functions from other modules
export type { GroupFilterType } from "@/types/customer/group";
export type { PagedResult, ApiResponse } from "@/types/api.types";
export type { PostSummaryDto, PostAttachmentDto } from "@/types/post";

// Alias for backward compatibility
export type GroupPostListItemDto = PostSummaryDto;

// Post detail interface with additional fields for detailed view
export interface PostDetailDto {
    postId: number;
    title?: string | null;
    contentJson?: string | null;
    contentHtml?: string | null;
    author: {
        userId: string;
        fullName: string;
        avatarUrl?: string | null;
    };
    likeCount: number;
    commentCount: number;
    createdAt: string;
    isPinned: boolean;
    isLikedByCurrentUser: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canPin: boolean;
    attachments: PostAttachmentDto[];
    commentsPage: PagedResult<CommentDto>;
}

export interface CommentDto {
    commentId: number;
    content: string;
    author: {
        userId: string;
        fullName: string;
        avatarUrl?: string | null;
    };
    createdAt: string;
    replyCount: number;
    canEdit: boolean;
    canDelete: boolean;
}

export interface FileUploadResponse {
    fileId: number;
    fileName: string;
    fileType: string;
    fileSize: number;
    storageUrl: string;
}

// Post API functions


export async function getPostDetail(postId: number): Promise<PostDetailDto> {
    try {
        const response = await apiClient.get(`/posts/${postId}`);
        const apiResponse = response.data as ApiResponse<PostDetailDto>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error fetching post detail:", error);
        throw error;
    }
}

export async function addComment(postId: number, data: { content: string; parentCommentId?: number }): Promise<CommentDto> {
    try {
        const response = await apiClient.post(`/comments/${postId}/comments`, data);
        const apiResponse = response.data as ApiResponse<CommentDto>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error adding comment:", error);
        throw error;
    }
}

export async function toggleLike(postId: number): Promise<{ newLikeCount: number; isLikedByCurrentUser: boolean }> {
    try {
        const response = await apiClient.post(`/posts/${postId}/toggle-like`);
        const apiResponse = response.data as ApiResponse<{ newLikeCount: number; isLikedByCurrentUser: boolean }>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error toggling like:", error);
        throw error;
    }
}

export async function getPostComments(postId: number, pageParam: number = 1, pageSize: number = 20): Promise<PagedResult<CommentDto>> {
    try {
        const response = await apiClient.get(`/comments/${postId}/comments?pageNumber=${pageParam}&pageSize=${pageSize}`);
        const apiResponse = response.data as ApiResponse<PagedResult<CommentDto>>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error fetching post comments:", error);
        throw error;
    }
}

export async function getPostAttachments(postId: number): Promise<PostAttachmentDto[]> {
    try {
        const response = await apiClient.get(`/posts/${postId}/attachments`);
        const apiResponse = response.data as ApiResponse<PostAttachmentDto[]>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error fetching post attachments:", error);
        throw error;
    }
}

export async function getCommentReplies(commentId: number, pageParam: number = 1, pageSize: number = 20): Promise<PagedResult<CommentDto>> {
    try {
        const response = await apiClient.get(`/comments/${commentId}/replies?pageNumber=${pageParam}&pageSize=${pageSize}`);
        const apiResponse = response.data as ApiResponse<PagedResult<CommentDto>>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error fetching comment replies:", error);
        throw error;
    }
}

export async function updateComment(commentId: number, content: string): Promise<CommentDto> {
    try {
        const response = await apiClient.put(`/comments/${commentId}`, { content });
        const apiResponse = response.data as ApiResponse<CommentDto>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error updating comment:", error);
        throw error;
    }
}

export async function deleteComment(commentId: number): Promise<void> {
    try {
        await apiClient.delete(`/comments/${commentId}`);
    } catch (error) {
        console.error("Error deleting comment:", error);
        throw error;
    }
}

// Group Posts API functions
export interface GetGroupPostsParams {
    pageParam: number;
    pageSize?: number;
    searchTerm?: string;
    authorId?: string;
    sortBy?: string;
    myPostsOnly?: boolean;
}

export async function getGroupPosts(
    groupId: string,
    params: GetGroupPostsParams
): Promise<PagedResult<PostSummaryDto>> {
    const { pageParam, pageSize = 20, searchTerm, authorId, sortBy, myPostsOnly } = params;

    const searchParams = new URLSearchParams({
        pageNumber: pageParam.toString(),
        pageSize: pageSize.toString(),
    });

    if (searchTerm && searchTerm.trim()) {
        searchParams.append("searchTerm", searchTerm.trim());
    }

    if (authorId) {
        searchParams.append("authorId", authorId);
    }

    if (sortBy) {
        searchParams.append("sortBy", sortBy);
    }

    if (myPostsOnly) {
        searchParams.append("myPostsOnly", "true");
    }

    try {
        const response = await apiClient.get(
            `/groups/${groupId}/posts?${searchParams.toString()}`
        );
        const apiResponse = response.data as ApiResponse<PagedResult<PostSummaryDto>>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error fetching group posts:", error);
        throw error;
    }
}

export async function createGroupPost(
    groupId: string,
    data: {
        title?: string | null;
        contentJson: string;
        attachmentFileIds?: number[];
    }
): Promise<PostSummaryDto> {
    try {
        const response = await apiClient.post(`/groups/${groupId}/posts`, data);
        const apiResponse = response.data as ApiResponse<PostSummaryDto>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error creating group post:", error);
        throw error;
    }
}

export async function pinPost(postId: number, shouldPin: boolean = true): Promise<void> {
    try {
        await apiClient.put(`/posts/${postId}/pin`, { isPinned: shouldPin });
    } catch (error) {
        console.error("Error changing pin status:", error);
        throw error;
    }
}

export async function updatePost(
    postId: number,
    data: {
        title?: string | null;
        contentJson?: string;
        attachmentFileIds?: number[];
    }
): Promise<PostSummaryDto> {
    try {
        const response = await apiClient.put(`/posts/${postId}`, data);
        const apiResponse = response.data as ApiResponse<PostSummaryDto>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error updating post:", error);
        throw error;
    }
}

export async function deletePost(postId: number): Promise<void> {
    try {
        await apiClient.delete(`/posts/${postId}`);
    } catch (error) {
        console.error("Error deleting post:", error);
        throw error;
    }
}

// File Upload API functions
export async function uploadFile(file: File, context: string = "PostContext"): Promise<FileUploadResponse> {
    try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("context", context);

        const response = await apiClient.post("/files/upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        const apiResponse = response.data as ApiResponse<FileUploadResponse>;
        return apiResponse.data;
    } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
    }
}

export async function uploadFiles(files: File[], context: string = "PostContext"): Promise<FileUploadResponse[]> {
    try {
        const results: FileUploadResponse[] = [];

        // Upload files one by one since the API expects single file upload
        for (const file of files) {
            const result = await uploadFile(file, context);
            results.push(result);
        }

        return results;
    } catch (error) {
        console.error("Error uploading files:", error);
        throw error;
    }
}
