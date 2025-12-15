import React from 'react';

const InputForm = ({ inputs, setInputs }) => {
    const handleChange = (field, value) => {
        setInputs(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-6">
            {/* Requirements */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                    依頼要件 <span className="text-red-500">*</span>
                </label>
                <textarea
                    value={inputs.requirements}
                    onChange={(e) => handleChange('requirements', e.target.value)}
                    placeholder="例: ファーストビュー用のメイン画像。商品の効果を訴求しつつ、続きを読みたくなる構成に。ターゲット: 40代女性"
                    className="w-full min-h-[100px] p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-y text-sm"
                />
            </div>

            {/* Product Info */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                    商材情報
                </label>
                <textarea
                    value={inputs.productInfo}
                    onChange={(e) => handleChange('productInfo', e.target.value)}
                    placeholder="例: ダイエットサプリ「〇〇」。訴求軸: 手軽さ、続けやすさ。ターゲット: 40-50代女性"
                    className="w-full min-h-[80px] p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-y text-sm"
                />
            </div>

            {/* Article Info */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                    記事情報 (URL または 概要)
                </label>
                <textarea
                    value={inputs.articleInfo}
                    onChange={(e) => handleChange('articleInfo', e.target.value)}
                    placeholder="記事URLまたは記事の概要を入力"
                    className="w-full min-h-[60px] p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-y text-sm"
                />
            </div>
        </div>
    );
};

export default InputForm;
