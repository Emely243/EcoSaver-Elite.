import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    // Query for one random quote using PostgreSQL's RANDOM() function
    const result = await sql`
      SELECT text, author 
      FROM quotes 
      ORDER BY RANDOM() 
      LIMIT 1
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'No quotes found' },
        { status: 404 }
      );
    }

    const quote = result[0];
    
    return NextResponse.json({
      text: quote.text,
      author: quote.author
    });
  } catch (error) {
    console.error('Error fetching random quote:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quote' },
      { status: 500 }
    );
  }
}
