import jwt from "jsonwebtoken";
import User from "@/models/User";
import dbConnect from "@/lib/mongodb";

const JWT_SECRET = process.env.JWT_SECRET;

export async function authMiddleware(req) {
  try {
    await dbConnect();

    // Extract token from Authorization header
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return null;

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    return user || null;
  } catch (err) {
    console.error("Auth failed:", err);
    return null;
  }
}
