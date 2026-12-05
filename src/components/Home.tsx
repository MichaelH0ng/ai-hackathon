import { Camera } from "lucide-react";
import { formatDate } from "../lib/dates";
import { formatMoney, formatWeeks, projectedDate, weeksToGoal } from "../lib/finance";
import type { Decision, Goal, MoneyGoal } from "../lib/types";
import { Button, Card, Progress } from "./ui";

/** Home dashboard: every goal side by side, plus insights from the choices you've made. */
export function Home({
  goals,
  history,
  onOpen,
  onNew,
  onCheck,
}: {
  goals: Goal[];
  history: Decision[];
  onOpen: (id: string) => void;
  onNew: () => void;
  onCheck: () => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold text-ink">My goals</h1>
        <p className="text-stone-600">Everything you're working toward, side by side.</p>
      </div>

      <button
        onClick={onCheck}
        className="flex w-full items-center gap-4 rounded-3xl bg-brand-600 p-4 text-left text-white shadow-[0_5px_0_0_rgb(59_7_100/0.25)] transition-all duration-200 hover:bg-brand-700 active:translate-y-0.5"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Camera className="h-6 w-6" aria-hidden="true" /></span>
        <span>
          <span className="block font-display text-lg font-bold">Thinking about buying something?</span>
          <span className="block text-sm text-brand-100">Snap the price tag or type the price to see what it costs your goals.</span>
        </span>
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        {goals.map((g) => (
          <button key={g.id} onClick={() => onOpen(g.id)} className="rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-[var(--night-border)] hover:ring-brand-500">
            <MoneySummary goal={g} />
            <p className="mt-3 text-sm font-semibold text-brand-700">Open →</p>
          </button>
        ))}
      </div>

      <Button className="w-full" onClick={onNew}>+ Add a goal</Button>

      <Insights history={history} />
    </div>
  );
}

function MoneySummary({ goal }: { goal: MoneyGoal }) {
  const weeks = weeksToGoal(goal.target, goal.saved, goal.weekly);
  const finish = projectedDate(weeks);
  const late = goal.deadline && finish && finish > goal.deadline;
  return (
    <>
      <p className="text-xs font-medium uppercase text-stone-500">💰 Saving</p>
      <p className="text-lg font-bold text-stone-900">{goal.name}</p>
      <div className="mt-2"><Progress value={goal.saved / goal.target} /></div>
      <p className="mt-1 text-sm text-stone-700">{formatMoney(goal.saved)} of {formatMoney(goal.target)}</p>
      <p className={`text-sm ${late ? "text-[var(--tone-caution)]" : "text-stone-600"}`}>
        {weeks === 0 ? "Funded 🎉" : `${formatWeeks(weeks)} to go${finish ? ` · ~${formatDate(finish)}` : ""}`}
        {late && " (behind your date)"}
      </p>
    </>
  );
}

/** Personalized habit insights from logged decisions. */
function Insights({ history }: { history: Decision[] }) {
  if (!history.length) {
    return (
      <Card className="text-sm text-stone-600">
        <p className="font-semibold text-stone-900">Your choices</p>
        Check a price and skip it, or buy it. Your choices will add up here.
      </Card>
    );
  }
  const sooner = history.filter((d) => (d.effectDays ?? 0) > 0).reduce((s, d) => s + (d.effectDays ?? 0), 0);
  const later = history.filter((d) => (d.effectDays ?? 0) < 0).reduce((s, d) => s - (d.effectDays ?? 0), 0);
  const kept = history.filter((d) => (d.amount ?? 0) > 0).reduce((s, d) => s + (d.amount ?? 0), 0);

  return (
    <Card>
      <p className="font-semibold text-stone-900">Your choices</p>
      <div className="mt-2 grid grid-cols-2 gap-2 text-center text-sm">
        <div className="rounded-xl bg-[var(--tone-good-soft)] p-2">
          <p className="text-xl font-bold text-[var(--tone-good)]">{Math.round(sooner)} days</p>
          <p className="text-xs text-[var(--tone-good)]">gained toward goals</p>
        </div>
        <div className="rounded-xl bg-[var(--tone-caution-soft)] p-2">
          <p className="text-xl font-bold text-[var(--tone-caution)]">{Math.round(later)} days</p>
          <p className="text-xs text-[var(--tone-caution)]">spent on things you chose</p>
        </div>
      </div>
      {kept > 0 && (
        <p className="mt-2 text-sm text-stone-700">
          {kept > 0 && <>You kept {formatMoney(kept)} by choosing alternatives. </>}
        </p>
      )}
      <ul className="mt-3 space-y-1 text-sm">
        {history.slice(-6).reverse().map((d) => (
          <li key={d.id} className="flex justify-between gap-2">
            <span className="text-stone-700">{d.label}</span>
            <span className={`shrink-0 font-medium ${(d.effectDays ?? 0) >= 0 ? "text-[var(--tone-good)]" : "text-[var(--tone-caution)]"}`}>
              {d.effectDays != null && d.effectDays !== 0
                ? `${d.effectDays > 0 ? "−" : "+"}${Math.abs(Math.round(d.effectDays))}d`
                : "on track"}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-stone-500">−Nd means your goal got N days closer. +Nd means N days later.</p>
    </Card>
  );
}
