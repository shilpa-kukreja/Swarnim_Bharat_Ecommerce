"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function LoginPage() {
  const router = useRouter();

  const [currentState, setCurrentState] = useState("Login");
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

const [intendedPath, setIntendedPath] = useState("/");

useEffect(() => {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    if (redirect) setIntendedPath(redirect);
  }
}, []);

  // ✅ Load remembered email (only for login mode)
  useEffect(() => {
    if (!isForgotPassword) {
      const savedEmail = localStorage.getItem("rememberEmail");
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    }
  }, [isForgotPassword]);

  // ✅ Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 🔹 FORGOT PASSWORD FLOW
      if (isForgotPassword) {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/forgot-password`,
          { email }
        );

        alert(data.message);
        setIsForgotPassword(false);
        setEmail("");
        return;
      }

      // 🔹 SIGNUP VALIDATION
      if (currentState === "Sign up" && password !== confirmPassword) {
        alert("Passwords do not match");
        return;
      }

      const url =
        currentState === "Login"
          ? "/api/auth/login"
          : "/api/auth/register";

      const payload =
        currentState === "Login"
          ? { email, password }
          : { email, mobile, password };

      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${url}`,
        payload
      );

     

      localStorage.setItem("token", data.token);
      // localStorage.setItem("userData",JSON.stringify(res.data));

      // ✅ Remember Me
      if (rememberMe) {
        localStorage.setItem("rememberEmail", email);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      alert(
        currentState === "Login"
          ? "Login successful"
          : "Registration successful"
      );

      router.push(intendedPath);
    } catch (error) {
      alert(error?.response?.data?.message || "Something went wrong");
    }
  };

  // ✅ Redirect if logged in
  useEffect(() => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/");
    }
  }
}, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6">
      <div className="flex w-full max-w-4xl overflow-hidden rounded-lg bg-white shadow-lg">

        {/* LEFT IMAGE */}
        <div className="hidden md:flex md:w-1/2 bg-gray-200">
          <img
            src={
              currentState === "Login"
                ? "/loginsignup/login.jpeg"
                : "/loginsignup/signup.jpeg"
            }
            alt="Illustration"
            className="w-full h-full object-cover"
          />
        </div>

        {/* RIGHT FORM */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
          <img src={"/navbar/image.png"} alt="Logo" className="w-14 mx-auto" />

          <h2 className="text-xl font-bold text-center mt-5">
            {isForgotPassword
              ? "Reset Your Password"
              : "Your Wellness Journey Continues Here"}
          </h2>

          <p className="text-center text-gray-500">
            {isForgotPassword
              ? "Enter your email to receive a reset link."
              : currentState === "Login"
              ? "Login to explore holistic skincare & mindful indulgence."
              : "Signup to explore holistic skincare & mindful indulgence."}
          </p>

          {/* OR divider */}
          {!isForgotPassword && (
            <div className="flex items-center my-5">
              <hr className="w-full border-gray-300" />
              <span className="px-3 text-gray-500">OR</span>
              <hr className="w-full border-gray-300" />
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* EMAIL */}
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-gray-700"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {/* MOBILE */}
            {!isForgotPassword && currentState === "Sign up" && (
              <input
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                type="tel"
                placeholder="Mobile Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
            )}

            {/* PASSWORD */}
            {!isForgotPassword && (
              <div className="relative">
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-3 right-3 cursor-pointer"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            )}

            {/* CONFIRM PASSWORD */}
            {!isForgotPassword && currentState === "Sign up" && (
              <div className="relative">
                <input
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <span
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute top-3 right-3 cursor-pointer"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            )}

            {/* REMEMBER + FORGOT */}
            {!isForgotPassword && currentState === "Login" && (
              <div className="flex justify-between items-center">
                <label className="flex items-center text-gray-600">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(true);
                    setEmail("");
                  }}
                  className="text-blue-500 text-sm"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="w-full mt-6 bg-[#743B32] text-white py-2 rounded-lg text-lg font-semibold hover:bg-[#5a2a25]"
            >
              {isForgotPassword
                ? "Send Reset Link"
                : currentState === "Login"
                ? "Login"
                : "Sign up"}
            </button>
          </form>

          {/* BACK TO LOGIN */}
          {isForgotPassword && (
            <p className="text-center text-gray-600 mt-4">
              Remember your password?{" "}
              <button
                onClick={() => setIsForgotPassword(false)}
                className="text-blue-500 font-medium"
              >
                Back to Login
              </button>
            </p>
          )}

          {/* TOGGLE LOGIN/SIGNUP */}
          {!isForgotPassword && (
            <p className="text-center text-gray-600 mt-4">
              {currentState === "Login" ? (
                <>
                  Not a member?{" "}
                  <button
                    onClick={() => setCurrentState("Sign up")}
                    className="text-blue-500 font-medium"
                  >
                    Register
                  </button>
                </>
              ) : (
                <>
                  Already a member?{" "}
                  <button
                    onClick={() => setCurrentState("Login")}
                    className="text-blue-500 font-medium"
                  >
                    Login
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}