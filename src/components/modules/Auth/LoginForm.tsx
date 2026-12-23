"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn, Mail, Lock, Shield, Building2, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, LoginInput } from "@/zod/auth.validation";
import { login } from "@/services/auth.client.services";
import { useAuth } from "@/providers/AuthProvider";
import { getDefaultDashboardRoute } from "@/lib/authUtils";

const DEMO_ACCOUNTS = [
  {
    role: "Admin",
    email: "kumarshuvo265@gmail.com",
    password: "12345678",
    icon: Shield,
  },
  {
    role: "Owner",
    email: "owner@gmail.com",
    password: "12345678",
    icon: Building2,
  },
  {
    role: "Student",
    email: "student@gmail.com",
    password: "12345678",
    icon: GraduationCap,
  },
] as const;

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const { setUser, refetchUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const handleFillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setValue("email", account.email, { shouldValidate: true, shouldDirty: true });
    setValue("password", account.password, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setSelectedDemo(account.role);
  };

const onSubmit = async (data: LoginInput) => {
  try {
    setIsLoading(true);
    const response = await login(data);

    if (response?.data) {
      // আগে refetchUser call করো
      await refetchUser();
      toast.success("Logged in successfully!");
      
      // তারপর redirect করো
      const dashboardRoute = getDefaultDashboardRoute(response.data.role);
      router.push(redirect || dashboardRoute);
      router.refresh(); // ← এই line add করো
    }
  } catch (error: any) {
    const message =
      error?.response?.data?.message || "Invalid email or password";
    toast.error(message);
  } finally {
    setIsLoading(false);
  }
};

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md"
    >
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Welcome Back
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Sign in to your DhakaStay account
        </p>
      </div>

      {/* Quick Demo Credentials */}
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400 text-center mb-2.5">
          Quick Demo Login (Click to auto-fill)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            const isSelected = selectedDemo === account.role;
            return (
              <button
                key={account.role}
                type="button"
                onClick={() => handleFillDemo(account)}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                    : "bg-white/5 text-slate-200 border-white/10 hover:border-emerald-500/60 hover:bg-emerald-500/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {account.role}
              </button>
            );
          })}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-slate-700 dark:text-slate-300">
            Email Address
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="pl-10"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="password"
              className="text-slate-700 dark:text-slate-300"
            >
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pl-10 pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 cursor-pointer"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Signing in...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <LogIn className="w-4 h-4" />
              Sign In
            </div>
          )}
        </Button>
      </form>

      {/* Footer */}
      <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Create one
        </Link>
      </p>
    </motion.div>
  );
}