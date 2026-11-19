"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { register } from "../actions/register";
import PasswordChecklist from "./password-checklist";
import BotTrap from "@/components/security/bot-trap";

export default function RegisterForm() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await register(formData);

      if (result?.message) {
        setMessage(result.message);
      }
    });
  }

  return (
    <div className="w-full max-w-lg bg-white p-8 shadow-[0_1px_3px_rgba(16,63,53,0.06),0_20px_48px_-16px_rgba(16,63,53,0.12)] sm:p-10">
      <p className="text-center text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
        Shyam Manufacturers
      </p>

      <h1 className="mt-3 text-center font-serif text-3xl tracking-[-0.03em] text-[#18231e] sm:text-4xl">
        Create Account
      </h1>

      <p className="mt-2 text-center text-[13px] text-[#657069]">
        Create an account to place orders, track them and save your delivery details.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="firstName"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]"
            >
              First Name
            </label>

            <input
              id="firstName"
              name="firstName"
              required
              className="w-full border border-[#dfe2d9] px-4 py-3 text-[14px] text-[#1f1f1f] outline-none focus:border-[#18231e]"
              placeholder="First Name"
            />
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]"
            >
              Last Name
            </label>

            <input
              id="lastName"
              name="lastName"
              required
              className="w-full border border-[#dfe2d9] px-4 py-3 text-[14px] text-[#1f1f1f] outline-none focus:border-[#18231e]"
              placeholder="Last Name"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]"
          >
            Email
          </label>

          <div className="relative">
            <Mail
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#657069]"
            />

            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full border border-[#dfe2d9] py-3 pl-11 pr-4 text-[14px] text-[#1f1f1f] outline-none focus:border-[#18231e]"
              placeholder="Enter your email"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]"
          >
            Password
          </label>

          <div className="relative">
            <Lock
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#657069]"
            />

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onFocus={() => setPasswordTouched(true)}
              className="w-full border border-[#dfe2d9] py-3 pl-11 pr-11 text-[14px] text-[#1f1f1f] outline-none focus:border-[#18231e]"
              placeholder="Create password"
            />

            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#657069] transition-colors hover:text-[#18231e]"
            >
              {showPassword ? (
                <EyeOff size={16} strokeWidth={1.5} />
              ) : (
                <Eye size={16} strokeWidth={1.5} />
              )}
            </button>
          </div>

          {passwordTouched && (
            <PasswordChecklist password={password} />
          )}
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]"
          >
            Confirm Password
          </label>

          <div className="relative">
            <Lock
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#657069]"
            />

            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              required
              className="w-full border border-[#dfe2d9] py-3 pl-11 pr-11 text-[14px] text-[#1f1f1f] outline-none focus:border-[#18231e]"
              placeholder="Confirm password"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((current) => !current)
              }
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#657069] transition-colors hover:text-[#18231e]"
            >
              {showConfirmPassword ? (
                <EyeOff size={16} strokeWidth={1.5} />
              ) : (
                <Eye size={16} strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#18231e] py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Creating Account..." : "Create Account"}
        </button>

        {message && (
          <p className="text-center text-[13px] font-medium text-[#b42318]">
            {message}
          </p>
        )}
        <BotTrap />
      </form>

      <p className="mt-6 text-center text-[13px] text-[#657069]">
        Already have an account?{" "}
        <a
          href="/login"
          className="font-medium text-[#18231e] underline underline-offset-4"
        >
          Sign in
        </a>
      </p>
    </div>
  );
}
