"use client";

import Link from "next/link";
import { OmluBrandMark } from "@/components/OmluBrandMark";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FormToast } from "@/components/FormToast";
import { PasswordInput } from "@/components/PasswordInput";
import { LandingThemeToggle } from "@/components/LandingThemeToggle";
import { PublicFooter } from "@/components/PublicFooter";
import { AuthErrorAlert } from "@/components/AuthErrorAlert";
import { AuthErrorPresentation, presentAuthError } from "@/lib/authError";
import { staffLogin, ApiError } from "@/lib/api";
import { FieldErrors, firstError, focusField, validateLogin } from "@/lib/formValidation";
import { roleHomePath } from "@/lib/roleRoutes";
import { StaffLoginRequest } from "@/lib/types";
import { AndroidDownloadCard } from "@/components/AndroidDownloadCard";
import {
  getActiveWebTenantScope,
  terminateWebAuthentication,
} from "@/lib/authRuntime.mjs";

const fieldOrder: (keyof StaffLoginRequest)[] = ["restaurant_slug", "login", "password"];

export default function LoginClient() {
  const router = useRouter();
  const [restaurantSlug, setRestaurantSlug] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthErrorPresentation | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<keyof StaffLoginRequest>>({});
  const submissionPending = useRef(false);

  useEffect(() => {
    if (getActiveWebTenantScope()) {
      void terminateWebAuthentication({
        reason: "login_route",
        clearServerSession: true,
        redirectTo: null,
      });
    }
  }, []);

  const setFieldError = useCallback((field: keyof StaffLoginRequest, message?: string) => {
    setFieldErrors((current) => ({ ...current, [field]: message }));
  }, []);

  const showValidationError = useCallback((errors: FieldErrors<keyof StaffLoginRequest>) => {
    setFieldErrors(errors);
    const first = firstError(errors, fieldOrder);
    if (first) {
      setError({ message: "Please correct the highlighted fields.", retryable: false });
      setToast(first.message);
      focusField(first.field);
    }
  }, []);

  const submitLogin = async () => {
    if (submissionPending.current) return;
    const payload = {
      restaurant_slug: restaurantSlug.trim().toLowerCase(),
      login: login.trim(),
      password,
    };
    const validation = validateLogin(payload);
    if (firstError(validation, fieldOrder)) {
      showValidationError(validation);
      return;
    }

    submissionPending.current = true;
    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const response = await staffLogin(payload);
      const destination = roleHomePath(response.staff);
      if (destination === "/login") {
        setError({ message: "Your account role is not allowed to access this system.", retryable: false });
        return;
      }
      router.replace(destination);
    } catch (err) {
      const presented = presentAuthError(err, typeof navigator !== "undefined" && !navigator.onLine);
      setError(presented);
      setToast(presented.message);
      if (err instanceof ApiError && !presented.retryable) {
        if (err.field && fieldOrder.includes(err.field as keyof StaffLoginRequest)) {
          const field = err.field as keyof StaffLoginRequest;
          setFieldErrors({ [field]: err.message });
          focusField(field);
        }
      }
    } finally {
      submissionPending.current = false;
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitLogin();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--omlu-page-background)] font-sans text-[var(--omlu-text-primary)]">
      <FormToast message={toast} onDismiss={() => setToast(null)} />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-5 px-4 py-9 sm:py-12 lg:max-w-4xl lg:flex-row lg:items-center lg:gap-7">
        <main className="w-full rounded-2xl border border-[var(--omlu-border)] bg-[var(--omlu-primary-surface)] p-6 sm:p-8 lg:flex-1">
          <div className="mb-6">
            <div className="flex items-center justify-between gap-3">
              <Link href="/" className="omlu-landing-text-link inline-flex min-h-11 items-center gap-1.5 text-sm font-extrabold tracking-tight">
                <OmluBrandMark className="size-7" /> OMLU
              </Link>
              <LandingThemeToggle />
            </div>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.04em]">Sign In</h1>
            <p className="omlu-public-copy mt-3">Access your restaurant’s OMLU workspace.</p>
          </div>

          {error && <AuthErrorAlert error={error} loading={loading} onRetry={() => void submitLogin()} />}

          <form onSubmit={handleSubmit} className="omlu-public-auth flex flex-col gap-5">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Restaurant username
              <input
                type="text"
                name="restaurant_slug"
                value={restaurantSlug}
                onChange={(e) => {
                  setRestaurantSlug(e.target.value);
                  setFieldError("restaurant_slug");
                }}
                placeholder="e.g. nadha-cafe"
                disabled={loading}
                autoComplete="organization"
                aria-invalid={Boolean(fieldErrors.restaurant_slug)}
                className={`h-12 rounded-lg border px-4 text-sm font-medium outline-none transition focus:border-orange-600 ${
                  fieldErrors.restaurant_slug ? "border-red-500" : "border-[var(--omlu-border-strong)]"
                }`}
              />
              {fieldErrors.restaurant_slug && <span className="text-xs font-semibold text-red-600">{fieldErrors.restaurant_slug}</span>}
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold">
              Personal username or email
              <input
                type="text"
                name="login"
                value={login}
                onChange={(e) => {
                  setLogin(e.target.value);
                  setFieldError("login");
                }}
                placeholder="e.g. nadha"
                disabled={loading}
                autoComplete="username"
                aria-invalid={Boolean(fieldErrors.login)}
                className={`h-12 rounded-lg border px-4 text-sm font-medium outline-none transition focus:border-orange-600 ${
                  fieldErrors.login ? "border-red-500" : "border-[var(--omlu-border-strong)]"
                }`}
              />
              {fieldErrors.login && <span className="text-xs font-semibold text-red-600">{fieldErrors.login}</span>}
            </label>

            <PasswordInput
              name="password"
              label="Password"
              value={password}
              error={fieldErrors.password}
              disabled={loading}
              autoComplete="current-password"
              onChange={(value) => {
                setPassword(value);
                setFieldError("password");
              }}
            />

            <button
              type="submit"
              disabled={loading}
              className="omlu-landing-button omlu-landing-button-primary"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="omlu-public-copy mt-5 text-center">
            New to OMLU?{" "}
            <Link href="/register" className="omlu-landing-text-link font-semibold text-[var(--omlu-text-primary)] underline underline-offset-4">
              Create Restaurant
            </Link>
          </p>
        </main>
        <AndroidDownloadCard variant="login" className="w-full lg:max-w-sm" />
      </div>
      <PublicFooter />
    </div>
  );
}
