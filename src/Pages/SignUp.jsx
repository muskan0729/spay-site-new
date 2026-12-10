import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { usePost } from "../hooks/usePost";
import { toast } from "react-toastify";

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    businessName: "",
    businessType: "",
    password: "",
    confirmPassword: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [focusedField, setFocusedField] = useState(null);

  const { 
    loading: isLoading, 
    error: apiError, 
    post: registerUser,
    reset: resetApiState 
  } = usePost('/register');

  const businessTypes = [
    "Retail", "E-commerce", "Restaurant & Food", "Healthcare & Wellness",
    "Education & Training", "Professional Services", "Technology & IT",
    "Manufacturing", "Real Estate", "Travel & Hospitality", "Entertainment",
    "Non-Profit", "Other",
  ];

  const handleChange = (e) => {
    let { name, value } = e.target;
    
    // Auto-lowercase email to prevent Laravel validation error
    if (name === "email") value = value.toLowerCase();

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "password") {
      calculatePasswordStrength(value);
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    
    if (apiError) {
      resetApiState();
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFocusedField(null);
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    setPasswordStrength(strength);
  };

  const getStrengthColor = () => {
    if (passwordStrength < 25) return "bg-red-400";
    if (passwordStrength < 50) return "bg-orange-400";
    if (passwordStrength < 75) return "bg-yellow-400";
    return "bg-emerald-400";
  };

  const getStrengthText = () => {
    if (passwordStrength < 25) return "Weak";
    if (passwordStrength < 50) return "Fair";
    if (passwordStrength < 75) return "Good";
    return "Strong";
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Full name is required";
    else if (formData.name.trim().length < 2) newErrors.name = "Name must be at least 2 characters";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) newErrors.email = "Email address is required";
    else if (!emailRegex.test(formData.email)) newErrors.email = "Please enter a valid email address";

    const mobileRegex = /^[6-9]\d{9}$/;
    if (!formData.mobile) newErrors.mobile = "Mobile number is required";
    else if (!mobileRegex.test(formData.mobile)) newErrors.mobile = "Please enter a valid 10-digit Indian mobile number";

    if (!formData.businessName.trim()) newErrors.businessName = "Business name is required";
    if (!formData.businessType) newErrors.businessType = "Please select your business type";
    if (!formData.address.trim()) newErrors.address = "Business description/address is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    if (!formData.state.trim()) newErrors.state = "State is required";
    if (!formData.pincode.trim()) newErrors.pincode = "Pincode is required";
    else if (!/^\d{6}$/.test(formData.pincode)) newErrors.pincode = "Please enter a valid 6-digit pincode";

    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    else if (!/(?=.*[a-z])/.test(formData.password)) newErrors.password = "Password must contain at least one lowercase letter";
    else if (!/(?=.*[A-Z])/.test(formData.password)) newErrors.password = "Password must contain at least one uppercase letter";
    else if (!/(?=.*\d)/.test(formData.password)) newErrors.password = "Password must contain at least one number";

    if (!formData.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const allFields = Object.keys(formData).reduce((acc, field) => {
      acc[field] = true;
      return acc;
    }, {});
    setTouched(allFields);

    if (validateForm()) {
      const apiData = {
        name: formData.name,
        email: formData.email.toLowerCase(),
        password: formData.password,
        password_confirmation: formData.confirmPassword,
        phone: formData.mobile,
        company_name: formData.businessName,
        business_type: formData.businessType,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
      };
      
      const response = await registerUser(apiData);
      
      if (response.success) {
        toast.success("Account created successfully!");
        if (response.data?.token) {
          localStorage.setItem('authToken', response.data.token);
        }
        if (response.data?.user) {
          localStorage.setItem('userData', JSON.stringify(response.data.user));
        }
        navigate("/integration");
      } else {
        toast.error(response.error?.message || "Registration failed. Please check the form.");
      }
    } else {
      toast.warning("Please fix the validation errors before submitting.");
    }
  };

  const getFieldError = (field) => {
    if (apiError && apiError.type === 'validation' && apiError.errors) {
      return apiError.errors[field]?.[0];
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:py-12 lg:py-16 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, #e0e7ff 1px, transparent 1px),
                            linear-gradient(to bottom, #e0e7ff 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          opacity: 0.2
        }}></div>
        
        <div className="absolute top-20 -left-20 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="absolute bottom-20 -right-20 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Create your account
          </h1>
        
          <div className="flex justify-center gap-2 mt-6">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  step === 1 ? 'w-12 bg-blue-600' : 'w-1.5 bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name <span className="text-blue-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onFocus={() => setFocusedField('name')}
                onBlur={() => handleBlur('name')}
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                  (touched.name && errors.name) || getFieldError('name')
                    ? "border-red-300 bg-red-50 focus:border-red-400"
                    : focusedField === 'name'
                    ? "border-blue-400 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                placeholder="John Doe"
              />
              {(touched.name && errors.name) && <p className="mt-1.5 text-sm text-red-500">{errors.name}</p>}
              {getFieldError('name') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('name')}</p>}
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email Address <span className="text-blue-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onFocus={() => setFocusedField('email')}
                onBlur={() => handleBlur('email')}
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                  (touched.email && errors.email) || getFieldError('email')
                    ? "border-red-300 bg-red-50 focus:border-red-400"
                    : focusedField === 'email'
                    ? "border-blue-400 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                placeholder="john@company.com"
              />
              {(touched.email && errors.email) && <p className="mt-1.5 text-sm text-red-500">{errors.email}</p>}
              {getFieldError('email') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('email')}</p>}
            </div>

            {/* Mobile Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Mobile Number <span className="text-blue-500">*</span>
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-gray-200 bg-gray-50 text-gray-600 text-sm">
                  +91
                </span>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('mobile')}
                  onBlur={() => handleBlur('mobile')}
                  maxLength="10"
                  className={`flex-1 w-full px-4 py-3 rounded-r-lg border transition-all duration-200 ${
                    (touched.mobile && errors.mobile) || getFieldError('phone')
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : focusedField === 'mobile'
                      ? "border-blue-400 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                  placeholder="98765 43210"
                />
              </div>
              {(touched.mobile && errors.mobile) && <p className="mt-1.5 text-sm text-red-500">{errors.mobile}</p>}
              {getFieldError('phone') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('phone')}</p>}
            </div>

            {/* Business Name Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Business Name <span className="text-blue-500">*</span>
              </label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                onFocus={() => setFocusedField('businessName')}
                onBlur={() => handleBlur('businessName')}
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                  (touched.businessName && errors.businessName) || getFieldError('company_name')
                    ? "border-red-300 bg-red-50 focus:border-red-400"
                    : focusedField === 'businessName'
                    ? "border-blue-400 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                placeholder="Your Business Name"
              />
              {(touched.businessName && errors.businessName) && <p className="mt-1.5 text-sm text-red-500">{errors.businessName}</p>}
              {getFieldError('company_name') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('company_name')}</p>}
            </div>

            {/* Business Type Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Business Type <span className="text-blue-500">*</span>
              </label>
              <select
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
                onFocus={() => setFocusedField('businessType')}
                onBlur={() => handleBlur('businessType')}
                className={`w-full px-4 py-3 rounded-lg border appearance-none cursor-pointer transition-all duration-200 bg-white ${
                  (touched.businessType && errors.businessType) || getFieldError('business_type')
                    ? "border-red-300 bg-red-50 focus:border-red-400"
                    : focusedField === 'businessType'
                    ? "border-blue-400 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-blue-100`}
              >
                <option value="">Select your business type</option>
                {businessTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              {(touched.businessType && errors.businessType) && <p className="mt-1.5 text-sm text-red-500">{errors.businessType}</p>}
              {getFieldError('business_type') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('business_type')}</p>}
            </div>

            {/* Business Description Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Business Description <span className="text-blue-500">*</span>
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                onFocus={() => setFocusedField('address')}
                onBlur={() => handleBlur('address')}
                rows="2"
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                  (touched.address && errors.address) || getFieldError('address')
                    ? "border-red-300 bg-red-50 focus:border-red-400"
                    : focusedField === 'address'
                    ? "border-blue-400 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                placeholder="Enter your business description"
              />
              {(touched.address && errors.address) && <p className="mt-1.5 text-sm text-red-500">{errors.address}</p>}
              {getFieldError('address') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('address')}</p>}
            </div>

            {/* City, State, Pincode Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  City <span className="text-blue-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('city')}
                  onBlur={() => handleBlur('city')}
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                    (touched.city && errors.city) || getFieldError('city')
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : focusedField === 'city'
                      ? "border-blue-400 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                  placeholder="City"
                />
                {(touched.city && errors.city) && <p className="mt-1.5 text-sm text-red-500">{errors.city}</p>}
                {getFieldError('city') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('city')}</p>}
              </div>

              {/* State */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  State <span className="text-blue-500">*</span>
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('state')}
                  onBlur={() => handleBlur('state')}
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                    (touched.state && errors.state) || getFieldError('state')
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : focusedField === 'state'
                      ? "border-blue-400 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                  placeholder="State"
                />
                {(touched.state && errors.state) && <p className="mt-1.5 text-sm text-red-500">{errors.state}</p>}
                {getFieldError('state') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('state')}</p>}
              </div>

              {/* Pincode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Pincode <span className="text-blue-500">*</span>
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('pincode')}
                  onBlur={() => handleBlur('pincode')}
                  maxLength="6"
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                    (touched.pincode && errors.pincode) || getFieldError('pincode')
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : focusedField === 'pincode'
                      ? "border-blue-400 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                  placeholder="6-digit pincode"
                />
                {(touched.pincode && errors.pincode) && <p className="mt-1.5 text-sm text-red-500">{errors.pincode}</p>}
                {getFieldError('pincode') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('pincode')}</p>}
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Password <span className="text-blue-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => handleBlur('password')}
                  className={`w-full pl-4 pr-10 py-3 rounded-lg border transition-all duration-200 ${
                    (touched.password && errors.password) || getFieldError('password')
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : focusedField === 'password'
                      ? "border-blue-400 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-sm font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full ${getStrengthColor()} transition-all duration-500 rounded-full`} style={{ width: `${passwordStrength}%` }}></div>
                    </div>
                    <span className="text-xs font-medium text-gray-600">{getStrengthText()}</span>
                  </div>
                </div>
              )}
              
              {(touched.password && errors.password) && <p className="mt-1.5 text-sm text-red-500">{errors.password}</p>}
              {getFieldError('password') && <p className="mt-1.5 text-sm text-red-500">{getFieldError('password')}</p>}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Confirm Password <span className="text-blue-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => handleBlur('confirmPassword')}
                  className={`w-full pl-4 pr-10 py-3 rounded-lg border transition-all duration-200 ${
                    (touched.confirmPassword && errors.confirmPassword)
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : focusedField === 'confirmPassword'
                      ? "border-blue-400 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-100`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-sm font-medium"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
              {(touched.confirmPassword && errors.confirmPassword) && <p className="mt-1.5 text-sm text-red-500">{errors.confirmPassword}</p>}
              
              {/* Password Match Indicator */}
              {formData.password && formData.confirmPassword && (
                <p className={`mt-1.5 text-xs ${formData.password === formData.confirmPassword ? 'text-emerald-600' : 'text-red-500'}`}>
                  {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                </p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start pt-2">
              <input type="checkbox" id="terms" className="mt-1 w-4 h-4 border-2 border-gray-300 rounded text-blue-600 focus:ring-blue-200" required />
              <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                I agree to the <a href="/terms" className="text-blue-600 font-medium hover:text-blue-700">Terms of Service</a> and <a href="/privacy" className="text-blue-600 font-medium hover:text-blue-700">Privacy Policy</a>
              </label>
            </div>

            {/* API Error Message */}
            {apiError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm font-medium text-red-600">
                  {apiError.message || "An error occurred during registration."}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 mt-4"
            >
              {isLoading ? "Creating account..." : "Sign Up"}
            </button>
          </form>
          <div className="mt-6 text-center border-t pt-4">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700 hover:underline transition-colors duration-200">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;