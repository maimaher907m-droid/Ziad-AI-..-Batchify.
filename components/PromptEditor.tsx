import React, { useRef } from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import { UploadIcon } from './icons/UploadIcon';
import { XIcon } from './icons/XIcon';

interface PromptEditorProps {
    prompt: string;
    onPromptChange: (value: string) => void;
    onGenerate: () => void;
    onSuggest: () => void;
    isLoadingPreview: boolean;
    isLoadingSuggestion: boolean;
    loadingMessage: string | null;
    isDisabled: boolean;
    promptMode: 'text' | 'image';
    onPromptModeChange: (mode: 'text' | 'image') => void;
    onBackgroundImageSelect: (file: File) => void;
    backgroundImageURL: string | null;
    onRemoveBackgroundImage: () => void;
}

const LoadingSpinner: React.FC = () => (
    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);

const BackgroundUploader: React.FC<{
    onFileSelect: (file: File) => void;
    backgroundImageURL: string | null;
    onRemove: () => void;
    isLoading: boolean;
}> = ({ onFileSelect, backgroundImageURL, onRemove, isLoading }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            onFileSelect(event.target.files[0]);
            event.target.value = '';
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    if (backgroundImageURL) {
        return (
            <div className="relative group w-full aspect-video rounded-lg overflow-hidden mb-4">
                <img src={backgroundImageURL} alt="Background preview" className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    {isLoading && (
                        <div className="flex flex-col items-center text-white gap-2 bg-black/50 p-4 rounded-lg">
                           <LoadingSpinner />
                           <span>Analyzing...</span>
                        </div>
                    )}
                 </div>
                <button 
                    onClick={onRemove}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/80 text-white rounded-full p-1 transition-all duration-200"
                    aria-label="Remove background image"
                >
                    <XIcon />
                </button>
            </div>
        )
    }

    return (
         <>
            <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />
            <button
                onClick={handleButtonClick}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-purple-500 hover:text-purple-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800 mb-4"
            >
                <UploadIcon />
                <span>Upload Background Image</span>
            </button>
        </>
    );
};


export const PromptEditor: React.FC<PromptEditorProps> = ({ 
    prompt, onPromptChange, onGenerate, onSuggest, 
    isLoadingPreview, isLoadingSuggestion, loadingMessage, isDisabled,
    promptMode, onPromptModeChange, onBackgroundImageSelect, backgroundImageURL, onRemoveBackgroundImage
}) => {
    const isBusy = isLoadingPreview || isLoadingSuggestion;

    return (
        <div className="flex flex-col h-full space-y-4">
            <div>
                <h2 className="text-xl font-bold text-gray-200 mb-2">2. Define Background</h2>
                <div className="flex bg-gray-900 border border-gray-600 rounded-lg p-1 self-start">
                    <button 
                        onClick={() => onPromptModeChange('text')}
                        disabled={isBusy}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 disabled:opacity-50 ${promptMode === 'text' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                    >
                        Describe
                    </button>
                    <button 
                        onClick={() => onPromptModeChange('image')}
                        disabled={isBusy}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 disabled:opacity-50 ${promptMode === 'image' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                    >
                        Upload Background
                    </button>
                </div>
            </div>

            {promptMode === 'text' ? (
                 <>
                    <p className="text-sm text-gray-400">
                        Describe the scene you want, or let our AI suggest a high-end background for you.
                    </p>
                    <textarea
                        value={prompt}
                        onChange={(e) => onPromptChange(e.target.value)}
                        placeholder="e.g., On a reflective black marble surface with a soft, warm side light..."
                        rows={5}
                        disabled={isDisabled || isBusy}
                        className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 disabled:opacity-50"
                    />
                    <div>
                        <button
                            onClick={onSuggest}
                            disabled={isDisabled || isBusy}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-purple-500 text-purple-400 rounded-md hover:bg-purple-500 hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoadingSuggestion ? <LoadingSpinner /> : <SparklesIcon />}
                            <span>{isLoadingSuggestion ? (loadingMessage || 'Thinking...') : 'Let AI Decide'}</span>
                        </button>
                    </div>
                </>
            ) : (
                <>
                     <p className="text-sm text-gray-400">
                        Upload a reference image for the background style. AI will generate a description from it.
                    </p>
                    <BackgroundUploader 
                        onFileSelect={onBackgroundImageSelect}
                        backgroundImageURL={backgroundImageURL}
                        onRemove={onRemoveBackgroundImage}
                        isLoading={isLoadingSuggestion}
                    />
                     <textarea
                        value={prompt}
                        readOnly
                        placeholder={isLoadingSuggestion ? "Analyzing background..." : "AI-generated description will appear here..."}
                        rows={5}
                        disabled={isDisabled || isBusy}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-gray-300 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 disabled:opacity-50 cursor-default"
                    />
                </>
            )}

            <div className="mt-auto pt-4">
                <button
                    onClick={onGenerate}
                    disabled={isDisabled || isBusy || !prompt.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-md font-semibold hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoadingPreview ? <LoadingSpinner /> : null}
                    <span>{isLoadingPreview ? (loadingMessage || 'Generating...') : 'Generate Preview'}</span>
                </button>
            </div>
        </div>
    );
};
