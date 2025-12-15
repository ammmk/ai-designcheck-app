import React from 'react';

const InputForm = ({ inputs, setInputs }) => {
    const handleChange = (field, value) => {
        setInputs(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-8 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            {/* Creator Name */}
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 ml-1">
                    作成者名 <span className="text-indigo-500">*</span>
                </label>
                <input
                    type="text"
                    value={inputs.creatorName || ''}
                    onChange={(e) => handleChange('creatorName', e.target.value)}
                    placeholder="氏名を入力"
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-gray-700 placeholder-gray-400"
                />
            </div>

            {/* Role */}
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 ml-1">
                    所属 <span className="text-indigo-500">*</span>
                </label>
                <div className="flex gap-4">
                    {['デザイナー', 'アソシエイト'].map((role) => (
                        <label key={role} className={`flex-1 flex items-center justify-center gap-2 cursor-pointer p-3 rounded-xl border transition-all duration-200 ${inputs.role === role ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                            <input
                                type="radio"
                                name="role"
                                value={role}
                                checked={inputs.role === role}
                                onChange={(e) => handleChange('role', e.target.value)}
                                className="hidden"
                            />
                            <span className="font-medium">{role}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Purpose */}
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 ml-1">
                    素材の目的
                </label>
                <textarea
                    value={inputs.purpose || ''}
                    onChange={(e) => handleChange('purpose', e.target.value)}
                    placeholder="例: ファーストビュー用メイン画像"
                    rows={3}
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-gray-700 placeholder-gray-400 resize-none"
                />
            </div>

            {/* Product URL */}
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 ml-1">
                    商材LP URL
                </label>
                <input
                    type="url"
                    value={inputs.productUrl || ''}
                    onChange={(e) => handleChange('productUrl', e.target.value)}
                    placeholder="https://..."
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-gray-700 placeholder-gray-400"
                />
            </div>

            {/* Article URL */}
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 ml-1">
                    記事URL
                </label>
                <input
                    type="url"
                    value={inputs.articleUrl || ''}
                    onChange={(e) => handleChange('articleUrl', e.target.value)}
                    placeholder="素材が入る記事のURL（初稿の場合は空欄OK）"
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-gray-700 placeholder-gray-400"
                />
            </div>

            {/* Original Material URL */}
            <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 ml-1">
                    元素材URL
                </label>
                <input
                    type="url"
                    value={inputs.originalMaterialUrl || ''}
                    onChange={(e) => handleChange('originalMaterialUrl', e.target.value)}
                    placeholder="修正案の場合のみ（Gyazo等）"
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-gray-700 placeholder-gray-400"
                />
                <p className="text-xs text-gray-500 ml-1">
                    ※ 元素材URLを入力すると、Before/After比較が表示されます
                </p>
            </div>
        </div>
    );
};

export default InputForm;
