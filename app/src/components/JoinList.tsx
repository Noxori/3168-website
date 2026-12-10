import { useState } from "react";
import { Link } from "react-router";
import { subscribeToLabelList, type SubmitResult } from "@/lib/forms";

interface JoinListProps {
  /** where the form lives — changes only the success copy */
  context?: "drop" | "general";
  className?: string;
}

/**
 * The label list, compact. Used where the only thing being asked for is an
 * address: the first-drop page, the manifesto.
 */
export default function JoinList({ context = "general", className = "" }: JoinListProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !consent || pending) return;
    setPending(true);
    setResult(null);
    const res = await subscribeToLabelList(email.trim());
    setResult(res);
    setPending(false);
    if (res.ok) setEmail("");
  };

  return (
    <form onSubmit={onSubmit} className={className}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`join-email-${context}`} className="sr-only">
          Email address
        </label>
        <input
          id={`join-email-${context}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          autoComplete="email"
          className="min-h-[52px] flex-1 border border-coal-line bg-black px-4 font-sub text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending || !consent}
          className="min-h-[52px] shrink-0 bg-gold px-7 font-sub text-[11px] font-bold uppercase tracking-[0.2em] text-black transition-colors duration-300 hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Joining…" : context === "drop" ? "Get the drop first" : "Join"}
        </button>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 text-[12px] leading-relaxed text-white/50">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer appearance-none border border-coal-line bg-black checked:border-gold checked:bg-gold"
        />
        <span>
          Email me when the drop opens. Details in the{" "}
          <Link to="/privacy" className="text-gold underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <div aria-live="polite" className="mt-3 min-h-[20px]">
        {result?.ok && (
          <p className="font-sub text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
            {result.already ? "You're already on the list." : "You're on the list. You'll hear it first."}
          </p>
        )}
        {result && !result.ok && (
          <p className="font-sub text-[11px] font-bold uppercase tracking-[0.2em] text-blood">
            {result.error === "network"
              ? "No connection to the label — try again."
              : "That didn't go through — try again."}
          </p>
        )}
      </div>
    </form>
  );
}
