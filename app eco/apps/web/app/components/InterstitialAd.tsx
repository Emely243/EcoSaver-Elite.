'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

// Interstitial Ad Manager
class InterstitialAdManager {
  private adUnitId = 'ca-app-pub-3127083462505626/3942990999';
  private isReady = false;
  private AdMob: any = null;

  async initialize() {
    if (!Capacitor.isNativePlatform()) {
      console.log('InterstitialAd: Web platform - ads disabled');
      return;
    }

    try {
      const { AdMob } = await import('@capacitor-community/admob');
      this.AdMob = AdMob;
      await this.prepareAd();
    } catch (error) {
      console.error('InterstitialAd: Failed to initialize', error);
    }
  }

  async prepareAd() {
    if (!this.AdMob || !Capacitor.isNativePlatform()) return;

    try {
      await this.AdMob.prepareInterstitial({
        adId: this.adUnitId,
        isTesting: false, // Using real ads now
      });
      this.isReady = true;
      console.log('InterstitialAd: Ad prepared');
    } catch (error) {
      console.error('InterstitialAd: Failed to prepare', error);
      this.isReady = false;
    }
  }

  async showAd() {
    if (!this.AdMob || !Capacitor.isNativePlatform()) {
      console.log('InterstitialAd: Skipping (web platform)');
      return;
    }

    if (!this.isReady) {
      console.log('InterstitialAd: Not ready, preparing...');
      await this.prepareAd();
      if (!this.isReady) return;
    }

    try {
      await this.AdMob.showInterstitial();
      console.log('InterstitialAd: Ad shown');
      this.isReady = false;
      // Prepare the next ad
      setTimeout(() => this.prepareAd(), 1000);
    } catch (error) {
      console.error('InterstitialAd: Failed to show', error);
      this.isReady = false;
      // Try to prepare again
      this.prepareAd();
    }
  }
}

// Singleton instance
export const interstitialAdManager = new InterstitialAdManager();

// Hook to initialize interstitial ads
export function useInterstitialAd() {
  useEffect(() => {
    interstitialAdManager.initialize();
  }, []);

  return {
    showAd: () => interstitialAdManager.showAd(),
  };
}

// Component to auto-initialize ads
export default function InterstitialAdProvider({ children }: { children: React.ReactNode }) {
  useInterstitialAd();
  return <>{children}</>;
}
