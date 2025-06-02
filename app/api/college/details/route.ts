import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase/client";

export async function POST(request: NextRequest) {
  try {
    const { collegeName, userId } = await request.json();

    if (!collegeName || !userId) {
      return NextResponse.json(
        { success: false, error: "College name and user ID are required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // Check user credits first
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("credits")
      .eq("id", userId)
      .single();

    if (userError) throw userError;

    if (userData.credits < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "You don't have enough credits to view college details",
        },
        { status: 403 }
      );
    }

    // Fetch college data
    const { data, error } = await supabase
      .from("college_cutoffs")
      .select("*")
      .eq("institute", collegeName)
      .eq("academic_year", 2024);

    if (error) throw error;

    if (data && data.length > 0) {
      // Deduct credits
      const { error: updateError } = await supabase
        .from("users")
        .update({ credits: userData.credits - 10 })
        .eq("id", userId);

      if (updateError) throw updateError;

      return NextResponse.json({ success: true, data });
    } else {
      return NextResponse.json(
        { success: false, error: "No data available for this college" },
        { status: 404 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
