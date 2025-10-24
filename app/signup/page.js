"use client";
import { useState } from "react";
import Swal from "sweetalert2";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  
  const router = useRouter();
  const handleSubmit = async (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Please wait...",
      text: "Submitting your information",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      Swal.close();

      if (res.ok) {
        Swal.fire({
          title: "Success!",
          text: data.message || "Your account has been created successfully.",
          icon: "success",
          confirmButtonColor: "#3b82f6",
        }).then(() => router.push("/login"));
        setForm({ fullName: "", email: "", password: "" });
      } else {
        Swal.fire({
          title: "Error!",
          text: data.error || "Something went wrong. Please try again.",
          icon: "error",
          confirmButtonColor: "#ef4444",
        });
      }
    } catch (error) {
      Swal.close();
      Swal.fire({
        title: "Network Error!",
        text: "Could not connect to the server. Please try again later.",
        icon: "error",
      });
    }
  };

  return (
    <div className="w-full max-w-md bg-white shadow-md rounded-xl p-8 border border-gray-100">
      <h2 className="text-2xl font-semibold mb-6 text-center text-blue-600">
        Sign Up
      </h2>

      <form onSubmit={handleSubmit}>
        <label className="block mb-3">
          <span className="text-sm text-gray-600">Full Name</span>
          <input
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
            className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
            placeholder="John Doe"
          />
        </label>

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
          Create Account
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="text-blue-600 hover:underline font-medium">
          Log in
        </Link>
      </p>
    </div>
  );
}
