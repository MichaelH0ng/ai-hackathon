import { ArrowRight, Check, Landmark, PencilLine, ScanLine, Sparkles, Target } from "lucide-react";
import { greeting } from "../lib/homeInsights";
import { PageBanner } from "./PageBanner";
import { ConnectButton } from "./MoneyDashboard";

/**
 * Home for someone with no accounts yet (no bank connected, no manual balances).
 * Instead of a dashboard full of $0s, it shows the three steps that make the
 * numbers real. NorthStar does not guess a safe-to-spend amount without them.
 */
export function FirstRunHome({ profileName = "", hasGoals, canConnect, onConnected, onAddManual, onSample, onNewGoal, onCheck }: {
  profileName?: string;
  hasGoals: boolean;
  /** False when the server has no Plaid keys: manual accounts are the only option. */
  canConnect: boolean;
  onConnected: () => void;
  onAddManual: () => void;
  onSample: () => void;
  onNewGoal: () => void;
  onCheck: () => void;
}) {
  const firstName = profileName.trim().split(/\s+/)[0] ?? "";
  return (
    <section className="first-run" aria-label="Get started with NorthStar">
      <PageBanner
        icon={<Sparkles size={15} aria-hidden="true" />}
        kicker="YOUR NORTHSTAR"
        lead={firstName ? `${greeting()},` : "Welcome to"}
        highlight={firstName || "NorthStar"}
      />
      <div className="clay wealth-accent first-run-card">
        <h2>Let's get your numbers in</h2>
        <p className="first-run-lead">Your safe-to-spend amount, bills, and net worth all come from your accounts. Until you add one, NorthStar won't guess.</p>
        <ol className="first-run-steps">
          <li className="first-run-step">
            <span className="first-run-icon" aria-hidden="true"><Landmark size={20} /></span>
            <div className="first-run-body">
              <h3>Add your money</h3>
              <p>{canConnect ? "Connect your bank through Plaid so balances and activity update on their own, or type in a balance yourself." : "Type in your account balances. They're saved in this browser only."}</p>
              <div className="first-run-actions">
                {canConnect && <ConnectButton label="Connect a bank" kind="all" onConnected={onConnected} />}
                <button type="button" className="wealth-secondary" onClick={onAddManual}><PencilLine size={16} aria-hidden="true" /> Enter a balance</button>
              </div>
              <button type="button" className="first-run-link" onClick={onSample}>Just exploring? Use sample accounts <ArrowRight size={14} aria-hidden="true" /></button>
            </div>
          </li>
          <li className={`first-run-step${hasGoals ? " is-done" : ""}`}>
            <span className="first-run-icon" aria-hidden="true">{hasGoals ? <Check size={20} strokeWidth={3} /> : <Target size={20} />}</span>
            <div className="first-run-body">
              <h3>Set a savings goal{hasGoals && <span className="first-run-done">Done</span>}</h3>
              <p>A laptop, a trip home, an emergency fund. Pick a target and a weekly amount and see your finish date.</p>
              {!hasGoals && <div className="first-run-actions"><button type="button" className="wealth-secondary" onClick={onNewGoal}>Create a goal</button></div>}
            </div>
          </li>
          <li className="first-run-step">
            <span className="first-run-icon" aria-hidden="true"><ScanLine size={20} /></span>
            <div className="first-run-body">
              <h3>Check a purchase</h3>
              <p>Type a price or snap a photo of a tag. Once your accounts are in, NorthStar tells you if it fits.</p>
              <div className="first-run-actions"><button type="button" className="wealth-secondary" onClick={onCheck}>Try a price check</button></div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}

/**
 * The same "no accounts yet" idea as Home, for the other tabs. Each page says what
 * it can and can't do without accounts; the actions are the same everywhere.
 */
export function NoAccountsBanner({ title = "You haven't added any accounts yet", children, canConnect, onConnected, onAddManual, onSample, manual = true }: {
  title?: string;
  children: React.ReactNode;
  canConnect: boolean;
  onConnected: () => void;
  onAddManual: () => void;
  onSample: () => void;
  /** Activity needs a bank connection; a typed-in balance has no transactions. */
  manual?: boolean;
}) {
  return (
    <section className="clay wealth-accent no-accounts" aria-labelledby="no-accounts-title">
      <span className="first-run-icon" aria-hidden="true"><Landmark size={20} /></span>
      <div className="first-run-body">
        <h2 id="no-accounts-title">{title}</h2>
        <p>{children}</p>
        <div className="first-run-actions">
          {canConnect && <ConnectButton label="Connect a bank" kind="all" onConnected={onConnected} />}
          {manual && <button type="button" className="wealth-secondary" onClick={onAddManual}><PencilLine size={16} aria-hidden="true" /> Enter a balance</button>}
        </div>
        <button type="button" className="first-run-link" onClick={onSample}>Just exploring? Use sample accounts <ArrowRight size={14} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
