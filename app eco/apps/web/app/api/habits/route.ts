import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';
import { sql } from '../utils/sql';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error('DATABASE_URL is not set');
}

const db = neon(dbUrl);

// GET - Fetch all habits
export async function GET() {
  try {
    const habits = await db(sql`
      SELECT id, name, target_count, completed_count, streak_days, last_completed_at, created_at
      FROM habits
      ORDER BY created_at DESC
    `);

    return NextResponse.json({ habits });
  } catch (error) {
    console.error('Error fetching habits:', error);
    return NextResponse.json(
      { error: 'Failed to fetch habits' },
      { status: 500 }
    );
  }
}

// POST - Create a new habit
export async function POST(request: Request) {
  try {
    const { name, target_count } = await request.json();

    if (!name || !target_count) {
      return NextResponse.json(
        { error: 'Name and target_count are required' },
        { status: 400 }
      );
    }

    if (typeof target_count !== 'number' || target_count <= 0) {
      return NextResponse.json(
        { error: 'target_count must be a positive number' },
        { status: 400 }
      );
    }

    const result = await db(sql`
      INSERT INTO habits (name, target_count)
      VALUES (${name}, ${target_count})
      RETURNING id, name, target_count, completed_count, streak_days, last_completed_at, created_at
    `);

    return NextResponse.json({ habit: result[0] }, { status: 201 });
  } catch (error) {
    console.error('Error creating habit:', error);
    return NextResponse.json(
      { error: 'Failed to create habit' },
      { status: 500 }
    );
  }
}
