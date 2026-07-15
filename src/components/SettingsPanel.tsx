import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Mic, Sparkles, Loader2, AlertCircle } from "lucide-react";
import type { Lang, Strings } from "@/lib/i18n";
import type { MicStatus } from "@/hooks/use-mic-level";

export type AudioMode = "mic" | "demo";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  t: Strings;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  mode: AudioMode;
  onModeChange: (mode: AudioMode) => void;
  sensitivity: number;
  onSensitivityChange: (value: number) => void;
  micStatus: MicStatus;
}

const SettingsPanel = ({
  open,
  onOpenChange,
  t,
  lang,
  onLangChange,
  mode,
  onModeChange,
  sensitivity,
  onSensitivityChange,
  micStatus,
}: Props) => {
  const side = t.dir === "rtl" ? "right" : "left";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={side} dir={t.dir} className="w-[88vw] max-w-sm overflow-y-auto">
        <SheetHeader className="text-start">
          <SheetTitle className="text-primary">{t.settings}</SheetTitle>
          <SheetDescription>{t.settingsDesc}</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-8">
          {/* Audio source */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-textColor/80">{t.audioSource}</legend>
            <div className="grid grid-cols-2 gap-3">
              <ModeCard
                active={mode === "mic"}
                onClick={() => onModeChange("mic")}
                icon={<Mic className="h-5 w-5" aria-hidden />}
                label={t.micMode}
              />
              <ModeCard
                active={mode === "demo"}
                onClick={() => onModeChange("demo")}
                icon={<Sparkles className="h-5 w-5" aria-hidden />}
                label={t.demoMode}
              />
            </div>
            <p className="text-xs text-textColor/75">{t.micHint}</p>
            {mode === "mic" && (
              <div role="status" aria-live="polite" className="min-h-[1.25rem]">
                {micStatus === "requesting" && (
                  <p className="flex items-center gap-2 text-xs font-medium text-textColor/75">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    {t.micRequesting}
                  </p>
                )}
                {micStatus === "live" && (
                  <p className="flex items-center gap-2 text-xs font-medium text-primary">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                    </span>
                    {t.listening}…
                  </p>
                )}
                {micStatus === "denied" && (
                  <p role="alert" className="flex items-start gap-2 text-xs font-medium text-destructive">
                    <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
                    {t.micDenied}
                  </p>
                )}
                {micStatus === "unsupported" && (
                  <p role="alert" className="flex items-start gap-2 text-xs font-medium text-destructive">
                    <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
                    {t.micUnsupported}
                  </p>
                )}
              </div>
            )}
          </fieldset>

          {/* Sensitivity */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="sensitivity">{t.sensitivity}</Label>
              <span className="text-xs tabular-nums text-textColor/70">{sensitivity.toFixed(1)}×</span>
            </div>
            <Slider
              id="sensitivity"
              min={0.5}
              max={3}
              step={0.1}
              value={[sensitivity]}
              onValueChange={(v) => onSensitivityChange(v[0])}
              aria-label={t.sensitivity}
            />
          </div>

          {/* Language */}
          <div className="space-y-3">
            <Label>{t.language}</Label>
            <div className="grid grid-cols-2 gap-3">
              <ModeCard active={lang === "ur"} onClick={() => onLangChange("ur")} label="اردو" />
              <ModeCard active={lang === "en"} onClick={() => onLangChange("en")} label="English" />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

const ModeCard = ({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  label: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 px-3 py-4 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
      active
        ? "border-primary bg-primary/10 text-primary shadow-sm"
        : "border-border bg-transparent text-textColor/80 hover:border-primary/40 hover:bg-primary/5 hover:text-textColor"
    }`}
  >
    {icon}
    {label}
  </button>
);

export default SettingsPanel;
