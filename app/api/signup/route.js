import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { authMiddleware } from "@/lib/auth"; 

export async function POST(req) {
  try {
    const { fullName, email, password } = await req.json();

    await dbConnect();

    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return Response.json({ error: "Email already registered" }, { status: 400 });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await User.create({
      fullName,
      email,
      password: hashed,
    });

    return Response.json({ message: "User registered successfully", user: newUser }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
