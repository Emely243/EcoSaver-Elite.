import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';
import { sql } from '../../utils/sql';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error('DATABASE_URL is not set');
}

const db = neon(dbUrl);

// PATCH - Update habit progress
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { completed_count } = await request.json();

    if (typeof completed_count !== 'number' || completed_count < 0) {
      return NextResponse.json(
        { error: 'completed_count must be a non-negative number' },
        { status: 400 }
      );
    }

    // First, get the current habit
    const habits = await db(sql`
      SELECT id, name, target_count, completed_count, streak_days
      FROM habits
      WHERE id = ${parseInt(id)}
    `);

    if (habits.length === 0) {
      return NextResponse.json(
        { error: 'Habit not found' },
        { status: 404 }
      );
    }

    const habit = habits[0];
    let newCompletedCount = completed_count;
    let newStreakDays = habit.streak_days;

    // Check if target is reached
    if (completed_count >= habit.target_count) {
      newStreakDays = habit.streak_days + 1;
      newCompletedCount = 0; // Reset for next cycle
    }

    // Update the habit
    const result = await db(sql`
      UPDATE habits
      SET 
        completed_count = ${newCompletedCount},
        streak_days = ${newStreakDays},
        last_completed_at = NOW()
      WHERE id = ${parseInt(id)}
      RETURNING id, name, target_count, completed_count, streak_days, last_completed_at, created_at
    `);

    return NextResponse.json({ habit: result[0] });
  } catch (error) {
    console.error('Error updating habit:', error);
    return NextResponse.json(
      { error: 'Failed to update habit' },
      { status: 500 }
    );
  }
}
