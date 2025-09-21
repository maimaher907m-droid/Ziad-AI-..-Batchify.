import React, { useRef } from 'react';
import type { ProductImage } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { XIcon } from './icons/XIcon';

interface ImageUploaderProps {
    images: ProductImage[];
    onFilesSelected: (files: FileList) => void;
    selectedIndex: number | null;
    onSelectImage: (index: number) => void;
    onRemoveImage: (index: number) => void;
    isDisabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ images, onFilesSelected, selectedIndex, onSelectImage, onRemoveImage, isDisabled = false }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            onFilesSelected(event.target.files);
            // Reset the input value to allow re-uploading the same file(s)
            event.target.value = '';
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleRemoveClick = (e: React.MouseEvent, index: number) => {
        e.stopPropagation(); // Prevent selection when removing
        onRemoveImage(index);
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-200">1. Upload Products</h2>
            <input
                type="file"
                multiple
                accept="image/png, image/jpeg, image/webp"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                disabled={isDisabled}
            />
            <button
                onClick={handleButtonClick}
                disabled={isDisabled}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-gray-600 disabled:hover:text-gray-400 enabled:hover:border-purple-500 enabled:hover:text-purple-400"
            >
                <UploadIcon />
                <span>{isDisabled ? 'Maximum of 5 images reached' : 'Click to Upload or Drag and Drop'}</span>
            </button>
            {images.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-gray-300 mb-3">Select an image for preview:</h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 max-h-60 overflow-y-auto px-2">
                        {images.map((image, index) => (
                            <div key={index} className="relative group">
                                <button
                                    onClick={() => onSelectImage(index)}
                                    className={`w-full rounded-lg overflow-hidden aspect-square focus:outline-none transition-all duration-200 ${selectedIndex === index ? 'ring-4 ring-purple-500' : 'ring-2 ring-transparent hover:ring-gray-500'}`}
                                >
                                    <img src={image.originalSrc} alt={`Product ${index + 1}`} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black bg-opacity-30 hover:bg-opacity-10 transition-all"></div>
                                </button>
                                <button 
                                    onClick={(e) => handleRemoveClick(e, index)}
                                    className="absolute top-1 right-1 bg-black/50 hover:bg-black/80 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                    aria-label="Remove image"
                                >
                                    <XIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};