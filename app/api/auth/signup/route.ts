import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"
import type { Category, IndianState, Gender } from "@/lib/types"

type SignUpRequest = {
  name: string
  email: string
  mobile: string
  gender: Gender
  category: Category
  homeState: IndianState
}

export async function POST(request: NextRequest) {
  try {
    const body: SignUpRequest = await request.json()
    const { name, email, mobile, gender, category, homeState } = body

    if (!name || !email || !mobile || !gender || !category || !homeState) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseClient()
    
    // Check if user already exists
    const { data: existingUsers, error: checkError } = await supabase
      .from("users")
      .select("email, mobile")
      .or(`email.eq.${email},mobile.eq.${mobile}`)
      .limit(1)

    if (checkError) throw checkError

    if (existingUsers && existingUsers.length > 0) {
      const existingUser = existingUsers[0]
      if (existingUser.email === email && existingUser.mobile === mobile) {
        return NextResponse.json({
          success: false,
          error: "profile_exists",
          message: "This email and mobile number are already registered. Please login instead.",
        }, { status: 409 })
      } else if (existingUser.email === email) {
        return NextResponse.json({
          success: false,
          error: "email_exists",
          message: "This email is already registered. Please login instead.",
        }, { status: 409 })
      } else if (existingUser.mobile === mobile) {
        return NextResponse.json({
          success: false,
          error: "mobile_exists",
          message: "This mobile number is already registered. Please login instead.",
        }, { status: 409 })
      }
    }

    // Generate UUID and create user
    const userId = crypto.randomUUID()

    const { data: userData, error: profileError } = await supabase
      .from("users")
      .insert({
        id: userId,
        name,
        email,
        mobile,
        gender,
        category,
        home_state: homeState,
        credits: 50,
      })
      .select()
      .single()

    if (profileError) throw profileError

    return NextResponse.json({ success: true, userId, user: userData })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}