import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from 'jsonwebtoken';

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get('admin-session');

    if (!adminSession?.value) {
      return NextResponse.json({ isAdmin: false });
    }

    try {
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new Error('JWT_SECRET environment variable is not set');
      }

      jwt.verify(adminSession.value, jwtSecret);

      return NextResponse.json({ isAdmin: true });
    } catch (jwtError) {
      console.error("JWT verification failed:", jwtError);
      return NextResponse.json({ isAdmin: false });
    }
  } catch (error) {
    console.error("Error verifying admin status:", error);
    return NextResponse.json(
      { isAdmin: false, message: "Failed to verify admin status" },
      { status: 500 }
    );
  }
}