"use client";

import { useParams } from "next/navigation";
import { useInfiniteQuery, useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";
import {
    createGroupPost,
    getGroupPosts,
    GroupPostListItemDto,
    toggleLike,
    pinPost,
    getPostDetail,
} from "@/lib/api/customer/community";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { formatRelativeTime } from "@/lib/dateUtils";
import { Input } from "@/components/ui/input";
import { RichTextViewer } from "@/components/ui/RichTextViewer";
import { CommunityComposer } from "@/components/features/posts/CommunityComposer";
import { CommunityPostCard } from "@/components/features/posts/CommunityPostCard";
import { EditPostDialog } from "@/components/features/posts/EditPostDialog";
import { deletePost, updatePost } from "@/lib/api/customer/community";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { toast } from "sonner";
import { Plus, FileText, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getGroupDetails } from "@/lib/api/customer/groups";
import { usePostManagement } from "@/hooks/usePostManagement";
import { ensureNormalUIState } from "@/utils/uiState";

export default function GroupDetailPage() {
    const params = useParams<{ groupId: string }>();
    const groupId = params.groupId;
    const queryClient = useQueryClient();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [editingPost, setEditingPost] = useState<null | GroupPostListItemDto>(null);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [composerKey, setComposerKey] = useState(0);

    // Use the post management hook for better state handling
    const { handleDeletePost, handleUpdatePost } = usePostManagement(groupId);

    // Cleanup effect to prevent memory leaks and state issues
    useEffect(() => {
        return () => {
            // Clean up any pending operations when component unmounts
            setDeleteTargetId(null);
            setEditingPost(null);
            setIsDeleting(false);
            setShowCreateModal(false);
        };
    }, []);

    // Get group details to check user role
    const { data: groupDetails } = useQuery({
        queryKey: ["groupDetails", groupId],
        queryFn: () => getGroupDetails(groupId),
        enabled: !!groupId,
    });

    const { ref, inView } = useInView();

    const postsQuery = useInfiniteQuery({
        queryKey: ["group-posts", groupId],
        queryFn: ({ pageParam = 1 }) =>
            getGroupPosts(groupId, { pageParam, pageSize: 10 }),
        getNextPageParam: (last) =>
            last.pageNumber < last.totalPages ? last.pageNumber + 1 : undefined,
        enabled: !!groupId,
        initialPageParam: 1,
    });

    useEffect(() => {
        if (inView && postsQuery.hasNextPage && !postsQuery.isFetchingNextPage) {
            postsQuery.fetchNextPage();
        }
    }, [inView, postsQuery.hasNextPage, postsQuery.isFetchingNextPage, postsQuery.fetchNextPage]);

    const createMutation = useMutation({
        mutationFn: (payload: { title?: string | null; contentJson: string; attachmentFileIds?: number[] }) =>
            createGroupPost(groupId, payload),
        onSuccess: (newPost) => {
            setTitle("");
            setContent("");
            // Optimistically prepend to the first page so it appears immediately
            queryClient.setQueryData(["group-posts", groupId], (oldData: any) => {
                if (!oldData) return oldData;
                const pages = [...oldData.pages];
                if (pages.length > 0) {
                    const first = { ...pages[0] };
                    first.items = [newPost, ...first.items];
                    pages[0] = first;
                }
                return { ...oldData, pages };
            });
        },
    });

    const items: GroupPostListItemDto[] =
        postsQuery.data?.pages.flatMap((p) => p.items) ?? [];

    return (
        <div className="container mx-auto px-4 py-6 max-w-4xl">
            {/* Floating Create Post Button */}
            <Button
                onClick={() => {
                    // Re-mount composer to reset all fields each time
                    setComposerKey((k) => k + 1);
                    setShowCreateModal(true);
                }}
                className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
                size="icon"
            >
                <Plus className="h-6 w-6" />
            </Button>

            {/* Tabs */}
            <div className="mb-6">
                <Tabs value="posts" className="w-full">
                    <div className="flex items-center justify-center">
                        <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200 text-lg font-bold py-4">
                            <FileText className="h-5 w-5" />
                            BÀI ĐĂNG
                        </div>
                    </div>

                    <TabsContent value="posts" className="p-0 mt-6">
                        <div className="space-y-4">
                            {items.map((post) => (
                                <div key={post.postId}>
                                    <CommunityPostCard
                                        post={post}
                                        groupId={groupId}
                                        onLike={async (id) => {
                                            try {
                                                const result = await toggleLike(id);
                                                // Update the post in cache immediately with new like data
                                                queryClient.setQueryData(["group-posts", groupId], (oldData: any) => {
                                                    if (!oldData) return oldData;
                                                    const pages = oldData.pages.map((pg: any) => ({
                                                        ...pg,
                                                        items: pg.items.map((x: any) => (
                                                            x.postId === id
                                                                ? {
                                                                    ...x,
                                                                    likeCount: result.newLikeCount,
                                                                    isLikedByCurrentUser: result.isLikedByCurrentUser
                                                                }
                                                                : x
                                                        )),
                                                    }));
                                                    return { ...oldData, pages };
                                                });
                                            } catch (error) {
                                                console.error("Like error:", error);
                                                toast.error("Không thể thực hiện thao tác thích");
                                            }
                                        }}
                                        onOpenDetail={(id) => {
                                            window.location.href = `/posts/${id}`;
                                        }}
                                        onEdit={async () => {
                                            let postForEdit = post as any;
                                            if (!postForEdit.contentJson && !postForEdit.contentHtml) {
                                                try {
                                                    const detailed = await getPostDetail(post.postId);
                                                    postForEdit = { ...postForEdit, contentJson: detailed.contentJson ?? null, contentHtml: detailed.contentHtml ?? null };
                                                } catch { }
                                            }
                                            setEditingPost(postForEdit);
                                        }}
                                        onDelete={(id) => {
                                            // Prevent multiple delete operations
                                            if (deleteTargetId !== null || isDeleting) {
                                                console.warn('Delete operation already in progress');
                                                return;
                                            }
                                            setDeleteTargetId(id);
                                        }}
                                        onPin={async (postId, isPinned) => {
                                            try {
                                                await pinPost(postId, isPinned);
                                                // Update the post in cache to reflect pin status change
                                                queryClient.setQueryData(["group-posts", groupId], (oldData: any) => {
                                                    if (!oldData) return oldData;
                                                    const pages = oldData.pages.map((pg: any) => ({
                                                        ...pg,
                                                        items: pg.items.map((x: any) =>
                                                            x.postId === postId
                                                                ? { ...x, isPinned }
                                                                : x
                                                        ),
                                                    }));
                                                    return { ...oldData, pages };
                                                });
                                                // Also refresh to ensure data consistency
                                                queryClient.invalidateQueries({
                                                    queryKey: ["group-posts", groupId],
                                                    exact: false
                                                });
                                            } catch (error) {
                                                console.error("Pin error:", error);
                                                toast.error("Không thể thay đổi trạng thái ghim");
                                            }
                                        }}
                                    />
                                </div>
                            ))}
                            {postsQuery.hasNextPage && <div ref={ref} className="h-8" />}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Dialogs */}
            <EditPostDialog
                open={!!editingPost}
                initialTitle={editingPost?.title}
                initialContentJson={(editingPost as any)?.contentJson || undefined}
                initialContentHtml={(editingPost as any)?.contentHtml || undefined}
                onClose={() => setEditingPost(null)}
                onSave={async ({ title, contentJson, attachmentFileIds }: any) => {
                    if (!editingPost) return;
                    try {
                        await handleUpdatePost(editingPost.postId, { title, contentJson, attachmentFileIds });
                        setEditingPost(null);
                    } catch (error) {
                        // Error handling is done in the hook
                        console.error('Update error:', error);
                    }
                }}
            />

            <ConfirmationDialog
                open={deleteTargetId !== null}
                title="Xóa bài viết"
                message="Bạn có chắc muốn xóa bài viết này? Hành động này không thể hoàn tác."
                confirmText="Xóa"
                cancelText="Hủy"
                loading={isDeleting}
                onCancel={() => setDeleteTargetId(null)}
                onConfirm={async () => {
                    if (deleteTargetId == null) return;

                    setIsDeleting(true);
                    const postIdToDelete = deleteTargetId;

                    try {
                        // Use the improved delete handler
                        const result = await handleDeletePost(postIdToDelete);

                        // Immediately close the confirmation modal
                        setDeleteTargetId(null);

                        // If deletion was successful and requires UI reset
                        if (result.success && result.shouldResetUI) {
                            // Reset all related UI states
                            setEditingPost(null);
                            setShowCreateModal(false);

                            // Ensure complete UI state reset
                            await ensureNormalUIState();

                            // Additional state cleanup to ensure UI is ready for other operations
                            setTimeout(() => {
                                // Clear any pending operations
                                setIsDeleting(false);

                                // Optional: trigger a gentle refresh of the post list
                                queryClient.invalidateQueries({
                                    queryKey: ["group-posts", groupId],
                                    exact: false
                                });
                            }, 100);
                        }

                    } catch (error) {
                        // Error handling is done in the hook
                        console.error('Delete error:', error);
                        // Reset state on error
                        setDeleteTargetId(null);
                    } finally {
                        setIsDeleting(false);
                    }
                }}
            />

            {/* Create Post Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="max-w-[95vw] sm:max-w-4xl max-h-[90vh] overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col" showCloseButton={false}>
                    <DialogHeader className="border-b border-indigo-200 dark:border-indigo-700 pb-4 bg-gradient-to-r from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-700 rounded-t-lg">
                        <div className="flex items-center justify-center relative">
                            <DialogTitle className="text-2xl font-bold text-white text-center">Tạo bài viết</DialogTitle>
                            <Button onClick={() => setShowCreateModal(false)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-white hover:text-white/80 hover:bg-white/20 absolute right-0">
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto p-6">
                        <CommunityComposer
                            key={composerKey}
                            onSubmit={async ({ title, contentJson, attachmentFileIds }) => {
                                await createMutation.mutateAsync({ title, contentJson, attachmentFileIds });
                                setShowCreateModal(false);
                            }}
                            isSubmitting={createMutation.isPending}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}