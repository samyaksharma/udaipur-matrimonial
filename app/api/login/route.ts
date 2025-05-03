import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (
      username === process.env.USERNAME &&
      password === process.env.PASSSWORD
    ) {
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new Error('JWT_SECRET environment variable is not set');
      }

      const token = jwt.sign({ isAdmin: true }, jwtSecret, {
        expiresIn: '7d',
      });

      const cookieStore = await cookies()

      cookieStore.set('admin-session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      })

      return NextResponse.json(
        { success: true, message: 'Login successful' },
        { status: 200 }
      )
    } else {
      return NextResponse.json(
        { success: false, message: 'Invalid credentials' },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}