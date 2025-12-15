import React, { useRef, useState } from 'react';
import { Upload, X, FileVideo, Image as ImageIcon } from 'lucide-react';
import { clsx } from 'clsx';

const UploadArea = ({ file, setFile }) => {
    const inputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            processFile(selectedFile);
        }
    };

    const processFile = (selectedFile) => {
        // Basic validation
        if (selectedFile.size > 20 * 1024 * 1024) {
            alert('ファイルサイズは20MB以下にしてください');
            return;
        }

        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const selectedFile = e.dataTransfer.files?.[0];
        if (selectedFile) {
            processFile(selectedFile);
        }
    };

    const clearFile = () => {
        setFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    return (
        <div className="w-full">
            {!file ? (
                <div
                    onClick={() => inputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={clsx(
                        "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200",
                        isDragging
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
                    )}
                >
                    <div className="p-4 bg-blue-100 text-blue-600 rounded-full mb-4">
                        <Upload size={32} />
                    </div>
                    <p className="text-lg font-semibold text-gray-700 mb-1">
                        クリックまたはドラッグ＆ドロップでアップロード
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                        対応形式: JPG, PNG, GIF, MP4, MOV (最大 20MB)
                    </p>
                    <input
                        ref={inputRef}
                        type="file"
                        className="hidden"
                        accept="image/*,video/*"
                        onChange={handleFileChange}
                    />
                </div>
            ) : (
                <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                    <button
                        onClick={clearFile}
                        className="absolute top-2 right-2 p-1 bg-white/90 text-gray-600 rounded-full shadow-sm hover:bg-red-50 hover:text-red-600 transition-colors z-10"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex flex-col items-center p-4">
                        {file.type.startsWith('video/') ? (
                            <video
                                src={previewUrl}
                                controls
                                className="max-h-[400px] rounded-lg shadow-md"
                            />
                        ) : (
                            <img
                                src={previewUrl}
                                alt="Preview"
                                className="max-h-[400px] object-contain rounded-lg shadow-md"
                            />
                        )}
                        <div className="mt-3 flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                            {file.type.startsWith('video/') ? <FileVideo size={16} /> : <ImageIcon size={16} />}
                            <span className="truncate max-w-[200px]">{file.name}</span>
                            <span className="text-gray-400">|</span>
                            <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadArea;
