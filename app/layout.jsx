import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Analytics } from '@vercel/analytics/next';
import { Cinzel, Inter } from 'next/font/google';
import './globals.css';
const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', weight: ['400', '600', '700', '800', '900'] });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
export const metadata = {
    title: 'Janisland | A Fighting Saga',
    description: 'Fight for the kingdoms of Janisland with King Richard, Justin Vale Mare and King Jimmy of the Golden Oasis against the goblin and zombie kingdoms. Story paths, local multiplayer and saved progress.',
    generator: 'v0.app',
    icons: {
        icon: [
            { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
            { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
            { url: '/icon.svg', type: 'image/svg+xml' },
        ],
        apple: '/apple-icon.png',
    },
};
export const viewport = {
    colorScheme: 'dark',
    themeColor: '#15121f',
    width: 'device-width',
    initialScale: 1,
};
export default function RootLayout({ children, }) {
    return (_jsx("html", { lang: "en", className: `${cinzel.variable} ${inter.variable} bg-background`, children: _jsxs("body", { className: "font-sans antialiased", children: [children, process.env.NODE_ENV === 'production' && _jsx(Analytics, {})] }) }));
}
