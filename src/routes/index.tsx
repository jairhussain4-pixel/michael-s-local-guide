import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Inner Light Journey — A Guided Moment of Reflection" },
      { name: "description", content: "A short, guided reflection to set an intention and begin your day with clarity." },
      { property: "og:title", content: "Inner Light Journey" },
      { property: "og:description", content: "A short, guided reflection to set an intention and begin your day with clarity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Step = "intro" | "name" | "affirm" | "loading" | "done";

function Index() {
  const [step, setStep] = useState<Step>("intro");
  const [name, setName] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (step !== "loading") return;
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          setStep("done");
          return 100;
        }
        return p + 2;
      });
    }, 50);
    return () => clearInterval(id);
  }, [step]);

  const submitName = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length > 0) setStep("affirm");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 text-foreground">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,var(--glow),transparent_60%)]" />
      <section className="relative w-full max-w-md text-center">
        <p className="mb-8 font-serif text-sm uppercase tracking-[0.3em] text-primary">Inner Light</p>

        {step === "intro" && (
          <>
            <h1 className="font-serif text-4xl leading-tight">A quiet message<br />is waiting for you</h1>
            <button onClick={() => setStep("name")} className="mt-10 rounded-full bg-primary px-10 py-4 font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring">
              ▶ Tap to begin
            </button>
            <p className="mt-4 text-sm text-muted-foreground">Find a calm place for a moment</p>
          </>
        )}

        {step === "name" && (
          <form onSubmit={submitName}>
            <h1 className="font-serif text-3xl">Nothing brought you here by accident.</h1>
            <p className="mt-3 text-muted-foreground">Type your name and step into this moment.</p>
            <label htmlFor="name" className="sr-only">Your name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Your first name"
              className="mt-8 w-full rounded-xl border border-input bg-card px-4 py-3 text-center text-lg outline-none focus:ring-2 focus:ring-ring" />
            <button type="submit" disabled={!name.trim()} className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-40">Begin</button>
          </form>
        )}

        {step === "affirm" && (
          <>
            <p className="text-muted-foreground">{name}, say this phrase out loud:</p>
            <blockquote className="mt-6 font-serif text-3xl italic text-primary">“Today I choose the path that lights me up.”</blockquote>
            <p className="mt-6 text-sm text-muted-foreground">Continue once you've said it.</p>
            <button onClick={() => setStep("loading")} className="mt-6 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground">Continue</button>
          </>
        )}

        {step === "loading" && (
          <>
            <p className="font-serif text-2xl">Preparing your reflection…</p>
            <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{progress}%</p>
          </>
        )}

        {step === "done" && (
          <>
            <h1 className="font-serif text-3xl">{name}, your intention is set.</h1>
            <p className="mt-4 text-muted-foreground">Take three slow breaths. Carry this phrase with you today, and return whenever you need a moment of clarity.</p>
            <button onClick={() => { setStep("intro"); setProgress(0); }} className="mt-8 rounded-full border border-primary px-8 py-3 text-primary">Start again</button>
          </>
        )}
      </section>
    </main>
  );
}
