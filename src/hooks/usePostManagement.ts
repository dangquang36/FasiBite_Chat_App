import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deletePost, updatePost, getPostDetail } from "@/lib/api/customer/community";

export function usePostManagement(groupId: string) {
    const queryClient = useQueryClient();

    const handleDeletePost = async (postId: number) => {
        try {
            // First, perform the deletion
            await deletePost(postId);
            
            // Update cache by removing the deleted post immediately
            queryClient.setQueryData(["group-posts", groupId], (oldData: any) => {
                if (!oldData) return oldData;
                const pages = oldData.pages.map((pg: any) => ({
                    ...pg,
                    items: pg.items.filter((x: any) => x.postId !== postId),
                }));
                return { ...oldData, pages };
            });
            
            // Force remove any cached post detail data
            queryClient.removeQueries({ 
                queryKey: ["post-detail", postId],
                exact: true
            });
            
            // Remove any comment-related cache for this post
            queryClient.removeQueries({ 
                queryKey: ["post-comments", postId],
                exact: true
            });
            
            // Invalidate related queries to ensure consistency
            await Promise.all([
                queryClient.invalidateQueries({ 
                    queryKey: ["group-posts", groupId],
                    exact: false
                }),
                queryClient.invalidateQueries({ 
                    queryKey: ["post-comments"],
                    exact: false
                })
            ]);
            
            toast.success("Đã xóa bài viết");
            
            // Return success indicator with cleanup flag
            return { success: true, shouldResetUI: true };
            
        } catch (error) {
            console.error("Error deleting post:", error);
            toast.error("Không thể xóa bài viết");
            throw error;
        }
    };

    const handleUpdatePost = async (postId: number, updateData: any) => {
        try {
            const updated = await updatePost(postId, updateData);
            
            // For better reliability, also fetch fresh post data
            let freshPostData = updated;
            try {
                const detailed = await getPostDetail(postId);
                freshPostData = {
                    ...updated,
                    canEdit: detailed.canEdit,
                    canDelete: detailed.canDelete,
                    canPin: detailed.canPin,
                };
            } catch (detailError) {
                console.warn('Could not fetch fresh post details, using update response:', detailError);
            }
            
            // Update in cache with proper permission preservation
            queryClient.setQueryData(["group-posts", groupId], (oldData: any) => {
                if (!oldData) return oldData;
                const pages = oldData.pages.map((pg: any) => ({
                    ...pg,
                    items: pg.items.map((x: any) => (
                        x.postId === freshPostData.postId
                            ? {
                                ...x,
                                ...freshPostData,
                                // Preserve author and other display fields
                                author: freshPostData.author ?? x.author,
                                attachments: freshPostData.attachments ?? x.attachments,
                                // Use fresh permissions
                                canEdit: freshPostData.canEdit,
                                canDelete: freshPostData.canDelete,
                                canPin: freshPostData.canPin,
                            }
                            : x
                    )),
                }));
                return { ...oldData, pages };
            });
            
            toast.success("Đã lưu thay đổi");
            return freshPostData;
            
        } catch (error) {
            console.error("Error updating post:", error);
            toast.error("Không thể cập nhật bài viết");
            throw error;
        }
    };

    const clearCache = () => {
        // Clear all related caches
        queryClient.invalidateQueries({ 
            queryKey: ["group-posts", groupId],
            exact: false
        });
    };

    return {
        handleDeletePost,
        handleUpdatePost,
        clearCache
    };
}