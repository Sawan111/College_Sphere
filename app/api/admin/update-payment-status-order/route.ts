import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from "@/lib/supabase/client"

export async function POST(request: NextRequest) {
  try {
    const { orderId, status } = await request.json()

    if (!orderId || !status) {
      return NextResponse.json(
        { error: 'Order ID and status are required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseClient()
    const { error } = await supabase
      .from("payment_orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update payment status' },
      { status: 500 }
    )
  }
}