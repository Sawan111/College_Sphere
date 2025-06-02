import { NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

export async function GET() {
  try {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from("explore_college")
      .select("*")
      .order("nirf_rank", { ascending: true, nullsFirst: false })

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}