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
                        "border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group",
                        isDragging
                            ? "border-indigo-400 bg-indigo-500/10 scale-[1.02] animate-glow"
                            : "border-white/20 hover:border-indigo-400/50 glass-card hover:shadow-2xl"
                    )}
                >
                    <div className="p-8 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 text-indigo-400 rounded-full mb-8 group-hover:scale-110 group-hover:from-indigo-500/30 group-hover:to-purple-600/30 transition-all duration-300 shadow-lg">
                        <Upload size={48} strokeWidth={1.5} />
                    </div>
                    <p className="text-2xl font-bold text-white mb-3 group-hover:gradient-text transition-all">
                        クリックまたはドラッグ＆ドロップ
                    </p>
                    <p className="text-sm text-gray-400 mb-8 font-medium">
                        対応形式: JPG, PNG, GIF, MP4, MOV (最大 20MB)
                    </p>
                    <button className="btn-primary px-8 py-3 rounded-xl text-sm font-semibold text-white">
                        ファイルを選択
                    </button>
                    <input
                        ref={inputRef}
                        type="file"
                        className="hidden"
                        accept="image/*,video/*"
                        onChange={handleFileChange}
                    />
                </div>
            ) : (
                <div className="relative rounded-3xl overflow-hidden glass-card p-3">
                    <button
                        onClick={clearFile}
                        className="absolute top-4 right-4 z-10 p-2 bg-red-500/90 hover:bg-red-600 text-white rounded-xl shadow-lg transition-all duration-200 hover:scale-110"
                    >
                        <X size={20} />
                    </button>
                    {file.type.startsWith('video/') ? (
                        <video
                            src={previewUrl}
                            controls
                            className="w-full rounded-2xl shadow-xl"
                        />
                    ) : (
                        <img
                            src={previewUrl}
                            alt="Preview"
                            className="w-full rounded-2xl shadow-xl"
                        />
                    )}
                    <div className="mt-4 flex items-center gap-3 text-sm text-gray-400 glass px-4 py-2 rounded-full">
                        {file.type.startsWith('video/') ? <FileVideo size={18} className="text-indigo-400" /> : <ImageIcon size={18} className="text-indigo-400" />}
                        <span className="truncate max-w-[200px] font-medium">{file.name}</span>
                        <span className="text-gray-600">|</span>
                        <span className="text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadArea;
