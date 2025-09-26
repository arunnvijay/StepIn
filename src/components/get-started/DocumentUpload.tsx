'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, File, Trash2 } from 'lucide-react';

interface DocumentUploadProps {
  category: string;
  label: string;
  onFileChange: (category: string, files: File[]) => void;
  maxFiles: number;
  required?: boolean;
  optional?: boolean;
  accept: string;
}

export function DocumentUpload({
  category,
  label,
  onFileChange,
  maxFiles,
  required = false,
  optional = false,
  accept,
}: DocumentUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const newFiles = [...files, ...selectedFiles].slice(0, maxFiles);
    setFiles(newFiles);
    onFileChange(category, newFiles);
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onFileChange(category, newFiles);
  };

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex justify-between items-center">
        <label className="font-medium">
          {label} {!required && <Badge variant="outline" className="ml-2 align-middle">Optional</Badge>}
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={files.length >= maxFiles}
        >
          <Upload className="mr-2 h-4 w-4" />
          Upload
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={handleFileSelect}
          className="hidden"
          capture="environment"
        />
      </div>
      {files.length > 0 ? (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between text-sm bg-secondary p-2 rounded-md">
              <div className="flex items-center gap-2 truncate">
                <File className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{file.name}</span>
                <span className="text-muted-foreground text-xs flex-shrink-0">({(file.size / 1024).toFixed(1)} KB)</span>
              </div>
              <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveFile(index)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
         <p className="text-sm text-muted-foreground">
          {required ? 'This document is required.' : 'No files uploaded.'}
        </p>
      )}
    </div>
  );
}
