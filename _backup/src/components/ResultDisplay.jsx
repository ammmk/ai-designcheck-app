import React, { useState } from 'react';
import { Copy, Check, AlertCircle, AlertTriangle, Info, ThumbsUp } from 'lucide-react';
import { clsx } from 'clsx';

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
            <div className={clsx("p-6 rounded-xl border-2 flex flex-col md:flex-row items-center justify-between gap-6", getGradeColor(data.overall.grade))}>
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl font-bold">{data.overall.grade}判定</span>
                        <span className="text-lg font-medium opacity-80">{data.overall.verdict}</span>
                    </div>
                    <p className="text-sm opacity-90">{data.overall.comment}</p>
                </div>
                <div className="text-center min-w-[120px]">
                    <div className="text-sm opacity-70 mb-1">総合スコア</div>
                    <div className="text-4xl font-black">{data.overall.score}<span className="text-lg font-normal text-opacity-60">/100</span></div>
                </div>
            </div>

            {/* Section 2: Score Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    📊 項目別評価
                </h3>
                <div className="space-y-3">
                    <ScoreBar label="視線誘導" score={data.scores.visualFlow} />
                    <ScoreBar label="情報の階層構造" score={data.scores.hierarchy} />
                    <ScoreBar label="CTA配置・視認性" score={data.scores.cta} />
                    <ScoreBar label="余白・バランス" score={data.scores.whitespace} />
                    <ScoreBar label="商材との整合性" score={data.scores.productMatch} />
                    <ScoreBar label="記事トンマナ" score={data.scores.toneMatch} />
                </div>
            </div>

            {/* Section 3: Issues */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    🔧 修正ポイント
                </h3>
                {data.issues.map((issue, idx) => (
                    <div key={idx} className={clsx("p-5 rounded-xl border shadow-sm transition-all hover:shadow-md", getPriorityColor(issue.priority))}>
                        <div className="flex items-start gap-3">
                            <div className="mt-1 shrink-0">{getPriorityIcon(issue.priority)}</div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={clsx("text-xs font-bold px-2 py-0.5 rounded-full bg-white/50 border border-black/5")}>
                                        {issue.priority}
                                    </span>
                                    <h4 className="font-bold text-lg">{issue.title}</h4>
                                </div>
                                <p className="text-sm mb-3 leading-relaxed">{issue.description}</p>

                                <div className="flex flex-wrap gap-2 text-xs opacity-80">
                                    <span className="bg-white/60 px-2 py-1 rounded border border-black/5">
                                        📍 場所: {issue.location}
                                    </span>
                                    <span className="bg-white/60 px-2 py-1 rounded border border-black/5">
                                        ⚡️ 効果: {issue.impact}
                                    </span>
                                    <span className="bg-white/60 px-2 py-1 rounded border border-black/5">
                                        🔨 工数: {issue.effort}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Section 4: Good Points */}
            <div className="bg-green-50 p-6 rounded-xl border border-green-100">
                <h3 className="text-lg font-bold text-green-800 mb-4 flex items-center gap-2">
                    <ThumbsUp size={20} /> 良い点
                </h3>
                <ul className="space-y-2">
                    {data.goodPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-green-900">
                            <span className="mt-1.5 w-1.5 h-1.5 bg-green-500 rounded-full shrink-0" />
                            {point}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Copy Button */}
            <div className="flex justify-end">
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm"
                >
                    {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    {copied ? 'コピーしました!' : 'テキスト形式で結果をコピー'}
                </button>
            </div>

        </div>
    );
};

const ScoreBar = ({ label, score }) => (
    <div className="flex items-center gap-4">
        <div className="w-32 text-sm font-medium text-gray-600 shrink-0">{label}</div>
        <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
                className={clsx("h-full rounded-full transition-all duration-1000",
                    score >= 8 ? "bg-green-500" : score >= 6 ? "bg-blue-500" : "bg-yellow-500"
                )}
                style={{ width: `${score * 10}%` }}
            />
        </div>
        <div className="w-12 text-right font-bold text-gray-900">{score}/10</div>
    </div>
);

export default ResultDisplay;
