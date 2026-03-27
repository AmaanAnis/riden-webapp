"use client";
import Link from "next/link";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";
import { BookOpen, UserPlus } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [user, setUser] = React.useState({
    email: "",
    password: "",
    username: "",
  });
  const [buttonDisabled, setButtonDisabled] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const onSignup = async () => {
    try {
      setLoading(true);
      await axios.post("/api/signup", user);
      toast.success("Account created successfully!");
      router.push("/login");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setButtonDisabled(
      !(
        user.email.length > 0 &&
        user.password.length > 0 &&
        user.username.length > 0
      ),
    );
  }, [user]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-red-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-amber-800/8 rounded-full blur-3xl" />
      </div>
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(251,191,36,0.8) 1px, transparent 0)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <div className="relative bg-zinc-900/70 backdrop-blur-xl border border-amber-900/25 rounded-3xl shadow-2xl shadow-black/60 overflow-hidden ring-1 ring-inset ring-white/[0.04]">
          {/* Decorative */}
          <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-3xl pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
          <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-amber-500/20 rounded-tl-3xl" />
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-red-800/20 rounded-br-3xl" />
          <div className="absolute top-4 right-5 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50" />

          {/* Header */}
          <div className="bg-gradient-to-br from-red-950/60 via-black/40 to-zinc-900/60 px-8 py-14 text-center relative">
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-700/30 to-transparent" />
            <div className="relative inline-flex items-center justify-center mb-5">
              <div className="absolute inset-0 blur-xl bg-amber-400/20 rounded-full" />
              <BookOpen className="w-10 h-10 text-amber-400 relative z-10" />
            </div>
            <h1 className="text-3xl font-black text-white mb-2">
              riden
              <span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
                Books
              </span>
            </h1>
            <p className="text-amber-100/40 text-sm">Create your account</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8 space-y-5">
            {[
              {
                id: "username",
                label: "Username",
                type: "text",
                placeholder: "john_doe",
                field: "username",
              },
              {
                id: "email",
                label: "Email Address",
                type: "email",
                placeholder: "you@example.com",
                field: "email",
              },
              {
                id: "password",
                label: "Password",
                type: "password",
                placeholder: "••••••••",
                field: "password",
              },
            ].map((f) => (
              <div key={f.id}>
                <label
                  htmlFor={f.id}
                  className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase"
                >
                  {f.label}
                </label>
                <input
                  id={f.id}
                  type={f.type}
                  value={(user as any)[f.field]}
                  onChange={(e) =>
                    setUser({ ...user, [f.field]: e.target.value })
                  }
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    !buttonDisabled &&
                    !loading &&
                    onSignup()
                  }
                  placeholder={f.placeholder}
                  className="w-full px-4 py-3 bg-black/40 border border-amber-900/25 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm backdrop-blur-sm"
                />
              </div>
            ))}

            <button
              onClick={onSignup}
              disabled={buttonDisabled || loading}
              className={`w-full py-3 rounded-xl font-bold text-base transition flex items-center justify-center gap-3 mt-4 relative overflow-hidden ${
                buttonDisabled || loading
                  ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-red-800 to-amber-600 text-white hover:from-red-700 hover:to-amber-500 shadow-lg shadow-red-900/30"
              }`}
            >
              {!(buttonDisabled || loading) && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
              )}
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/40 border-t-white" />
                  Processing...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </>
              )}
            </button>
          </div>

          {/* Login link */}
          <div className="px-8 pb-8">
            <div className="relative flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-amber-900/20" />
              <span className="text-zinc-700 text-xs">
                Already have an account?
              </span>
              <div className="flex-1 h-px bg-amber-900/20" />
            </div>
            <Link href="/login">
              <button className="w-full py-3 rounded-xl font-semibold text-sm transition border border-amber-800/25 text-amber-500/70 hover:border-amber-600/40 hover:bg-amber-400/5 hover:text-amber-400">
                Sign In
              </button>
            </Link>
          </div>

          <div className="px-8 py-4 bg-black/30 border-t border-amber-900/15 text-center text-xs text-zinc-700">
            Protected by secure encryption
          </div>
        </div>

        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-zinc-700 hover:text-amber-400 transition text-sm"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
