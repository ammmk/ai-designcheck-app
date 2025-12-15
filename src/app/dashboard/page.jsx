'use client';

import React, { useEffect, useState } from 'react';
import Header from '../../components/Header';
import { fetchCorrections } from '../../utils/db';
import { Loader2, TrendingUp, AlertCircle, Award, Sparkles, RefreshCw, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
    const [corrections, setCorrections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [bestPractice, setBestPractice] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await fetchCorrections();
                setCorrections(data);
                analyzeData(data);
                selectRandomBestPractice(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const selectRandomBestPractice = (data) => {
        const highGrade = data.filter(c =>
            (c.result?.overall?.grade === 'A' || c.result?.overall?.grade === 'S') &&
            c.result?.goodPoints?.length > 0
        );

        if (highGrade.length > 0) {
            const random = highGrade[Math.floor(Math.random() * highGrade.length)];
            setBestPractice(random);
        }
    };

    const handleRefreshExample = () => {
        selectRandomBestPractice(corrections);
    };

    const analyzeData = (data) => {
        if (data.length === 0) {
            setStats(null);
            return;
        }

        // よくある指摘TOP10 - 改善されたカテゴリ分け
        const allIssues = data.flatMap(c => c.result?.issues || []);

        // より詳細なカテゴリマッピング（類似する指摘をグループ化）
        const categoryMap = {
            'CTAの配置・視認性': ['CTA', 'ボタン', 'クリック', '誘導ボタン', 'アクションボタン'],
            '視線誘導・導線': ['視線', '目線', 'フロー', '導線', 'Z字', 'F字', 'Z型', 'F型'],
            '情報階層・優先順位': ['階層', 'ヒエラルキー', '優先順位', '情報構造'],
            'レイアウト・構成': ['レイアウト', '構成', '配置', 'バランス', '整列'],
            '余白・スペース': ['余白', 'スペース', '間隔', 'マージン', 'パディング', '詰まり'],
            '配色・コントラスト': ['色', 'カラー', '配色', 'コントラスト', '彩度', '明度'],
            'フォント・文字': ['フォント', '文字サイズ', 'テキスト', '可読性', '行間', '字間'],
            '画像・ビジュアル': ['画像', '写真', 'ビジュアル', '素材', 'イラスト', '図'],
            'ブランド整合性': ['整合', '統一', '一貫', 'ブランド', 'トンマナ', 'トーン'],
            '訴求力・メッセージ': ['訴求', 'メッセージ', 'コピー', 'キャッチ', '見出し'],
            '信頼性・権威性': ['信頼', '権威', '実績', '口コミ', 'レビュー', '証拠'],
            '緊急性・限定感': ['緊急', '限定', '今だけ', '期間限定', 'タイムリミット']
        };

        // 各指摘をカテゴリに分類
        const categorizedIssues = {};
        allIssues.forEach(issue => {
            const title = issue.title;
            let matched = false;

            // カテゴリマッピングで分類
            for (const [category, keywords] of Object.entries(categoryMap)) {
                if (keywords.some(keyword => title.includes(keyword))) {
                    categorizedIssues[category] = (categorizedIssues[category] || 0) + 1;
                    matched = true;
                    break;
                }
            }

            // どのカテゴリにも該当しない場合は、元のタイトルをそのまま使用
            if (!matched) {
                // 元のタイトルを短縮（最大30文字）
                const shortTitle = title.length > 30 ? title.substring(0, 30) + '...' : title;
                categorizedIssues[shortTitle] = (categorizedIssues[shortTitle] || 0) + 1;
            }
        });

        const topIssues = Object.entries(categorizedIssues)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([title, count]) => ({ title, count }));

        // A判定以上の素材の共通点
        const highGradeCorrections = data.filter(c => c.result?.overall?.grade === 'A' || c.result?.overall?.grade === 'S');
        const avgScores = {
            visualFlow: 0,
            hierarchy: 0,
            cta: 0,
            whitespace: 0,
            productMatch: 0,
            toneMatch: 0
        };

        if (highGradeCorrections.length > 0) {
            highGradeCorrections.forEach(c => {
                Object.keys(avgScores).forEach(key => {
                    avgScores[key] += c.result?.scores?.[key] || 0;
                });
            });
            Object.keys(avgScores).forEach(key => {
                avgScores[key] = (avgScores[key] / highGradeCorrections.length).toFixed(1);
            });
        }

        // 平均スコア
        const totalScore = data.reduce((sum, c) => sum + (c.result?.overall?.score || 0), 0);
        const averageScore = (totalScore / data.length).toFixed(1);

        setStats({
            topIssues,
            avgScores,
            averageScore,
            totalCorrections: data.length,
            highGradeCount: highGradeCorrections.length
        });
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />
            <div className="flex justify-center items-center py-20">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">デザインガイドライン</h1>
                    <p className="text-gray-600 mt-1">過去の添削結果から自動生成されたガイドラインです。</p>
                </div>

                {!stats ? (
                    <div className="text-center py-10 text-gray-500 bg-white rounded-xl border border-gray-200">
                        まだ添削データがありません。添削を実行してデータを蓄積してください。
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                                        <TrendingUp size={24} />
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500">平均スコア</div>
                                        <div className="text-2xl font-bold text-gray-900">{stats.averageScore}<span className="text-sm font-normal text-gray-500">/100</span></div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                                        <Award size={24} />
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500">A判定以上</div>
                                        <div className="text-2xl font-bold text-gray-900">{stats.highGradeCount}<span className="text-sm font-normal text-gray-500">件</span></div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                                        <AlertCircle size={24} />
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500">総添削数</div>
                                        <div className="text-2xl font-bold text-gray-900">{stats.totalCorrections}<span className="text-sm font-normal text-gray-500">件</span></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Best Practice Example */}
                        {bestPractice && (
                            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-6 rounded-xl border border-yellow-200 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-bold text-amber-900 flex items-center gap-2">
                                        <Sparkles size={20} className="text-yellow-500" />
                                        ベストプラクティス事例
                                    </h2>
                                    <button
                                        onClick={handleRefreshExample}
                                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-amber-700 hover:bg-white/50 rounded-lg transition-colors"
                                    >
                                        <RefreshCw size={16} />
                                        別の事例を表示
                                    </button>
                                </div>

                                <div className="bg-white rounded-xl p-5 border border-yellow-100">
                                    <div className="flex gap-5">
                                        {/* Thumbnail */}
                                        <div className="flex-shrink-0">
                                            {bestPractice.target_image_url ? (
                                                <div className="w-32 h-32 rounded-lg overflow-hidden border-2 border-yellow-200 shadow-md">
                                                    {bestPractice.target_image_url.match(/\.(mp4|mov|webm|avi)$/i) ? (
                                                        <video className="w-full h-full object-cover">
                                                            <source src={bestPractice.target_image_url} type="video/mp4" />
                                                        </video>
                                                    ) : (
                                                        <img
                                                            src={bestPractice.target_image_url}
                                                            alt="ベストプラクティス"
                                                            className="w-full h-full object-cover"
                                                        />
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="w-32 h-32 rounded-lg bg-gray-100 flex items-center justify-center border-2 border-yellow-200">
                                                    <span className="text-gray-400 text-xs">画像なし</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-3">
                                                <span className={`px-3 py-1 rounded-full text-sm font-bold ${bestPractice.result?.overall?.grade === 'S'
                                                        ? 'bg-purple-100 text-purple-700 border border-purple-200'
                                                        : 'bg-green-100 text-green-700 border border-green-200'
                                                    }`}>
                                                    {bestPractice.result?.overall?.grade}判定
                                                </span>
                                                <span className="text-lg font-bold text-gray-900">
                                                    {bestPractice.result?.overall?.score}点
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {bestPractice.creator_name}
                                                </span>
                                            </div>

                                            <div className="mb-4">
                                                <h3 className="text-sm font-bold text-gray-700 mb-2">✨ 良かった点</h3>
                                                <ul className="space-y-1">
                                                    {bestPractice.result?.goodPoints?.slice(0, 3).map((point, idx) => (
                                                        <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                                                            <span className="text-yellow-500 mt-0.5">•</span>
                                                            <span>{point}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <Link
                                                href={`/history/${bestPractice.id}`}
                                                className="inline-flex items-center gap-2 text-sm text-amber-700 hover:text-amber-800 font-medium hover:underline"
                                            >
                                                詳細を見る
                                                <ExternalLink size={14} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-xs text-amber-700 mt-3 text-center">
                                    💡 高評価を得た素材から学び、自分の制作に活かしましょう
                                </p>
                            </div>
                        )}

                        {/* Top Issues */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">🔧 よくある指摘 TOP10</h2>
                            <div className="space-y-2">
                                {stats.topIssues.map((issue, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-bold text-gray-500">#{idx + 1}</span>
                                            <span className="text-sm font-medium text-gray-900">{issue.title}</span>
                                        </div>
                                        <span className="text-sm text-gray-500">{issue.count}回</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* High Grade Common Points */}
                        <div className="bg-green-50 p-6 rounded-xl border border-green-100">
                            <h2 className="text-lg font-bold text-green-800 mb-4">⭐ A判定以上の素材の共通点</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <ScoreCard label="視線誘導" score={stats.avgScores.visualFlow} />
                                <ScoreCard label="情報階層" score={stats.avgScores.hierarchy} />
                                <ScoreCard label="CTA配置" score={stats.avgScores.cta} />
                                <ScoreCard label="余白バランス" score={stats.avgScores.whitespace} />
                                <ScoreCard label="商材整合性" score={stats.avgScores.productMatch} />
                                <ScoreCard label="記事トンマナ" score={stats.avgScores.toneMatch} />
                            </div>
                            <p className="text-sm text-green-700 mt-4">
                                💡 これらのスコアを目標に制作すると、高評価を得やすくなります。
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

const ScoreCard = ({ label, score }) => (
    <div className="bg-white p-4 rounded-lg border border-green-200">
        <div className="text-xs text-gray-600 mb-1">{label}</div>
        <div className="text-2xl font-bold text-green-800">{score}<span className="text-sm font-normal text-gray-500">/10</span></div>
    </div>
);
