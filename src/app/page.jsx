'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '../components/Header';
import UploadArea from '../components/UploadArea';
import InputForm from '../components/InputForm';
import ResultDisplay from '../components/ResultDisplay';
import { extractFrames } from '../utils/videoProcessor';
import { analyzeMaterial } from '../utils/gemini';
import { saveCorrection } from '../utils/db';
import { supabase } from '../utils/supabase';
import { Loader2, Upload } from 'lucide-react';

function HomeContent() {
    const searchParams = useSearchParams();
    const [file, setFile] = useState(null);
    const [parentId, setParentId] = useState(null);
    const [inputs, setInputs] = useState({
        creatorName: '',
        role: '',
        purpose: '',
        productUrl: '',
        articleUrl: '',
        targetImageUrl: '',  // 添削対象の画像URL（1. 素材アップロード用）
        originalMaterialUrl: ''  // 元素材URL（Before/After比較用）
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Load data from URL parameters (for re-evaluation)
    useEffect(() => {
        const parentIdParam = searchParams.get('parentId');
        if (parentIdParam) {
            setParentId(parentIdParam);
            setInputs({
                creatorName: searchParams.get('creatorName') || '',
                role: searchParams.get('role') || '',
                purpose: searchParams.get('purpose') || '',
                productUrl: searchParams.get('productUrl') || '',
                articleUrl: searchParams.get('articleUrl') || '',
                targetImageUrl: searchParams.get('targetImageUrl') || '',
                originalMaterialUrl: searchParams.get('originalMaterialUrl') || ''
            });
        }
    }, [searchParams]);

    // When a file is selected via UploadArea, clear the targetImageUrl to avoid conflict
    // But we'll set it again with the file's preview URL before saving
    useEffect(() => {
        if (file) {
            // Don't clear targetImageUrl here - we'll set it to the file preview URL
            // setInputs(prev => ({ ...prev, targetImageUrl: '' }));
        }
    }, [file]);

    const handleClearReEvaluation = () => {
        setParentId(null);
        setInputs({
            creatorName: '',
            role: '',
            purpose: '',
            productUrl: '',
            articleUrl: '',
            targetImageUrl: '',
            originalMaterialUrl: ''
        });
        setFile(null);
        setResult(null);
        // URLパラメータもクリア
        window.history.replaceState({}, '', '/');
    };

    const handleAnalyze = async () => {
        // Validate required fields
        if (!inputs.creatorName || !inputs.role) {
            setError("作成者名と所属は必須です");
            return;
        }

        // Allow analysis without file if URL is present in inputs (Gyazo support)
        const hasUrl = [inputs.productUrl, inputs.articleUrl, inputs.targetImageUrl].some(text => text && text.includes('http'));

        if (!file && !hasUrl) {
            setError("画像をアップロードするか、画像URL（Gyazo等）を入力してください");
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            let fileData = null;
            let imageUrlForStorage = inputs.targetImageUrl;

            // If file was uploaded, upload to Supabase Storage first
            if (file && !imageUrlForStorage) {
                console.log('Uploading file to Supabase Storage:', file.name);

                // Sanitize filename
                const fileExtension = file.name.split('.').pop();
                const sanitizedName = file.name
                    .replace(/\.[^/.]+$/, '')
                    .replace(/[^a-zA-Z0-9-_]/g, '_')
                    .substring(0, 50);
                const fileName = `${Date.now()}-${sanitizedName}.${fileExtension}`;

                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('correction-images')
                    .upload(fileName, file, {
                        cacheControl: '3600',
                        upsert: false
                    });

                if (uploadError) {
                    throw new Error(`画像のアップロードに失敗しました: ${uploadError.message}`);
                }

                // Get public URL
                const { data: { publicUrl } } = supabase.storage
                    .from('correction-images')
                    .getPublicUrl(fileName);

                imageUrlForStorage = publicUrl;
                console.log('Uploaded to:', publicUrl);
            }

            // Send URL to API instead of Base64 data
            if (imageUrlForStorage) {
                fileData = {
                    imageUrl: imageUrlForStorage
                };
            }

            // Update inputs with the storage URL
            const updatedInputs = {
                ...inputs,
                targetImageUrl: imageUrlForStorage
            };

            const analysisResult = await analyzeMaterial(null, fileData, updatedInputs);

            // Parse JSON result if it's a string (it should be an object from analyzeMaterial but let's be safe)
            let parsedResult = analysisResult;
            if (typeof analysisResult === 'string') {
                try {
                    // Remove markdown code blocks if present
                    const cleanJson = analysisResult.replace(/```json\n|\n```/g, '');
                    parsedResult = JSON.parse(cleanJson);
                } catch (e) {
                    console.error("Failed to parse JSON result for DB:", e);
                    throw new Error("結果の解析に失敗しました。");
                }
            }

            setResult(parsedResult);

            // Save to Supabase
            try {
                await saveCorrection({
                    ...inputs,
                    targetImageUrl: imageUrlForStorage,  // Save the image URL
                    parentId: parentId,  // Include parent ID for version tracking
                    result: parsedResult
                });
                console.log("Correction saved to database");
            } catch (dbError) {
                console.error("Failed to save to database:", dbError);
                // Don't block the UI, just log the error
            }

        } catch (err) {
            console.error('Analysis error:', err);
            // Ensure error message is always a string
            let errorMessage = "分析中にエラーが発生しました。もう一度お試しください。";
            if (err && typeof err === 'object' && err.message) {
                errorMessage = String(err.message);
            } else if (typeof err === 'string') {
                errorMessage = err;
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">記事LP・バナー添削AI</h1>
                    <p className="text-gray-600">プロの視点でデザインを分析し、改善点を具体的に提案します。</p>
                    {parentId && (
                        <div className="mt-2 p-2 bg-blue-50 text-blue-800 rounded-md text-sm">
                            再添削モード: 元の添削 (ID: {parentId}) を引き継いでいます
                        </div>
                    )}
                </div>

                {parentId && (
                    <div className="flex justify-center mb-4">
                        <button
                            onClick={handleClearReEvaluation}
                            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            ✕ 再添削モードを解除して新規添削を開始
                        </button>
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-8 space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Left column: upload, inputs, button */}
                            <div className="space-y-8">
                                <section>
                                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs">1</span>
                                        素材アップロード
                                    </h2>
                                    <UploadArea file={file} setFile={setFile} />
                                    <div className="mt-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">または画像URL (Gyazo等)</label>
                                        <input
                                            type="text"
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            placeholder="https://gyazo.com/..."
                                            value={inputs.targetImageUrl}
                                            onChange={(e) => setInputs({ ...inputs, targetImageUrl: e.target.value })}
                                        />
                                    </div>
                                </section>

                                <section>
                                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs">2</span>
                                        基本情報
                                    </h2>
                                    <InputForm inputs={inputs} setInputs={setInputs} />
                                </section>

                                {error && (
                                    <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm">
                                        {error}
                                    </div>
                                )}

                                <button
                                    onClick={handleAnalyze}
                                    disabled={loading}
                                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="animate-spin" />
                                            AIが分析中...
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={20} />
                                            添削を開始する
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Right column: result display */}
                            <div className="space-y-4 flex flex-col min-h-[600px]">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
                                        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
                                        <p className="text-lg font-medium">AIが分析中...</p>
                                        <p className="text-sm text-gray-400 mt-2">しばらくお待ちください</p>
                                    </div>
                                ) : result ? (
                                    <ResultDisplay result={result} />
                                ) : (
                                    <div className="flex flex-col items-center justify-center flex-1 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                                        <Upload size={48} className="mb-4 opacity-50" />
                                        <p className="text-sm">添削結果がここに表示されます</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default function Home() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        }>
            <HomeContent />
        </Suspense>
    );
}
