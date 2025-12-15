import React, { useEffect, useState } from 'react';
import { fetchCorrections, deleteCorrectionsBatch } from '../utils/db';
import { Loader2, Search, Filter, Calendar, Image as ImageIcon, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import Link from 'next/link';

const HistoryList = ({ role }) => {
    const [corrections, setCorrections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters
    const [filterGrade, setFilterGrade] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    // Selection for batch delete
    const [selectedIds, setSelectedIds] = useState([]);
    const [isSelectionMode, setIsSelectionMode] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await fetchCorrections(role);
                setCorrections(data);
            } catch (err) {
                setError('データの取得に失敗しました');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [role]);

    const handleBatchDelete = async () => {
        if (selectedIds.length === 0) {
            alert('削除する項目を選択してください');
            return;
        }

        if (!confirm(`${selectedIds.length}件の履歴を削除してもよろしいですか？`)) return;

        try {
            await deleteCorrectionsBatch(selectedIds);
            alert('削除しました');
            setSelectedIds([]);
            setIsSelectionMode(false);
            // Reload data
            const data = await fetchCorrections(role);
            setCorrections(data);
        } catch (err) {
            console.error(err);
            alert('削除に失敗しました');
        }
    };

    const toggleSelection = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredCorrections.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredCorrections.map(item => item.id));
        }
    };

    const filteredCorrections = corrections.filter(item => {
        const result = item.result;
        if (!result || !result.overall) return false;

        // Grade Filter
        if (filterGrade !== 'ALL' && result.overall.grade !== filterGrade) return false;

        // Search Filter (Creator Name or Purpose)
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            const nameMatch = item.creator_name.toLowerCase().includes(term);
            const purposeMatch = (item.purpose || '').toLowerCase().includes(term);
            return nameMatch || purposeMatch;
        }

        return true;
    });

    if (loading) return (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-blue-600" size={32} />
        </div>
    );

    if (error) return (
        <div className="text-center py-10 text-red-600 bg-red-50 rounded-lg">
            {error}
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Filters */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex flex-wrap gap-6 items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-gray-500 font-bold">
                            <Filter size={18} />
                            <span className="text-sm">ランク:</span>
                        </div>
                        <select
                            value={filterGrade}
                            onChange={(e) => setFilterGrade(e.target.value)}
                            className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 outline-none transition-all hover:bg-gray-100"
                        >
                            <option value="ALL">全て</option>
                            <option value="S">S判定</option>
                            <option value="A">A判定</option>
                            <option value="B">B判定</option>
                            <option value="C">C判定</option>
                            <option value="D">D判定</option>
                        </select>
                    </div>

                    <div className="relative flex-1 max-w-md">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                            <Search size={18} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-2xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 block w-full pl-11 p-3 outline-none transition-all placeholder-gray-400"
                            placeholder="作成者名や目的で検索..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Delete Actions */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <button
                        onClick={() => setIsSelectionMode(!isSelectionMode)}
                        className={clsx(
                            "px-5 py-2.5 text-sm font-bold rounded-full transition-all duration-200",
                            isSelectionMode
                                ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
                                : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 hover:text-gray-800"
                        )}
                    >
                        {isSelectionMode ? '選択モード終了' : '選択して削除'}
                    </button>

                    {isSelectionMode && (
                        <>
                            <button
                                onClick={toggleSelectAll}
                                className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-all"
                            >
                                {selectedIds.length === filteredCorrections.length ? '全解除' : '全選択'}
                            </button>
                            <button
                                onClick={handleBatchDelete}
                                disabled={selectedIds.length === 0}
                                className="px-5 py-2.5 text-sm font-bold text-white bg-red-500 rounded-full hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                <Trash2 size={16} />
                                削除 ({selectedIds.length})
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* List */}
            <div className="grid gap-6">
                {filteredCorrections.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200 text-gray-400">
                        該当する履歴はありません
                    </div>
                ) : (
                    filteredCorrections.map((item) => (
                        <HistoryCard
                            key={item.id}
                            item={item}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedIds.includes(item.id)}
                            onToggleSelection={toggleSelection}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

const HistoryCard = ({ item, isSelectionMode, isSelected, onToggleSelection }) => {
    const { id, result, creator_name, created_at, purpose, original_material_url } = item;
    const grade = result.overall.grade;

    const getGradeColor = (g) => {
        if (g === 'S' || g === 'A') return 'bg-green-100 text-green-800 border-green-200';
        if (g === 'B') return 'bg-blue-100 text-blue-800 border-blue-200';
        if (g === 'C') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        return 'bg-red-100 text-red-800 border-red-200';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const handleClick = (e) => {
        if (isSelectionMode) {
            e.preventDefault();
            onToggleSelection(id);
        }
    };

    return (
        <Link href={isSelectionMode ? '#' : `/history/${id}`} className="block group" onClick={handleClick}>
            <div className={clsx(
                "bg-white rounded-3xl shadow-sm border overflow-hidden transition-all duration-300",
                isSelectionMode ? "cursor-pointer" : "cursor-pointer hover:shadow-lg hover:-translate-y-1 hover:border-indigo-200",
                isSelected ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200" : "border-gray-100"
            )}>
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        {/* Checkbox for selection mode */}
                        {isSelectionMode && (
                            <div className="pt-1">
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => onToggleSelection(id)}
                                    className="w-5 h-5 text-indigo-600 rounded-md focus:ring-indigo-500 border-gray-300"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        )}

                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={clsx("px-3 py-1 rounded-xl font-black text-lg border shadow-sm", getGradeColor(grade))}>
                                            {grade}判定
                                        </span>
                                        <span className="text-3xl font-black text-gray-800 tracking-tight">{result.overall.score}<span className="text-sm font-medium text-gray-400 ml-1">/100</span></span>
                                    </div>
                                    <h3 className="font-bold text-gray-800 text-lg group-hover:text-indigo-600 transition-colors line-clamp-1">{purpose || '目的未設定'}</h3>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full inline-block">{creator_name}</div>
                                    <div className="text-xs text-gray-400 flex items-center justify-end gap-1 mt-2 font-medium">
                                        <Calendar size={12} />
                                        {formatDate(created_at)}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-2xl p-4 mb-5 text-sm text-gray-600 border border-gray-100">
                                <p className="line-clamp-2 leading-relaxed">{result.overall.comment}</p>
                            </div>

                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {/* Scores Mini Chart */}
                                <div className="flex gap-2 text-xs font-bold">
                                    <ScoreBadge label="視線" score={result.scores.visualFlow} />
                                    <ScoreBadge label="階層" score={result.scores.hierarchy} />
                                    <ScoreBadge label="CTA" score={result.scores.cta} />
                                    <ScoreBadge label="余白" score={result.scores.whitespace} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

const ScoreBadge = ({ label, score }) => (
    <div className={clsx("px-3 py-1.5 rounded-lg border transition-colors",
        score >= 8 ? "bg-green-50 border-green-200 text-green-700" :
            score >= 6 ? "bg-blue-50 border-blue-200 text-blue-700" :
                "bg-yellow-50 border-yellow-200 text-yellow-700"
    )}>
        <span className="mr-1.5 opacity-70">{label}</span>
        {score}
    </div>
);

export default HistoryList;
