"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton({ sidebarOpen = true }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <button
      onClick={handleLogout}
      className={`
        flex items-center justify-center 
        rounded-md transition 
        bg-red-500 text-white font-medium
        hover:bg-red-600
        ${sidebarOpen ? "px-4 py-2" : "p-2 w-10 h-10"}
      `}
    >
      🔓
      {sidebarOpen && <span className="ml-2">Logout</span>}
    </button>
  );
}
