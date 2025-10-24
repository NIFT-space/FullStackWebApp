"use client";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const router = useRouter();

  // Redirect if user is already logged in
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) router.push("/dashboard");
  }, [router]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Logging in...",
      text: "Please wait while we verify your credentials.",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      Swal.close();

      if (res.ok) {
        // Save user info + role to localStorage
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: data.user.id,
            fullName: data.user.fullName,
            email: data.user.email,
            role: data.user.role || "user", // default role
          })
        );

        Swal.fire({
          title: "Welcome back!",
          text: "You have logged in successfully.",
          icon: "success",
          confirmButtonColor: "#3b82f6",
        }).then(() => router.push("/dashboard"));
      } else {
        Swal.fire({
          title: "Login Failed!",
          text: data.error || "Invalid email or password.",
          icon: "error",
          confirmButtonColor: "#ef4444",
        });
      }
    } catch (error) {
      Swal.close();
      Swal.fire({
        title: "Network Error!",
        text: "Unable to reach the server. Try again later.",
        icon: "error",
      });
    }
  };

  return (
    <div className="w-full max-w-md bg-white shadow-md rounded-xl p-8 border border-gray-100">
      <h2 className="text-2xl font-semibold mb-6 text-center text-blue-600">
        Log In
      </h2>

      <form onSubmit={handleSubmit}>
        <label className="block mb-3">
          <span className="text-sm text-gray-600">Email</span>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
            placeholder="you@example.com"
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-gray-600">Password</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
            placeholder="••••••••"
          />
        </label>

        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md transition font-medium shadow-sm"
        >
          Log In
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        Don’t have an account?{" "}
        <Link
          href="/signup"
          className="text-blue-600 hover:underline font-medium"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
