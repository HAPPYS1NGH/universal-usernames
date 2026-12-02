"use client";

import { useActionState, useState } from "react";
import { signIn, signUp } from "@/app/auth-actions";
import { IDLE_FORM_STATE } from "@/app/form-state";
import { FIELD, FIELD_AFFIX, FIELD_INPUT } from "./control-styles";
import { FormMessage } from "./form-message";
import { SubmitButton } from "./submit-button";

type Mode = "sign-up" | "sign-in";

type AuthPanelProps = {
  // Starting cash, already formatted, e.g. "$10,000".
  startingCash: string;
};

// One form, after the Aave app's onboarding: a heading, one line, the fields,
// and the button at the bottom in thumb reach.
export function AuthPanel({ startingCash }: AuthPanelProps) {
  const [mode, setMode] = useState<Mode>("sign-up");
  // Keyed so switching starts with a clean form and no stale error.
  return (
    <AuthForm
      key={mode}
      mode={mode}
      startingCash={startingCash}
      onSwitch={() => setMode(mode === "sign-up" ? "sign-in" : "sign-up")}
    />
  );
}

function AuthForm({ mode, startingCash, onSwitch }: AuthPanelProps & { mode: Mode; onSwitch: () => void }) {
  const [state, formAction] = useActionState(mode === "sign-up" ? signUp : signIn, IDLE_FORM_STATE);
  // Controlled so it survives React's form reset after a failed attempt.
  const [username, setUsername] = useState("");
  const isSignUp = mode === "sign-up";

  return (
    <form action={formAction} className="flex flex-col gap-4 pt-6">
      <div className="px-1 pb-2">
        <h1 className="text-[2rem] leading-[1.1] font-[750] tracking-display">
          {isSignUp ? "Pick a username" : "Welcome back"}
        </h1>
        <p className="mt-2 text-[1.0625rem] leading-snug font-medium text-muted text-pretty">
          {isSignUp
            ? `Start with ${startingCash} of demo cash.`
            : "Sign in with your username and password."}
        </p>
      </div>

      <label className="group flex flex-col gap-2">
        <span className="px-1 text-[0.9375rem] font-semibold">Username</span>
        <span className={`${FIELD} overflow-hidden`}>
          <span className={FIELD_AFFIX}>@</span>
          <input
            name="username"
            required
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            minLength={3}
            maxLength={20}
            placeholder="happy"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className={FIELD_INPUT}
          />
        </span>
        {isSignUp && (
          <span className="hidden px-1 text-[0.8125rem] font-medium text-muted group-focus-within:block">
            3 to 20 characters: a–z, 0–9 and hyphens.
          </span>
        )}
      </label>

      <label className="flex flex-col gap-2">
        <span className="px-1 text-[0.9375rem] font-semibold">Password</span>
        <span className={FIELD}>
          <input
            name="password"
            type="password"
            required
            minLength={isSignUp ? 8 : undefined}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            placeholder={isSignUp ? "At least 8 characters" : undefined}
            className={FIELD_INPUT}
          />
        </span>
      </label>
      <FormMessage state={state} />

      {/* Pinned to the bottom of the screen, in thumb reach. */}
      <div aria-hidden className="h-28" />
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-app flex-col items-center gap-1 bg-canvas/90 px-5 pt-3 pb-[calc(var(--inset-bottom)+0.5rem)] backdrop-blur-lg">
        <SubmitButton pendingLabel={isSignUp ? "Creating account…" : "Signing in…"}>
          {isSignUp ? "Create account" : "Sign in"}
        </SubmitButton>
        <button
          type="button"
          onClick={onSwitch}
          className="h-11 rounded-full px-4 text-[0.9375rem] font-semibold text-muted transition-colors duration-150 ease-out hover:text-ink"
        >
          {isSignUp ? (
            <>
              Have an account? <span className="text-accent-ink">Sign in</span>
            </>
          ) : (
            <>
              New here? <span className="text-accent-ink">Create an account</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
