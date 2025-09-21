"use client";

import { useParams } from "next/navigation";
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getPostDetail,
    addComment,
    getPostComments,
    updateComment,
    deleteComment,
    toggleLike,
    pinPost,
} from "@/lib/api/customer/community";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useInView } from "react-intersection-observer";
import { formatRelativeTime } from "@/lib/dateUtils";
import Link from "next/link";
import { Heart, Pin, ArrowLeft } from "lucide-react";
import { RichTextViewer } from "@/components/ui/RichTextViewer";
import { PostAttachments } from "@/components/features/posts/PostAttachments";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function PostDetailPage() {
    const { postId } = useParams<{ postId: string }>();
    const id = Number(postId);
    const queryClient = useQueryClient();

    const { data: post } = useQuery({
        queryKey: ["post", id],
        queryFn: () => getPostDetail(id),
        enabled: Number.isFinite(id),
    });

    const [commentContent, setCommentContent] = useState("");

    const commentsQuery = useInfiniteQuery({
        queryKey: ["post-comments", id],
        queryFn: async ({ pageParam = 1 }) => {
            // Use comments from post detail if available for first page, otherwise fetch from API
            if (pageParam === 1 && post?.commentsPage && post.commentsPage.items.length > 0) {
                return post.commentsPage;
            }
            // Fetch comments using the dedicated comments API
            return await getPostComments(id, pageParam, 10);
        },
        getNextPageParam: (lastPage) =>
            lastPage.pageNumber < lastPage.totalPages ? lastPage.pageNumber + 1 : undefined,
        initialPageParam: 1,
        enabled: !!post,
    });

    const createComment = useMutation({
        mutationFn: (content: string) => addComment(id, { content }),
        onSuccess: (newComment) => {
            setCommentContent("");
            // Add the new comment to the front of the first page
            queryClient.setQueryData(["post-comments", id], (oldData: any) => {
                if (!oldData) return oldData;
                const pages = [...oldData.pages];
                if (pages.length > 0) {
                    const firstPage = { ...pages[0] };
                    firstPage.items = [newComment, ...firstPage.items];
                    firstPage.totalRecords = (firstPage.totalRecords || 0) + 1;
                    pages[0] = firstPage;
                }
                return { ...oldData, pages };
            });
            // Also update the post data to reflect new comment count
            queryClient.setQueryData(["post", id], (oldPost: any) => {
                if (oldPost) {
                    return { ...oldPost, commentCount: oldPost.commentCount + 1 };
                }
                return oldPost;
            });
        },
        onError: (error) => {
            console.error("Error adding comment:", error);
        },
    });

    if (!post) return null;

    return (
        <div className="container mx-auto px-4 py-6 max-w-3xl">
            <Card className="mb-4">
                <CardContent className="p-6">
                    <div className="mb-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="text-muted-foreground hover:text-primary"
                        >
                            <Link href="/communities">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Quay lại danh sách bài viết
                            </Link>
                        </Button>
                    </div>

                    <div className="flex items-start gap-4">
                        <Avatar className="h-12 w-12">
                            <AvatarImage src={post.author.avatarUrl || undefined} />
                            <AvatarFallback>{post.author.fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-sm mb-2">
                                <span className="font-semibold text-foreground">{post.author.fullName}</span>
                                <span className="text-muted-foreground">·</span>
                                <span className="text-muted-foreground">{formatRelativeTime(post.createdAt)}</span>
                                {post.isPinned && (
                                    <Badge variant="secondary" className="ml-2">
                                        <Pin className="h-3 w-3 mr-1" />
                                        Đã ghim
                                    </Badge>
                                )}
                            </div>

                            {post.title && (
                                <h1 className="font-bold text-xl mb-3 text-foreground break-words">
                                    {post.title}
                                </h1>
                            )}

                            {/* Post Content */}
                            {(post.contentJson || post.contentHtml) && (
                                <div className="mb-4">
                                    <RichTextViewer value={post.contentJson || post.contentHtml} />
                                </div>
                            )}

                            {/* Post Attachments */}
                            {post.attachments && post.attachments.length > 0 && (
                                <div className="mb-4">
                                    <PostAttachments
                                        attachments={post.attachments}
                                        showViewAll={false}
                                    />
                                </div>
                            )}

                            {/* Interaction Buttons */}
                            <div className="flex items-center gap-4 pt-3 border-t border-border">
                                <button
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${post.isLikedByCurrentUser
                                            ? 'text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50'
                                            : 'text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30'
                                        }`}
                                    onClick={async () => {
                                        try {
                                            const result = await toggleLike(id);
                                            // Update post data immediately
                                            queryClient.setQueryData(["post", id], (oldData: any) => {
                                                if (!oldData) return oldData;
                                                return {
                                                    ...oldData,
                                                    likeCount: result.newLikeCount,
                                                    isLikedByCurrentUser: result.isLikedByCurrentUser
                                                };
                                            });
                                        } catch (error) {
                                            console.error("Like error:", error);
                                            toast.error("Không thể thực hiện thao tác thích");
                                        }
                                    }}
                                >
                                    <Heart className={`h-4 w-4 ${post.isLikedByCurrentUser ? 'fill-red-600' : ''}`} />
                                    <span>{post.isLikedByCurrentUser ? "Đã thích" : "Thích"} ({post.likeCount})</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Comments Section */}
            <Card>
                <CardContent className="p-6">
                    <div className="mb-4">
                        <h2 className="font-semibold text-lg mb-4">Bình luận ({post.commentCount})</h2>

                        {/* Add Comment Form */}
                        <div className="space-y-3">
                            <Textarea
                                placeholder="Viết bình luận của bạn..."
                                value={commentContent}
                                onChange={(e) => setCommentContent(e.target.value)}
                                className="min-h-[80px] resize-none"
                            />
                            <div className="flex justify-end">
                                <Button
                                    disabled={!commentContent.trim() || createComment.isPending}
                                    onClick={() => createComment.mutate(commentContent)}
                                    size="sm"
                                >
                                    {createComment.isPending ? "Đang gửi..." : "Gửi bình luận"}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Comments List */}
                    {commentsQuery.data?.pages.flatMap(page => page.items).length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {commentsQuery.data?.pages.flatMap(page => page.items).map((comment) => (
                                <div key={comment.commentId} className="flex gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={comment.author.avatarUrl || undefined} />
                                        <AvatarFallback>{comment.author.fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <div className="bg-muted/50 rounded-lg p-3">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-medium text-sm">{comment.author.fullName}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatRelativeTime(comment.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-sm break-words">{comment.content}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Load More Comments Button */}
                            {commentsQuery.hasNextPage && (
                                <div className="text-center pt-4">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => commentsQuery.fetchNextPage()}
                                        disabled={commentsQuery.isFetchingNextPage}
                                    >
                                        {commentsQuery.isFetchingNextPage ? "Đang tải..." : "Xem thêm bình luận"}
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}


