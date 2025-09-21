import React, { useEffect } from 'react';
import { XIcon } from './icons/XIcon';

interface ImageModalProps {
    src: string | null;
    onClose: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ src, onClose }) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    if (!src) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="relative max-w-4xl max-h-[90vh] bg-gray-900 rounded-lg shadow-2xl p-2"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image container
            >
                <img src={src} alt="Enlarged product shot" className="max-w-full max-h-[calc(90vh-1rem)] object-contain rounded" />
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 bg-gray-800 text-white rounded-full p-2 hover:bg-gray-700 transition-colors"
                    aria-label="Close image viewer"
                >
                    <XIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
};
