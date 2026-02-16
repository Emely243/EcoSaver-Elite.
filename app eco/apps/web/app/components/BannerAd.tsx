'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';

export default function BannerAd() {
  useEffect(() => {
    // Only initialize on native platforms
    if (Capacitor.isNativePlatform()) {
      initializeAdMob();
    }
  }, []);

  const initializeAdMob = async () => {
    try {
      await AdMob.initialize({
        testingDevices: [], // Remove test mode for production
        initializeForTesting: false, // Production mode
      });

      // Show banner ad with your real Ad Unit ID
      await AdMob.showBanner({
        adId: 'ca-app-pub-3127083462505626/1020372234', // Your real ad unit ID
        adSize: BannerAdSize.BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
      });
    } catch (error) {
      console.error('AdMob error:', error);
    }
  };

  // Show placeholder in browser preview
  if (!Capacitor.isNativePlatform()) {
    return (
      <div className="h-[50px] bg-gray-200 flex items-center justify-center text-xs text-gray-500 border-t">
        AdMob Banner (shows on mobile)
      </div>
    );
  }

  // Native platform - banner is shown via AdMob SDK
  return <div className="h-[50px]" />; // Spacer for banner
}
