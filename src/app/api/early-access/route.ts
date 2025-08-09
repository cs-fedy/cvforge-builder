import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../../db';
import { waitlistSubmissions } from '../../../../db/schema';

const earlyAccessSchema = z.object({
  email: z.string().email(),
  fullName: z.string().optional(),
  role: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = earlyAccessSchema.parse(body);
    
    // Insert into database
    const [submission] = await db
      .insert(waitlistSubmissions)
      .values({
        email: validatedData.email,
        fullName: validatedData.fullName || null,
        role: validatedData.role || null,
        notes: validatedData.notes || null,
      })
      .returning({ id: waitlistSubmissions.id });

    return NextResponse.json({
      success: true,
      message: 'Successfully joined the waitlist',
      id: submission.id,
    });
  } catch (error) {
    console.error('Early access API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid input data',
          details: error.issues,
        },
        { status: 400 }
      );
    }
    
    // Check for duplicate email error
    if (error instanceof Error && error.message.includes('duplicate key')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email already registered',
        },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}