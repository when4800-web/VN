"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";
import StarField from "@/components/ui/StarField";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      router.push("/feed");
    } catch (err: unknown) {
      const msg = (err as any)?.response?.data?.detail ?? "Invalid email or password";
      toast.error(msg);
    }
  };

  return (
    <main className="min-h-screen bg-vn-bg flex items-center justify-center px-4 relative">
      <StarField />
      <div className="absolute inset-0 bg-vn-gradient-hero pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="font-display text-2xl text-vn-gold">Velor Nuit</Link>
          <p className="text-vn-text-muted text-sm mt-2">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="vn-card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="vn-label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" size={16} />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="vn-input pl-10"
                  placeholder="you@example.com"
                  {...register("email")}
                />
              </div>
              {errors.email && <p className="text-vn-danger text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="vn-label" htmlFor="password">Password</label>
                <Link href="/forgot-password" className="text-xs text-vn-text-muted hover:text-vn-gold transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" size={16} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="vn-input pl-10 pr-10"
                  placeholder="••••••••"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-vn-text-muted hover:text-vn-text"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-vn-danger text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-gold w-full text-sm tracking-wide flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-vn-bg border-t-transparent rounded-full animate-spin" />
              ) : "Sign In"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 vn-divider" />
            <span className="text-vn-text-dim text-xs">or</span>
            <div className="flex-1 vn-divider" />
          </div>

          <p className="text-center text-vn-text-muted text-sm">
            No account?{" "}
            <Link href="/register" className="text-vn-gold hover:text-vn-gold-light transition-colors">
              Create one free
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
