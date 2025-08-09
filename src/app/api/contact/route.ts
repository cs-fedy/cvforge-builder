import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { contactSubmissions } from "../../../../db/schema";
import { db } from "../../../../db";

const contactSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validatedData = contactSchema.parse(body);

    const result = await db
      .insert(contactSubmissions)
      .values({
        fullName: validatedData.fullName,
        email: validatedData.email,
        subject: validatedData.subject || null,
        message: validatedData.message,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        message: "Contact form submitted successfully",
        id: result[0].id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact form submission error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation error",
          errors: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
