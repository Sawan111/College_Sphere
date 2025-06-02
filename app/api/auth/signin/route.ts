import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

type SignInRequest = {
  email: string
  mobile: string
}

export async function POST(request: NextRequest) {
  try {
    const body: SignInRequest = await request.json()
    const { email, mobile } = body

    if (!email || !mobile) {
      return NextResponse.json(
        { success: false, error: 'Email and mobile are required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseClient()
    const { data: users, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .eq("mobile", mobile)
      .limit(1)

    if (error) throw error

    if (!users || users.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid email or mobile number" },
        { status: 401 }
      )
    }

    return NextResponse.json({ success: true, user: users[0] })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}