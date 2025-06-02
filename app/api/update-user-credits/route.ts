import { NextRequest, NextResponse } from 'next/server'
import { supabase } from "@/lib/supabase/client"

type UpdateCreditsRequest = {
  userId: string
  creditsToAdd: number
}

export async function POST(request: NextRequest) {
  try {
    const body: UpdateCreditsRequest = await request.json()
    const { userId, creditsToAdd } = body

    if (!userId || typeof creditsToAdd !== 'number') {
      return NextResponse.json(
        { success: false, error: 'User ID and credits amount are required' },
        { status: 400 }
      )
    }

    if (creditsToAdd <= 0) {
      return NextResponse.json(
        { success: false, error: 'Credits to add must be positive' },
        { status: 400 }
      )
    }
    
    // Update user credits using raw SQL to increment
    const { error } = await supabase
      .from("users")
      .update({ credits: supabase.raw(`credits + ${creditsToAdd}`) })
      .eq("id", userId)

    if (error) {
      throw new Error(`Failed to update credits: ${error.message}`)
    }

    // Optionally, get the updated user data
    const { data: updatedUser, error: fetchError } = await supabase
      .from("users")
      .select("credits")
      .eq("id", userId)
      .single()

    if (fetchError) {
      // Credits were updated but couldn't fetch new total
      return NextResponse.json({ 
        success: true, 
        message: 'Credits updated successfully' 
      })
    }

    return NextResponse.json({ 
      success: true, 
      newCredits: updatedUser.credits,
      message: 'Credits updated successfully' 
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}