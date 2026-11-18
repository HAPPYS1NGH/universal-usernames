"use client";

import { useActionState, useState } from "react";
import { IDLE_FORM_STATE, type FormState } from "@/app/form-state";
import { sendToUsername } from "@/app/wallet/actions";
import { parseUsernameInput } from "@/lib/auth/username";
import { formatUsd, parseUsdToCents } from "@/lib/money";
import { BottomSheet } from "./bottom-sheet";
import { FIELD, FIELD_AFFIX, FIELD_INPUT, PRIMARY_BUTTON } from "./control-styles";
import { FormMessage } from "./form-message";
import { SendIcon } from "./icons";
import { SheetHeader } from "./sheet-parts";
import { SubmitButton } from "./submit-button";

type SendSheetProps = {
  cashCents: number;
  brand: string;
  // Fills the recipient, e.g. when sending from someone's profile.
  recipient?: string;
};

// "Send cash" button and its sheet. Each opening mounts a fresh form, so a
// reopened sheet never shows the last result.
export function SendSheet({ cashCents, brand, recipient }: SendSheetProps) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpened((count) => count + 1);
          setOpen(true);
        }}
        className={`${PRIMARY_BUTTON} w-full`}
      >
        <SendIcon className="size-5" />
        {recipient ? `Send cash to @${recipient}` : "Send cash"}
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} label="Send cash">
        <SheetHeader title="Send cash" onClose={() => setOpen(false)} />
        <p className="-mt-1 px-5 text-[0.9375rem] font-medium text-muted">Instant and free between {brand} users.</p>
        <SendForm key={opened} cashCents={cashCents} recipient={recipient} />
      </BottomSheet>
    </>
  );
}

function SendForm({ cashCents, recipient: preset }: { cashCents: number; recipient?: string }) {
  const [recipient, setRecipient] = useState(preset ?? "");
  const [amount, setAmount] = useState("");
  const [state, formAction] = useActionState(async (previous: FormState, formData: FormData) => {
    const next = await sendToUsername(previous, formData);
    if (next.status === "success") {
      setRecipient(preset ?? "");
      setAmount("");
    }
    return next;
  }, IDLE_FORM_STATE);

  // The button says what will happen once both fields make sense.
  const to = parseUsernameInput(recipient);
  const cents = parseUsdToCents(amount);
  const ready = to.ok && cents !== null && cents > 0;

  return (
    <form action={formAction} className="flex flex-col gap-4 px-4 pt-4 pb-5">
      <label className="flex flex-col gap-2">
        <span className="px-1 text-[0.9375rem] font-semibold">To</span>
        <span className={FIELD}>
          <span className={FIELD_AFFIX}>@</span>
          <input
            name="recipient"
            required
            autoFocus={!preset}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="username"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            className={FIELD_INPUT}
          />
        </span>
      </label>
      <label className="flex flex-col gap-2">
        <span className="px-1 text-[0.9375rem] font-semibold">Amount</span>
        <span className="flex h-[4.5rem] items-center rounded-[1.25rem] bg-fill px-5 transition-colors duration-150 ease-out focus-within:bg-fill-strong has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink">
          <span className="text-[2rem] font-bold text-faint">$</span>
          <input
            name="amount"
            required
            autoFocus={Boolean(preset)}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="h-full w-full min-w-0 bg-transparent pl-1 text-[2rem] font-bold tracking-title tabular-nums outline-none placeholder:text-faint"
          />
        </span>
      </label>
      <p className="flex justify-between gap-4 px-1 text-[0.9375rem]">
        <span className="font-medium text-muted">Cash available</span>
        <span className="font-semibold tabular-nums">{formatUsd(cashCents)}</span>
      </p>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Sending…" disabled={!ready}>
        {ready ? `Send ${formatUsd(cents)} to @${to.username}` : "Send"}
      </SubmitButton>
    </form>
  );
}
