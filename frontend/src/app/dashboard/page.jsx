"use client";

import {
  Suspense,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const PHOTO_ACCEPT = "image/jpeg,image/jpg,image/png,image/gif,image/webp";

function profileImgUrl(profileImg) {
  if (!profileImg) return null;
  const base = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") || "";
  const rel = String(profileImg).replace(/^\//, "").replace(/\\/g, "/");
  return `${base}/${rel}`;
}

function getDisplayFullName(user) {
  if (!user) return "";
  const trimmed = user.fullName?.trim();
  if (trimmed) return trimmed;
  const defaultAddr =
    user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
  return defaultAddr?.fullName?.trim() || "";
}

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);
  const [pendingPhotoFile, setPendingPhotoFile] = useState(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
  });

  const isEditing = searchParams.get("edit") === "1";

  const clearPendingPhoto = useCallback(() => {
    setPendingPhotoFile(null);
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please login to view your profile.");
        return;
      }
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/single`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const u = res.data;
      setUser(u);
      setForm({
        fullName: getDisplayFullName(u),
        email: u.email || "",
        mobile: u.mobile || "",
      });
    } catch {
      setError("Could not load profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const enterEditMode = () => {
    router.push("/dashboard?edit=1");
  };

  const exitEditMode = () => {
    clearPendingPhoto();
    router.replace("/dashboard");
    if (user) {
      setForm({
        fullName: getDisplayFullName(user),
        email: user.email || "",
        mobile: user.mobile || "",
      });
    }
  };

  const openPhotoPicker = () => {
    if (!isEditing) return;
    fileInputRef.current?.click();
  };

  const handlePhotoSelected = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, GIF, or WebP).");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("Image must be 2MB or smaller.");
      return;
    }

    setError("");
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setPendingPhotoFile(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please login to save.");
        return;
      }
      const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/update`;
      const authHeader = { Authorization: `Bearer ${token}` };

      let res;
      if (pendingPhotoFile) {
        const fd = new FormData();
        fd.append("fullName", form.fullName.trim());
        fd.append("email", form.email.trim());
        fd.append("mobile", form.mobile.trim());
        fd.append("profileImg", pendingPhotoFile);
        res = await axios.put(url, fd, { headers: authHeader });
      } else {
        res = await axios.put(
          url,
          {
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            mobile: form.mobile.trim(),
          },
          {
            headers: {
              ...authHeader,
              "Content-Type": "application/json",
            },
          },
        );
      }

      const updated = res.data.user;
      clearPendingPhoto();
      setUser(updated);
      setForm({
        fullName: getDisplayFullName(updated),
        email: updated.email || "",
        mobile: updated.mobile || "",
      });
      router.replace("/dashboard");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Could not update profile.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const welcomeName = user ? getDisplayFullName(user) || "there" : "";

  return (
    <>
      <Navbar />
      <div className="bg-slate-100 pt-30 px-4 md:px-6">
        <div className="max-w-6xl mx-auto rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 md:p-8 shadow-[0_24px_50px_rgba(15,23,42,0.25)]">
          <div className="flex flex-col gap-3">
            <h1 className="text-2xl md:text-4xl font-semibold tracking-tight">
              Welcome back{welcomeName ? `, ${welcomeName}` : ""}
            </h1>
            <p className="text-sm md:text-base text-slate-200 max-w-2xl">
              Manage your account information and track your orders
            </p>
            <div className="flex items-center gap-2 text-xs md:text-sm text-green-200 font-medium">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Account dashboard active
            </div>
          </div>
        </div>
      </div>

      <div className="pb-30 bg-slate-100 px-4 md:px-6 pt-6">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-[0_20px_40px_rgba(15,23,42,0.12)] border border-slate-200 p-5 md:p-8">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
            <h1 className="text-xl md:text-2xl font-semibold text-slate-900 flex items-center">
              Profile Information
              {isEditing && (
                <span className="ml-3 text-xs md:text-sm font-medium text-green-700 bg-green-100 border border-green-200 rounded-full px-3 py-1">
                  Editing mode
                </span>
              )}
            </h1>

            <div className="flex items-center gap-2">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={enterEditMode}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 transition-colors"
                >
                  <span>✏️</span>
                  Edit Profile
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={exitEditMode}
                    disabled={saving}
                    className="border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </>
              )}
            </div>
          </div>

          {loading && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-600 text-sm">
              Loading profile details...
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-xl mb-4 text-sm">
              {error}
            </div>
          )}

          {!loading && user && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="flex flex-col items-center md:items-start w-full md:col-span-4 lg:col-span-3">
                <div className="w-40 h-40 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-5xl overflow-hidden ring-4 ring-white shadow-lg border border-slate-200">
                  {photoPreview || profileImgUrl(user.profileImg) ? (
                    <img
                      src={photoPreview || profileImgUrl(user.profileImg)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    "👤"
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={PHOTO_ACCEPT}
                  className="hidden"
                  onChange={handlePhotoSelected}
                />

                <button
                  type="button"
                  onClick={openPhotoPicker}
                  disabled={!isEditing}
                  className="mt-4 border border-green-600 text-green-700 px-4 py-2 rounded-lg text-sm hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  📷 Change Photo
                </button>

                <p className="text-xs text-slate-500 mt-2 text-center md:text-left">
                  JPG, PNG, GIF or WebP. Max size of 2MB.
                </p>
              </div>

              <div className="w-full md:col-span-8 lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-sm font-medium text-slate-700">Full Name</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fullName: e.target.value }))
                    }
                    disabled={!isEditing}
                    className={`w-full mt-1 px-4 py-3 rounded-xl border text-slate-900 transition ${
                      isEditing
                        ? "border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
                        : "border-slate-200 bg-slate-100"
                    }`}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    disabled={!isEditing}
                    className={`w-full mt-1 px-4 py-3 rounded-xl border text-slate-900 transition ${
                      isEditing
                        ? "border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
                        : "border-slate-200 bg-slate-100"
                    }`}
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Mobile Number</label>
                  <input
                    type="text"
                    value={form.mobile}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, mobile: e.target.value }))
                    }
                    disabled={!isEditing}
                    className={`w-full mt-1 px-4 py-3 rounded-xl border text-slate-900 transition ${
                      isEditing
                        ? "border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
                        : "border-slate-200 bg-slate-100"
                    }`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100 pt-30 px-6">Loading...</div>}>
      <ProfileContent />
    </Suspense>
  );
}
