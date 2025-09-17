
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AspectRatio, Resolution, VideoGenerationOptions } from './types';
import { ASPECT_RATIO_OPTIONS, RESOLUTION_OPTIONS, LOADING_MESSAGES } from './constants';
import { generateVideo } from './services/geminiService';
import { UploadIcon, CloseIcon, DownloadIcon, SparklesIcon } from './components/icons';
import Loader from './components/Loader';

const App: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [enableSound, setEnableSound] = useState<boolean>(true);
    const [resolution, setResolution] = useState<Resolution>('1080p');
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const loadingIntervalRef = useRef<number | null>(null);
    
    useEffect(() => {
        if (isLoading) {
            let messageIndex = 0;
            loadingIntervalRef.current = window.setInterval(() => {
                messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
                setLoadingMessage(LOADING_MESSAGES[messageIndex]);
            }, 3000);
        } else {
            if (loadingIntervalRef.current) {
                clearInterval(loadingIntervalRef.current);
            }
        }

        return () => {
            if (loadingIntervalRef.current) {
                clearInterval(loadingIntervalRef.current);
            }
        };
    }, [isLoading]);
    
    useEffect(() => {
        // Clean up object URL to prevent memory leaks
        return () => {
            if (videoUrl) {
                URL.revokeObjectURL(videoUrl);
            }
            if(imagePreviewUrl) {
                URL.revokeObjectURL(imagePreviewUrl);
            }
        };
    }, [videoUrl, imagePreviewUrl]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreviewUrl(URL.createObjectURL(file));
        }
    };

    const removeImage = () => {
        setImageFile(null);
        if (imagePreviewUrl) {
            URL.revokeObjectURL(imagePreviewUrl);
        }
        setImagePreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) {
            setError("Prompt cannot be empty.");
            return;
        }

        setError(null);
        setVideoUrl(null);
        setIsLoading(true);
        setLoadingMessage(LOADING_MESSAGES[0]);

        const options: VideoGenerationOptions = {
            prompt,
            imageFile,
            aspectRatio,
            enableSound,
            resolution,
        };

        try {
            const url = await generateVideo(options, setLoadingMessage);
            setVideoUrl(url);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = () => {
        if (videoUrl) {
            const a = document.createElement('a');
            a.href = videoUrl;
            a.download = `veo-generated-video-${Date.now()}.mp4`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
            <main className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-brand-purple via-brand-pink to-brand-blue text-transparent bg-clip-text animate-gradient-x">
                        VEO Video Generator
                    </h1>
                    <p className="mt-2 text-lg text-gray-400">Bring your ideas to life with generative video</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Controls Column */}
                    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
                        <form onSubmit={handleGenerate} className="space-y-6">
                            <div>
                                <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
                                    Prompt (Text or JSON)
                                </label>
                                <textarea
                                    id="prompt"
                                    rows={6}
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="e.g., A cinematic shot of a futuristic city at sunset, with flying cars."
                                    className="w-full bg-gray-900/70 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-brand-purple focus:border-brand-purple transition-all"
                                ></textarea>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Reference Image (Optional)
                                </label>
                                {imagePreviewUrl ? (
                                    <div className="relative group">
                                        <img src={imagePreviewUrl} alt="Preview" className="w-full h-auto max-h-60 object-contain rounded-lg"/>
                                        <button 
                                            type="button"
                                            onClick={removeImage} 
                                            className="absolute top-2 right-2 bg-black/50 rounded-full p-1 text-white hover:bg-black/80 transition-opacity opacity-0 group-hover:opacity-100"
                                            aria-label="Remove image"
                                        >
                                            <CloseIcon className="w-5 h-5"/>
                                        </button>
                                    </div>
                                ) : (
                                  <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex justify-center items-center w-full h-32 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-700/50 hover:border-gray-500 transition-colors"
                                  >
                                    <div className="text-center">
                                      <UploadIcon className="w-8 h-8 mx-auto text-gray-400"/>
                                      <p className="mt-2 text-sm text-gray-400">Click to upload an image</p>
                                    </div>
                                    <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*"/>
                                  </div>
                                )}
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
                                    <select id="aspectRatio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} className="w-full bg-gray-900/70 border border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-brand-purple">
                                        {ASPECT_RATIO_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="resolution" className="block text-sm font-medium text-gray-300 mb-2">Resolution</label>
                                    <select id="resolution" value={resolution} onChange={(e) => setResolution(e.target.value as Resolution)} className="w-full bg-gray-900/70 border border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-brand-purple">
                                        {RESOLUTION_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center justify-between bg-gray-900/70 p-3 rounded-lg">
                               <span className="font-medium text-gray-300">Enable Sound</span>
                               <label className="relative inline-flex items-center cursor-pointer">
                                 <input type="checkbox" checked={enableSound} onChange={() => setEnableSound(!enableSound)} className="sr-only peer" />
                                 <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-brand-purple peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-purple"></div>
                               </label>
                            </div>
                            
                            <button type="submit" disabled={isLoading || !prompt} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-purple to-brand-blue text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity shadow-lg">
                                <SparklesIcon className="w-5 h-5"/>
                                {isLoading ? 'Generating...' : 'Generate Video'}
                            </button>
                        </form>
                    </div>

                    {/* Output Column */}
                    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 flex flex-col items-center justify-center min-h-[400px] lg:min-h-full">
                        {isLoading && <Loader message={loadingMessage} />}
                        {error && <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg"><p className="font-bold">Error</p><p>{error}</p></div>}
                        {!isLoading && !error && videoUrl && (
                            <div className="w-full text-center">
                                <video src={videoUrl} controls className="w-full rounded-lg mb-4" />
                                <button onClick={handleDownload} className="inline-flex items-center justify-center gap-2 bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition-colors">
                                    <DownloadIcon className="w-5 h-5"/>
                                    Download Video
                                </button>
                            </div>
                        )}
                        {!isLoading && !error && !videoUrl && (
                            <div className="text-center text-gray-500">
                                <p className="text-lg">Your generated video will appear here.</p>
                                <p>Fill out the form and click generate to start.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
