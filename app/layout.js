import { Oswald, Inter } from 'next/font/google';
import './globals.css';

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  title: 'FBEOD — Workout Tracker',
  description: 'ตัวติดตามน้ำหนักและโปรแกรมออกกำลังกายส่วนตัว',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={`${oswald.variable} ${inter.variable}`}>
      <body className="font-body bg-ink-950 text-ink-200 antialiased">
        {children}
      </body>
    </html>
  );
}
