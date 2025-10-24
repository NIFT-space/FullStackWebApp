import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

// 🔹 GET profile (using userid from query params)
export async function GET(req) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    let userid = searchParams.get("userid") || searchParams.get("user");

    try {
      const parsed = JSON.parse(userid);
      if (parsed && (parsed._id || parsed.id)) {
        userid = parsed._id || parsed.id;
      }
    } catch {
      // ignore JSON parse errors
    }

    console.log("✅ Final userid (Profile GET):", userid);

    if (!userid || userid === "undefined") {
      return new Response(JSON.stringify({ error: "Valid userId is required" }), { status: 400 });
    }

    const user = await User.findById(userid).select("fullName email");

    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(user), { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching profile:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch profile" }), { status: 500 });
  }
}

// 🔹 UPDATE profile
export async function PUT(req) {
  await dbConnect();

  try {
    console.log("✅ PUT request received for profile update");
    console.log("✅ Request URL:", req.url);
    const { searchParams } = new URL(req.url);
    let userid = searchParams.get("userid") || searchParams.get("user");

    try {
      const parsed = JSON.parse(userid);
      if (parsed && (parsed._id || parsed.id)) {
        userid = parsed._id || parsed.id;
      }
    } catch {
      // ignore JSON parse errors
    }

    console.log("✅ Final userid (Profile PUT):", userid);

    if (!userid || userid === "undefined") {
      return new Response(JSON.stringify({ error: "Valid userId is required" }), { status: 400 });
    }

    const { fullName, email } = await req.json();

    if (!fullName || !email) {
      return new Response(JSON.stringify({ error: "Both name and email are required" }), { status: 400 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userid,
      { fullName, email },
      { new: true }
    ).select("fullName email");

    if (!updatedUser) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    return new Response(
      JSON.stringify({ message: "Profile updated successfully", user: updatedUser }),
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ Error updating profile:", error);
    return new Response(JSON.stringify({ error: "Failed to update profile" }), { status: 500 });
  }
}
