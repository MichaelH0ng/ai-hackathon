import { useState } from "react";
import { CalendarDays, Download, Moon, ShieldCheck, Sun, Trash2 } from "lucide-react";
import { deleteLocalData, downloadLocalData } from "../lib/localData";
import { addDays, daysBetween, formatDate } from "../lib/dates";
import type { NetWorthSnapshot } from "../lib/money";
import type { Theme } from "../lib/theme";
import type { Profile } from "../lib/types";
import { BackButton, Button, Card, NumberField } from "./ui";
import { PolarisVoiceSettings } from "./PolarisVoiceSettings";

export function Settings({
  profile,
  onProfile,
  theme,
  onTheme,
  onDemo,
  onReset,
  onBack,
  onPrivacy,
  snapshots = [],
}: {
  profile: Profile;
  onProfile: (p: Profile) => void;
  theme: Theme;
  onTheme: (t: Theme) => void;
  onDemo: () => void;
  onReset: () => void;
  onBack: () => void;
  onPrivacy: () => void;
  snapshots?: NetWorthSnapshot[];
}) {
  return (
    <div className="space-y-3">
      <BackButton onClick={onBack} />
      <Card>
        <h2 className="text-xl font-bold text-stone-900">Settings</h2>
        <div className="mt-4">
          <NumberField
            label="Your hourly pay (optional)"
            value={profile.hourlyWage ?? ""}
            onChange={(v) => onProfile({ ...profile, hourlyWage: v === "" ? null : v })}
            suffix="/hr"
            hint={`Check a price will say "that's 2h 10m of work".`}
          />
        </div>
      </Card>
      <Card>
        <h3 className="font-bold text-stone-900">Appearance</h3>
        <p className="mb-3 text-sm text-stone-600">Choose how NorthStar looks on this device.</p>
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-2">
          {([
            { value: "light", label: "Light", Icon: Sun },
            { value: "dark", label: "Dark", Icon: Moon },
          ] as const).map(({ value, label, Icon }) => (
            <button
              key={value}
              role="radio"
              aria-checked={theme === value}
              onClick={() => onTheme(value)}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold ring-1 transition-colors duration-200 ${
                theme === value ? "bg-brand-600 text-white ring-brand-600" : "bg-stone-100 text-stone-800 ring-[var(--night-border)] hover:bg-stone-200"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </Card>
      <YourData onPrivacy={onPrivacy} />
      <DataHistory snapshots={snapshots} />
      <PolarisVoiceSettings />
      <Card>
        <h3 className="font-bold text-stone-900">Demo</h3>
        <p className="mb-3 text-sm text-stone-600">Loads the $1,199 new phone and spring break savings examples. Replaces your current goals.</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={onDemo}>
            Load demo
          </Button>
          <Button variant="ghost" className="text-[var(--tone-danger)]" onClick={onReset}>
            Start over
          </Button>
        </div>
      </Card>
    </div>
  );
}

function DataHistory({ snapshots }: { snapshots: NetWorthSnapshot[] }) {
  const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.at(-1)?.date;
  const ranges = latest
    ? [
        { label: "1 month", start: addDays(latest, -30) },
        { label: "3 months", start: addDays(latest, -90) },
        { label: "Year to date", start: `${latest.slice(0, 4)}-01-01` },
        { label: "All tracked", start: sorted[0]?.date ?? latest },
      ].map((range) => {
        const expected = Math.max(1, daysBetween(range.start, latest) + 1);
        const recorded = new Set(sorted.filter((snapshot) => snapshot.date >= range.start && snapshot.date <= latest).map((snapshot) => snapshot.date)).size;
        return { ...range, expected, recorded, pct: Math.min(100, Math.round(recorded / expected * 100)) };
      })
    : [];

  return <Card>
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><CalendarDays size={19} aria-hidden="true" /></span>
      <div>
        <h3 className="font-bold text-stone-900">Data history</h3>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">NorthStar saves one daily net-worth snapshot at 3:15 AM while this local API is running. Missed days stay visible as gaps.</p>
      </div>
    </div>
    {latest ? <>
      <p className="mt-4 text-sm text-stone-600">Recording since <strong className="text-stone-900">{formatDate(sorted[0].date)}</strong> · latest snapshot <strong className="text-stone-900">{formatDate(latest)}</strong></p>
      <div className="mt-3 grid grid-cols-2 gap-2" aria-label="Recorded daily coverage by chart range">
        {ranges.map((range) => <div key={range.label} className="rounded-xl bg-stone-50 p-3 ring-1 ring-[var(--night-border)]">
          <div className="flex items-baseline justify-between gap-2"><span className="text-xs font-semibold text-stone-600">{range.label}</span><strong className="shrink-0 text-xs tabular-nums text-stone-900">{range.recorded}/{range.expected}</strong></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-brand-500 transition-[width] duration-300" style={{ width: `${range.pct}%` }} /></div>
        </div>)}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-stone-500">A complete range has one snapshot for every calendar day. Before then, the graph can still show estimated transaction history; it is not a statement.</p>
    </> : <p className="mt-3 text-sm text-stone-600">Your first snapshot appears after NorthStar successfully loads all connected accounts.</p>}
  </Card>;
}

/** Export or erase everything NorthStar saved in this browser. Delete asks first. */
function YourData({ onPrivacy }: { onPrivacy: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [exported, setExported] = useState(false);
  return <Card>
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><ShieldCheck size={19} aria-hidden="true" /></span>
      <div>
        <h3 className="font-bold text-stone-900">Your data</h3>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">Your goals, plan, manual accounts, and Polaris chat are saved in this browser. <button type="button" className="privacy-link" onClick={onPrivacy}>How NorthStar handles your data</button></p>
      </div>
    </div>
    {!confirming ? <div className="mt-4 grid grid-cols-2 gap-2">
      <Button variant="secondary" onClick={() => { downloadLocalData(); setExported(true); }}>
        <span className="inline-flex items-center gap-2"><Download className="h-4 w-4" aria-hidden="true" /> Export my data</span>
      </Button>
      <Button variant="ghost" className="text-[var(--tone-danger)]" onClick={() => setConfirming(true)}>
        <span className="inline-flex items-center gap-2"><Trash2 className="h-4 w-4" aria-hidden="true" /> Delete my data</span>
      </Button>
    </div> : <div className="mt-4 rounded-xl bg-[var(--tone-danger-soft)] p-3 text-sm text-[var(--color-ink)]" role="group" aria-labelledby="delete-data-title">
      <p id="delete-data-title" className="font-bold">Delete everything NorthStar saved in this browser?</p>
      <p className="mt-1 leading-relaxed">Your profile, goals, plan, manual accounts, Polaris chat, and preferences will be erased. This can't be undone{exported ? "." : ", so export first if you want a copy."} Connected banks stay connected; disconnect them in Accounts → Edit accounts.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => setConfirming(false)}>Keep my data</Button>
        <Button variant="ghost" className="text-[var(--tone-danger)] ring-1 ring-[var(--tone-danger)]" onClick={() => { deleteLocalData(); window.location.assign(window.location.pathname); }}>Delete it</Button>
      </div>
    </div>}
  </Card>;
}
