"use client";
import { useEffect,useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";

export default function AddItemPage() {
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    description: "",
    userid: "",
  });

  const router = useRouter();

  useEffect(() => {
      const user = JSON.parse(localStorage.getItem("user"));
      form.userid = user ? user.id : "";
      if (!user) router.push("/login");
    }, [router]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Adding Item...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      Swal.close();

      if (res.ok) {
        Swal.fire({
          title: "Success!",
          text: "Item added successfully",
          icon: "success",
          confirmButtonColor: "#3b82f6",
        });
        router.push("/dashboard"); // redirect back to dashboard
      } else {
        Swal.fire({
          title: "Error!",
          text: data.error || "Something went wrong",
          icon: "error",
          confirmButtonColor: "#ef4444",
        });
      }
    } catch (error) {
      Swal.close();
      Swal.fire({
        title: "Network Error!",
        text: "Could not connect to the server.",
        icon: "error",
      });
    }
  };

  return (
    
      <div className="w-full max-w-md bg-white shadow-md rounded-xl p-8 border border-gray-100">
        <h2 className="text-2xl font-semibold mb-6 text-center text-blue-600">
          Add New Item
        </h2>

        <form onSubmit={handleSubmit}>
          <label className="block mb-3">
            <span className="text-sm text-gray-600">Item Name</span>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
              placeholder="Laptop"
            />
          </label>

          <label className="block mb-3">
            <span className="text-sm text-gray-600">Category</span>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
              placeholder="Electronics"
            />
          </label>

          <label className="block mb-3">
            <span className="text-sm text-gray-600">Price</span>
            <input
              name="price"
              value={form.price}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring-1 focus:ring-blue-300 outline-none"
              placeholder="$1200"
            />
          </label>

          <label className="block mb-4">
            <span className="text-sm text-gray-700 font-medium">Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows="4"
              className="
                mt-1 w-full rounded-md border border-gray-300 
                p-3 text-gray-800 
                placeholder-gray-400 
                focus:border-blue-400 focus:ring-1 focus:ring-blue-300 
                outline-none resize-none
              "
              placeholder="Enter a brief description..."
            />
          </label>

          
          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md transition font-medium shadow-sm"
          >
            Add Item
          </button>
        </form>
      </div>
  );
}
