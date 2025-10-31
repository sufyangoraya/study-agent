
import React, { useCallback, useState } from 'react';
import { UploadCloudIcon } from './icons';

interface FileUploadProps {
    onFileChange: (files: File[]) => void;
    maxFiles: number;
    currentFileCount: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, maxFiles, currentFileCount }) => {
    const [isDragging, setIsDragging] = useState(false);
    
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        // Fix: Explicitly type the 'file' parameter as File to resolve TypeScript error.
        const droppedFiles = Array.from(e.dataTransfer.files).filter((file: File) => file.type === 'application/pdf');
        if (droppedFiles.length > 0) {
            onFileChange(droppedFiles);
        }
    }, [onFileChange]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Fix: Filter for PDF files for consistency and robustness, and explicitly type 'file'.
        const selectedFiles = Array.from(e.target.files || []).filter((file: File) => file.type === 'application/pdf');
        if (selectedFiles.length > 0) {
            onFileChange(selectedFiles);
        }
        // Reset file input to allow re-selecting the same file
        e.target.value = ''; 
    };
    
    const isDisabled = currentFileCount >= maxFiles;

    return (
        <div 
            className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ease-in-out
                ${isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-300 dark:border-gray-600'}
                ${isDisabled ? 'cursor-not-allowed bg-gray-100 dark:bg-gray-700/50' : 'cursor-pointer hover:border-indigo-400'}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <input 
                type="file" 
                id="file-upload"
                multiple
                accept=".pdf"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                onChange={handleFileSelect}
                disabled={isDisabled}
            />
            <div className="flex flex-col items-center justify-center space-y-2">
                <UploadCloudIcon className={`w-10 h-10 ${isDisabled ? 'text-gray-400 dark:text-gray-500' : 'text-gray-500 dark:text-gray-400'}`} />
                <p className={`text-sm font-medium ${isDisabled ? 'text-gray-400 dark:text-gray-500' : 'text-gray-600 dark:text-gray-300'}`}>
                    <span className="text-indigo-600 dark:text-indigo-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">PDF only, up to {maxFiles} files</p>
            </div>
        </div>
    );
};
