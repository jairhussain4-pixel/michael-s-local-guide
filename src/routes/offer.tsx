import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { VslPlayer } from "../components/VslPlayer";
import { CONFIG } from "../config.js";
import {
  ACHIEVEMENTS,
  FINAL_ORDER,
  LOGO_IMAGE_PATH,
  OFFER_BG_IMAGE_PATH,
  WINNERS,
  appendTrackingParams,
  captureTrackingParams,
  getSeedPlans,
  initOptionalPixels,
  loadFunnelState,
  todayString,
  type AchievementKey,
} from "../lib/funnel";

export const Route = createFileRoute("/offer")({
  head: () => ({
    meta: [
      { title: "Your Divine Manifestation Script — Time To Thrive" },
      {
        name: "description",
        content:
          "Watch the message below, then choose your Seed of Faith to receive your Script.",
      },
      { property: "og:title", content: "Your Divine Manifestation Script" },
      {
        property: "og:description",
        content:
          "Watch the message below, then choose your Seed of Faith to receive your Script.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: OfferPage,
});

function SeedsGrid({ heading }: { heading: string }) {
  const plans = getSeedPlans();

  const handleCheckout = (baseUrl: string) => {
    const finalUrl = appendTrackingParams(baseUrl);
    window.location.href = finalUrl;
  };

  return (
    <section>
      <h2 className="ttt-offer-h2">{heading}</h2>
      <div className="ttt-seeds">
        {plans.map((plan) => (
          <div className="ttt-seed-block" key={plan.amount}>
            <button
              type="button"
              className="ttt-seed-card"
              onClick={() => handleCheckout(plan.url)}
              aria-label={`Choose ${plan.alt}`}
            >
              <img src={plan.img} alt={plan.alt} />
            </button>
            <button
              type="button"
              className="ttt-seed-cta"
              onClick={() => handleCheckout(plan.url)}
            >
              This is the life I choose – ${plan.amount}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function OfferPage() {
  const [userName, setUserName] = useState("");
  const [portalKeys, setPortalKeys] = useState<readonly AchievementKey[]>(FINAL_ORDER);
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    document.documentElement.classList.remove("ttt-quiz-lock", "kb-open");
    captureTrackingParams();
    initOptionalPixels();
    setDateLabel(todayString());

    const state = loadFunnelState();
    if (state) {
      if (state.name.trim()) {
        setUserName(state.name.trim().toUpperCase());
      }
      if (state.unlocked.length > 0) {
        const ordered = FINAL_ORDER.filter((k) => state.unlocked.includes(k));
        if (ordered.length > 0) {
          setPortalKeys(ordered);
        }
      }
    }
  }, []);

  const headline = userName
    ? `${userName}, you've made it this far… and that's no accident.`
    : "You've made it this far… and that's no accident.";

  const chooseHeading = userName
    ? `${userName}, make your choice now`
    : "Make your choice now";

  return (
    <div className="ttt-offer-root">
      <div
        className="ttt-offer-bg"
        style={{ backgroundImage: `url('${OFFER_BG_IMAGE_PATH}')` }}
        aria-hidden="true"
      />
      <div className="ttt-offer-scrim" aria-hidden="true" />

      <main className="ttt-offer-wrap">
        <img src={LOGO_IMAGE_PATH} alt={CONFIG.brandName} className="ttt-offer-logo" />

        <h1 className="ttt-offer-h1">{headline}</h1>
        <p className="ttt-offer-sub">
          Today is <b>{dateLabel || "today"}</b> – the first day of your new reality.
        </p>

        {/* Vertical 9:16 VSL Player (local MP4 or optional VTurb embed from config.js) */}
        <VslPlayer />

        {/* First Seeds of Faith block right after VSL */}
        <SeedsGrid heading={chooseHeading} />

        {/* What you receive + Faith & Abundance Blueprint + Badges + 7-day Guarantee */}
        <section>
          <div className="ttt-info">
            <b>What you receive:</b> a personalized digital inspirational Script and
            the complete <b>Faith &amp; Abundance Blueprint</b> — a 200+ page
            biblical guide of prayers, scriptures, and daily declarations for every
            area of your life.
          </div>
          <div className="ttt-badges">
            <div className="ttt-badge">📩 Delivered instantly by email</div>
            <div className="ttt-badge">💻 100% digital — no shipping</div>
            <div className="ttt-badge">🔒 Secure checkout</div>
          </div>
          <div className="ttt-guarantee">
            Backed by our 7-day money-back guarantee — see our{" "}
            <a href={CONFIG.legalLinks.refund}>Refund Policy</a>.
          </div>
        </section>

        {/* 8 Winners / Testimonials */}
        <section>
          <h2 className="ttt-offer-h2">🏆 Recent Winners</h2>
          <div className="ttt-winners">
            {WINNERS.map((winner) => (
              <div className="ttt-winner" key={winner.name}>
                <img src={winner.img} alt={winner.name} />
                <div className="ttt-wname">{winner.name}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Unlocked Prosperity Portals from Quiz */}
        <section>
          <h2 className="ttt-offer-h2">🏆 Your Unlocked Prosperity Portals:</h2>
          <div className="ttt-portals">
            {portalKeys.map((key) => {
              const ach = ACHIEVEMENTS[key];
              return (
                <div className="ttt-portal" key={key}>
                  <img src={ach.img} alt={ach.name} />
                  <span>{ach.name}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* WARNING block */}
        <section className="ttt-warning">
          <span className="ttt-wtitle">⚠ WARNING</span>
          If you feel you are <b>NOT ready</b> to have the next{" "}
          <b>6 months of your life completely changed</b> — by an abundance so
          unusual it will seem strange to those who know you — we recommend that
          you <b>ignore this message of choice</b>.
        </section>

        {/* Second Seeds of Faith block after WARNING */}
        <SeedsGrid heading={chooseHeading} />

        {/* Footer */}
        <footer className="ttt-site-footer">
          <div className="ttt-foot-links">
            <a href={CONFIG.legalLinks.terms}>Terms of Use</a>
            <a href={CONFIG.legalLinks.privacy}>Privacy Policy</a>
            <a href={CONFIG.legalLinks.refund}>Refund Policy</a>
            <a href={CONFIG.legalLinks.support}>Support</a>
          </div>
          <div className="ttt-foot-legal">
            {CONFIG.companyDetails}
            <br />
            Support:{" "}
            <a href={`mailto:${CONFIG.supportEmail}`}>{CONFIG.supportEmail}</a>{" "}
            &middot; Digital product delivered by email after purchase.
          </div>
          <div className="ttt-foot-disc">
            Educational and inspirational content. Results vary from person to
            person. This is not financial, medical, or professional advice.
          </div>
        </footer>
      </main>
    </div>
  );
}
