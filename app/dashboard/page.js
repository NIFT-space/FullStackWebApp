"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LogoutButton from "../components/LogoutButton";
import Link from "next/link";
import Swal from "sweetalert2";

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [items, setItems] = useState([]);
  const [commentForms, setCommentForms] = useState({});
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("user"); // default role
  const router = useRouter();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Get user info and role from localStorage
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) router.push("/login");
    else {
      setUserName(user.fullName);
      setUserRole(user.role || "user"); // set role
    }
  }, [router]);

  // Fetch items
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const user = localStorage.getItem("user");
      if (!user) {
        console.warn("User ID not found in localStorage");
        return;
      }
      console.log("Fetching items for user:", user);
      
      const res = await fetch(`/api/items?userid=${user}`);
        const data = await res.json();
        setItems(data.items || []);
      } catch (err) {
        console.error("Failed to fetch items:", err);
      }
    };
    fetchItems();
  }, []);

  // Handle comment form changes
  const handleCommentChange = (id, e) => {
    setCommentForms({
      ...commentForms,
      [id]: { ...commentForms[id], [e.target.name]: e.target.value },
    });
  };

  // Add comment
  const handleAddComment = async (e, itemId) => {
    e.preventDefault();
    const { author = "", text = "" } = commentForms[itemId] || {};
    if (!author.trim() || !text.trim()) return;

    const res = await fetch(`/api/items/${itemId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, text }),
    });

    if (res.ok) {
      const updated = await res.json();
      setItems((prev) =>
        prev.map((it) =>
          it._id === itemId ? { ...it, comments: updated.comments } : it
        )
      );
      setCommentForms({ ...commentForms, [itemId]: { author: "", text: "" } });
    }
  };

  // Delete item (admin only)
  const handleDeleteItem = async (itemId) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the item!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      
      const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        setItems(items.filter((item) => item._id !== itemId));
        Swal.fire("Deleted!", "Item has been deleted.", "success");
      } else {
        Swal.fire("Error!", "Failed to delete item.", "error");
      }
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`bg-white shadow-md transition-all duration-300 flex-shrink-0 ${
          sidebarOpen ? "w-64" : "w-16"
        }`}
      >
        <div className="p-4 flex justify-between items-center border-b border-gray-200">
          <span
            className={`text-xl font-bold text-blue-600 ${
              sidebarOpen ? "block" : "hidden"
            }`}
          >
            Bafl Mall
          </span>
          <button
            onClick={toggleSidebar}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            {sidebarOpen ? "⏪" : "⏩"}
          </button>
        </div>

        <nav className="mt-6">
          <ul className="space-y-2">
            <li>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 p-3 hover:bg-blue-50 rounded-md text-gray-700 font-medium"
              >
                🏠 {sidebarOpen && "Home"}
              </Link>
            </li>
            <li>
              <Link
                href="/profile"
                className="flex items-center gap-2 p-3 hover:bg-blue-50 rounded-md text-gray-700 font-medium"
              >
                👤 {sidebarOpen && "Manage Profile"}
              </Link>
            </li>
            <li>
              <div
                className={`flex items-center p-2 justify-${
                  sidebarOpen ? "start" : "center"
                } hover:bg-red-50 rounded-md`}
              >
                <LogoutButton sidebarOpen={sidebarOpen} />
              </div>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome, {userName || "User"}!
            </h1>
            <p className="text-gray-500 mt-1">Here is your dashboard overview</p>
          </div>
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
            onClick={() => router.push("/additems")}
          >
            Add Item
          </button>
        </header>

        {/* Items List */}
        <div className="space-y-6">
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item._id}
                className="bg-white shadow rounded-xl p-6 border border-gray-200"
              >
                <h2 className="text-lg font-semibold text-gray-800">
                  {item.name}
                </h2>
                <p className="text-gray-600">{item.description}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Added on:{" "}
                  {new Date(item.createdAt).toLocaleString("en-US", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>

                {/* Admin delete button */}
                {userRole === "admin" && (
                  <button
                    onClick={() => handleDeleteItem(item._id)}
                    className="text-red-600 hover:text-red-800 mt-2"
                  >
                    Delete Item
                  </button>
                )}

                {/* Comments */}
                <div className="mt-4 border-t pt-3">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">
                    Comments
                  </h3>

                  {item.comments?.length ? (
                    <ul className="space-y-2">
                      {item.comments.map((c, i) => (
                        <li
                          key={i}
                          className="bg-gray-50 p-3 rounded-md border border-gray-200"
                        >
                          <p className="text-sm font-medium text-gray-900">
                            {c.author}
                          </p>
                          <p className="text-sm text-gray-700">{c.text}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(c.createdAt).toLocaleString()}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No comments yet.</p>
                  )}

                  {/* Add Comment Form */}
                  <form
                    onSubmit={(e) => handleAddComment(e, item._id)}
                    className="mt-3 space-y-2"
                  >
                    <input
                      type="text"
                      name="author"
                      placeholder="Your name"
                      value={commentForms[item._id]?.author || ""}
                      onChange={(e) => handleCommentChange(item._id, e)}
                      className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
                    />
                    <textarea
                      name="text"
                      placeholder="Write a comment..."
                      value={commentForms[item._id]?.text || ""}
                      onChange={(e) => handleCommentChange(item._id, e)}
                      rows="2"
                      className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none resize-none"
                    />
                    <button
                      type="submit"
                      className="bg-blue-500 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-600 transition"
                    >
                      Add Comment
                    </button>
                  </form>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500">No items found</p>
          )}
        </div>
      </main>
    </div>
  );
}
