import React from 'react';
import { SparklesIcon } from './icons';

interface QuestionInputProps {
    question: string;
    setQuestion: (question: string) => void;
    onAsk: () => void;
    isDisabled: boolean;
}

const suggestions = [
    "Summarize the key points.",
    "Create 5 multiple-choice questions.",
    "Explain the most complex topic in simple terms.",
];

export const QuestionInput: React.FC<QuestionInputProps> = ({ question, setQuestion, onAsk, isDisabled }) => {
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!isDisabled) {
                onAsk();
            }
        }
    };

    return (
        <div className="space-y-4">
            <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isDisabled ? "Upload a document first..." : "Ask anything about your documents..."}
                className="w-full h-28 p-3 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow resize-none text-sm disabled:bg-gray-100 dark:disabled:bg-gray-700/50"
                disabled={isDisabled}
            />
            
            <div className="pt-1">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Or try a suggestion:</p>
                <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion, index) => (
                        <button
                            key={index}
                            onClick={() => !isDisabled && setQuestion(suggestion)}
                            disabled={isDisabled}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>
            </div>

            <button
                onClick={onAsk}
                disabled={isDisabled}
                className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 dark:disabled:bg-indigo-800/50 disabled:cursor-not-allowed transition-colors"
            >
                <SparklesIcon className="w-5 h-5 mr-2" />
                Ask Agent
            </button>
        </div>
    );
};
