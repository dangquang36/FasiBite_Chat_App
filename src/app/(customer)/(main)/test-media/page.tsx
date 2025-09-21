"use client";

import { MediaTestComponent } from "@/components/features/fileupload/MediaTestComponent";

export default function TestMediaPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="text-center py-8">
                <h1 className="text-2xl font-bold mb-4">Media Test Page</h1>
                <p className="text-muted-foreground">Test media components functionality</p>
            </div>
            <MediaTestComponent />
        </div>
    );
}
