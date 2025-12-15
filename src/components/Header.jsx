'use client';

import Link from 'next/link';
import { FileText, HelpCircle, History, X, Menu } from 'lucide-react';
import { useState } from 'react';

const Header = () => {
    const [showHelp, setShowHelp] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    return (
        <>
            <header className="sticky top-6 z-50 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto glass rounded-2xl h-16 flex items-center justify-between px-6 transition-all duration-300 hover:shadow-lg">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                            <FileText size={20} />
                        </div>
                        <h1 className="text-lg font-bold gradient-text tracking-tight">
                            記事LP素材添削アプリ
                        </h1>
                    </Link>

                    <div className="flex items-center gap-6">
                        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
                            <Link href="/" className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200">
                                添削実行
                            </Link>
                            <div className="h-4 w-px bg-white/10 mx-2"></div>
                            <Link href="/history/designer" className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 flex items-center gap-2">
                                <History size={16} />
                                デザイナー履歴
                            </Link>
                            <Link href="/history/associate" className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 flex items-center gap-2">
                                <History size={16} />
                                アソシエイト履歴
                            </Link>
                            <div className="h-4 w-px bg-white/10 mx-2"></div>
                            <Link href="/dashboard" className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 flex items-center gap-2">
                                📊 ガイドライン
                            </Link>
                        </nav>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setShowMobileMenu(!showMobileMenu)}
                            className="md:hidden p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200"
                        >
                            {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
                        </button>

                        {/* Help Button */}
                        <button
                            onClick={() => setShowHelp(true)}
                            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200"
                        >
                            <HelpCircle size={20} />
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {showMobileMenu && (
                    <div className="md:hidden glass-card mt-2 rounded-2xl py-4 px-6">
                        <nav className="flex flex-col gap-2">
                            <Link
                                href="/"
                                className="px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 font-medium"
                                onClick={() => setShowMobileMenu(false)}
                            >
                                添削実行
                            </Link>
                            <Link
                                href="/history/designer"
                                className="px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 font-medium flex items-center gap-2"
                                onClick={() => setShowMobileMenu(false)}
                            >
                                <History size={18} />
                                デザイナー履歴
                            </Link>
                            <Link
                                href="/history/associate"
                                className="px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 font-medium flex items-center gap-2"
                                onClick={() => setShowMobileMenu(false)}
                            >
                                <History size={18} />
                                アソシエイト履歴
                            </Link>
                            <Link
                                href="/dashboard"
                                className="px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 font-medium"
                                onClick={() => setShowMobileMenu(false)}
                            >
                                📊 ガイドライン
                            </Link>
                        </nav>
                    </div>
                )}
            </header>

            {/* Help Modal */}
            {showHelp && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setShowHelp(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between rounded-t-3xl">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                                <span className="bg-indigo-100 p-2 rounded-xl text-indigo-600"><HelpCircle size={24} /></span>
                                使い方ガイド
                            </h2>
                            <button onClick={() => setShowHelp(false)} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <section>
                                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <span className="bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
                                    素材をアップロード
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    記事LPやバナーの画像・動画をアップロードしてください。Gyazo URLなどの画像URLも利用可能です。
                                </p>
                            </section>

                            <section>
                                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <span className="bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
                                    基本情報を入力
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    作成者名、所属（デザイナー/アソシエイト）、素材の目的などを入力します。商材LPや記事のURLを入力すると、AIがより精度の高い評価を行います。
                                </p>
                            </section>

                            <section>
                                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <span className="bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span>
                                    AIによる添削
                                </h3>
                                <p className="text-gray-600 leading-relaxed mb-3">
                                    「添削を開始する」ボタンをクリックすると、AIが以下の6項目で評価します：
                                </p>
                                <ul className="space-y-2 text-sm text-gray-600">
                                    <li className="flex items-start gap-2">
                                        <span className="text-indigo-500 mt-1">•</span>
                                        <span><strong>視線誘導</strong>: Z/F型の視線の流れ</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-indigo-500 mt-1">•</span>
                                        <span><strong>情報階層</strong>: 見出しと本文の差別化</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-indigo-500 mt-1">•</span>
                                        <span><strong>CTA配置</strong>: ボタンの配置・色・サイズ</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-indigo-500 mt-1">•</span>
                                        <span><strong>余白・バランス</strong>: 整列と重心のバランス</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-indigo-500 mt-1">•</span>
                                        <span><strong>商材整合性</strong>: ターゲットと訴求の一致度</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-indigo-500 mt-1">•</span>
                                        <span><strong>記事トンマナ</strong>: 統一感と違和感の有無</span>
                                    </li>
                                </ul>
                            </section>

                            <section>
                                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <span className="bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">4</span>
                                    再添削機能
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    履歴から「再添削」ボタンをクリックすると、前回の素材を元画像（Before）として、改善版（After）を比較評価できます。
                                </p>
                            </section>

                            <section>
                                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <span className="bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">5</span>
                                    メモ・フィードバック
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    履歴詳細ページでは、AIの評価に加えて人間のフィードバックをメモとして追加できます。メモは自動的にカテゴリ分類されます。
                                </p>
                            </section>

                            <section className="bg-purple-50 p-4 rounded-2xl border border-purple-100">
                                <h3 className="text-sm font-bold text-purple-800 mb-3">📊 AI評価基準</h3>
                                <div className="space-y-2 text-sm text-purple-700">
                                    <div className="flex items-center gap-2">
                                        <span className="bg-purple-600 text-white px-2 py-0.5 rounded font-bold text-xs">S</span>
                                        <span>95点以上 & 全項目9点以上（完璧に近い）</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-green-600 text-white px-2 py-0.5 rounded font-bold text-xs">A</span>
                                        <span>85-94点（非常に優秀）</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-blue-600 text-white px-2 py-0.5 rounded font-bold text-xs">B</span>
                                        <span>75-84点（良好）</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-yellow-600 text-white px-2 py-0.5 rounded font-bold text-xs">C</span>
                                        <span>65-74点（要修正）</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-red-600 text-white px-2 py-0.5 rounded font-bold text-xs">D</span>
                                        <span>64点以下（大幅修正必要）</span>
                                    </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-purple-200">
                                    <p className="text-xs text-purple-800 font-bold mb-1">✅ 使用可能ライン</p>
                                    <p className="text-xs text-purple-700">
                                        <strong>B判定（75点）以上</strong>で実案件に使用可能。A判定以上を目指しましょう。
                                    </p>
                                </div>
                            </section>

                            <section className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                                <h3 className="text-sm font-bold text-indigo-800 mb-2">💡 ヒント</h3>
                                <ul className="space-y-1 text-sm text-indigo-700">
                                    <li>• 動画素材の場合、処理に30-50秒程度かかります</li>
                                    <li>• AI評価は実行ごとに若干変動する場合があります</li>
                                    <li>• 「AIデザイン相談」で具体的な改善方法を質問できます</li>
                                </ul>
                            </section>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Header;
