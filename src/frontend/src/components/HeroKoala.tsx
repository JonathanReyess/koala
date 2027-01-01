import { useCallback, useEffect, useRef, useState } from "react";

// Some VP9 decoders render transparent pixels as black.
function hasTransparentCorner(video: HTMLVideoElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return false;
  context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3] === 0;
}

// The fallback sheet holds 36 frames in a 6 by 6 grid.
const frameWidth = 480;
const frameHeight = 590;
const columns = 6;
const frameCount = 36;
const framesPerSecond = 30;

function WaveFrames({ onStart, onFinish }: { onStart: () => void; onFinish: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    const sheet = new Image();
    let request: number;
    let cancelled = false;
    let start: number | undefined;
    let previousFrame = 0;

    const paint = (frame: number) => {
      const x = (frame % columns) * frameWidth;
      const y = Math.floor(frame / columns) * frameHeight;
      context.clearRect(0, 0, frameWidth, frameHeight);
      context.drawImage(sheet, x, y, frameWidth, frameHeight, 0, 0, frameWidth, frameHeight);
    };

    const draw = (time: number) => {
      start ??= time;
      const frame = Math.floor(((time - start) * framesPerSecond) / 1000);
      if (frame >= frameCount) {
        onFinish();
        return;
      }
      if (frame !== previousFrame) {
        paint(frame);
        previousFrame = frame;
      }
      request = requestAnimationFrame(draw);
    };

    sheet.src = "/koala_wave_sheet_480.webp";
    sheet.decode()
      .then(() => {
        if (cancelled) return;
        // Paint the first frame before starting the clock to allow for the initial upload.
        paint(0);
        request = requestAnimationFrame(() => {
          onStart();
          request = requestAnimationFrame(draw);
        });
      })
      .catch(() => {
        if (!cancelled) onFinish();
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(request);
    };
  }, [onStart, onFinish]);

  return (
    <canvas
      ref={canvasRef}
      width={frameWidth}
      height={frameHeight}
      className="absolute inset-0 size-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

export function HeroKoala({ reducedMotion }: { reducedMotion: boolean }) {
  const [wave, setWave] = useState<"video" | "frames" | "finished">("video");
  const [playing, setPlaying] = useState(false);
  const start = useCallback(() => setPlaying(true), []);
  const finish = useCallback(() => setWave("finished"), []);
  const showWave = playing && !reducedMotion && wave !== "finished";

  return (
    <>
      <img
        src="/koala_wave_poster.webp"
        width={800}
        height={984}
        alt=""
        className="w-auto h-auto max-w-full max-h-[37vh] md:max-h-[82vh] select-none pointer-events-none"
        style={{ visibility: showWave ? "hidden" : "visible" }}
      />
      {!reducedMotion && wave === "video" && (
        <video
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 size-full pointer-events-none"
          style={{ opacity: playing ? 1 : 0 }}
          onLoadedData={({ currentTarget }) => {
            if (hasTransparentCorner(currentTarget)) {
              currentTarget.play().catch(() => setWave("frames"));
            } else {
              setWave("frames");
            }
          }}
          onPlaying={start}
          onEnded={finish}
          onError={() => setWave("frames")}
          src="/koala_wave.webm"
        />
      )}
      {!reducedMotion && wave === "frames" && <WaveFrames onStart={start} onFinish={finish} />}
    </>
  );
}
