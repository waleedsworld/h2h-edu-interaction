import { useEffect, useRef, useState } from "react";

export type MicStatus = "idle" | "requesting" | "live" | "denied" | "unsupported";

/**
 * Taps the real microphone and returns a live 0..100 loudness value.
 * Only runs while `enabled` is true; fully tears the audio graph down when
 * disabled or unmounted so the browser mic indicator switches off cleanly.
 */
export function useMicLevel(enabled: boolean, sensitivity = 1) {
  const [status, setStatus] = useState<MicStatus>("idle");
  const levelRef = useRef(0);
  const [level, setLevel] = useState(0);
  const sensitivityRef = useRef(sensitivity);
  sensitivityRef.current = sensitivity;

  useEffect(() => {
    if (!enabled) {
      setStatus("idle");
      setLevel(0);
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }

    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;
    let cancelled = false;
    setStatus("requesting");

    navigator.mediaDevices
      .getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AC();
        const source = ctx.createMediaStreamSource(s);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.75;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        setStatus("live");

        const tick = () => {
          analyser.getByteTimeDomainData(data);
          // RMS around the 128 midpoint → perceptual-ish loudness.
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / data.length);
          const next = Math.min(100, rms * 320 * sensitivityRef.current);
          // Smooth toward the new value so the glow eases in/out.
          levelRef.current += (next - levelRef.current) * 0.35;
          setLevel(Math.round(levelRef.current));
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      })
      .catch(() => {
        if (!cancelled) setStatus("denied");
      });

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
    };
  }, [enabled]);

  return { level, status };
}
