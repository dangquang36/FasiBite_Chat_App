"use client";

import { PostAttachments } from "@/components/features/posts/PostAttachments";
import { PostAttachmentsDebug } from "@/components/features/posts/PostAttachmentsDebug";
import { PostAttachmentDto } from "@/types/post";

// Test data từ API response
const testAttachments: PostAttachmentDto[] = [
    {
        fileId: 1,
        fileName: "baivietchitiet.png",
        storageUrl: "https://res.cloudinary.com/dmprjmeuy/image/upload/v1758224652/Default/baivietchitiet_opjpgd.png",
        fileType: "image/png",
        fileSize: 86114
    },
    {
        fileId: 16,
        fileName: "baivietchitiet.png",
        storageUrl: "https://res.cloudinary.com/dmprjmeuy/image/upload/v1758292613/PostAttachment/baivietchitiet_tyzejc.png",
        fileType: "image/png",
        fileSize: 86114
    },
    {
        fileId: 7,
        fileName: "anhvideo-call.jpg",
        storageUrl: "https://res.cloudinary.com/dmprjmeuy/image/upload/v1758288329/PostContext/anhvideo-call_wayqip.jpg",
        fileType: "image/jpeg",
        fileSize: 305124
    }
];

export default function TestAttachmentsPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            <h1 className="text-2xl font-bold">Test Post Attachments</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Original Component</h2>
                    <div className="border rounded-lg p-4">
                        <PostAttachments
                            attachments={testAttachments}
                            onViewAll={() => console.log('View all clicked')}
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Debug Component</h2>
                    <div className="border rounded-lg p-4">
                        <PostAttachmentsDebug
                            attachments={testAttachments}
                            onViewAll={() => console.log('View all clicked')}
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Test Data</h2>
                <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
                    {JSON.stringify(testAttachments, null, 2)}
                </pre>
            </div>
        </div>
    );
}









