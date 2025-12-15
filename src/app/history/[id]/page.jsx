'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '../../../components/Header';
import ResultDisplay from '../../../components/ResultDisplay';
import { fetchCorrectionById, deleteCorrection, fetchVersionHistory, fetchNotesByCorrection, saveNote, deleteNote } from '../../../utils/db';
import { Loader2, ArrowLeft, Calendar, User, Briefcase, Link as LinkIcon, Image as ImageIcon, Trash2, RefreshCw, History as HistoryIcon, MessageSquare, Send, X, FileText, StickyNote, Edit2, Check } from 'lucide-react';
import Link from 'next/link';

export default function HistoryDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [correction, setCorrection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [versions, setVersions] = useState([]);
    const [showVersions, setShowVersions] = useState(false);
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState('');
    const [authorName, setAuthorName] = useState('');
    const [savingNote, setSavingNote] = useState(false);
    const [activeTab, setActiveTab] = useState('evaluation'); // 'evaluation' or 'notes'
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [editingNoteText, setEditingNoteText] = useState('');

    useEffect(() => {
        const loadData = async () => {
            if (!id) return;
            try {
                const data = await fetchCorrectionById(id);
                setCorrection(data);

                // Load version history
                const versionData = await fetchVersionHistory(id);
                setVersions(versionData);

                // Load notes
                const notesData = await fetchNotesByCorrection(id);
                setNotes(notesData);
            } catch (err) {
                console.error(err);
                setError('データの取得に失敗しました');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleDelete = async () => {
        if (!confirm('この添削履歴を削除してもよろしいですか？')) return;

        try {
            await deleteCorrection(id);
            alert('削除しました');
            router.back();
        } catch (err) {
            console.error(err);
            alert('削除に失敗しました');
        }
    };

    const handleSaveNote = async () => {
        if (!newNote.trim() || !authorName.trim()) {
            alert('メモと記入者名を入力してください');
            return;
        }

        setSavingNote(true);
        try {
            // Categorize note using AI
            const categorizeResponse = await fetch('/api/categorize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ noteText: newNote })
            });
            const { category } = await categorizeResponse.json();

            // Save note
            await saveNote({
                correctionId: id,
                noteText: newNote,
                category: category,
                authorName: authorName
            });

            // Reload notes
            const notesData = await fetchNotesByCorrection(id);
            setNotes(notesData);

            // Clear form
            setNewNote('');
            setAuthorName('');
        } catch (err) {
            console.error(err);
            alert('メモの保存に失敗しました');
        } finally {
            setSavingNote(false);
        }
    };

    const handleDeleteNote = async (noteId) => {
        if (!confirm('このメモを削除してもよろしいですか？')) return;

        try {
            await deleteNote(noteId);
            const notesData = await fetchNotesByCorrection(id);
            setNotes(notesData);
        } catch (err) {
            console.error(err);
            alert('メモの削除に失敗しました');
        }
    };

    const handleEditNote = (note) => {
        setEditingNoteId(note.id);
        setEditingNoteText(note.note_text);
    };

    const handleSaveEdit = async (noteId) => {
        if (!editingNoteText.trim()) return;

        try {
            // Update note in database
            const { error } = await supabase
                .from('notes')
                .update({ note_text: editingNoteText })
                .eq('id', noteId);

            if (error) throw error;

            // Reload notes
            const notesData = await fetchNotesByCorrection(id);
            setNotes(notesData);

            // Clear editing state
            setEditingNoteId(null);
            setEditingNoteText('');
        } catch (err) {
            console.error(err);
            alert('メモの更新に失敗しました');
        }
    };

    const handleCancelEdit = () => {
        setEditingNoteId(null);
        setEditingNoteText('');
    };

    const handleReEvaluate = () => {
        // 再添削ページへ遷移（元の情報を引き継ぐ）
        const params = new URLSearchParams({
            parentId: id,
            creatorName: correction.creator_name,
            role: correction.role,
            purpose: correction.purpose || '',
            productUrl: correction.product_url || '',
            articleUrl: correction.article_url || '',
            // 再添削時は、前回の「添削対象画像」を「元素材（Before）」としてセットし、
            // 新しい画像（After）のアップロードを促す
            originalMaterialUrl: correction.target_image_url || '',
            targetImageUrl: '' // 新規アップロードのため空にする
        });
        router.push(`/?${params.toString()}`);
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />
            <div className="flex justify-center items-center py-20">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        </div>
    );

    if (error || !correction) return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />
            <div className="max-w-4xl mx-auto px-4 py-8 text-center">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4">
                    {error || 'データが見つかりませんでした'}
                </div>
                <button
                    onClick={() => router.back()}
                    className="text-blue-600 hover:underline flex items-center justify-center gap-2"
                >
                    <ArrowLeft size={16} /> 戻る
                </button>
            </div>
        </div>
    );

    const {
        creator_name,
        role,
        purpose,
        created_at,
        target_image_url,
        original_material_url,
        product_url,
        article_url,
        result
    } = correction;

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <div className="mb-6 flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors font-medium"
                    >
                        <ArrowLeft size={20} />
                        一覧に戻る
                    </button>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleReEvaluate}
                            className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 border border-blue-300 rounded-lg transition-colors font-medium"
                        >
                            <RefreshCw size={18} />
                            この素材を再添削
                        </button>
                        <button
                            onClick={handleDelete}
                            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 border border-red-300 rounded-lg transition-colors font-medium"
                        >
                            <Trash2 size={18} />
                            削除
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Info & Image */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Basic Info Card */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">基本情報</h2>
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs text-gray-500 mb-1 flex items-center gap-1"><User size={12} /> 作成者</div>
                                    <div className="font-medium">{creator_name} <span className="text-sm text-gray-500">({role})</span></div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Briefcase size={12} /> 目的</div>
                                    <div className="font-medium">{purpose || '未設定'}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Calendar size={12} /> 実施日</div>
                                    <div className="font-medium">{formatDate(created_at)}</div>
                                </div>
                            </div>

                            <div className="mt-6 space-y-3 pt-4 border-t border-gray-100">
                                {product_url && (
                                    <a href={product_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline truncate">
                                        <LinkIcon size={14} /> 商材LPを確認
                                    </a>
                                )}
                                {article_url && (
                                    <a href={article_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline truncate">
                                        <LinkIcon size={14} /> 記事を確認
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Image Card - 添削対象画像 */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2 flex items-center gap-2">
                                <ImageIcon size={20} />
                                添削対象画像
                            </h2>
                            {target_image_url ? (
                                <div>
                                    {target_image_url.includes('gyazo.com') ? (
                                        <div className="space-y-2">
                                            <img src={target_image_url + '/raw'} alt="添削対象画像" className="w-full rounded-lg border border-gray-200"
                                                onError={(e) => e.target.src = target_image_url} />
                                            <a href={target_image_url} target="_blank" rel="noopener noreferrer" className="block text-xs text-center text-gray-500 hover:text-blue-600">
                                                {target_image_url}
                                            </a>
                                        </div>
                                    ) : target_image_url.match(/\.(mp4|mov|webm|avi)$/i) ? (
                                        <video controls className="w-full rounded-lg border border-gray-200">
                                            <source src={target_image_url} type="video/mp4" />
                                            お使いのブラウザは動画タグをサポートしていません。
                                        </video>
                                    ) : target_image_url.startsWith('data:') ? (
                                        <img src={target_image_url} alt="添削対象画像" className="w-full rounded-lg border border-gray-200" />
                                    ) : (
                                        <img src={target_image_url} alt="添削対象画像" className="w-full rounded-lg border border-gray-200" />
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                    画像なし
                                </div>
                            )}
                        </div>

                        {/* Before Image Card - 元素材（Before/After比較用） */}
                        {original_material_url && (
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2 flex items-center gap-2">
                                    <ImageIcon size={20} />
                                    元素材（Before）
                                </h2>
                                <div>
                                    {original_material_url.includes('gyazo.com') ? (
                                        <div className="space-y-2">
                                            <img src={original_material_url + '/raw'} alt="元素材" className="w-full rounded-lg border border-gray-200"
                                                onError={(e) => e.target.src = original_material_url} />
                                            <a href={original_material_url} target="_blank" rel="noopener noreferrer" className="block text-xs text-center text-gray-500 hover:text-blue-600">
                                                {original_material_url}
                                            </a>
                                        </div>
                                    ) : original_material_url.match(/\.(mp4|mov|webm|avi)$/i) ? (
                                        <video controls className="w-full rounded-lg border border-gray-200">
                                            <source src={original_material_url} type="video/mp4" />
                                            お使いのブラウザは動画タグをサポートしていません。
                                        </video>
                                    ) : original_material_url.startsWith('data:') ? (
                                        <img src={original_material_url} alt="元素材" className="w-full rounded-lg border border-gray-200" />
                                    ) : (
                                        <img src={original_material_url} alt="元素材" className="w-full rounded-lg border border-gray-200" />
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Version History Card */}
                        {versions.length > 1 && (
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <div className="flex items-center justify-between mb-4 border-b pb-2">
                                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                        <HistoryIcon size={20} />
                                        バージョン履歴
                                    </h2>
                                    <button
                                        onClick={() => setShowVersions(!showVersions)}
                                        className="text-sm text-blue-600 hover:underline"
                                    >
                                        {showVersions ? '閉じる' : `${versions.length}件を表示`}
                                    </button>
                                </div>
                                {showVersions && (
                                    <div className="space-y-2">
                                        {versions.map((version, idx) => (
                                            <Link
                                                key={version.id}
                                                href={`/history/${version.id}`}
                                                className={`block p-3 rounded-lg border transition-colors ${version.id === id
                                                    ? 'bg-blue-50 border-blue-300'
                                                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {version.id === id ? '現在のバージョン' : `バージョン ${idx + 1}`}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {formatDate(version.created_at)}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-sm font-bold text-gray-900">
                                                            {version.result?.overall?.score || 0}点
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {version.result?.overall?.grade || '-'}判定
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Tabbed Content */}
                    <div className="lg:col-span-8">
                        {/* Tab Navigation */}
                        <div className="bg-white rounded-t-3xl border border-b-0 border-gray-200 p-2 flex gap-2">
                            <button
                                onClick={() => setActiveTab('evaluation')}
                                className={`flex-1 px-6 py-3 rounded-2xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'evaluation'
                                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <FileText size={18} />
                                評価結果
                            </button>
                            <button
                                onClick={() => setActiveTab('notes')}
                                className={`flex-1 px-6 py-3 rounded-2xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'notes'
                                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <StickyNote size={18} />
                                メモ
                                {notes.length > 0 && (
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'notes'
                                        ? 'bg-white/20 text-white'
                                        : 'bg-indigo-100 text-indigo-600'
                                        }`}>
                                        {notes.length}
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* Tab Content */}
                        <div className="bg-white rounded-b-3xl border border-gray-200">
                            {activeTab === 'evaluation' ? (
                                <div className="p-8">
                                    <ResultDisplay result={result} />
                                </div>
                            ) : (
                                <div className="p-8">
                                    <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                        <span className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
                                            <MessageSquare size={20} />
                                        </span>
                                        メモ・フィードバック
                                    </h2>

                                    {/* Notes List */}
                                    <div className="space-y-4 mb-8">
                                        {notes.length === 0 ? (
                                            <div className="text-center py-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-dashed border-indigo-200">
                                                <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                                    <StickyNote size={28} className="text-indigo-400" />
                                                </div>
                                                <p className="text-gray-600 font-medium mb-2">まだメモがありません</p>
                                                <p className="text-sm text-gray-400">この素材へのフィードバックを追加してみましょう</p>
                                            </div>
                                        ) : (
                                            notes.map((note) => (
                                                <div key={note.id} className="bg-gray-50 p-5 rounded-2xl border border-gray-100 hover:shadow-sm transition-shadow">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                                                                {note.category}
                                                            </span>
                                                            <span className="text-xs font-bold text-gray-500 bg-white px-2 py-1 rounded-md border border-gray-100">
                                                                {note.author_name}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {editingNoteId === note.id ? (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleSaveEdit(note.id)}
                                                                        className="text-green-600 hover:text-green-700 hover:bg-green-50 p-1.5 rounded-full transition-all"
                                                                        title="保存"
                                                                    >
                                                                        <Check size={16} />
                                                                    </button>
                                                                    <button
                                                                        onClick={handleCancelEdit}
                                                                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1.5 rounded-full transition-all"
                                                                        title="キャンセル"
                                                                    >
                                                                        <X size={16} />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleEditNote(note)}
                                                                        className="text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 p-1.5 rounded-full transition-all"
                                                                        title="編集"
                                                                    >
                                                                        <Edit2 size={16} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDeleteNote(note.id)}
                                                                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-all"
                                                                        title="削除"
                                                                    >
                                                                        <X size={16} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {editingNoteId === note.id ? (
                                                        <textarea
                                                            value={editingNoteText}
                                                            onChange={(e) => setEditingNoteText(e.target.value)}
                                                            className="w-full p-3 border border-indigo-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                                            rows={4}
                                                            autoFocus
                                                        />
                                                    ) : (
                                                        <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{note.note_text}</p>
                                                    )}
                                                    <p className="text-xs text-gray-400 mt-3 font-medium text-right">
                                                        {new Date(note.created_at).toLocaleString('ja-JP')}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    {/* Add Note Form */}
                                    <div className="border-t border-gray-100 pt-6">
                                        <div className="space-y-4">
                                            <input
                                                type="text"
                                                placeholder="記入者名（例: デザイナーA）"
                                                value={authorName}
                                                onChange={(e) => setAuthorName(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all placeholder-gray-400"
                                            />
                                            <textarea
                                                placeholder="フィードバックやメモを入力してください..."
                                                value={newNote}
                                                onChange={(e) => setNewNote(e.target.value)}
                                                rows={3}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all placeholder-gray-400 resize-none"
                                            />
                                            <button
                                                onClick={handleSaveNote}
                                                disabled={savingNote || !newNote.trim() || !authorName.trim()}
                                                className="w-full bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 flex items-center justify-center gap-2 font-bold"
                                            >
                                                {savingNote ? (
                                                    <>
                                                        <Loader2 size={18} className="animate-spin" />
                                                        保存中...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Send size={18} />
                                                        メモを追加
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
