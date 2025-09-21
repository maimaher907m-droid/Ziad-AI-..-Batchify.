import React from 'react';
import type { ProductImage } from '../types';

interface PreviewSectionProps {
    originalImage: ProductImage;
    onApplyToAll: () => void;
    isLoading: boolean;
    hasMoreToProcess: boolean;
    onImageClick: (src: string) => void;
}

const LoadingSpinner: React.FC = () => (
    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);

export const PreviewSection: React.FC<PreviewSectionProps> = ({ originalImage, onApplyToAll, isLoading, hasMoreToProcess, onImageClick }) => {
    if (!originalImage.resultSrc) return null;

    return (
        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 animate-fade-in">
            <h2 className="text-2xl font-bold text-center mb-6">Preview Result</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold mb-3 text-gray-400">Original</h3>
                    <button onClick={() => onImageClick(originalImage.originalSrc)} className="w-full focus:outline-none focus:ring-4 focus:ring-purple-500/50 rounded-lg transition-all duration-200">
                        <img src={originalImage.originalSrc} alt="Original Product" className="rounded-lg shadow-md w-full aspect-square object-contain mx-auto max-w-sm" />
                    </button>
                </div>
                <div className="text-center">
                    <h3 className="text-lg font-semibold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">AI Generated</h3>
                     <button onClick={() => onImageClick(originalImage.resultSrc!)} className="w-full focus:outline-none focus:ring-4 focus:ring-purple-500/50 rounded-lg transition-all duration-200">
                        <img src={originalImage.resultSrc} alt="AI Generated Product Shot" className="rounded-lg shadow-md w-full aspect-square object-contain mx-auto max-w-sm" />
                    </button>
                </div>
            </div>

            {hasMoreToProcess && (
                <div className="mt-8 text-center">
                    <p className="mb-4 text-gray-300">Happy with the result? Apply this background to all other images.</p>
                    <button
                        onClick={onApplyToAll}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-md font-bold text-lg hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <LoadingSpinner /> : null}
                        <span>{isLoading ? 'Processing...' : 'Apply to All'}</span>
                    </button>
                </div>
            )}
        </div>
    );
};