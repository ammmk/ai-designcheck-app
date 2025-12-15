import React, { useState } from 'react';
import { Copy, Check, AlertTriangle, AlertCircle, Info, ThumbsUp, ChevronDown, ChevronUp } from 'lucide-react';
import { clsx } from 'clsx';
import ChatWindow from './ChatWindow';

const ResultDisplay = ({ result }) => {
    const [copied, setCopied] = useState(false);

    // Parse JSON if it's a string, otherwise use as is
    let data = null;
    try {
        data = typeof result === 'string' ? JSON.parse(result) : result;
    } catch (e) {
        console.error("Failed to parse JSON result", e);
        return (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg">
                結果の解析に失敗しました。もう一度試してください。
                <pre className="mt-2 text-xs text-gray-500 overflow-auto">{result}</pre>
            </div>
        );
    }

    const handleCopy = () => {
        // Copy a formatted text version for easy sharing
        const text = `
【総合判定】${data.overall.verdict} (${data.overall.score}点 / ランク${data.overall.grade})
${data.overall.comment}

【スコア】
視線誘導: ${data.scores.visualFlow}/10
情報階層: ${data.scores.hierarchy}/10
CTA配置: ${data.scores.cta}/10
余白バランス: ${data.scores.whitespace}/10
商材整合性: ${data.scores.productMatch}/10
記事トンマナ: ${data.scores.toneMatch}/10

【修正ポイント】
${data.issues.map(i => `[${i.priority}] ${i.title}: ${i.description}`).join('\n')}
    `.trim();

        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getGradeColor = (grade) => {
        if (grade === 'S' || grade === 'A') return 'bg-green-100 text-green-800 border-green-200';
        if (grade === 'B') return 'bg-blue-100 text-blue-800 border-blue-200';
        if (grade === 'C') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        return 'bg-red-100 text-red-800 border-red-200';
    };

    const getPriorityColor = (priority) => {
        if (priority === '必須') return 'bg-red-50 border-red-200 text-red-900';
        if (priority === '推奨') return 'bg-yellow-50 border-yellow-200 text-yellow-900';
        return 'bg-green-50 border-green-200 text-green-900';
    };

    const getPriorityIcon = (priority) => {
        if (priority === '必須') return <AlertCircle className="text-red-600" size={20} />;
        if (priority === '推奨') return <AlertTriangle className="text-yellow-600" size={20} />;
        return <Info className="text-green-600" size={20} />;
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Section 1: Overall Verdict */}
            <div className={clsx("p-8 rounded-3xl border-0 shadow-lg flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden",
                getGradeColor(data.overall.grade).replace('border-', 'ring-1 ring-inset ring-')
            )}>
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
                <div className="flex-1 relative z-10">
                    <div className="flex items-center gap-4 mb-3">
                        <span className="text-4xl font-black tracking-tight">{data.overall.grade}判定</span>
                        <span className="text-xl font-bold opacity-90 bg-white/30 px-4 py-1 rounded-full backdrop-blur-sm">{data.overall.verdict}</span>
                    </div>
                    <p className="text-base opacity-90 leading-relaxed font-medium">{data.overall.comment}</p>
                </div>
                <div className="text-center min-w-[140px] relative z-10 bg-white/40 p-4 rounded-2xl backdrop-blur-sm">
                    <div className="text-sm font-bold opacity-70 mb-1">総合スコア</div>
                    <div className="text-5xl font-black tracking-tighter">{data.overall.score}<span className="text-xl font-medium opacity-60 ml-1">/100</span></div>
                </div>
            </div>

            {/* Section 2: Score Chart */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                    <span className="bg-indigo-100 p-2 rounded-xl text-indigo-600">📊</span> 項目別評価
                </h3>
                <div className="space-y-4">
                    <ScoreBar label="視線誘導" score={data.scores.visualFlow} />
                    <ScoreBar label="情報の階層構造" score={data.scores.hierarchy} />
                    <ScoreBar label="CTA配置・視認性" score={data.scores.cta} />
                    <ScoreBar label="余白・バランス" score={data.scores.whitespace} />
                    <ScoreBar label="商材との整合性" score={data.scores.productMatch} />
                    <ScoreBar label="記事トンマナ" score={data.scores.toneMatch} />
                </div>
            </div>

            {/* Section 3: Issues */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3 px-2">
                    <span className="bg-orange-100 p-2 rounded-xl text-orange-600">🔧</span> 修正ポイント
                </h3>
                {data.issues.map((issue, idx) => (
                    <div key={idx} className={clsx("p-6 rounded-3xl border shadow-sm transition-all hover:shadow-md hover:-translate-y-1 duration-300 bg-white", getPriorityColor(issue.priority).replace('bg-', 'bg-opacity-30 bg-'))}>
                        <div className="flex items-start gap-4">
                            <div className="mt-1 shrink-0 p-2 bg-white rounded-full shadow-sm">{getPriorityIcon(issue.priority)}</div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={clsx("text-xs font-bold px-3 py-1 rounded-full border border-black/5 shadow-sm",
                                        issue.priority === '必須' ? 'bg-red-100 text-red-700' :
                                            issue.priority === '推奨' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                                    )}>
                                        {issue.priority}
                                    </span>
                                    <h4 className="font-bold text-xl text-gray-800">{issue.title}</h4>
                                </div>
                                <p className="text-gray-600 mb-4 leading-relaxed">{issue.description}</p>

                                <div className="flex flex-wrap gap-3 text-xs font-medium text-gray-500">
                                    <span className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 flex items-center gap-1">
                                        📍 場所: <span className="text-gray-700">{issue.location}</span>
                                    </span>
                                    <span className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 flex items-center gap-1">
                                        ⚡️ 効果: <span className="text-gray-700">{issue.impact}</span>
                                    </span>
                                    <span className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 flex items-center gap-1">
                                        🔨 工数: <span className="text-gray-700">{issue.effort}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Section 4: Good Points */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-3xl border border-green-100 shadow-sm">
                <h3 className="text-xl font-bold text-green-800 mb-6 flex items-center gap-3">
                    <span className="bg-white p-2 rounded-xl text-green-600 shadow-sm"><ThumbsUp size={20} /></span> 良い点
                </h3>
                <ul className="space-y-3">
                    {data.goodPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-green-900 bg-white/60 p-3 rounded-xl">
                            <span className="mt-1.5 w-2 h-2 bg-green-500 rounded-full shrink-0 shadow-sm shadow-green-200" />
                            <span className="font-medium">{point}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Section 5: AI Improvement Suggestions */}
            {data.improvements && data.improvements.length > 0 && (
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-8 rounded-3xl border border-purple-100 shadow-sm">
                    <h3 className="text-xl font-bold text-purple-800 mb-6 flex items-center gap-3">
                        <span className="bg-white p-2 rounded-xl text-purple-600 shadow-sm">✨</span> AI改善提案
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        {data.improvements.map((improvement, idx) => (
                            <div key={idx} className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-xs font-bold px-2 py-1 rounded-lg bg-purple-100 text-purple-700">
                                        {improvement.category}
                                    </span>
                                    <span className={clsx("text-xs font-bold px-2 py-1 rounded-lg",
                                        improvement.priority === '高' ? "bg-red-50 text-red-600" :
                                            improvement.priority === '中' ? "bg-yellow-50 text-yellow-600" :
                                                "bg-gray-50 text-gray-600"
                                    )}>
                                        優先度: {improvement.priority}
                                    </span>
                                </div>
                                <p className="font-bold text-gray-800 mb-2 flex items-start gap-2">
                                    <span className="text-purple-500 mt-0.5">💡</span>
                                    {improvement.action}
                                </p>
                                <p className="text-sm text-gray-500 leading-relaxed pl-6 border-l-2 border-purple-100 ml-1">
                                    {improvement.reason}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Copy Button */}
            <div className="flex justify-center pt-4">
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-3 px-8 py-4 bg-gray-900 hover:bg-gray-800 text-white rounded-full transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 font-bold"
                >
                    {copied ? <Check size={20} /> : <Copy size={20} />}
                    {copied ? 'コピーしました！' : '結果をコピーする'}
                </button>
            </div>

            {/* Re-evaluation Note */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex items-start gap-4">
                <div className="bg-white p-2 rounded-full text-blue-500 shadow-sm shrink-0">
                    <Info size={24} />
                </div>
                <div className="text-sm text-blue-900">
                    <p className="font-bold text-lg mb-2">評価の精度について</p>
                    <p className="text-blue-800 leading-relaxed opacity-80">
                        AI評価は同じ素材でも実行ごとに若干変動する場合があります。
                        評価結果に納得できない場合は、もう一度「添削を開始する」ボタンを押して再評価してください。
                        複数回試して、最も適切と思われる評価を採用することをおすすめします。
                    </p>
                </div>
            </div>

            {/* Chat Window */}
            <ChatWindow analysisResult={result} />
        </div>
    );
};

const ScoreBar = ({ label, score }) => (
    <div className="flex items-center gap-4 group">
        <div className="w-32 text-sm font-bold text-gray-500 shrink-0 group-hover:text-indigo-500 transition-colors">{label}</div>
        <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden shadow-inner">
            <div
                className={clsx("h-full rounded-full transition-all duration-1000 relative",
                    score >= 8 ? "bg-gradient-to-r from-green-400 to-emerald-500" :
                        score >= 6 ? "bg-gradient-to-r from-blue-400 to-indigo-500" :
                            "bg-gradient-to-r from-yellow-400 to-orange-500"
                )}
                style={{ width: `${score * 10}%` }}
            >
                <div className="absolute top-0 right-0 bottom-0 w-full bg-white/20 animate-pulse"></div>
            </div>
        </div>
        <div className="w-16 text-right font-black text-xl text-gray-700">{score}<span className="text-xs font-normal text-gray-400 ml-1">/10</span></div>
    </div>
);

export default ResultDisplay;
