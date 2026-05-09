"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Eye, EyeOff, Mail, Lock, User, AtSign } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";
import StarField from "@/components/ui/StarField";

const schema = z.object({
  full_name: z.string().min(1, "Name is required").max(100),
  username: z
    .string()
    .min(3, "Minimum 3 characters")
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores"),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Minimum 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(0); // 0: credentials, 1: account type

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data);
      toast.success("Account created! Welcome to Velor Nuit.");
      router.push("/onboarding");
    } catch (err: unknown) {
      const msg = (err as any)?.response?.data?.detail ?? "Registration failed";
      toast.error(msg);
    }
  };

  return (
    <main className="min-h-screen bg-vn-bg flex items-center justify-center px-4 relative py-12">
      <StarField />
      <div className="absolute inset-0 bg-vn-gradient-hero pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-10">
          <Link href="/" className="font-display text-2xl text-vn-gold">Velor Nuit</Link>
          <p className="text-vn-text-muted text-sm mt-2">Create your account — it's free</p>
        </div>

        <div className="vn-card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full name */}
            <div>
              <label className="vn-label" htmlFor="full_name">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" size={16} />
                <input id="full_name" type="text" className="vn-input pl-10" placeholder="Alex Wanderer" {...register("full_name")} />
              </div>
              {errors.full_name && <p className="text-vn-danger text-xs mt-1">{errors.full_name.message}</p>}
            </div>

            {/* Username */}
            <div>
              <label className="vn-label" htmlFor="username">Username</label>
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" size={16} />
                <input id="username" type="text" className="vn-input pl-10" placeholder="your_username" {...register("username")} />
              </div>
              {errors.username && <p className="text-vn-danger text-xs mt-1">{errors.username.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="vn-label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" size={16} />
                <input id="email" type="email" className="vn-input pl-10" placeholder="you@example.com" {...register("email")} />
              </div>
              {errors.email && <p className="text-vn-danger text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="vn-label" htmlFor="reg-password">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-vn-text-muted" size={16} />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  className="vn-input pl-10 pr-10"
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  {...register("password")}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-vn-text-muted">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-vn-danger text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-gold w-full text-sm tracking-wide flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-vn-bg border-t-transparent rounded-full animate-spin" />
              ) : "Create Account"}
            </button>

            <p className="text-center text-vn-text-dim text-xs">
              By signing up, you agree to our{" "}
              <Link href="/terms" className="text-vn-text-muted hover:text-vn-gold">Terms</Link>
              {" & "}
              <Link href="/privacy" className="text-vn-text-muted hover:text-vn-gold">Privacy Policy</Link>
            </p>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 vn-divider" />
            <span className="text-vn-text-dim text-xs">already have an account?</span>
            <div className="flex-1 vn-divider" />
          </div>

          <Link href="/login" className="btn-ghost w-full text-center text-sm block">
            Sign In
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
