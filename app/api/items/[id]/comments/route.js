import dbConnect from "@/lib/mongodb";
import Item from "@/models/Item";
import { NextResponse } from "next/server";

// ✅ GET comments for a specific item
export async function GET(req, context) {
  const { id } = await context.params; // ✅ Await params
  await dbConnect();

  const item = await Item.findById(id);
  if (!item)
    return NextResponse.json({ error: "Item not found" }, { status: 404 });

  return NextResponse.json(item.comments);
}

// ✅ POST new comment for an item
export async function POST(req, context) {
  const { id } = await context.params; // ✅ Await params
  await dbConnect();

  const { author, text } = await req.json();

  if (!author || !text) {
    return NextResponse.json(
      { error: "Author and text are required" },
      { status: 400 }
    );
  }

  const item = await Item.findById(id);
  if (!item)
    return NextResponse.json({ error: "Item not found" }, { status: 404 });

  item.comments.push({ author, text });
  await item.save();

  return NextResponse.json({
    message: "Comment added successfully",
    comments: item.comments,
  });
}
export async function DELETE(req, { params }) {
  await dbConnect();
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user || user.role !== "admin")
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });

    await Item.findByIdAndDelete(params.id);
    return NextResponse.json({ message: "Item deleted" }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}
