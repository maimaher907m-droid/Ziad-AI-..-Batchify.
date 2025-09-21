import React, { useState, useCallback, useMemo } from 'react';
import type { ProductImage } from './types';
import { ImageUploader } from './components/ImageUploader';
import { PromptEditor } from './components/PromptEditor';
import { PreviewSection } from './components/PreviewSection';
import { ResultsGallery } from './components/ResultsGallery';
import { RestartIcon } from './components/icons/RestartIcon';
import { ImageModal } from './components/ImageModal';
import { generateAIBackgroundPrompt, editImageWithPrompt, editImageWithStyleReference, generateBackgroundDescription } from './services/geminiService';

const MAX_IMAGES = 5;

const App: React.FC = () => {
    const [productImages, setProductImages] = useState<ProductImage[]>([]);
    const [previewIndex, setPreviewIndex] = useState<number | null>(null);
    const [backgroundPrompt, setBackgroundPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState({
        preview: false,
        suggestion: false,
        batch: false,
        loadingMessage: null as string | null,
    });
    const [error, setError] = useState<string | null>(null);
    const [modalImageSrc, setModalImageSrc] = useState<string | null>(null);
    const [retryingIndex, setRetryingIndex] = useState<number | null>(null);
    const [promptMode, setPromptMode] = useState<'text' | 'image'>('text');
    const [backgroundImageFile, setBackgroundImageFile] = useState<File | null>(null);
    const [backgroundImageURL, setBackgroundImageURL] = useState<string | null>(null);
    
    const handleFilesSelected = (files: FileList) => {
        const currentCount = productImages.length;
        if (currentCount >= MAX_IMAGES) {
            setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
            return;
        }

        const filesToAdd = Array.from(files).slice(0, MAX_IMAGES - currentCount);
        
        const newImages: ProductImage[] = filesToAdd.map(file => ({
            file,
            originalSrc: URL.createObjectURL(file),
            resultSrc: null
        }));
        
        setProductImages(prev => [...prev, ...newImages]);
        
        if (files.length > filesToAdd.length) {
             setError(`You can upload a maximum of ${MAX_IMAGES} images. Only the first ${filesToAdd.length} files were added.`);
        } else {
             setError(null);
        }

        if (previewIndex === null && newImages.length > 0) {
            setPreviewIndex(0);
        }
    };
    
    const handleRemoveImage = (indexToRemove: number) => {
        URL.revokeObjectURL(productImages[indexToRemove].originalSrc);

        const newImages = productImages.filter((_, index) => index !== indexToRemove);
        setProductImages(newImages);
        setError(null); // Clear any "max images" error

        if (newImages.length === 0) {
            setPreviewIndex(null);
            setBackgroundPrompt('');
        } else if (previewIndex === indexToRemove) {
            setPreviewIndex(0);
        } else if (previewIndex !== null && previewIndex > indexToRemove) {
            setPreviewIndex(prev => (prev === null ? null : prev - 1));
        }
    };

    const handleStartOver = () => {
        productImages.forEach(image => URL.revokeObjectURL(image.originalSrc));
        if (backgroundImageURL) {
            URL.revokeObjectURL(backgroundImageURL);
        }
        setProductImages([]);
        setPreviewIndex(null);
        setBackgroundPrompt('');
        setError(null);
        setIsLoading({ preview: false, suggestion: false, batch: false, loadingMessage: null });
        setPromptMode('text');
        setBackgroundImageFile(null);
        setBackgroundImageURL(null);
    };

    const handleSuggestPrompt = useCallback(async () => {
        if (previewIndex === null) {
            setError("Please select an image for preview first.");
            return;
        }
        setError(null);
        setIsLoading(prev => ({ ...prev, suggestion: true }));
        try {
            const file = productImages[previewIndex].file;
            const suggestedPrompt = await generateAIBackgroundPrompt(file);
            setBackgroundPrompt(suggestedPrompt);
        } catch (err) {
            console.error(err);
            setError("Failed to suggest a prompt. Please check your API key and try again.");
        } finally {
            setIsLoading(prev => ({ ...prev, suggestion: false }));
        }
    }, [previewIndex, productImages]);

    const handleGeneratePreview = useCallback(async () => {
        if (previewIndex === null) {
            setError("Please select an image for preview first.");
            return;
        }

        if (!backgroundPrompt.trim()) {
             setError("Please describe a background to generate a preview.");
             return;
        }

        setError(null);
        setIsLoading(prev => ({ ...prev, preview: true, loadingMessage: "Creating photorealistic shot..." }));
        
        try {
            const imageToEdit = productImages[previewIndex];
            const editedImageBase64 = await editImageWithPrompt(imageToEdit.file, backgroundPrompt);
            setProductImages(prev => prev.map((img, index) => 
                index === previewIndex ? { ...img, resultSrc: `data:image/png;base64,${editedImageBase64}` } : img
            ));
        } catch (err) {
            console.error(err);
            setError("Failed to generate preview. Please check your API key and try again.");
        } finally {
            setIsLoading(prev => ({ ...prev, preview: false, loadingMessage: null }));
        }
    }, [previewIndex, backgroundPrompt, productImages]);

    const handleApplyToAll = useCallback(async () => {
        if (previewIndex === null || !productImages[previewIndex]?.resultSrc) {
            setError("Cannot apply to all without a successful preview.");
            return;
        }
        setError(null);
        setIsLoading(prev => ({ ...prev, batch: true }));

        const styleReferenceImage = productImages[previewIndex];
        const styleReferenceBase64 = styleReferenceImage.resultSrc!.split(',')[1];

        setProductImages(prev => prev.map((img, index) => {
            if (index === previewIndex) return img;
            return { ...img, resultSrc: null };
        }));

        const otherImages = productImages.filter((_, index) => index !== previewIndex);

        for (let i = 0; i < otherImages.length; i++) {
            try {
                const imageToEdit = otherImages[i];
                const originalIndex = productImages.findIndex(p => p === imageToEdit);
                const editedImageBase64 = await editImageWithStyleReference(imageToEdit.file, styleReferenceBase64);

                setProductImages(prev => prev.map((img, index) => 
                    index === originalIndex ? { ...img, resultSrc: `data:image/png;base64,${editedImageBase64}` } : img
                ));
            } catch (err) {
                console.error(`Failed to process image ${i + 1}`, err);
                setError(`Failed to process image: ${otherImages[i].file.name}. Continuing with others.`);
            }
        }

        setIsLoading(prev => ({ ...prev, batch: false }));
    }, [productImages, previewIndex]);
    
    const handleRetryImage = useCallback(async (indexToRetry: number) => {
        if (previewIndex === null || !productImages[previewIndex]?.resultSrc) {
            setError("Cannot retry without a successful preview to use as a style reference.");
            return;
        }
        setError(null);
        setRetryingIndex(indexToRetry);

        const imageToEdit = productImages[indexToRetry];
        
        setProductImages(prev => prev.map((img, index) => 
            index === indexToRetry ? { ...img, resultSrc: null } : img
        ));

        try {
            const styleReferenceImage = productImages[previewIndex];
            const styleReferenceBase64 = styleReferenceImage.resultSrc!.split(',')[1];
            
            const editedImageBase64 = await editImageWithStyleReference(imageToEdit.file, styleReferenceBase64);

            setProductImages(prev => prev.map((img, index) => 
                index === indexToRetry ? { ...img, resultSrc: `data:image/png;base64,${editedImageBase64}` } : img
            ));
        } catch (err) {
            console.error(`Failed to retry image ${indexToRetry}`, err);
            setError(`Failed to re-process image: ${imageToEdit.file.name}. Please try again.`);
            setProductImages(prev => prev.map((img, index) => 
                index === indexToRetry ? imageToEdit : img
            ));
        } finally {
            setRetryingIndex(null);
        }
    }, [productImages, previewIndex]);

    const handleRemoveBackgroundImage = useCallback(() => {
        if (backgroundImageURL) {
            URL.revokeObjectURL(backgroundImageURL);
        }
        setBackgroundImageFile(null);
        setBackgroundImageURL(null);
        setBackgroundPrompt('');
    }, [backgroundImageURL]);
    
    const handlePromptModeChange = useCallback((mode: 'text' | 'image') => {
        if (mode === promptMode) return;
        setPromptMode(mode);
        setBackgroundPrompt('');
        if (mode === 'text') {
            handleRemoveBackgroundImage();
        }
    }, [promptMode, handleRemoveBackgroundImage]);

    const handleBackgroundImageSelect = useCallback(async (file: File) => {
        handleRemoveBackgroundImage(); // Clear any previous image
        setBackgroundImageFile(file);
        setBackgroundImageURL(URL.createObjectURL(file));
        setError(null);
        setIsLoading(prev => ({...prev, suggestion: true, loadingMessage: 'Analyzing background...'}));
        try {
            const description = await generateBackgroundDescription(file);
            setBackgroundPrompt(description);
        } catch (err) {
            console.error(err);
            setError("Failed to analyze background. Please check your API key and try a different image.");
            handleRemoveBackgroundImage();
        } finally {
            setIsLoading(prev => ({...prev, suggestion: false, loadingMessage: null}));
        }
    }, [handleRemoveBackgroundImage]);

    const openModal = (src: string | null) => {
        if (src) {
            setModalImageSrc(src);
        }
    };
    const closeModal = () => {
        setModalImageSrc(null);
    };

    const previewImage = previewIndex !== null ? productImages[previewIndex] : null;
    const showResults = productImages.some(img => img.resultSrc);

    const galleryItems = useMemo(() => {
        if (!showResults) return [];
        const allItemsWithOriginalIndex = productImages.map((image, index) => ({ image, originalIndex: index }));
        const itemsToDisplay = allItemsWithOriginalIndex.filter(item => item.image.resultSrc !== null || isLoading.batch || retryingIndex === item.originalIndex);
        if (previewIndex === null || itemsToDisplay.length === 0) return [];
        const previewItemInList = itemsToDisplay.find(item => item.originalIndex === previewIndex);
        if (!previewItemInList) return itemsToDisplay;
        const otherItems = itemsToDisplay.filter(item => item.originalIndex !== previewIndex);
        return [previewItemInList, ...otherItems];
    }, [productImages, previewIndex, showResults, isLoading.batch, retryingIndex]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8 relative">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 mb-6 py-2">
                        Batchify
                    </h1>
                    <p className="text-lg text-gray-400">
                        Transform your product photos into high-end studio shots at scale.
                    </p>
                    {productImages.length > 0 && (
                        <button 
                            onClick={handleStartOver}
                            className="absolute top-0 right-0 mt-2 flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200"
                            aria-label="Start Over"
                        >
                            <RestartIcon />
                            <span>Start Over</span>
                        </button>
                    )}
                </header>

                <main className="space-y-12">
                     {error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center animate-fade-in">
                            {error}
                        </div>
                    )}
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
                           <ImageUploader 
                                images={productImages} 
                                onFilesSelected={handleFilesSelected}
                                selectedIndex={previewIndex}
                                onSelectImage={setPreviewIndex}
                                onRemoveImage={handleRemoveImage}
                                isDisabled={productImages.length >= MAX_IMAGES}
                            />
                        </div>

                        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
                            <PromptEditor
                                prompt={backgroundPrompt}
                                onPromptChange={setBackgroundPrompt}
                                onGenerate={handleGeneratePreview}
                                onSuggest={handleSuggestPrompt}
                                isLoadingPreview={isLoading.preview}
                                isLoadingSuggestion={isLoading.suggestion}
                                loadingMessage={isLoading.loadingMessage}
                                isDisabled={productImages.length === 0}
                                promptMode={promptMode}
                                onPromptModeChange={handlePromptModeChange}
                                onBackgroundImageSelect={handleBackgroundImageSelect}
                                backgroundImageURL={backgroundImageURL}
                                onRemoveBackgroundImage={handleRemoveBackgroundImage}
                            />
                        </div>
                    </div>

                    {previewImage?.resultSrc && (
                        <PreviewSection 
                            originalImage={previewImage}
                            onApplyToAll={handleApplyToAll}
                            isLoading={isLoading.batch}
                            hasMoreToProcess={productImages.length > 1}
                            onImageClick={openModal}
                        />
                    )}

                    {galleryItems.length > 0 && <ResultsGallery items={galleryItems} onImageClick={openModal} onRetry={handleRetryImage} />}
                </main>
                
                <footer className="text-center mt-12 text-gray-500">
                    <p>Powered by <a href="https://deepmind.google/technologies/gemini/" target="_blank" rel="noopener noreferrer" className="underline hover:text-purple-400">Google Gemini</a></p>
                </footer>
            </div>
            <ImageModal src={modalImageSrc} onClose={closeModal} />
        </div>
    );
};

export default App;