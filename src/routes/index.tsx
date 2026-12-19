import { createFileRoute } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type VideoHTMLAttributes,
} from "react";
import {
  ACHIEVEMENTS,
  BGM_AUDIO_PATH,
  BLESSING_BONUS,
  CLIP_FILES,
  LOADING_STAGES,
  LOGO_IMAGE_PATH,
  LOOP_VIDEO_PATH,
  NEXT_CLIP,
  QUESTIONS,
  SACRED_AFTER_INDEX,
  STAGE_CLIPS,
  UNLOCK_AFTER,
  buildOfferPath,
  captureTrackingParams,
  formatCurrency,
  initOptionalPixels,
  personalize,
  saveFunnelState,
  tagForQuestion,
  type AchievementKey,
  type ClipKey,
} from "../lib/funnel";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TIME TO THRIVE" },
      {
        name: "description",
        content: "A message from Archangel Michael is waiting for you.",
      },
      { property: "og:title", content: "TIME TO THRIVE" },
      {
        property: "og:description",
        content: "A message from Archangel Michael is waiting for you.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: QuizPage,
});

type ScreenId = "entrance" | "affirmation" | "question" | "sacred" | "loading";
type ModalState =
  | { kind: "achievement"; key: AchievementKey }
  | { kind: "moneyBox" }
  | { kind: "blessing"; branch: "yes" | "no"; from: number; to: number }
  | null;

const MUS_VOL = 0.1;

const WEBKIT_PLAYS_INLINE = {
  "webkit-playsinline": "true",
} as unknown as VideoHTMLAttributes<HTMLVideoElement>;

