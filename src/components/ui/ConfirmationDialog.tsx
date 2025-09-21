"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./dialog";
import { Button } from "./button";

interface ConfirmationDialogProps {
    open: boolean;
    title?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmationDialog({ open, title = "Xác nhận thao tác", message = "Bạn có chắc muốn tiếp tục?", confirmText = "Xác nhận", cancelText = "Hủy", loading = false, onConfirm, onCancel }: ConfirmationDialogProps) {
    return (
        <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <div className="text-sm text-muted-foreground">
                    {message}
                </div>
                <DialogFooter className="mt-4">
                    <Button variant="outline" onClick={onCancel} disabled={loading}>{cancelText}</Button>
                    <Button variant="destructive" onClick={onConfirm} disabled={loading}>{confirmText}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}







