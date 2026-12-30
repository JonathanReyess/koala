import { useEffect, useRef, useState } from "react";

const koalaClass =
  "relative w-auto h-auto max-w-full max-h-[37vh] md:max-h-[82vh] select-none pointer-events-none";

// Some decoders support VP9 but render transparent pixels as black.
function hasTransparentCorner(video: HTMLVideoElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return false;
  context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3] === 0;
}

export function HeroKoala({ reducedMotion }: { reducedMotion: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.play().catch(() => {
      if (videoRef.current === video) setFallback(true);
    });
  }, [reducedMotion]);

  if (reducedMotion || fallback) {
    return (
      <img
        src={reducedMotion ? "/koala_plush.webp" : "/koala_wave.webp"}
        width={reducedMotion ? 765 : 800}
        height={984}
        alt=""
        className={koalaClass}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      muted
      playsInline
      width={800}
      height={984}
      aria-hidden="true"
      className={koalaClass}
      style={{ opacity: ready ? 1 : 0 }}
      onLoadedData={({ currentTarget }) => {
        if (hasTransparentCorner(currentTarget)) setReady(true);
        else setFallback(true);
      }}
      onError={() => setFallback(true)}
      src="/koala_wave.webm"
    />
  );
}
