import { Bot, Download, HardDrive, Landmark, Server, ShieldCheck, Trash2 } from "lucide-react";
import { BackButton, Card } from "./ui";

/**
 * How NorthStar handles your data, in plain language. Keep this in step with the
 * code: if a feature starts sending or saving something new, say so here.
 */
export function PrivacyPage({ onBack, onSettings }: { onBack: () => void; onSettings: () => void }) {
  return (
    <div className="space-y-3 privacy-page">
      <BackButton onClick={onBack} />
      <Card>
        <h1 className="text-2xl font-bold text-stone-900">Your data in NorthStar</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          What NorthStar saves, where it goes, and how to take it with you or delete it. Last updated December 4, 2026.
        </p>
      </Card>

      <Section icon={<HardDrive size={19} />} title="Saved in this browser">
        <p>Your profile, hourly pay, goals, plan numbers, manual account balances, Polaris chat history, and preferences like theme and hidden amounts.</p>
        <p>This stays on this device. Clearing your browser data, or using <strong>Delete my data</strong> in Settings, removes it.</p>
      </Section>

      <Section icon={<Landmark size={19} />} title="Bank connections (Plaid)">
        <p>When you connect a bank, you sign in on Plaid's or your bank's own screen. NorthStar never sees your bank password and can't move money.</p>
        <p>NorthStar can read balances, transactions, holdings, and card details from the accounts you choose to share. Plaid handles that connection under its own <a className="privacy-link" href="https://plaid.com/legal/#end-user-privacy-policy" target="_blank" rel="noreferrer">end user privacy policy</a>.</p>
      </Section>

      <Section icon={<Server size={19} />} title="Saved on the NorthStar server">
        <p>The keys Plaid issues for each connection, plus your synced transactions and a daily net-worth snapshot. The keys never reach your browser.</p>
        <p>To remove a bank, go to <strong>Accounts → Edit accounts → Disconnect</strong>. Check <strong>Also delete its saved history</strong> to remove its transactions too.</p>
      </Section>

      <Section icon={<Bot size={19} />} title="Sent to Claude (Anthropic)">
        <p>Some features send data to Claude, an AI model made by Anthropic, through the NorthStar server:</p>
        <ul className="privacy-list">
          <li><strong>Polaris chat:</strong> your question and a summary of your dashboard (balances, recent transactions, goals).</li>
          <li><strong>Photo price check:</strong> the photo you take.</li>
          <li><strong>Safe-to-spend explanations and savings plans:</strong> the numbers behind them.</li>
        </ul>
        <p>Typing a price, viewing your dashboard, and the built-in answers don't use Claude. <strong>Hide amounts</strong> only hides numbers on your screen. It doesn't change what Polaris sends.</p>
      </Section>

      <Section icon={<ShieldCheck size={19} />} title="What NorthStar doesn't do">
        <ul className="privacy-list">
          <li>Sell your data or show ads.</li>
          <li>Move money, make trades, or give personalized investment advice. It's a planning tool.</li>
          <li>Share your data with anyone besides Plaid and Anthropic, for the features above.</li>
        </ul>
      </Section>

      <Card>
        <h2 className="font-bold text-stone-900">Take it with you or delete it</h2>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">
          In Settings, <Download size={14} className="inline align-[-2px]" aria-hidden="true" /> <strong>Export my data</strong> downloads everything saved in this browser as a file. <Trash2 size={14} className="inline align-[-2px]" aria-hidden="true" /> <strong>Delete my data</strong> erases it. Bank transactions can be exported as CSV from the Activity page.
        </p>
        <button type="button" className="wealth-secondary mt-3" onClick={onSettings}>Go to Settings</button>
      </Card>

      <p className="px-1 text-xs leading-relaxed text-stone-500">
        NorthStar is a student project that runs for one person at a time. It isn't set up yet to keep data for many users.
      </p>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700" aria-hidden="true">{icon}</span>
        <div className="min-w-0 space-y-2 text-sm leading-relaxed text-stone-600">
          <h2 className="text-base font-bold text-stone-900">{title}</h2>
          {children}
        </div>
      </div>
    </Card>
  );
}
