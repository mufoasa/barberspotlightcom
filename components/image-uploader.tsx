"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Upload, X, ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ImageUploaderProps {
  currentImageUrl: string | null;
  shopName: string;
  barberProfileId: string;
}

export function ImageUploader({
  currentImageUrl,
  shopName,
  barberProfileId,
}: ImageUploaderProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl);

  // Safety guard
  if (!barberProfileId) {
    console.warn("ImageUploader rendered without barberProfileId");
    return null;
  }

  const handleFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. JPEG, PNG, WebP, or GIF only.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large. Max 5MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("barberProfileId", barberProfileId);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Upload failed");
      }

      toast.success("Image uploaded successfully!");
      setPreviewUrl(result.url);
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload image.");
      setPreviewUrl(currentImageUrl);
    } finally {
      setIsUploading(false);
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch("/api/upload", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ barberProfileId }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Delete failed");
      }

      toast.success("Image removed successfully!");
      setPreviewUrl(null);
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove image.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative aspect-video overflow-hidden rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt={shopName}
              className="h-full w-full object-cover"
            />
            {!isUploading && !isDeleting && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 hover:opacity-100 transition-opacity">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" /> Change
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                >
                  <X className="mr-2 h-4 w-4" /> Remove
                </Button>
              </div>
            )}
          </>
        ) : (
          <div
            className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="h-12 w-12" />
            <span className="text-sm font-medium">
              Click to upload shop image
            </span>
            <span className="text-xs">
              JPEG, PNG, WebP, or GIF (max 5MB)
            </span>
          </div>
        )}

        {(isUploading || isDeleting) && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
