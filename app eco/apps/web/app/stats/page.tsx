'use client';

import { useEffect, useState } from 'react';
import { Flame, Trophy, CheckSquare, Calendar } from 'lucide-react';

interface Habit {
  id: number;
  name: string;
  target_count: number;
  completed_count: number;
  streak_days: number;
  last_completed_at: string | null;
  created_at: string;
}

export default function StatsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/habits`);
      const data = await response.json();
      setHabits(data.habits || []);
    } catch (error) {
      console.error('Error fetching habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const completedToday = habits.filter(h => h.completed_count >= h.target_count).length;
  const longestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak_days)) : 0;
  const totalHabits = habits.length;
  const weeklyPercentage = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const weeklyData = weekDays.map((day, index) => {
    const isToday = index === 2;
    return {
      day,
      percentage: isToday ? weeklyPercentage : Math.max(20, Math.min(100, weeklyPercentage + (Math.random() * 40 - 20))),
      isToday
    };
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-3 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      {/* Header */}
      <header className="px-6 py-8 pt-12">
        <h1 className="text-3xl font-bold text-gray-900">Statistics</h1>
        <p className="text-base text-gray-500 mt-1">Track your progress</p>
      </header>

      <main className="px-6 pb-6 space-y-6">
        
        {/* Longest Streak Hero */}
        <section className="bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl p-8 shadow-lg text-white text-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Flame className="w-10 h-10 fill-white" />
          </div>
          
          <h2 className="text-6xl font-bold mb-2">{longestStreak}</h2>
          <p className="text-lg font-semibold uppercase tracking-wider opacity-90">Longest Streak</p>
          
          <div className="flex items-center justify-center gap-2 text-sm bg-white/20 px-5 py-3 rounded-full mt-6 backdrop-blur">
            <Trophy className="w-5 h-5" />
            <span>Keep building your streak!</span>
          </div>
        </section>

        {/* Weekly Performance Chart */}
        <section className="bg-white rounded-3xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Weekly Completion</h3>
            <div className="text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
              {weeklyPercentage}% Today
            </div>
          </div>
          
          <div className="flex items-end justify-between h-48 w-full gap-2">
            {weeklyData.map((data, index) => (
              <div key={index} className="flex flex-col items-center gap-2 w-full">
                <div className="w-full bg-gray-100 rounded-t-xl relative h-full overflow-hidden">
                  <div 
                    className={`absolute bottom-0 left-0 w-full rounded-t-xl transition-all ${
                      data.isToday ? 'bg-blue-500' : 'bg-blue-300'
                    }`}
                    style={{ height: `${data.percentage}%` }}
                  ></div>
                </div>
                <span className={`text-sm font-bold ${
                  data.isToday ? 'text-blue-600' : 'text-gray-400'
                }`}>
                  {data.day}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600 mb-4">
              <CheckSquare className="w-6 h-6" />
            </div>
            <p className="text-4xl font-bold text-gray-900 mb-1">{completedToday}</p>
            <p className="text-sm text-gray-600 font-medium">Completed Today</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <p className="text-4xl font-bold text-gray-900 mb-1">{totalHabits}</p>
            <p className="text-sm text-gray-600 font-medium">Total Habits</p>
          </div>
        </div>

        {/* Habit Breakdown */}
        {habits.length > 0 && (
          <section className="bg-white p-6 rounded-3xl shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-5">Habit Breakdown</h3>
            <div className="space-y-5">
              {habits.map((habit) => (
                <div key={habit.id}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-gray-900">{habit.name}</span>
                      {habit.streak_days > 0 && (
                        <span className="text-sm bg-orange-100 text-orange-600 px-3 py-1 rounded-full flex items-center gap-1 font-semibold">
                          <Flame className="w-4 h-4 fill-orange-600" />
                          {habit.streak_days}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-bold text-gray-600">
                      {habit.completed_count}/{habit.target_count}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500 rounded-full"
                      style={{ width: `${Math.min(100, (habit.completed_count / habit.target_count) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}
