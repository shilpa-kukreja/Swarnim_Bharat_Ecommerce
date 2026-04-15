"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useShopContext } from "../../context/ShopContext";

export default function ProfileSidebar() {
  const { isProfileSidebarOpen, closeProfileSidebar } = useShopContext();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isProfileSidebarOpen) return;

    const run = async () => {
      setError("");
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setUser(null);
          setError("Please login to view your profile.");
          return;
        }

        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/single`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUser(res.data);
      } catch (e) {
        setUser(null);
        setError("Could not load profile.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [isProfileSidebarOpen]);

  const addresses = Array.isArray(user?.addresses) ? user.addresses : [];

  return (
    <aside
      className={`fixed top-0 right-0 z-50 h-full w-[420px] max-w-[95vw] bg-white shadow-xl transform transition-transform duration-200 ${
        isProfileSidebarOpen ? "translate-x-0" : "translate-x-full"
      } ${isProfileSidebarOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!isProfileSidebarOpen}
    >
      <div className="h-full flex flex-col">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">My Profile</h2>
          <button
            onClick={closeProfileSidebar}
            className="text-gray-600 hover:text-gray-900 rounded-full px-2 py-1"
            type="button"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5">
          {loading && <div className="text-gray-600">Loading...</div>}

          {!loading && error && (
            <div className="border rounded-lg p-4 bg-red-50 text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && user && (
            <div className="space-y-5">
              <div className="border rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Account Details
                </h3>
                <div className="grid gap-3 text-sm">
                  <div>
                    <p className="text-gray-500">Email</p>
                    <p className="font-medium text-gray-900">{user?.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Mobile</p>
                    <p className="font-medium text-gray-900">{user?.mobile}</p>
                  </div>
                </div>
              </div>

              <div className="border rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Saved Addresses
                </h3>

                {addresses.length === 0 ? (
                  <p className="text-gray-500 text-sm">No address found</p>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <div
                        key={addr?._id ?? `${addr?.fullName ?? "addr"}`}
                        className={`border rounded-lg p-3 relative ${
                          addr?.isDefault
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200"
                        }`}
                      >
                        {addr?.isDefault && (
                          <span className="absolute top-2 right-2 text-xs bg-green-600 text-white px-2 py-1 rounded">
                            Default
                          </span>
                        )}

                        <p className="font-semibold text-gray-900">
                          {addr?.fullName}
                        </p>
                        <p className="text-sm text-gray-600">
                          {addr?.address1}
                          {addr?.address2 ? `, ${addr.address2}` : ""}
                        </p>
                        <p className="text-sm text-gray-600">
                          {addr?.city}, {addr?.state} - {addr?.postalCode}
                        </p>
                        {addr?.landmark && (
                          <p className="text-xs text-gray-500 mt-1">
                            Landmark: {addr.landmark}
                          </p>
                        )}
                        {addr?.phone && (
                          <p className="text-sm mt-2">📞 {addr.phone}</p>
                        )}
                        {addr?.addresstype && (
                          <p className="text-xs text-gray-500 mt-1">
                            Type: {addr.addresstype}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

