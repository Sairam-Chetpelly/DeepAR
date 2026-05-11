'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUpload } from '@/hooks/useUpload';
import { JEWELRY_CATEGORIES, JEWELRY_MATERIALS, UPLOAD_CONFIG } from '@/lib/constants';
import { formatBytes, cn } from '@/lib/utils';
import type { JewelryUploadForm, JewelryCategory, JewelryMaterial } from '@/types';
import {
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
  Sparkles,
  Tag,
  Plus,
} from 'lucide-react';

export function UploadClient() {
  const { uploadJewelry, uploadProgress, isUploading, validateFile } = useUpload();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');

  const [formData, setFormData] = useState<JewelryUploadForm>({
    name: '',
    category: 'earrings',
    material: 'gold',
    price: undefined,
    description: '',
    tags: [],
    removeBackground: true,
  });

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const validation = validateFile(file);
      if (!validation.valid) {
        setFileError(validation.error || 'Invalid file');
        return;
      }

      setFileError(null);
      setSelectedFile(file);

      // Create preview
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      // Auto-fill name from filename
      const nameWithoutExt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
      setFormData((prev) => ({
        ...prev,
        name: prev.name || nameWithoutExt,
      }));
    },
    [validateFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxSize: UPLOAD_CONFIG.maxFileSizeBytes,
    multiple: false,
  });

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !formData.tags.includes(tag)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !formData.name) return;

    const result = await uploadJewelry(selectedFile, formData);
    if (result) {
      // Reset form
      setSelectedFile(null);
      setPreviewUrl(null);
      setFormData({
        name: '',
        category: 'earrings',
        material: 'gold',
        price: undefined,
        description: '',
        tags: [],
        removeBackground: true,
      });
    }
  };

  const currentProgress = uploadProgress[uploadProgress.length - 1];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Header */}
        <div className="text-center mb-10">
          <Badge variant="gold" className="mb-4">
            <Upload className="w-3.5 h-3.5 mr-1.5" />
            Upload Jewelry
          </Badge>
          <h1 className="text-4xl font-bold font-display mb-3">
            Add Your{' '}
            <span className="text-gold-gradient">Jewelry Collection</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            Upload jewelry images to try them on in AR. We&apos;ll automatically
            remove the background and optimize for the best AR experience.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: File Upload */}
            <div className="space-y-6">
              {/* Dropzone */}
              <div>
                <Label className="text-gray-300 mb-2 block">Jewelry Image *</Label>
                <div
                  {...getRootProps()}
                  className={cn(
                    'relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200',
                    isDragActive
                      ? 'border-yellow-400 bg-yellow-400/5'
                      : 'border-white/20 hover:border-yellow-400/50 hover:bg-white/5',
                    fileError && 'border-red-500/50'
                  )}
                >
                  <input {...getInputProps()} />

                  <AnimatePresence mode="wait">
                    {previewUrl ? (
                      <motion.div
                        key="preview"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="relative"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="max-h-48 mx-auto rounded-xl object-contain"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                            setPreviewUrl(null);
                          }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500/80 flex items-center justify-center hover:bg-red-500 transition-colors"
                        >
                          <X className="w-3.5 h-3.5 text-white" />
                        </button>
                        <div className="mt-3 text-sm text-gray-400">
                          {selectedFile?.name} ({formatBytes(selectedFile?.size || 0)})
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="placeholder"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <div className="w-16 h-16 rounded-2xl bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center mx-auto mb-4">
                          <ImageIcon className="w-8 h-8 text-yellow-400" />
                        </div>
                        <p className="text-white font-medium mb-1">
                          {isDragActive ? 'Drop your image here' : 'Drag & drop or click to upload'}
                        </p>
                        <p className="text-gray-500 text-sm">
                          JPG, PNG, WebP up to {UPLOAD_CONFIG.maxFileSizeMB}MB
                        </p>
                        <p className="text-gray-600 text-xs mt-2">
                          PNG with transparent background recommended
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {fileError && (
                  <p className="text-red-400 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {fileError}
                  </p>
                )}
              </div>

              {/* Background Removal Toggle */}
              <div className="luxury-card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      <span className="text-white text-sm font-medium">
                        Auto Remove Background
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs mt-1">
                      Automatically remove background for better AR overlay
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        removeBackground: !prev.removeBackground,
                      }))
                    }
                    className={cn(
                      'relative w-11 h-6 rounded-full transition-colors duration-200',
                      formData.removeBackground ? 'bg-yellow-400' : 'bg-gray-700'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200',
                        formData.removeBackground && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>
              </div>

              {/* Upload Progress */}
              {currentProgress && (
                <div className="luxury-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 capitalize">
                      {currentProgress.status}...
                    </span>
                    <span className="text-sm text-yellow-400 font-mono">
                      {currentProgress.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-yellow-500 to-amber-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${currentProgress.progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  {currentProgress.status === 'complete' && (
                    <div className="flex items-center gap-1.5 mt-2 text-green-400 text-sm">
                      <CheckCircle className="w-4 h-4" />
                      Upload complete!
                    </div>
                  )}
                  {currentProgress.error && (
                    <div className="flex items-center gap-1.5 mt-2 text-red-400 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {currentProgress.error}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Form Fields */}
            <div className="space-y-5">
              {/* Name */}
              <div>
                <Label htmlFor="name" className="text-gray-300 mb-2 block">
                  Jewelry Name *
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g., Gold Diamond Earrings"
                  required
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus-visible:ring-yellow-400/50"
                />
              </div>

              {/* Category */}
              <div>
                <Label className="text-gray-300 mb-2 block">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: val as JewelryCategory,
                    }))
                  }
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white focus:ring-yellow-400/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    {JEWELRY_CATEGORIES.filter((c) => c.value !== 'all').map((cat) => (
                      <SelectItem
                        key={cat.value}
                        value={cat.value}
                        className="text-white focus:bg-yellow-400/10 focus:text-yellow-400"
                      >
                        {cat.icon} {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Material */}
              <div>
                <Label className="text-gray-300 mb-2 block">Material *</Label>
                <Select
                  value={formData.material}
                  onValueChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      material: val as JewelryMaterial,
                    }))
                  }
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white focus:ring-yellow-400/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    {JEWELRY_MATERIALS.map((mat) => (
                      <SelectItem
                        key={mat.value}
                        value={mat.value}
                        className="text-white focus:bg-yellow-400/10 focus:text-yellow-400"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/20"
                            style={{ backgroundColor: mat.color }}
                          />
                          {mat.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price */}
              <div>
                <Label htmlFor="price" className="text-gray-300 mb-2 block">
                  Price (optional)
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: e.target.value ? parseFloat(e.target.value) : undefined,
                      }))
                    }
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="pl-7 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus-visible:ring-yellow-400/50"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" className="text-gray-300 mb-2 block">
                  Description (optional)
                </Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Describe the jewelry..."
                  rows={3}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/50 resize-none"
                />
              </div>

              {/* Tags */}
              <div>
                <Label className="text-gray-300 mb-2 block">
                  <Tag className="w-3.5 h-3.5 inline mr-1.5" />
                  Tags (optional)
                </Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add a tag..."
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus-visible:ring-yellow-400/50"
                  />
                  <Button
                    type="button"
                    variant="gold-outline"
                    size="icon"
                    onClick={handleAddTag}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formData.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="gold"
                        className="cursor-pointer hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-colors"
                        onClick={() => handleRemoveTag(tag)}
                      >
                        {tag}
                        <X className="w-3 h-3 ml-1" />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                variant="gold"
                size="lg"
                className="w-full"
                disabled={!selectedFile || !formData.name || isUploading}
                loading={isUploading}
              >
                <Upload className="w-4 h-4" />
                {isUploading ? 'Uploading...' : 'Upload Jewelry'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
