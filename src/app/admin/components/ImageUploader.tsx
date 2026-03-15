// src/app/admin/components/ImageUploader.tsx
"use client";

import { useState, useRef, ChangeEvent } from "react";
import { Upload, Link2, X, Image as ImageIcon, Loader2 } from "lucide-react";

type ImageUploaderProps = {
  currentImageUrl?: string;
  onImageChange: (url: string) => void;
  label?: string;
};

export default function ImageUploader({ 
  currentImageUrl = "", 
  onImageChange,
  label = "Huvudbild"
}: ImageUploaderProps) {
  const [uploadMode, setUploadMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState(currentImageUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hantera filuppladdning
  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/articles/upload-image", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setImageUrl(result.url);
        onImageChange(result.url);
      } else {
        setUploadError(result.error || "Uppladdning misslyckades");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setUploadError("Ett fel uppstod vid uppladdning");
    } finally {
      setIsUploading(false);
    }
  };

  // Hantera fil-input change
  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  // Hantera drag & drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleFileUpload(file);
    } else {
      setUploadError("Endast bildfiler är tillåtna");
    }
  };

  // Hantera URL-input
  const handleUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setImageUrl(url);
    onImageChange(url);
  };

  // Ta bort bild
  const handleRemoveImage = () => {
    setImageUrl("");
    onImageChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          <ImageIcon size={16} className="inline mr-2" />
          {label}
        </label>

        {/* Toggle mellan upload och URL */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUploadMode("upload")}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              uploadMode === "upload"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            <Upload size={14} className="inline mr-1" />
            Ladda upp
          </button>
          <button
            type="button"
            onClick={() => setUploadMode("url")}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              uploadMode === "url"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            <Link2 size={14} className="inline mr-1" />
            URL
          </button>
        </div>
      </div>

      {/* Upload mode */}
      {uploadMode === "upload" && (
        <div>
          {!imageUrl ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
                disabled={isUploading}
              />

              {isUploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-3" />
                  <p className="text-sm text-gray-600">Laddar upp bild...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <Upload className="w-12 h-12 text-gray-400 mb-3" />
                  <p className="text-sm text-gray-600 mb-2">
                    Dra och släpp en bild här, eller
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                  >
                    Välj fil
                  </button>
                  <p className="text-xs text-gray-500 mt-2">
                    Max 5MB • JPEG, PNG, GIF, WebP
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <img
                src={imageUrl}
                alt="Uppladdad bild"
                className="w-full h-48 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                title="Ta bort bild"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {uploadError && (
            <p className="text-sm text-red-600 mt-2">{uploadError}</p>
          )}
        </div>
      )}

      {/* URL mode */}
      {uploadMode === "url" && (
        <div>
          <input
            type="url"
            value={imageUrl}
            onChange={handleUrlChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://exempel.com/bild.jpg"
          />

          {imageUrl && (
            <div className="relative mt-3">
              <img
                src={imageUrl}
                alt="Bild från URL"
                className="w-full h-48 object-cover rounded-lg"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder-image.png";
                  setUploadError("Kunde inte ladda bild från URL");
                }}
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                title="Ta bort bild"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}