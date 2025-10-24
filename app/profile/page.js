"use client";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [profile, setProfile] = useState({ fullName: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = localStorage.getItem("user");
const res = await fetch(`/api/profile?userid=${user}`);
        
        if (!res.ok) throw new Error("Failed to load profile");
        const data = await res.json();
        setProfile(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
        const user = localStorage.getItem("user");

const res = await fetch(`/api/profile?userid=${user}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });


      const data = await res.json();
      if (res.ok) {
        setMsg("✅ Profile updated successfully!");
        setProfile(data.user);
      } else {
        setMsg("❌ " + data.error);
      }
    } catch (err) {
      console.error(err);
      setMsg("❌ Failed to update profile.");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-md mx-auto bg-white shadow-md p-6 rounded-md mt-10">
      <h2 className="text-2xl font-semibold mb-4 text-center">Your Profile</h2>
      <form onSubmit={handleSave}>
        <label className="block mb-4">
          <span className="text-sm text-gray-600">Full Name</span>
          <input
            name="fullName"
            value={profile.fullName}
            onChange={handleChange}
            className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
          />
        </label>

        <label className="block mb-4">
          <span className="text-sm text-gray-600">Email</span>
          <input
            name="email"
            value={profile.email}
            onChange={handleChange}
            className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
          />
        </label>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition"
        >
          Save Changes
        </button>
      </form>
      {msg && <p className="text-center mt-4 text-gray-700">{msg}</p>}
    </div>
  );
}
