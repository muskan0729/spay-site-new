import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import illustration from "../assets/images/login.png";
import { usePost } from "../hooks/usePost";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    remember: true,
  });

  const [errors, setErrors] = useState({});

  const {
    loading,
    error: apiError,
    post: loginUser,
    reset,
  } = usePost("/login");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    if (apiError) {
      reset();
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = "Email or Mobile is required";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      emailormobile: formData.username,
      password: formData.password,
      remember: formData.remember,
    };

    const response = await loginUser(payload);

    if (response.success) {
      const token = response.data?.token || response.data?.access_token || response.data?.data?.token;
      const user = response.data?.user || response.data?.data?.user || response.data?.data;

      // Update AuthContext
      login(user, token);

      // Role Based Redirect
      if (user.role === "admin" || user.role === "director" || user.role === "owner" || user.role === "business_head" || user.role === "hr") {
        navigate("/admin"); 
      } else if (user.role === "employee") {
        navigate("/admin/my-tasks");
      } else {
        navigate("/"); 
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-50 flex items-center justify-center p-6">
      <div className="bg-white/90 backdrop-blur-md w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-white/40">
        
        {/* Left Side - Illustration */}
        <div className="hidden lg:flex bg-gradient-to-br from-indigo-100 to-slate-100 items-center justify-center p-12">
          <img 
            src={illustration} 
            alt="Login Illustration" 
            className="w-full max-w-md animate-[float_6s_ease-in-out_infinite]" 
          />
        </div>

        {/* Right Side - Form */}
        <div className="p-10 sm:p-14 flex flex-col justify-center">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Welcome Back</h1>
            <p className="text-slate-500 font-medium">Log in to manage your Spay account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Username */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Username / Email</label>
              <input
                type="text"
                name="username"
                placeholder="Enter your email or mobile"
                value={formData.username}
                onChange={handleChange}
                className={`w-full px-4 py-3.5 rounded-xl border-2 transition-all outline-none bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/20 ${
                  errors.username ? "border-red-400 bg-red-50" : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.username && <span className="text-red-500 text-sm mt-1 block font-medium">{errors.username}</span>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-3.5 rounded-xl border-2 transition-all outline-none bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/20 ${
                  errors.password ? "border-red-400 bg-red-50" : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.password && <span className="text-red-500 text-sm mt-1 block font-medium">{errors.password}</span>}
            </div>

            {/* Options */}
            <div className="flex items-center justify-between text-sm font-medium text-slate-600 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-blue-600 hover:text-blue-800 hover:underline transition">
                Forgot Password?
              </Link>
            </div>

            {/* API Validation Errors */}
            {apiError?.type === "validation" && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm font-medium">
                {Object.values(apiError.errors).map((messages, i) => (
                  <div key={i}>{messages[0]}</div>
                ))}
              </div>
            )}
            {apiError?.type !== "validation" && apiError?.message && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm font-medium">
                {apiError.message}
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Signing in...
                </span>
              ) : "Sign In"}
            </button>

            <div className="text-center mt-6 text-slate-500 font-medium">
              Don't have an account?{" "}
              <Link to="/sign-up" className="text-blue-600 font-bold hover:underline transition">
                Create one now
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;