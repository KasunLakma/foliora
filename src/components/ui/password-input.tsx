"use client";

import { useState, type InputHTMLAttributes } from "react";
import { controlStyles } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";

/** A password field with an eye button that shows or hides what was typed. */
export function PasswordInput({ className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const label = visible ? t.common.hidePassword : t.common.showPassword;

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        // Microsoft Edge draws its own eye on password fields. Ours replaces it, so there is only one.
        className={cn(controlStyles, "pr-14 [&::-ms-reveal]:hidden", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={label}
        aria-pressed={visible}
        title={label}
        className="absolute inset-y-0 right-1 grid w-12 place-items-center rounded-xl text-white/55 transition hover:text-white focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:outline-none"
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {visible ? (
            <>
              <path d="M3 3l18 18" />
              <path d="M10.6 6.1A10.7 10.7 0 0 1 12 6c5.5 0 9 6 9 6a16.6 16.6 0 0 1-3.2 3.9M6.7 7.3C4.2 9 3 12 3 12s3.5 6 9 6a9.5 9.5 0 0 0 4.2-1" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
            </>
          ) : (
            <>
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}
