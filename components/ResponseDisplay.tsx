import React, { useRef } from 'react';
import ReactMarkdown from 'https://esm.sh/react-markdown@9';
import remarkGfm from 'https://esm.sh/remark-gfm@4';
import { DocumentMagnifyingGlassIcon, DownloadIcon } from './icons';

interface ResponseDisplayProps {
    response: string;
    isLoading: boolean;
    hasFiles: boolean;
}

// Add jsPDF to the global window interface for TypeScript
declare global {
    interface Window {
        jspdf: any;
    }
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-4 animate-pulse">
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6"></div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
    </div>
);

const InitialState: React.FC<{hasFiles: boolean}> = ({ hasFiles }) => (
    <div className="text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center h-full">
        <DocumentMagnifyingGlassIcon className="w-16 h-16 mb-4 text-gray-400 dark:text-gray-500"/>
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Welcome to the Study Agent</h3>
        <p className="max-w-md mt-1">
            {hasFiles 
                ? "Your documents are ready. Ask a question to begin the analysis."
                : "Upload your PDF documents to get started. The agent will answer questions based on their content."
            }
        </p>
    </div>
);

export const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ response, isLoading, hasFiles }) => {
    const responseContentRef = useRef<HTMLDivElement>(null);

    const handleDownload = () => {
        const input = responseContentRef.current;
        if (!input || !response) return;

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'p',
            unit: 'pt',
            format: 'a4',
        });

        doc.html(input, {
            callback: (doc: any) => {
                doc.save('Study-Agent-Response.pdf');
            },
            margin: [40, 40, 40, 40],
            autoPaging: 'text',
            width: 515, // A4 width (595pt) - margins (40pt * 2)
            windowWidth: 650,
        });
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md min-h-[30rem] h-full flex flex-col">
            <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
                <h2 className="text-lg font-semibold">Agent's Response</h2>
                <button
                    onClick={handleDownload}
                    disabled={!response || isLoading}
                    className="flex items-center px-3 py-1 bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Download response as PDF"
                >
                    <DownloadIcon className="w-4 h-4 mr-1.5" />
                    Download PDF
                </button>
            </div>
            <div ref={responseContentRef} className="prose prose-sm dark:prose-invert max-w-none flex-grow overflow-y-auto">
                {isLoading && !response && <LoadingSkeleton />}
                {response && (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {response}
                    </ReactMarkdown>
                )}
                {!isLoading && !response && <InitialState hasFiles={hasFiles}/>}
            </div>
        </div>
    );
};