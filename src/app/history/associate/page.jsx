'use client';

import React from 'react';
import Header from '../../../components/Header';
import HistoryList from '../../../components/HistoryList';

export default function AssociateHistory() {
    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Header />

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">アソシエイト添削履歴</h1>
                    <p className="text-gray-600 mt-1">アソシエイトチームの過去の添削結果一覧です。</p>
                </div>

                <HistoryList role="アソシエイト" />
            </main>
        </div>
    );
}
