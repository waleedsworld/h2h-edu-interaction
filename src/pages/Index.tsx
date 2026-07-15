import { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Settings, Plus, Minus, Maximize2, Minimize2 } from "lucide-react";
import { toast } from "sonner";
import { STRINGS, type Lang } from "@/lib/i18n";
import { useMicLevel } from "@/hooks/use-mic-level";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { type AudioMode } from "@/components/SettingsPanel";
import { HEADER_H, computeMaxUsers, getGridLayout } from "@/lib/layout";
import { useExperiment } from "@/hooks/use-experiment";
import { EXPERIMENTS } from "@/lib/experiments";

// The settings sheet is only needed on demand, so keep it out of the
// initial bundle and load it the first time the user opens it.
const SettingsPanel = lazy(() => import("@/components/SettingsPanel"));

interface UserPanel {
  id: number;
  audioLevel: number;
}

const Index = () => {
  // Classroom preferences persist across reloads so a teacher's setup — chosen
  // language, audio source, and sensitivity — is remembered between sessions.
  const [lang, setLang] = usePersistentState<Lang>(
    "h2h.lang",
    "ur",
    (v): v is Lang => v === "ur" || v === "en",
  );
  const [mode, setMode] = usePersistentState<AudioMode>(
    "h2h.mode",
    "demo",
    (v): v is AudioMode => v === "mic" || v === "demo",
  );
  const [sensitivity, setSensitivity] = usePersistentState<number>(
    "h2h.sensitivity",
    1.4,
    (v): v is number => typeof v === "number" && v >= 0.5 && v <= 3,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Defer mounting (and downloading) the settings sheet until first opened.
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Native fullscreen so the canvas can take over a projector or TV.
  const { isFullscreen, toggle: toggleFullscreen, supported: fullscreenSupported } =
    useFullscreen();

  const t = STRINGS[lang];

  // A/B: does an always-visible "add learner" label lift panel creation?
  const ctaExp = useExperiment(EXPERIMENTS.ADD_CTA_LABEL);

  const [users, setUsers] = useState<UserPanel[]>([]);
  const [screen, setScreen] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1024,
    height: (typeof window !== "undefined" ? window.innerHeight : 768) - HEADER_H,
  });

  const maxUsers = computeMaxUsers(screen.width, screen.height);

  // Record the visitor's exposure to the CTA experiment once, on first paint.
  const exposed = useRef(false);
  useEffect(() => {
    if (exposed.current) return;
    exposed.current = true;
    ctaExp.exposure();
  }, [ctaExp]);

  // Keep the document direction in sync with the chosen language.
  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
  }, [lang, t.dir]);

  // Track viewport so the grid re-flows on resize / rotate.
  useEffect(() => {
    const onResize = () =>
      setScreen({ width: window.innerWidth, height: window.innerHeight - HEADER_H });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Real microphone loudness (only wired up in mic mode).
  const { level: micLevel, status: micStatus } = useMicLevel(mode === "mic", sensitivity);

  const prevMicStatus = useRef(micStatus);
  useEffect(() => {
    if (prevMicStatus.current !== micStatus) {
      if (micStatus === "denied") {
        toast(t.micDenied);
        setMode("demo");
      } else if (micStatus === "live") {
        toast(t.micOn);
      }
      prevMicStatus.current = micStatus;
    }
  }, [micStatus, t.micDenied, t.micOn, setMode]);

  // Drive the panels: real mic loudness in mic mode, gentle simulation in demo mode.
  useEffect(() => {
    if (mode === "mic") {
      setUsers((prev) => prev.map((u) => ({ ...u, audioLevel: micLevel })));
      return;
    }
    const interval = setInterval(() => {
      setUsers((prev) =>
        prev.map((u) => ({
          ...u,
          audioLevel: Math.random() > 0.55 ? 60 + Math.random() * 40 : 0,
        })),
      );
    }, 380);
    return () => clearInterval(interval);
  }, [mode, micLevel]);

  const addUser = useCallback(() => {
    setUsers((prev) => {
      if (prev.length >= maxUsers) {
        toast(t.userLimit);
        return prev;
      }
      toast(t.userAdded);
      // A/B conversion: a learner panel was actually created.
      ctaExp.convert({ count: prev.length + 1 });
      return [...prev, { id: (prev[prev.length - 1]?.id ?? 0) + 1, audioLevel: 0 }];
    });
  }, [maxUsers, t.userLimit, t.userAdded, ctaExp]);

  const removeUser = useCallback(() => {
    setUsers((prev) => {
      if (prev.length === 0) return prev;
      toast(t.userRemoved);
      return prev.slice(0, -1);
    });
  }, [t.userRemoved]);

  const layout = getGridLayout(users.length, screen.width, screen.height);

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-background">
      <header className="z-10 flex h-16 shrink-0 items-center justify-between gap-2 bg-primary px-3 text-white shadow-lg sm:px-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setSettingsLoaded(true);
            setSettingsOpen(true);
          }}
          aria-label={t.settings}
          className="text-white hover:bg-white/15 hover:text-white"
        >
          <Settings className="h-6 w-6" aria-hidden />
        </Button>

        <h1 className="urdu truncate text-xl font-bold sm:text-2xl">{t.title}</h1>

        <div className="flex items-center gap-1">
          {/* Fullscreen toggle — hidden where the browser can't grant it. */}
          {fullscreenSupported && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t.exitFullscreen : t.enterFullscreen}
              aria-pressed={isFullscreen}
              className="text-white hover:bg-white/15 hover:text-white"
            >
              {isFullscreen ? (
                <Minimize2 className="h-5 w-5" aria-hidden />
              ) : (
                <Maximize2 className="h-5 w-5" aria-hidden />
              )}
            </Button>
          )}

          <div className="min-w-[90px] text-end text-[11px] leading-tight opacity-90 sm:text-xs">
            <p>
              {t.maxUsers}: <span className="tabular-nums font-semibold">{maxUsers}</span>
            </p>
            <p className="tabular-nums" aria-hidden>
              {screen.width}×{screen.height}
            </p>
          </div>
        </div>
      </header>

      <main className="relative flex-1 overflow-hidden">
        {users.length === 0 ? (
          <div className="flex h-full items-center justify-center p-6">
            <div className="max-w-md space-y-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <User className="h-8 w-8" aria-hidden />
              </div>
              <h2 className="text-2xl font-bold text-textColor">{t.welcomeHeading}</h2>
              <p className="text-textColor/80">{t.welcomeBody}</p>
            </div>
          </div>
        ) : (
          <div className="grid h-full w-full p-3 transition-all duration-300" style={layout}>
            {users.map((user) => {
              const speaking = user.audioLevel > 12;
              const glow = Math.min(1, user.audioLevel / 100);
              return (
                <Card
                  key={user.id}
                  role="img"
                  aria-label={`${t.user} ${user.id}${speaking ? ` — ${t.listening}` : ""}`}
                  className={`speaking-panel relative flex items-center justify-center overflow-hidden border-0 bg-gray-900 transition-shadow duration-150 ${
                    speaking ? "is-speaking" : ""
                  }`}
                  style={
                    {
                      "--glow": glow.toFixed(2),
                    } as React.CSSProperties
                  }
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <User
                      className="h-7 w-7 transition-colors"
                      style={{ color: speaking ? "#83C5BE" : "#4b5563" }}
                      aria-hidden
                    />
                    <span className="text-xs font-medium text-white/90 tabular-nums">{user.id}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Controls */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center p-4 sm:inset-x-auto sm:end-4 sm:justify-end">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/90 p-1.5 shadow-xl backdrop-blur supports-[backdrop-filter]:bg-white/70">
            <Button
              onClick={removeUser}
              variant="outline"
              size="icon"
              className="rounded-full"
              disabled={users.length === 0}
              aria-label={t.removeUser}
            >
              <Minus className="h-5 w-5" aria-hidden />
            </Button>
            <span
              className="min-w-[2ch] text-center text-sm font-semibold tabular-nums text-textColor"
              aria-hidden
            >
              {users.length}
            </span>
            <span role="status" aria-live="polite" className="sr-only">
              {t.learnersOnScreen(users.length)}
            </span>
            <Button
              onClick={addUser}
              className="gap-2 rounded-full pe-4 ps-3"
              aria-label={t.addUser}
            >
              <Plus className="h-5 w-5" aria-hidden />
              <span className={ctaExp.isVariant("always") ? "inline" : "hidden sm:inline"}>
                {t.addUser}
              </span>
            </Button>
          </div>
        </div>
      </main>

      {settingsLoaded && (
        <Suspense fallback={null}>
          <SettingsPanel
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            t={t}
            lang={lang}
            onLangChange={setLang}
            mode={mode}
            onModeChange={setMode}
            sensitivity={sensitivity}
            onSensitivityChange={setSensitivity}
            micStatus={micStatus}
          />
        </Suspense>
      )}
    </div>
  );
};

export default Index;
