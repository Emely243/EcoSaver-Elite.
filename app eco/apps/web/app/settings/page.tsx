'use client';

import { useState, useEffect } from 'react';
import { Bell, Clock, Smartphone } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export default function SettingsPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('08:00');

  useEffect(() => {
    const saved = localStorage.getItem('habitSettings');
    if (saved) {
      const settings = JSON.parse(saved);
      setNotificationsEnabled(settings.notificationsEnabled || false);
      setReminderTime(settings.reminderTime || '08:00');
    }
  }, []);

  const saveSettings = (notifications: boolean, time: string) => {
    localStorage.setItem('habitSettings', JSON.stringify({
      notificationsEnabled: notifications,
      reminderTime: time,
    }));
  };

  const scheduleNotification = async (time: string) => {
    if (!Capacitor.isNativePlatform()) {
      console.log('Notifications only work on native platforms');
      return;
    }

    try {
      await LocalNotifications.cancel({ notifications: [{ id: 1 }] });

      const [hours, minutes] = time.split(':').map(Number);
      
      const now = new Date();
      const scheduledDate = new Date();
      scheduledDate.setHours(hours, minutes, 0, 0);

      if (scheduledDate <= now) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
      }

      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1,
            title: '🔥 Habit Reminder',
            body: 'Stay consistent today. Complete your habits and build your streak.',
            schedule: {
              at: scheduledDate,
              every: 'day',
            },
            sound: undefined,
            smallIcon: 'ic_stat_icon_config_sample',
          },
        ],
      });

      console.log('Notification scheduled for', scheduledDate);
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  const handleNotificationToggle = async (enabled: boolean) => {
    if (enabled) {
      if (Capacitor.isNativePlatform()) {
        try {
          const permission = await LocalNotifications.requestPermissions();
          
          if (permission.display === 'granted') {
            setNotificationsEnabled(true);
            saveSettings(true, reminderTime);
            await scheduleNotification(reminderTime);
          } else {
            alert('Notification permission denied. Please enable in device settings.');
          }
        } catch (error) {
          console.error('Error requesting permission:', error);
          alert('Could not enable notifications');
        }
      } else {
        setNotificationsEnabled(true);
        saveSettings(true, reminderTime);
      }
    } else {
      setNotificationsEnabled(false);
      saveSettings(false, reminderTime);
      
      if (Capacitor.isNativePlatform()) {
        try {
          await LocalNotifications.cancel({ notifications: [{ id: 1 }] });
        } catch (error) {
          console.error('Error canceling notification:', error);
        }
      }
    }
  };

  const handleTimeChange = async (time: string) => {
    setReminderTime(time);
    saveSettings(notificationsEnabled, time);
    
    if (notificationsEnabled) {
      await scheduleNotification(time);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 pt-12">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-base text-blue-100 mt-1">Customize your experience</p>
      </div>

      {/* Settings List */}
      <div className="p-6 space-y-5">
        {/* Notifications Section */}
        <div className="bg-white rounded-3xl shadow-md overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Bell className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
            </div>
          </div>

          {/* Daily Reminder Toggle */}
          <div className="p-5 flex items-center justify-between border-b border-gray-100">
            <div>
              <p className="text-base font-semibold text-gray-900">Daily Reminder</p>
              <p className="text-sm text-gray-500 mt-1">Get reminded to complete habits</p>
            </div>
            <button
              onClick={() => handleNotificationToggle(!notificationsEnabled)}
              className={`relative w-16 h-9 rounded-full transition-colors ${
                notificationsEnabled ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-7 h-7 bg-white rounded-full transition-transform ${
                  notificationsEnabled ? 'translate-x-7' : ''
                }`}
              />
            </button>
          </div>

          {/* Reminder Time */}
          <div className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-gray-400" />
                <div>
                  <p className="text-base font-semibold text-gray-900">Reminder Time</p>
                  {notificationsEnabled && (
                    <p className="text-sm text-green-600 mt-1 font-medium">✓ Notification active</p>
                  )}
                </div>
              </div>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => handleTimeChange(e.target.value)}
                className="px-4 py-3 text-base border border-gray-300 rounded-xl text-gray-900 font-semibold"
              />
            </div>
          </div>
        </div>

        {/* App Info */}
        <div className="bg-white rounded-3xl shadow-md overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">About</h2>
            </div>
          </div>
          
          <div className="p-5 space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-base text-gray-600 font-medium">Version</p>
              <p className="text-base font-bold text-gray-900">1.0.0</p>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-base text-gray-600 font-medium">Platform</p>
              <p className="text-base font-bold text-gray-900">
                {Capacitor.isNativePlatform() ? Capacitor.getPlatform() : 'Web'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
