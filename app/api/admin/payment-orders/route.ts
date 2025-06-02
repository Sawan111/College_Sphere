import { NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

export async function GET() {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from("payment_orders")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json({ orders: data || [] })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch payment orders' },
      { status: 500 }
    )
  }
}