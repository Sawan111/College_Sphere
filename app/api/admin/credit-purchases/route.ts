import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from("credit_purchases")
      .select("*")
      .order("purchase_date", { ascending: false })

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}