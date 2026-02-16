'use client';

import './globals.css';
import BottomNav from './components/BottomNav';
import InterstitialAdProvider from './components/InterstitialAd';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <InterstitialAdProvider>
          <main className="pb-20 min-h-screen">
            {children}
          </main>
          <BottomNav />
        </InterstitialAdProvider>
      </body>
    </html>
  );
}
