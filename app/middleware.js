import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function middleware(req) {
  const token = req.cookies.get("token")?.value;
  const { pathname } = req.nextUrl;

  // Allow public API routes
  if (pathname.startsWith("/api")) return NextResponse.next();

  // Redirect logged-in users away from login/signup
  if ((pathname === "/login" || pathname === "/signup") && token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return NextResponse.redirect(new URL("/dashboard", req.url));
    } catch {
      return NextResponse.next();
    }
  }

  // Protect dashboard or other protected paths
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/protected")) {
    if (!token) return NextResponse.redirect(new URL("/login", req.url));
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return NextResponse.next(); // valid token, allow
    } catch {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

// Apply middleware to relevant paths
export const config = {
  matcher: ["/login", "/signup", "/dashboard/:path*", "/protected/:path*"],
};
