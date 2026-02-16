'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import BannerAd from '@/app/components/BannerAd';
import { RefreshCw, Bell, Droplet, BookOpen } from 'lucide-react';

interface Quote {
  text: string;
  author: string;
}

export default function HomePage() {
  const [completedHabits, setCompletedHabits] = useState<{[key: string]: boolean}>({});
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRandomQuote = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quotes/random`);
      if (response.ok) {
        const data = await response.json();
        setQuote(data);
      }
    } catch (error) {
      console.error('Error fetching quote:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRandomQuote();
  }, []);

  const toggleHabit = (habitId: string) => {
    setCompletedHabits(prev => ({
      ...prev,
      [habitId]: !prev[habitId]
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="px-6 py-8 pt-12">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-gray-500 font-medium mb-1">Tuesday, Oct 24</p>
            <h1 className="text-3xl font-bold text-gray-900">Good Morning, Alex</h1>
          </div>
          <button className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
        </div>
      </header>

      <main className="px-6 pb-6 space-y-6">
        
        {/* Daily Quote Card */}
        <section className="bg-white rounded-3xl p-6 shadow-md">
          {loading ? (
            <div className="h-40 flex items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-3 border-blue-500"></div>
            </div>
          ) : quote ? (
            <>
              <p className="text-xl font-serif italic text-gray-800 leading-relaxed mb-4">
                "{quote.text}"
              </p>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">— {quote.author}</p>
                <button 
                  onClick={fetchRandomQuote}
                  disabled={loading}
                  className="p-3 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95 transition-all disabled:opacity-50"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <p className="text-gray-500 text-center py-8">No quote available</p>
          )}
        </section>

        {/* Today's Progress */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Today's Progress</h2>
            <Link href="/habits" className="text-base font-medium text-blue-600">View All</Link>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Completed Stats */}
            <div className="bg-white p-5 rounded-2xl shadow-sm">
              <div className="relative w-14 h-14 mb-3">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-gray-200" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                  <path className="text-blue-500" strokeDasharray="75, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-900">75%</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Completed</p>
              <p className="text-2xl font-bold text-gray-900">3/4</p>
            </div>

            {/* Streak Stats */}
            <div className="bg-white p-5 rounded-2xl shadow-sm">
              <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center mb-3">
                <span className="text-3xl">🔥</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Current Streak</p>
              <p className="text-2xl font-bold text-gray-900">12 Days</p>
            </div>
          </div>

          {/* Quick Habit Cards */}
          <div className="space-y-3">
            {/* Habit 1 */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Droplet className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Drink Water</h3>
                    <p className="text-sm text-gray-500">Target: 2500ml</p>
                  </div>
                </div>
                <button 
                  onClick={() => toggleHabit('water')}
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                    completedHabits['water'] 
                      ? 'bg-blue-500 border-blue-500 text-white' 
                      : 'border-gray-300 text-transparent hover:border-blue-500'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              </div>
              <div className="h-2 w-full bg-gray-100">
                <div className="h-full bg-blue-500 w-2/3"></div>
              </div>
            </div>

            {/* Habit 2 */}
            <div className="bg-white rounded-2xl shadow-sm p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Read 15 Pages</h3>
                  <p className="text-sm text-gray-500">Evening Routine</p>
                </div>
              </div>
              <button 
                onClick={() => toggleHabit('reading')}
                className={`w-10 h-10 rounded-full border-2 transition-all ${
                  completedHabits['reading']
                    ? 'bg-purple-500 border-purple-500'
                    : 'border-gray-300 hover:border-purple-500'
                }`}
              ></button>
            </div>
          </div>
        </section>
      </main>

      <BannerAd />
    </div>
  );
}
