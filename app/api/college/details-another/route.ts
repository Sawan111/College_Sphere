import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  try {
    const { collegeName, userId, currentCredits } = await request.json()

    if (!collegeName || !userId) {
      return NextResponse.json(
        { success: false, error: 'College name and user ID are required' },
        { status: 400 }
      )
    }

    // Check if user has enough credits
    if (currentCredits < 10) {
      return NextResponse.json(
        { success: false, error: "You don't have enough credits to view college details" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseClient()

    // Fetch all cutoffs for this institute
    const { data, error } = await supabase
      .from("college_cutoffs")
      .select("*")
      .eq("institute", collegeName)
      .eq("academic_year", 2024)

    if (error) throw error

    if (data && data.length > 0) {
      // Deduct credits
      const { error: updateError } = await supabase
        .from("users")
        .update({ credits: currentCredits - 10 })
        .eq("id", userId)

      if (updateError) throw updateError

      return NextResponse.json({ 
        success: true, 
        data,
        creditsDeducted: true 
      })
    } else {
      return NextResponse.json(
        { success: false, error: "No data available for this college" },
        { status: 404 }
      )
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}