function QuizPage() {
  const [gateOpen, setGateOpen] = useState(true);
  const [screen, setScreen] = useState<ScreenId>("entrance");
  const [waiting, setWaiting] = useState(true);
  const [muted, setMuted] = useState(false);

  const [nameInput, setNameInput] = useState("");
  const [moneyInput, setMoneyInput] = useState("");
  const [userName, setUserName] = useState("");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [balanceValue, setBalanceValue] = useState(0);
  const [displayedHudBalance, setDisplayedHudBalance] = useState(0);
  const [displayedBlessBalance, setDisplayedBlessBalance] = useState(0);
  const [balanceBump, setBalanceBump] = useState(false);
  const [unlocked, setUnlocked] = useState<AchievementKey[]>([]);
  const [sacredDone, setSacredDone] = useState(false);
  const [sacredAnswered, setSacredAnswered] = useState(false);

  const [modal, setModal] = useState<ModalState>(null);
  const [loadStatus, setLoadStatus] = useState("Starting transformation...");
  const [loadPct, setLoadPct] = useState(0);
  const [activeSlot, setActiveSlot] = useState<0 | 1 | null>(null);

  const appRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const moneyInputRef = useRef<HTMLInputElement>(null);
  const loopVidRef = useRef<HTMLVideoElement>(null);
  const speechRef0 = useRef<HTMLVideoElement>(null);
  const speechRef1 = useRef<HTMLVideoElement>(null);
  const musRef = useRef<HTMLAudioElement>(null);

  const nextSlotRef = useRef<0 | 1>(0);
  const activeSpeechRef = useRef<HTMLVideoElement | null>(null);
  const clipTokenRef = useRef(0);
  const clipTimerRef = useRef<number | null>(null);
  const clipDoneRef = useRef<(() => void) | null>(null);
  const mutedRef = useRef(false);
  const soundOnRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musGainRef = useRef<GainNode | null>(null);
  const unlockedRef = useRef<AchievementKey[]>([]);
  const userNameRef = useRef("");
  const balanceRef = useRef(0);

  useEffect(() => {
    unlockedRef.current = unlocked;
  }, [unlocked]);

  useEffect(() => {
    userNameRef.current = userName;
  }, [userName]);

  useEffect(() => {
    balanceRef.current = balanceValue;
  }, [balanceValue]);

  const getSpeechEl = useCallback((slot: 0 | 1): HTMLVideoElement | null => {
    return slot === 0 ? speechRef0.current : speechRef1.current;
  }, []);

  const primeClip = useCallback((el: HTMLVideoElement | null, key: ClipKey | undefined) => {
    if (!el || !key) return;
    const src = CLIP_FILES[key];
    if (el.getAttribute("src") !== src) {
      el.setAttribute("src", src);
      try {
        el.load();
      } catch {
        // ignore preload failures on restricted browsers
      }
    }
  }, []);

  // Capture UTMs and optionally initialize user-configured pixels.
  useEffect(() => {
    captureTrackingParams();
    initOptionalPixels();
  }, []);

  // Lock body scroll on quiz route & handle iOS visualViewport keyboard shifts.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("ttt-quiz-lock");

    let maxHeight = 0;
    const fixHeight = () => {
      const vv = window.visualViewport;
      const h = vv ? vv.height : window.innerHeight;
      if (h > maxHeight) maxHeight = h;
      root.style.setProperty("--vvh", `${h}px`);
      if (appRef.current && vv) {
        appRef.current.style.top = `${vv.offsetTop}px`;
      }
      root.classList.toggle("kb-open", maxHeight - h > 140);
    };

    fixHeight();
    window.visualViewport?.addEventListener("resize", fixHeight);
    window.visualViewport?.addEventListener("scroll", fixHeight);

    const onOrientation = () => {
      window.setTimeout(() => {
        maxHeight = 0;
        fixHeight();
      }, 250);
    };
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== "INPUT") return;
      window.setTimeout(() => {
        fixHeight();
        const btn = target.parentElement?.querySelector(".ttt-cta");
        if (btn instanceof HTMLElement) {
          btn.scrollIntoView({ block: "nearest" });
        }
      }, 350);
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        window.scrollTo(0, 0);
        fixHeight();
      }, 120);
    };

    window.addEventListener("orientationchange", onOrientation);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      root.classList.remove("ttt-quiz-lock", "kb-open");
      root.style.removeProperty("--vvh");
      window.visualViewport?.removeEventListener("resize", fixHeight);
      window.visualViewport?.removeEventListener("scroll", fixHeight);
      window.removeEventListener("orientationchange", onOrientation);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  // Preload first speech clip while the user reads the entry gate.
  useEffect(() => {
    primeClip(speechRef0.current, STAGE_CLIPS.entrance);
  }, [primeClip]);

  // Keep continuous Web Audio background music alive across iOS video transitions.
  useEffect(() => {
    const watchdog = window.setInterval(() => {
      if (!soundOnRef.current) return;
      const mus = musRef.current;
      if (mus && mus.paused && !mutedRef.current) {
        mus.play().catch(() => {});
      }
      const ctx = audioCtxRef.current;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    }, 3000);
    return () => {
      window.clearInterval(watchdog);
      if (clipTimerRef.current !== null) {
        window.clearTimeout(clipTimerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const startBackgroundMusic = useCallback(() => {
    const mus = musRef.current;
    if (!mus) return;
    soundOnRef.current = true;
    try {
      const win = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const AC = win.AudioContext || win.webkitAudioContext;
      if (AC && !audioCtxRef.current) {
        const ctx = new AC();
        const gain = ctx.createGain();
        gain.gain.value = mutedRef.current ? 0 : MUS_VOL;
        ctx.createMediaElementSource(mus).connect(gain);
        gain.connect(ctx.destination);
        audioCtxRef.current = ctx;
        musGainRef.current = gain;
      }
      if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      // Fallback to native HTMLAudioElement volume control
    }
    mus.volume = mutedRef.current ? 0 : MUS_VOL;
    mus.muted = mutedRef.current;
    mus.play().catch(() => {});
  }, []);

  const clearClipTimer = useCallback(() => {
    if (clipTimerRef.current !== null) {
      window.clearTimeout(clipTimerRef.current);
      clipTimerRef.current = null;
    }
  }, []);

  const playClip = useCallback(
    (key: ClipKey | undefined, onDone?: () => void) => {
      clipTokenRef.current += 1;
      const token = clipTokenRef.current;
      clearClipTimer();

      if (!key) {
        setWaiting(false);
        setActiveSlot(null);
        onDone?.();
        return;
      }

      setWaiting(true);
      clipDoneRef.current = onDone ?? null;

      const slot = nextSlotRef.current;
      const otherSlot: 0 | 1 = slot === 0 ? 1 : 0;
      const el = getSpeechEl(slot);
      const otherEl = getSpeechEl(otherSlot);
      if (!el) {
        setWaiting(false);
        onDone?.();
        return;
      }

      activeSpeechRef.current = el;

      let finished = false;
      const finish = () => {
        if (finished || clipTokenRef.current !== token) return;
        finished = true;
        clearClipTimer();
        setActiveSlot((prev) => (prev === slot ? null : prev));
        setWaiting(false);
        const cb = clipDoneRef.current;
        clipDoneRef.current = null;
        cb?.();
      };

      el.onended = finish;
      el.onerror = finish;
      el.onloadedmetadata = () => {
        if (finished || clipTokenRef.current !== token) return;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          clearClipTimer();
          clipTimerRef.current = window.setTimeout(finish, (el.duration + 4) * 1000);
        }
      };

      // Safety fallback timeout (40s) so user can never get stuck
      clipTimerRef.current = window.setTimeout(finish, 40000);

      const expectedSrc = CLIP_FILES[key];
      if (el.getAttribute("src") !== expectedSrc) {
        primeClip(el, key);
      }

      el.muted = mutedRef.current;
      try {
        el.currentTime = 0;
      } catch {
        // ignore if media not yet seekable
      }

      setActiveSlot(slot);
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(finish);
      }

      // Preload next likely clip on the idle element
      primeClip(otherEl, NEXT_CLIP[key]);
      nextSlotRef.current = otherSlot;
    },
    [clearClipTimer, getSpeechEl, primeClip],
  );

  const countUp = useCallback((from: number, to: number, setter: (v: number) => void) => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setter(to);
      return;
    }
    const start = performance.now();
    const duration = 1200;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      setter(from + (to - from) * eased);
      if (k < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, []);

  const resetPanelScroll = () => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  };

  const goToOffer = useCallback(() => {
    saveFunnelState({
      fromQuiz: true,
      name: userNameRef.current.trim(),
      balance: balanceRef.current,
      unlocked: unlockedRef.current,
    });
    window.location.href = buildOfferPath(window.location.search);
  }, []);

  const startLoading = useCallback(() => {
    setScreen("loading");
    resetPanelScroll();
    setLoadPct(0);
    setLoadStatus(LOADING_STAGES[0]?.text ?? "Starting transformation...");
    playClip(STAGE_CLIPS.loading);

    let elapsed = 0;
    const interval = window.setInterval(() => {
      elapsed += 160;
      const vid = activeSpeechRef.current;
      const total =
        vid && Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration * 1000 : 12000;
      const pct = Math.min(100, (elapsed / total) * 100);

      for (let i = LOADING_STAGES.length - 1; i >= 0; i--) {
        const stage = LOADING_STAGES[i];
        if (stage && pct >= stage.pct) {
          setLoadStatus(stage.text);
          break;
        }
      }
      setLoadPct(pct);

      if (pct >= 100) {
        window.clearInterval(interval);
        setLoadStatus("Your Divine Manifestation Script is ready ✦");
        window.setTimeout(goToOffer, 1200);
      }
    }, 160);
  }, [goToOffer, playClip]);

  const enterQuestion = useCallback(
    (idx: number) => {
      setCurrentIdx(idx);
      setScreen("question");
      resetPanelScroll();
      playClip(STAGE_CLIPS.byQuestion[idx]);
    },
    [playClip],
  );

  const enterSacred = useCallback(() => {
    setSacredDone(true);
    setSacredAnswered(false);
    setScreen("sacred");
    resetPanelScroll();
    try {
      fetch(CLIP_FILES.no, { cache: "force-cache" }).catch(() => {});
    } catch {
      // ignore prefetch errors
    }
    playClip("sky");
  }, [playClip]);

  const advance = useCallback(() => {
    if (currentIdx === SACRED_AFTER_INDEX && !sacredDone) {
      enterSacred();
      return;
    }
    const nextIdx = currentIdx + 1;
    if (nextIdx >= QUESTIONS.length) {
      startLoading();
    } else {
      enterQuestion(nextIdx);
    }
  }, [currentIdx, enterQuestion, enterSacred, sacredDone, startLoading]);

  const afterAnswer = useCallback(
    (answeredIdx: number) => {
      const unlockKey = UNLOCK_AFTER[answeredIdx];
      if (unlockKey) {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        setModal({ kind: "achievement", key: unlockKey });
      } else {
        advance();
      }
    },
    [advance],
  );

  const handleTapToBegin = () => {
    setGateOpen(false);
    loopVidRef.current?.play().catch(() => {});
    startBackgroundMusic();
    setScreen("entrance");
    playClip(STAGE_CLIPS.entrance);
  };

  const handleToggleSound = () => {
    const nextMuted = !muted;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    if (speechRef0.current) speechRef0.current.muted = nextMuted;
    if (speechRef1.current) speechRef1.current.muted = nextMuted;
    if (musGainRef.current) musGainRef.current.gain.value = nextMuted ? 0 : MUS_VOL;
    if (musRef.current) {
      musRef.current.muted = nextMuted;
      if (!nextMuted && soundOnRef.current && musRef.current.paused) {
        musRef.current.play().catch(() => {});
      }
    }
  };

  const handleNameSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      nameInputRef.current?.focus();
      return;
    }
    setUserName(trimmed);
    userNameRef.current = trimmed;
    nameInputRef.current?.blur();
    setScreen("affirmation");
    resetPanelScroll();
    playClip(STAGE_CLIPS.affirm);
  };

  const handleAffirmContinue = () => {
    enterQuestion(0);
  };

  const handleMoneySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (moneyInput.trim() === "") {
      moneyInputRef.current?.focus();
      return;
    }
    const numeric = Number.parseFloat(moneyInput.replace(/[^\d.-]/g, "")) || 0;
    const multiplied = numeric * 101;
    setBalanceValue(multiplied);
    balanceRef.current = multiplied;
    setDisplayedHudBalance(multiplied);
    moneyInputRef.current?.blur();
    afterAnswer(currentIdx);
  };

  const handleSacredChoice = (branch: "yes" | "no") => {
    setSacredAnswered(true);
    playClip(branch, () => {
      const from = balanceRef.current;
      const to = from + BLESSING_BONUS;
      setBalanceValue(to);
      balanceRef.current = to;
      setDisplayedBlessBalance(from);
      setModal({ kind: "blessing", branch, from, to });
      countUp(from, to, setDisplayedBlessBalance);
      countUp(from, to, setDisplayedHudBalance);
      setBalanceBump(false);
      window.requestAnimationFrame(() => {
        setBalanceBump(true);
        window.setTimeout(() => setBalanceBump(false), 950);
      });
    });
  };

  const handleModalContinue = () => {
    if (!modal) return;
    if (modal.kind === "achievement") {
      const key = modal.key;
      setUnlocked((prev) => (prev.includes(key) ? prev : [...prev, key]));
      if (key === "abundance") {
        setModal({ kind: "moneyBox" });
        return;
      }
      setModal(null);
      advance();
      return;
    }
    if (modal.kind === "moneyBox") {
      setModal(null);
      advance();
      return;
    }
    if (modal.kind === "blessing") {
      setUnlocked((prev) => (prev.includes("blessing") ? prev : [...prev, "blessing"]));
      setModal(null);
      advance();
    }
  };

  const showHud = screen === "question" || screen === "sacred";
  const showSpeaking = waiting && screen !== "loading" && !gateOpen;
  const topProgressPct =
    screen === "loading"
      ? 100
      : screen === "question" || screen === "sacred"
        ? (currentIdx / QUESTIONS.length) * 100
        : 0;
  const energyPct = Math.round(((currentIdx + 1) / QUESTIONS.length) * 100);
  const currentQuestion = QUESTIONS[currentIdx];

  return (
    <div ref={appRef} className={`ttt-app${waiting ? " waiting" : ""}`}>
      {/* Video stage: muted loop beneath dual speech players */}
      <div className="ttt-stage">
        <video
          ref={loopVidRef}
          src={LOOP_VIDEO_PATH}
          muted
          loop
          playsInline
          preload="auto"
          {...WEBKIT_PLAYS_INLINE}
        />
        <video
          ref={speechRef0}
          className={`ttt-speech-vid${activeSlot === 0 ? " show" : ""}`}
          playsInline
          preload="auto"
          {...WEBKIT_PLAYS_INLINE}
        />
        <video
          ref={speechRef1}
          className={`ttt-speech-vid${activeSlot === 1 ? " show" : ""}`}
          playsInline
          preload="auto"
          {...WEBKIT_PLAYS_INLINE}
        />
        <audio ref={musRef} src={BGM_AUDIO_PATH} loop preload="auto" />
      </div>

      <div className="ttt-scrim-top" />
      <div className="ttt-scrim-bottom" />

      <div className="ttt-progress-wrap">
        <div className="ttt-progress-bar" style={{ width: `${topProgressPct}%` }} />
      </div>

      {!gateOpen && (
        <button
          type="button"
          className="ttt-soundbtn"
          onClick={handleToggleSound}
          aria-label={muted ? "Unmute sound" : "Mute sound"}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      )}

      {/* Top HUD */}
      <div className={`ttt-hud${showHud ? " on" : ""}`}>
        <div className="ttt-hello">
          Hello, {userName || "friend"} — your journey has begun...
        </div>
        <div className="ttt-bal-label">Account Balance</div>
        <div className={`ttt-bal-value${balanceBump ? " bump" : ""}`}>
          {formatCurrency(displayedHudBalance)}
        </div>
        <div className="ttt-energy-row">
          <span>Your energy is aligning with the divine...</span>
          <span>{energyPct}%</span>
        </div>
        <div className="ttt-energy-track">
          <div className="ttt-energy-fill" style={{ width: `${energyPct}%` }} />
        </div>
        <div className="ttt-strip">
          {unlocked.map((key) => (
            <div className="ttt-thumb" key={key}>
              <img src={ACHIEVEMENTS[key].img} alt={ACHIEVEMENTS[key].name} />
            </div>
          ))}
        </div>
      </div>

      {showSpeaking && (
        <div className="ttt-speaking">
          Archangel Michael is speaking
          <i />
          <i />
          <i />
        </div>
      )}

      {/* Bottom Interactive Panel */}
      <div ref={panelRef} className="ttt-panel">
        {screen === "entrance" && (
          <form className="ttt-revealable" onSubmit={handleNameSubmit}>
            <div className="ttt-lead">
              God does not bring you here by accident.
              <br />
              <span className="ttt-big">
                Type your name below and step into what was prepared for you.
              </span>
            </div>
            <input
              ref={nameInputRef}
              type="text"
              className="ttt-name-input"
              placeholder="Your name"
              autoComplete="off"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
            <button
              type="submit"
              className="ttt-cta"
              onMouseDown={(e) => e.preventDefault()}
            >
              BEGIN
            </button>
          </form>
        )}

        {screen === "affirmation" && (
          <div className="ttt-revealable">
            <div className="ttt-vow">
              <div className="ttt-note">Repeat this phrase out loud:</div>
              <div className="ttt-phrase">
                &ldquo;The life of my dreams begins with my choice.&rdquo;
              </div>
              <div className="ttt-note">
                Only click continue after repeating it out loud.
              </div>
            </div>
            <button type="button" className="ttt-cta" onClick={handleAffirmContinue}>
              Continue Journey
            </button>
          </div>
        )}

        {screen === "question" && currentQuestion && (
          <div>
            <div className="ttt-tag">{tagForQuestion(currentIdx)}</div>
            <div className="ttt-question">
              {personalize(currentQuestion.text, userName)}
            </div>
            <div className="ttt-revealable">
              {currentQuestion.type === "number" ? (
                <form onSubmit={handleMoneySubmit}>
                  <input
                    ref={moneyInputRef}
                    type="number"
                    inputMode="numeric"
                    className="ttt-money-input"
                    placeholder={
                      currentQuestion.placeholder ?? "Enter numbers only (e.g. 1500)"
                    }
                    value={moneyInput}
                    onChange={(e) => setMoneyInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="ttt-cta"
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    Continue
                  </button>
                </form>
              ) : (
                <div className="ttt-options">
                  {(currentQuestion.options ?? []).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="ttt-opt"
                      onClick={() => afterAnswer(currentIdx)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {screen === "sacred" && (
          <div>
            <div className="ttt-tag">A Sacred Presence</div>
            <div className="ttt-question">
              {personalize(
                "[NAME], have you ever lost someone you love deeply?",
                userName,
              )}
            </div>
            {!sacredAnswered && (
              <div className="ttt-revealable">
                <div className="ttt-options">
                  <button
                    type="button"
                    className="ttt-opt"
                    onClick={() => handleSacredChoice("yes")}
                  >
                    Yes, I have
                  </button>
                  <button
                    type="button"
                    className="ttt-opt"
                    onClick={() => handleSacredChoice("no")}
                  >
                    No, I haven&apos;t
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === "loading" && (
          <div>
            <div className="ttt-lt">
              {userName || "friend"}, your Divine Manifestation Script is being
              created...
            </div>
            <div className="ttt-load-status">{loadStatus}</div>
            <div
              className="ttt-load-track"
              role="progressbar"
              aria-valuenow={Math.floor(loadPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="ttt-load-fill" style={{ width: `${loadPct}%` }} />
            </div>
            <div className="ttt-load-pct">{Math.floor(loadPct)}%</div>
          </div>
        )}
      </div>

      {/* Entry Gate */}
      {gateOpen && (
        <div className="ttt-gate">
          <img src={LOGO_IMAGE_PATH} alt="Time To Thrive" />
          <div className="ttt-gate-t">
            A message from Archangel Michael
            <br />
            is waiting for you
          </div>
          <button type="button" className="ttt-gate-btn" onClick={handleTapToBegin}>
            ▶ TAP TO BEGIN
          </button>
          <div className="ttt-gate-s">Turn your sound on 🔊</div>
        </div>
      )}

      {/* Achievement / Money Box / Heavenly Blessing Modal */}
      {modal && (
        <div className="ttt-overlay" role="dialog" aria-modal="true">
          {modal.kind === "achievement" && (
            <div className="ttt-modalcard">
              <div className="ttt-modaltop">✓ &nbsp;UNLOCKED! &nbsp;✦</div>
              <div className="ttt-achimg">
                <img
                  src={ACHIEVEMENTS[modal.key].img}
                  alt={ACHIEVEMENTS[modal.key].name}
                />
              </div>
              <div className="ttt-achname">{ACHIEVEMENTS[modal.key].name}</div>
              {modal.key === "mult" ? (
                <>
                  <div className="ttt-achsub">
                    {userName || "friend"}, today I&apos;m adding 100x more to your
                    account — do you believe?
                  </div>
                  <div className="ttt-balbox">
                    New Balance: {formatCurrency(balanceValue)}
                  </div>
                </>
              ) : (
                <div className="ttt-achsub">{ACHIEVEMENTS[modal.key].sub}</div>
              )}
              <button
                type="button"
                className="ttt-cta"
                onClick={handleModalContinue}
              >
                {ACHIEVEMENTS[modal.key].btn}
              </button>
            </div>
          )}

          {modal.kind === "moneyBox" && (
            <div className="ttt-modalcard">
              <div className="ttt-modaltop">💰 &nbsp;Money</div>
              <div className="ttt-achname" style={{ fontSize: "24px" }}>
                {userName || "friend"}
              </div>
              <div className="ttt-achsub">
                Your manifestation potential depends on your choice. Think big to
                manifest big things — you are the size of your courage.
              </div>
              <button
                type="button"
                className="ttt-cta"
                onClick={handleModalContinue}
              >
                Continue Journey
              </button>
            </div>
          )}

          {modal.kind === "blessing" && (
            <div className="ttt-modalcard bless">
              <div className="ttt-modaltop">
                🤍 &nbsp;HEAVENLY BLESSING UNLOCKED
              </div>
              <div className="ttt-achimg">
                <img src={ACHIEVEMENTS.blessing.img} alt="Heavenly Blessing" />
              </div>
              <div className="ttt-achsub">
                {modal.branch === "yes"
                  ? "Your loved one in heaven just sent you a blessing — and it was added to your account."
                  : "Heaven's shield now covers everyone you love — and a blessing was added to your account."}
              </div>
              <div className="ttt-bonus">+{formatCurrency(BLESSING_BONUS)}</div>
              <div className="ttt-balbox">
                New Balance: {formatCurrency(displayedBlessBalance)}
              </div>
              <button
                type="button"
                className="ttt-cta"
                onClick={handleModalContinue}
              >
                🤍 I receive this blessing!
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
