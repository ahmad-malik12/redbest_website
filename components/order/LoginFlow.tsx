"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { afterLoginStore, formatPhone, normaliseIrishMobile, userStore } from "@/lib/account";
import { ArrowLeftIcon, ChevronDownIcon } from "@/components/ui/icons";

type Step = "phone" | "code" | "details";

/** Irish tricolour (country picker). */
function IrishFlag() {
  return (
    <span aria-hidden className="flex h-4 w-6 overflow-hidden rounded-[2px]">
      <span className="flex-1 bg-[#169b62]" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-[#ff883e]" />
    </span>
  );
}

/**
 * Sign in / sign up with a mobile number, modelled on the app's sign-up screen.
 * FAKE: no SMS is sent; any 4-digit code is accepted. The account lives in localStorage.
 */
export default function LoginFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [e164, setE164] = useState("");
  const [code, setCode] = useState(["", "", "", ""]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const codeRefs = useRef<(HTMLInputElement | null)[]>([]);

  const title = error ?? (step === "phone" ? "Sign in" : step === "code" ? "Verify your number" : "Your details");

  function finish(user: { name: string; email: string }) {
    const existing = userStore.get();
    userStore.set({
      phone: e164,
      name: user.name,
      email: user.email,
      address: existing?.phone === e164 ? existing.address : null,
      createdAt: existing?.phone === e164 ? existing.createdAt : new Date().toISOString(),
    });
    const next = afterLoginStore.get() ?? "/order/account";
    afterLoginStore.set(null);
    router.replace(next);
  }

  function submitPhone(e: FormEvent) {
    e.preventDefault();
    const n = normaliseIrishMobile(phone);
    if (!n) {
      setError("Enter a valid phone number");
      return;
    }
    setError(null);
    setE164(n);
    setStep("code");
    requestAnimationFrame(() => codeRefs.current[0]?.focus());
  }

  function submitCode(e: FormEvent) {
    e.preventDefault();
    if (code.some((d) => !/^\d$/.test(d))) {
      setError("Enter the 4-digit code");
      return;
    }
    setError(null);
    const existing = userStore.get();
    // Returning user on this device: skip the details step.
    if (existing && existing.phone === e164 && existing.name) {
      finish({ name: existing.name, email: existing.email });
      return;
    }
    setStep("details");
  }

  function submitDetails(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your name");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    setError(null);
    finish({ name: name.trim(), email: email.trim() });
  }

  function setDigit(i: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length > 1) {
      // Pasted the whole code.
      const next = digits.slice(0, 4).split("");
      setCode([0, 1, 2, 3].map((k) => next[k] ?? ""));
      codeRefs.current[Math.min(next.length, 3)]?.focus();
      return;
    }
    const next = [...code];
    next[i] = digits;
    setCode(next);
    if (digits && i < 3) codeRefs.current[i + 1]?.focus();
  }

  function back() {
    setError(null);
    if (step === "phone") router.back();
    else setStep(step === "details" ? "code" : "phone");
  }

  return (
    <div className="mx-auto min-h-[calc(100vh-170px)] max-w-[560px] bg-app-bg lg:min-h-0">
      <div className="flex h-[52px] items-center bg-white px-2 lg:mt-5 lg:rounded-t-[14px]">
        <button type="button" onClick={back} aria-label="Back" className="flex h-11 w-11 cursor-pointer items-center justify-center text-app-orange">
          <ArrowLeftIcon size={24} />
        </button>
        <h1 className="flex-1 pr-11 text-center text-[18px] font-bold text-app-orange" aria-live="assertive">
          {title}
        </h1>
      </div>

      {step === "phone" && (
        <form noValidate onSubmit={submitPhone} className="px-4 pt-8">
          <h2 className="text-[20px] font-bold text-app-text">Enter Your mobile number</h2>
          <div className="app-card mt-6 px-6 pt-10 pb-8">
            <label htmlFor="login-phone" className="app-label text-[16px]">
              Mobile Number
            </label>
            <div className={`flex items-center rounded-[4px] border ${error ? "border-app-error" : "border-[#cfcfcf]"} bg-white focus-within:border-app-orange`}>
              <span className="flex items-center gap-2 border-r border-[#e5e5e5] px-3 py-3 text-[15px] text-app-text">
                <IrishFlag />
                <span>+353</span>
                <ChevronDownIcon size={14} className="text-app-muted" />
              </span>
              <input
                id="login-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="87 123 4567"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError(null);
                }}
                aria-invalid={error ? true : undefined}
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[17px] outline-none"
              />
            </div>
            <button type="submit" className="app-btn mt-8 w-full text-[17px] font-normal">
              Continue
            </button>
            <p className="mt-4 text-center text-[12px] text-app-muted">Demo only: no text message is sent.</p>
          </div>
        </form>
      )}

      {step === "code" && (
        <form noValidate onSubmit={submitCode} className="px-4 pt-8">
          <h2 className="text-[20px] font-bold text-app-text">Enter the code</h2>
          <p className="mt-1 text-[15px] text-app-muted">We sent a 4-digit code to {formatPhone(e164)}.</p>
          <div className="app-card mt-6 px-6 pt-8 pb-8">
            <fieldset>
              <legend className="sr-only">4-digit verification code</legend>
              <div className="flex justify-center gap-3">
                {code.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      codeRefs.current[i] = el;
                    }}
                    value={d}
                    onChange={(e) => setDigit(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !code[i] && i > 0) codeRefs.current[i - 1]?.focus();
                    }}
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    maxLength={4}
                    aria-label={`Digit ${i + 1}`}
                    className="h-14 w-12 rounded-[8px] border border-[#cfcfcf] text-center text-[24px] outline-none focus:border-app-orange"
                  />
                ))}
              </div>
            </fieldset>
            <button type="submit" className="app-btn mt-8 w-full text-[17px] font-normal">
              Verify
            </button>
            <p className="mt-4 text-center text-[12px] text-app-muted">Demo: any 4 digits will work.</p>
            <button type="button" onClick={() => setStep("phone")} className="mx-auto mt-2 block cursor-pointer text-[14px] font-bold text-app-orange">
              Change number
            </button>
          </div>
        </form>
      )}

      {step === "details" && (
        <form noValidate onSubmit={submitDetails} className="px-4 pt-8">
          <h2 className="text-[20px] font-bold text-app-text">Create your account</h2>
          <div className="app-card mt-6 space-y-5 px-6 pt-8 pb-8">
            <div>
              <label htmlFor="login-name" className="app-label">
                Name
              </label>
              <input id="login-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="app-input" />
            </div>
            <div>
              <label htmlFor="login-email" className="app-label">
                Email
              </label>
              <input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="app-input" />
            </div>
            <button type="submit" className="app-btn w-full text-[17px] font-normal">
              Continue
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
