import { NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

export async function GET() {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from("payment_attempts")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json({ paymentAttempts: data || [] })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch payment attempts' },
      { status: 500 }
    )
  }
}