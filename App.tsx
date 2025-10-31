import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FileUpload } from './components/FileUpload';
import { FileList } from './components/FileList';
import { QuestionInput } from './components/QuestionInput';
import { ResponseDisplay } from './components/ResponseDisplay';
import { extractTextFromPdfs } from './services/pdfService';
import { askQuestionStream } from './services/geminiService';
import { BrainCircuitIcon, XCircleIcon } from './components/icons';

const MAX_FILES = 5;

// This component is defined outside App to prevent re-creation on re-renders
const Header: React.FC = () => (
    <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex items-center space-x-3">
        <BrainCircuitIcon className="w-8 h-8 text-indigo-500" />
        <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">PDF Study Agent</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Your intelligent assistant for document analysis.</p>
        </div>
    </header>
);

export default function App() {
    const [files, setFiles] = useState<File[]>([]);
    const [fileContents, setFileContents] = useState<Map<File, string>>(new Map());
    const [question, setQuestion] = useState<string>('');
    const [response, setResponse] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isProcessingPdfs, setIsProcessingPdfs] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY }), []);

    const handleFileChange = useCallback(async (newFiles: File[]) => {
        setError(null);
        setResponse('');
        
        const availableSlots = MAX_FILES - files.length;
        if (newFiles.length > availableSlots) {
            setError(`You can only upload ${availableSlots} more file(s).`);
            newFiles = newFiles.slice(0, availableSlots);
        }

        const filesToProcess = newFiles.filter(nf => !files.some(ef => ef.name === nf.name && ef.lastModified === nf.lastModified));
        if (filesToProcess.length === 0) return;
        
        setIsProcessingPdfs(true);
        try {
            for (const file of filesToProcess) {
                // Process each file individually and update state incrementally
                const text = await extractTextFromPdfs([file]);
                setFileContents(prev => new Map(prev).set(file, text));
                setFiles(prev => [...prev, file]);
            }
        } catch (e) {
            setError('Failed to process one or more PDFs. Please ensure they are valid files.');
            console.error(e);
        } finally {
            setIsProcessingPdfs(false);
        }
    }, [files]);

    const handleFileRemove = useCallback((fileToRemove: File) => {
        const updatedFiles = files.filter(file => file !== fileToRemove);
        setFiles(updatedFiles);
        
        setFileContents(prev => {
            const newContents = new Map(prev);
            newContents.delete(fileToRemove);
            return newContents;
        });
        
        if (updatedFiles.length === 0) {
            setResponse('');
        }
    }, [files]);

    const handleAsk = async () => {
        const context = Array.from(fileContents.values()).join('\n\n--- NEW DOCUMENT ---\n\n');
        if (!question.trim() || !context.trim()) {
            setError('Please upload documents and ask a question.');
            return;
        }
        setError(null);
        setIsLoading(true);
        setResponse('');

        try {
            const stream = await askQuestionStream(ai, context, question);

            for await (const chunk of stream) {
                setResponse(prev => prev + chunk.text);
            }
        } catch (e) {
            setError('An error occurred while communicating with the AI. Please try again.');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const isReadyToAsk = useMemo(() => files.length > 0 && !isProcessingPdfs, [files, isProcessingPdfs]);

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
            <Header />
            <main className="p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Control Panel */}
                    <aside className="lg:col-span-4 xl:col-span-3 space-y-6">
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md">
                            <h2 className="text-lg font-semibold mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">1. Upload Documents</h2>
                            <FileUpload onFileChange={handleFileChange} maxFiles={MAX_FILES} currentFileCount={files.length} />
                            <FileList files={files} onRemove={handleFileRemove} />
                            {isProcessingPdfs && <p className="text-sm text-indigo-500 dark:text-indigo-400 mt-2 animate-pulse">Processing PDFs...</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md">
                            <h2 className="text-lg font-semibold mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">2. Ask a Question</h2>
                            <QuestionInput 
                                question={question}
                                setQuestion={setQuestion}
                                onAsk={handleAsk}
                                isDisabled={!isReadyToAsk || isLoading}
                            />
                        </div>
                    </aside>

                    {/* Response Area */}
                    <div className="lg:col-span-8 xl:col-span-9">
                         {error && (
                            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative mb-6 flex items-start" role="alert">
                                <XCircleIcon className="w-5 h-5 mr-3 mt-0.5"/>
                                <div>
                                    <strong className="font-bold">Error: </strong>
                                    <span className="block sm:inline">{error}</span>
                                </div>
                            </div>
                        )}
                        <ResponseDisplay response={response} isLoading={isLoading} hasFiles={files.length > 0} />
                    </div>
                </div>
            </main>
            <footer className="text-center font-serif p-4 text-sm text-gray-500 dark:text-gray-400">
                Created with ❤️ by <strong>Sufyan</strong>
            </footer>
        </div>
    );
}