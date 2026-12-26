"use client";

import { useState, type FormEvent } from "react";

type Field = "name" | "phone" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Irish/international: digits, spaces, +, (), -; 7 to 15 digits.
const PHONE_RE = /^\+?[\d\s()-]+$/;

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  const digits = values.phone.replace(/\D/g, "");
  if (!values.phone.trim()) errors.phone = "Please enter your phone number.";
  else if (!PHONE_RE.test(values.phone) || digits.length < 7 || digits.length > 15)
    errors.phone = "Please enter a valid phone number.";
  if (!values.email.trim()) errors.email = "Please enter your email.";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < 10) errors.message = "Please write a message (at least 10 characters).";
  return errors;
}

/**
 * Contact form. Frontend only: nothing is sent anywhere.
 * On valid submit it shows Zouq's green success message.
 */
export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    };
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus("idle");
      const first = Object.keys(found)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    // Fake a short network delay, then succeed. No data leaves the browser.
    window.setTimeout(() => {
      setStatus("sent");
      form.reset();
    }, 700);
  }

  const fieldProps = (name: Field) => ({
    id: `contact-${name}`,
    name,
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    onInput: () => errors[name] && setErrors((prev) => ({ ...prev, [name]: undefined })),
  });

  const error = (name: Field) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="mt-1 text-[13px] text-[#ff6b6b]">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form noValidate onSubmit={onSubmit} className="h-full" aria-label="Contact form">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="sr-only">
            Your Name
          </label>
          <input type="text" autoComplete="name" placeholder="Your Name" className="zq-input" {...fieldProps("name")} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="contact-phone" className="sr-only">
            Your Phone
          </label>
          <input type="tel" autoComplete="tel" placeholder="Your Phone" className="zq-input" {...fieldProps("phone")} />
          {error("phone")}
        </div>
        <div>
          <label htmlFor="contact-email" className="sr-only">
            Your Email
          </label>
          <input type="email" autoComplete="email" placeholder="Your Email" className="zq-input" {...fieldProps("email")} />
          {error("email")}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="contact-message" className="sr-only">
            Message
          </label>
          <textarea rows={6} placeholder="Message" className="zq-input" {...fieldProps("message")} />
          {error("message")}
        </div>
        <div className="text-center md:col-span-2">
          <div aria-live="polite">
            {status === "sent" && (
              <div className="mb-6 bg-[#059652] p-[15px] text-center font-semibold text-white">
                Your message has been sent. Thank you!
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={status === "sending"}
            className="cursor-pointer rounded-[50px] border-2 border-zq-accent bg-transparent px-9 py-2 text-zq-text transition-all duration-[400ms] hover:bg-zq-accent disabled:cursor-wait disabled:opacity-70"
          >
            {status === "sending" ? "Sending…" : "Send Message"}
          </button>
        </div>
      </div>
    </form>
  );
}
