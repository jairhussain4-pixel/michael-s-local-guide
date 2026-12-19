import { useEffect, useRef, useState, type VideoHTMLAttributes } from "react";
import { CONFIG } from "../config.js";
import { VSL_PATH } from "../lib/funnel";

const WEBKIT_PLAYS_INLINE = {
  "webkit-playsinline": "true",
} as unknown as VideoHTMLAttributes<HTMLVideoElement>;

/**
 * Smart progress curve: moves briskly at the beginning and gradually slows down
 * toward 100% as the video plays, without exposing a seek bar.
 */
function smartProgressPct(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, currentTime / duration));
  // Ease-out curve keeps perceived momentum high while staying anchored to real time
  return Math.min(100, Math.pow(ratio, 0.65) * 100);
}

export function VslPlayer() {
  const embedContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasUnmuted, setHasUnmuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const vturbHtml = CONFIG.vturbEmbedHtml.trim();

  // If user configured a custom VTurb embed snippet in src/config.js, render and activate it.
  useEffect(() => {
    if (!vturbHtml || !embedContainerRef.current) return;
    const container = embedContainerRef.current;
    container.innerHTML = vturbHtml;
    const scripts = Array.from(container.querySelectorAll("script"));
    for (const oldScript of scripts) {
      const nextScript = document.createElement("script");
      for (const attr of Array.from(oldScript.attributes)) {
        nextScript.setAttribute(attr.name, attr.value);
      }
      if (oldScript.textContent) {
        nextScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode?.replaceChild(nextScript, oldScript);
    }
  }, [vturbHtml]);

  // Autoplay muted local MP4 on mount for immediate visual engagement (iOS/Android friendly).
  useEffect(() => {
    if (vturbHtml) return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Browser blocked even muted autoplay; user can tap the overlay button to start.
        setIsPlaying(false);
      });
    }
  }, [vturbHtml]);

  if (vturbHtml) {
    return (
      <div className="ttt-vsl-box">
        <div ref={embedContainerRef} />
      </div>
    );
  }

  const handleStartWithSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.defaultMuted = false;
    video.currentTime = 0;
    setIsMuted(false);
    setHasUnmuted(true);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    }
  };

  const handleVideoTap = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!hasUnmuted) {
      handleStartWithSound();
      return;
    }
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      setHasUnmuted(true);
    }
  };

  return (
    <div className="ttt-vsl-box">
      <div
        className="ttt-vsl-frame"
        onContextMenu={(e) => e.preventDefault()}
      >
        <video
          ref={videoRef}
          src={VSL_PATH}
          className="ttt-vsl-video"
          playsInline
          autoPlay
          muted
          preload="auto"
          controls={false}
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onClick={handleVideoTap}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            setProgress(smartProgressPct(v.currentTime, v.duration));
          }}
          onEnded={() => {
            setProgress(100);
            setIsPlaying(false);
          }}
          {...WEBKIT_PLAYS_INLINE}
        />

        {!hasUnmuted && (
          <button
            type="button"
            className="ttt-vsl-overlay-btn"
            onClick={handleStartWithSound}
            aria-label="Play video with sound"
          >
            <span className="ttt-vsl-badge-cta">
              🔊 Tap here to watch
              <br />
              with sound
            </span>
          </button>
        )}

        {hasUnmuted && !isPlaying && (
          <button
            type="button"
            className="ttt-vsl-overlay-btn"
            onClick={handleVideoTap}
            aria-label="Resume video"
          >
            <span className="ttt-vsl-badge-cta">▶ Tap to continue watching</span>
          </button>
        )}

        {hasUnmuted && (
          <button
            type="button"
            className="ttt-vsl-sound-pill"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
        )}

        <div className="ttt-vsl-controls" aria-hidden="true">
          <div className="ttt-vsl-progress-track">
            <div
              className="ttt-vsl-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
