import React from 'react';
import { FileText, HelpCircle } from 'lucide-react';

const Header = () => {
    return (
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-600 rounded-lg text-white">
                        <FileText size={24} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                        記事LP素材添削アプリ
                    </h1>
                </div>
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
                    <HelpCircle size={20} />
                </button>
            </div>
        </header>
    );
};

export default Header;
