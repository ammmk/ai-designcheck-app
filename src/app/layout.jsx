import './globals.css';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

export const metadata = {
    title: '記事LP素材添削アプリ',
    description: 'AI powered Article LP material correction tool',
};

export default function RootLayout({ children }) {
    return (
        <html lang="ja" suppressHydrationWarning>
            <body className={`${outfit.className} antialiased bg-gray-50`} suppressHydrationWarning>
                {children}
            </body>
        </html>
    );
}
