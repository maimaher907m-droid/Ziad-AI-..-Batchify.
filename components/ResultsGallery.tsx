import React from 'react';
import type { ProductImage } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { RetryIcon } from './icons/RetryIcon';

// Define the shape of the items we'll receive, which includes the original index
interface GalleryItemWithIndex {
    image: ProductImage;
    originalIndex: number;
}

interface ResultsGalleryProps {
    items: GalleryItemWithIndex[];
    onImageClick: (src: string) => void;
    onRetry: (index: number) => void;
}

interface GalleryItemProps {
    item: GalleryItemWithIndex;
    onImageClick: (src: string) => void;
    onRetry: (index: number) => void;
}

const GalleryItem: React.FC<GalleryItemProps> = ({ item, onImageClick, onRetry }) => {
    const { image, originalIndex } = item;

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!image.resultSrc) return;
        const link = document.createElement('a');
        link.href = image.resultSrc;
        const originalName = image.file.name.split('.').slice(0, -1).join('.');
        link.download = `${originalName}-ai-product-shot.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleRetry = (e: React.MouseEvent) => {
        e.stopPropagation();
        onRetry(originalIndex);
    }

    return (
        <div 
            className="group relative rounded-lg overflow-hidden border-2 border-gray-700 aspect-square cursor-pointer focus:outline-none focus:ring-4 focus:ring-purple-500/50"
            onClick={() => image.resultSrc && onImageClick(image.resultSrc)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { image.resultSrc && onImageClick(image.resultSrc) } }}
            aria-label="View larger image"
        >
            {image.resultSrc ? (
                <>
                    <img src={image.resultSrc} alt="Generated product shot" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center gap-x-3">
                        <button
                            onClick={handleDownload}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30"
                            aria-label="Download Image"
                        >
                            <DownloadIcon />
                        </button>
                        <button
                            onClick={handleRetry}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30"
                            aria-label="Retry Generation"
                        >
                            <RetryIcon />
                        </button>
                    </div>
                </>
            ) : (
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <div className="animate-pulse flex flex-col items-center gap-2 text-gray-500">
                         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400"></div>
                         <span>Processing...</span>
                    </div>
                </div>
            )}
        </div>
    );
};


export const ResultsGallery: React.FC<ResultsGalleryProps> = ({ items, onImageClick, onRetry }) => {
    if (items.length === 0) return null;
    
    return (
        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 animate-fade-in">
             <div className="mb-6">
                <h2 className="text-2xl font-bold text-center sm:text-left">Your Generated Product Shots</h2>
            </div>
           
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((item) => (
                    <GalleryItem key={item.originalIndex} item={item} onImageClick={onImageClick} onRetry={onRetry} />
                ))}
            </div>
        </div>
    );
};