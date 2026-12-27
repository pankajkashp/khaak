"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { DROP, PRODUCT } from "@/lib/config";
import { buttonClass } from "./Button";

type Errors = { size?: string; email?: string };

export function Waitlist() {
  const id = useId();
  const email = useRef<HTMLInputElement>(null);
  const firstSize = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = email.current;
    const next: Errors = {};
    if (!size) next.size = DROP.copy.sizeError;
    if (!input?.value.trim() || !input.checkValidity()) next.email = DROP.copy.emailError;
    setErrors(next);
    if (next.size) return firstSize.current?.focus();
    if (next.email) return input?.focus();
    setDone(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <div aria-live="polite" className="empty:hidden">
        {done && (
          <p>
            <span className="display text-h2 block">
              {DROP.copy.done} {size}.
            </span>
            <span className="label mt-3 block">{DROP.copy.doneNote}</span>
          </p>
        )}
      </div>

      {!done && (
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
          <fieldset aria-describedby={errors.size ? `${id}-size-err` : undefined} className="flex flex-col gap-3">
            <legend className="label mb-3">{DROP.copy.sizes}</legend>
            <div className="grid grid-cols-6 gap-2 md:flex md:flex-wrap">
              {PRODUCT.sizes.map((s, i) => (
                <div key={s}>
                  <input
                    ref={i === 0 ? firstSize : undefined}
                    id={`${id}-size-${s}`}
                    type="radio"
                    name="size"
                    value={s}
                    checked={size === s}
                    onChange={() => setSize(s)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={`${id}-size-${s}`}
                    className="grid h-12 place-items-center border border-line font-mono text-button transition-colors peer-checked:border-fg peer-checked:bg-fg peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-current md:size-11"
                  >
                    {s}
                  </label>
                </div>
              ))}
            </div>
            {errors.size && (
              <p id={`${id}-size-err`} className="label">
                {errors.size}
              </p>
            )}
          </fieldset>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-email`} className="label">
              {DROP.copy.email}
            </label>
            <input
              ref={email}
              id={`${id}-email`}
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder={DROP.copy.placeholder}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? `${id}-email-err` : `${id}-note`}
              className="min-h-11 border-b border-line bg-transparent py-2 placeholder:text-line focus-visible:border-fg"
            />
            {errors.email && (
              <p id={`${id}-email-err`} className="label">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button type="submit" className={`${buttonClass()} w-full md:w-auto`}>
              {DROP.copy.submit}
            </button>
            <p id={`${id}-note`} className="label">
              {DROP.copy.note}
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
