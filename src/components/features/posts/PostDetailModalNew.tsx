"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Send, ExternalLink, Download, ThumbsUp, Share, Flag } from "lucide-react";
import { formatRelativeTime } from "@/lib/dateUtils";
import { RichTextViewer } from "@/components/ui/RichTextViewer";
import { PostAttachments } from "./PostAttachments";
import { AttachmentRenderer } from "@/components/features/fileupload/AttachmentRenderer";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";

interface PostDetailModalProps {
    postId: number | null;
    groupId: string;
    isOpen: boolean;
    onClose: () => void;
}

export function PostDetailModalNew({ postId, groupId, isOpen, onClose }: PostDetailModalProps) {
    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const { user } = useAuthStore();

    // Mock data for now
    useEffect(() => {
        if (postId && isOpen) {
            setLoading(true);
            // Simulate API call
            setTimeout(() => {
                setPost({
                    postId: postId,
                    title: "Test Post",
                    contentJson: "Test content",
                    contentHtml: "",
                    author: {
                        userId: "123",
                        fullName: "Test User",
                        avatarUrl: null
                    },
                    likeCount: 0,
                    commentCount: 0,
                    createdAt: new Date().toISOString(),
                    isPinned: false,
                    isLikedByCurrentUser: false,
                    canEdit: true,
                    canDelete: true,
                    canPin: true,
                    attachments: [
                        {
                            fileId: 4,
                            fileName: "anhgroup.jpg",
                            storageUrl: "https://res.cloudinary.com/drzabnh30/image/upload/v1758324486/PostContext/anhgroup_cltfxg.jpg",
                            fileType: "image/jpeg",
                            fileSize: 45674
                        }
                    ],
                    commentsPage: {
                        items: [],
                        pageNumber: 1,
                        pageSize: 20,
                        totalRecords: 0,
                        totalPages: 0
                    }
                });
                setLoading(false);
            }, 1000);
        }
    }, [postId, isOpen]);

    if (!isOpen || !post) return null;

    const displayAttachments = post.attachments || [];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Chi tiết bài đăng</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Post Content */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="space-y-4">
                                {/* Author Info */}
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={post.author.avatarUrl} />
                                        <AvatarFallback>
                                            {post.author.fullName?.charAt(0) || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-sm truncate">
                                                {post.author.fullName}
                                            </p>
                                            {post.isPinned && (
                                                <Badge variant="secondary" className="text-xs">
                                                    📌 Đã ghim
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {formatRelativeTime(post.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                {/* Post Title */}
                                {post.title && (
                                    <div className="font-bold text-xl mb-3 text-foreground break-words">
                                        {post.title}
                                    </div>
                                )}

                                {/* Post Content */}
                                {(post.contentJson || post.contentHtml) && (
                                    <div className="text-base leading-relaxed break-words overflow-hidden">
                                        {post.contentJson ? (
                                            <RichTextViewer value={post.contentJson} />
                                        ) : (
                                            <RichTextViewer value={post.contentHtml} />
                                        )}
                                    </div>
                                )}

                                {/* Post Attachments - Show all in modal */}
                                {displayAttachments && displayAttachments.length > 0 && (
                                    <div className="mt-3">
                                        <AttachmentRenderer
                                            attachments={displayAttachments}
                                            showDownloadButton={true}
                                            showExternalLink={true}
                                        />
                                    </div>
                                )}

                                <div className="mt-4 pt-4 border-t border-border/50">
                                    <div className="flex items-center gap-6 text-sm flex-wrap">
                                        <button className="flex items-center gap-2 hover:text-red-500 transition-colors">
                                            <Heart className={`h-4 w-4 ${post.isLikedByCurrentUser ? 'fill-red-500 text-red-500' : ''}`} />
                                            <span>{post.likeCount}</span>
                                        </button>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MessageCircle className="h-4 w-4" />
                                            <span>{post.commentCount}</span>
                                        </div>
                                        <button className="flex items-center gap-2 hover:text-blue-500 transition-colors">
                                            <Share className="h-4 w-4" />
                                            <span>Chia sẻ</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Comments Section */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg">Bình luận</h3>

                                {/* Comment Input */}
                                <div className="flex gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user?.avatarUrl || undefined} />
                                        <AvatarFallback>
                                            {user?.fullName?.charAt(0) || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Viết bình luận..."
                                            className="flex-1 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                        />
                                        <Button size="sm">
                                            <Send className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Comments List */}
                                <div className="space-y-4">
                                    {post.commentsPage?.items?.length > 0 ? (
                                        post.commentsPage.items.map((comment: any) => (
                                            <div key={comment.commentId} className="flex gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={comment.author.avatarUrl} />
                                                    <AvatarFallback>
                                                        {comment.author.fullName?.charAt(0) || 'U'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-semibold text-sm">
                                                            {comment.author.fullName}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {formatRelativeTime(comment.createdAt)}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-foreground break-words">
                                                        {comment.content}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                            <p>Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DialogContent>
        </Dialog>
    );
}


