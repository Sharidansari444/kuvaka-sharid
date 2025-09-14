import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  sendOtpStart,
  sendOtpSuccess,
  sendOtpFailure,
} from "../../features/auth/authSlice";

// Form validation schema
const loginSchema = z.object({
  phoneNumber: z.string().min(4, "Phone number is required").max(15),
  countryCode: z.string().min(1, "Country code is required"),
});

const Login = () => {
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { otpSent } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phoneNumber: "",
      countryCode: "+1",
    },
  });

  // Use mock country data instead of API call
  useEffect(() => {
    setIsLoading(true);
    const mockCountries = [
      { name: "India", dialCode: "+91" },
      { name: "United States", dialCode: "+1" },
      { name: "United Kingdom", dialCode: "+44" },
      { name: "Canada", dialCode: "+1" },
      { name: "Australia", dialCode: "+61" },
    ];
    setCountries(mockCountries);
    setIsLoading(false);
  }, []);

  // Handle form submission
  const onSubmit = (data) => {
    dispatch(sendOtpStart());
    const loadingToast = toast.loading("Sending OTP...");

    setTimeout(() => {
      try {
        localStorage.setItem(
          "phoneVerification",
          JSON.stringify({
            phoneNumber: data.phoneNumber,
            countryCode: data.countryCode,
            otp: "123456",
          })
        );
        dispatch(sendOtpSuccess());
        toast.dismiss(loadingToast);
        toast.success("OTP sent successfully!");
        navigate("/verify-otp");
      } catch (error) {
        dispatch(sendOtpFailure("Failed to send OTP"));
        toast.dismiss(loadingToast);
        toast.error("Failed to send OTP. Please try again.");
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
      {/* Card */}
      <div className="w-1/2 flex justify-center">
        <div className="  bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 sm:p-10 ">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-full h-14 mx-auto mb-4 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-xl font-bold text-white">🔒</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Sign in to continue
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enter your phone number to receive a code
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div >
              <label
                htmlFor="countryCode"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Country
              </label>
              <select
                id="countryCode"
                {...register("countryCode")}
                disabled={isLoading}
                className=" w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {isLoading ? (
                  <option>Loading...</option>
                ) : (
                  countries.map((c) => (
                    <option key={c.name} value={c.dialCode}>
                      {c.name} ({c.dialCode})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="phoneNumber"
                className="w-full block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Phone Number
              </label>
              <input
                id="phoneNumber"
                type="tel"
                {...register("phoneNumber")}
                placeholder=" Enter phone number"
                className=" w-full border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errors.phoneNumber && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phoneNumber.message}
                </p>
              )}
            </div>
            <br />
            <button
              type="submit"
              disabled={otpSent}
              className=" w-1/3 m-auto bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-[20px] font-medium transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex justify-center items-center border-2 border-black"
            >
              {otpSent ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 
                        0 0 5.373 0 12h4zm2 
                        5.291A7.962 7.962 0 014 
                        12H0c0 3.042 1.135 5.824 
                        3 7.938l3-2.647z"
                    />
                  </svg>
                  Sending OTP...
                </>
              ) : (
                "Send OTP"
              )}
            </button>
            <br />
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
            By continuing, you agree to our{" "}
            <br />
            <a href="#" className="text-blue-600 hover:underline">
              Terms
            </a>{" "}
            and{" "}
            <a href="#" className="text-blue-600 hover:underline">
              Privacy Policy
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
