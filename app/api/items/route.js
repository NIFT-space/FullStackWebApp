import dbConnect from "@/lib/mongodb";
import Item from "@/models/Item";
import { authMiddleware } from "@/lib/auth";
import { NextResponse } from "next/server";

// GET /api/items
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
    }

    console.log("✅ Final userid:", userid);

    if (!userid || userid === "undefined") {
      return new Response(JSON.stringify({ error: "Valid userId is required" }), { status: 400 });
    }

    const items = await Item.find({ userId: userid }).sort({ createdAt: -1 });
    return new Response(JSON.stringify({ items }), { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching items:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch items" }), { status: 500 });
  }
}


// POST /api/items
export async function POST(req) {
  await dbConnect();
  try {
    
    
    const body = await req.json();
    const { name, category, price, description, userid } = body;

    if (!name || !category || !price || !description) {
      return new Response(JSON.stringify({ error: "All fields are required" }), { status: 400 });
    }

    const newItem = await Item.create({ name, category, price, description, userId: userid });
    return new Response(JSON.stringify({ item: newItem }), { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Failed to add item" }), { status: 500 });
  }
}
