'use client';

import { useState, useEffect } from 'react';
import { Plus, Check, Loader2 } from 'lucide-react';
import BannerAd from '@/app/components/BannerAd';
import { interstitialAdManager } from '@/app/components/InterstitialAd';

interface Habit {
  id: number;
  name: string;
  target_count: number;
  completed_count: number;
  streak_days: number;
  last_completed_at: string | null;
  created_at: string;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const [completionsCount, setCompletionsCount] = useState(0);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/habits`);
      if (response.ok) {
        const data = await response.json();
        setHabits(data);
      }
    } catch (error) {
      console.error('Error fetching habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim() || !newHabitTarget) return;

    setSubmitting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newHabitName.trim(),
          target_count: parseInt(newHabitTarget)
        })
      });

      if (response.ok) {
        const newHabit = await response.json();
        setHabits([newHabit, ...habits]);
        setNewHabitName('');
        setNewHabitTarget('1');
        setShowAddForm(false);
      }
    } catch (error) {
      console.error('Error adding habit:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleIncrementCompletion = async (habitId: number) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    setUpdating(habitId);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/habits/${habitId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completed_count: habit.completed_count + 1
        })
      });

      if (response.ok) {
        const updatedHabit = await response.json();
        setHabits(habits.map(h => h.id === habitId ? updatedHabit : h));
        
        // Show interstitial ad every 3 habit completions
        const newCount = completionsCount + 1;
        setCompletionsCount(newCount);
        if (newCount % 3 === 0) {
          setTimeout(() => {
            interstitialAdManager.showAd();
          }, 500);
        }
      }
    } catch (error) {
      console.error('Error updating habit:', error);
    } finally {
      setUpdating(null);
    }
  };

  const calculateProgress = (habit: Habit) => {
    return Math.min((habit.completed_count / habit.target_count) * 100, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        {/* Header */}
        <header className="bg-white border-b px-6 py-6 pt-12">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Habits</h1>
              <p className="text-base text-gray-500 mt-1">Build your daily routine</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="w-14 h-14 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 active:scale-95 transition-all shadow-lg"
            >
              <Plus className="w-7 h-7" />
            </button>
          </div>

          {/* Add Habit Form */}
          {showAddForm && (
            <form onSubmit={handleAddHabit} className="mt-6 bg-gray-50 rounded-2xl p-5 space-y-4">
              <input
                type="text"
                placeholder="Habit name (e.g., Drink Water)"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                className="w-full px-5 py-4 text-base rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none"
                disabled={submitting}
              />
              <input
                type="number"
                placeholder="Target count per day"
                value={newHabitTarget}
                onChange={(e) => setNewHabitTarget(e.target.value)}
                min="1"
                className="w-full px-5 py-4 text-base rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none"
                disabled={submitting}
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting || !newHabitName.trim()}
                  className="flex-1 bg-blue-500 text-white py-4 rounded-xl text-base font-semibold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {submitting ? 'Adding...' : 'Add Habit'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  disabled={submitting}
                  className="px-8 bg-gray-200 text-gray-700 py-4 rounded-xl text-base font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </header>

        {/* Habits List */}
        <main className="px-6 py-6 space-y-4">
          {habits.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-lg text-gray-600 font-medium">No habits yet</p>
              <p className="text-base text-gray-500 mt-2">Click the + button to add your first habit</p>
            </div>
          ) : (
            habits.map((habit) => {
              const progress = calculateProgress(habit);
              const isCompleted = habit.completed_count >= habit.target_count;

              return (
                <div
                  key={habit.id}
                  className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{habit.name}</h3>
                        <div className="flex items-center gap-3 text-base">
                          <span className="text-gray-600 font-medium">
                            {habit.completed_count} / {habit.target_count}
                          </span>
                          {habit.streak_days > 0 && (
                            <>
                              <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>
                              <span className="text-orange-500 font-semibold">
                                🔥 {habit.streak_days} day{habit.streak_days !== 1 ? 's' : ''}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleIncrementCompletion(habit.id)}
                        disabled={updating === habit.id || isCompleted}
                        className={`min-w-[56px] h-14 rounded-full flex items-center justify-center transition-all ${
                          isCompleted
                            ? 'bg-green-100 text-green-600 cursor-default'
                            : 'bg-blue-500 text-white hover:bg-blue-600 active:scale-95'
                        } disabled:opacity-50`}
                      >
                        {updating === habit.id ? (
                          <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                          <Check className="w-7 h-7" />
                        )}
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          isCompleted ? 'bg-green-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>

                    {isCompleted && (
                      <p className="text-sm text-green-600 font-semibold mt-3">✓ Completed today!</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </main>
      </div>
      <BannerAd />
    </>
  );
}
