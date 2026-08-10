import React, { useState, useRef } from 'react';
import { Upload, FileText, X, ScanLine, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import type { ParsedResume } from '../../types';
import { parseResumeFile } from '../../lib/resumeParser';

interface ResumeUploaderProps {
  onResumeUpload: (resume: ParsedResume) => void;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({ onResumeUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

    const files = Array.from(e.dataTransfer.files);
    const file = files[0];

    if (file && isValidFile(file)) {
      processFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && isValidFile(file)) {
      processFile(file);
    }
  };

  const isValidFile = (file: File) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes.includes(file.type) && !/\.(pdf|docx)$/i.test(file.name)) {
      setError('Please upload a PDF or DOCX file.');
      return false;
    }

    if (file.size > maxSize) {
      setError('File size must be less than 10MB.');
      return false;
    }

    return true;
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setUploadedFile(file);

    try {
      const parsedResume = await parseResumeFile(file);
      onResumeUpload(parsedResume);
    } catch (err) {
      console.error('Error processing file:', err);
      setError(err instanceof Error ? err.message : 'Error processing file. Please try again.');
      setUploadedFile(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (uploadedFile && !isProcessing && !error) {
    return (
      <div className="border border-match/30 rounded-lg p-6 bg-match-light">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-match-dark mr-3" />
            <div>
              <p className="font-medium text-match-dark">{uploadedFile.name}</p>
              <p className="text-sm text-match-dark/70">
                {(uploadedFile.size / 1024 / 1024).toFixed(1)} MB · text extracted
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={removeFile}
            className="text-match-dark hover:text-match-dark"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-signal bg-signal-light/40'
            : 'border-ink/15 hover:border-ink/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileSelect}
          className="hidden"
        />

        {isProcessing ? (
          <div className="space-y-4">
            <ScanLine className="h-10 w-10 text-signal mx-auto animate-pulse" />
            <div>
              <p className="text-lg font-medium text-ink">Scanning resume…</p>
              <p className="text-ink-muted text-sm">Extracting text, skills, and structure</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Upload className="h-10 w-10 text-ink-muted mx-auto" />
            <div>
              <p className="text-base font-medium text-ink">
                Drop your resume here, or click to browse
              </p>
              <p className="text-ink-muted text-sm mt-1">
                Supports PDF and DOCX files up to 10MB — parsed locally in your browser
              </p>
            </div>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              Choose File
            </Button>
          </div>
        )}
      </div>
      {error && (
        <div className="mt-3 flex items-start gap-2 p-3 bg-gap-light border border-gap/20 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-gap-dark mt-0.5 flex-shrink-0" />
          <p className="text-sm text-gap-dark">{error}</p>
        </div>
      )}
    </div>
  );
};
