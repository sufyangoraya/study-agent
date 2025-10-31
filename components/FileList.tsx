
import React from 'react';
import { PaperClipIcon, XCircleIcon } from './icons';

interface FileListProps {
    files: File[];
    onRemove: (file: File) => void;
}

export const FileList: React.FC<FileListProps> = ({ files, onRemove }) => {
    if (files.length === 0) {
        return null;
    }

    return (
        <div className="mt-4 space-y-2">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Uploaded Files:</h3>
            <ul className="space-y-2">
                {files.map((file, index) => (
                    <li 
                        key={`${file.name}-${index}`} 
                        className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-2 rounded-md"
                    >
                        <div className="flex items-center min-w-0">
                            <PaperClipIcon className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-2 flex-shrink-0" />
                            <span className="text-sm text-gray-800 dark:text-gray-200 truncate" title={file.name}>
                                {file.name}
                            </span>
                        </div>
                        <button 
                            onClick={() => onRemove(file)} 
                            className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors ml-2 flex-shrink-0"
                            aria-label={`Remove ${file.name}`}
                        >
                            <XCircleIcon className="w-5 h-5" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};
