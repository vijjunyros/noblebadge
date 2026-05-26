import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: "issue", type: "function", stateMutability: "nonpayable", inputs: [{ name: "recipient", type: "address" }, { name: "name", type: "string" }, { name: "description", type: "string" }], outputs: [{ type: "uint256" }] },
  { name: "getBadge", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ name: "issuer", type: "address" }, { name: "recipient", type: "address" }, { name: "name", type: "string" }, { name: "description", type: "string" }, { name: "issuedAt", type: "uint256" }] },
  { name: "getIssued", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256[]" }] },
  { name: "getReceived", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256[]" }] },
  { name: "totalBadges", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;
const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#080b14", color: "#e2e8f0", fontFamily: "Inter,sans-serif", padding: "24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 700, color: "#60a5fa" },
  tabs: { display: "flex", gap: 8, marginBottom: 24 },
  tab: (a: boolean) => ({ padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", background: a ? "#60a5fa" : "#1e2533", color: a ? "#000" : "#94a3b8", fontWeight: 600 }),
  card: { background: "#111827", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #1e2533" },
  label: { display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 },
  input: { width: "100%", background: "#1e2533", border: "1px solid #374151", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, boxSizing: "border-box" as const, marginBottom: 14 },
  btn: { background: "#60a5fa", color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, marginRight: 8 },
};
function BadgeCard({ id }: { id: bigint }) {
  const { data } = useReadContract({ address: ADDR, abi: ABI, functionName: "getBadge", args: [id] });
  if (!data) return null;
  const [issuer, recipient, name, description, issuedAt] = data as [string, string, string, string, bigint];
  return (
    <div style={s.card}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>🏅 {name}</div>
      <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>{description}</div>
      <div style={{ fontSize: 11, color: "#64748b" }}>From: {issuer.slice(0, 12)}... → {recipient.slice(0, 12)}... • {new Date(Number(issuedAt) * 1000).toLocaleDateString()}</div>
    </div>
  );
}
export default function App() {
  const { isConnected } = useAccount();
  const [tab, setTab] = useState<"received" | "issued" | "issue">("received");
  const [form, setForm] = useState({ recipient: "", name: "", description: "" });
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: confirming } = useWaitForTransactionReceipt({ hash });
  const { data: issued } = useReadContract({ address: ADDR, abi: ABI, functionName: "getIssued" });
  const { data: received } = useReadContract({ address: ADDR, abi: ABI, functionName: "getReceived" });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalBadges" });
  return (
    <div style={s.page}>
      <div style={s.header}>
        <div><div style={s.title}>🏅 NobleBadge</div><div style={{ fontSize: 13, color: "#64748b" }}>On-chain badges • {total?.toString() ?? 0} badges</div></div>
        <ConnectButton />
      </div>
      {!isConnected ? <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>Connect wallet to issue or view badges</div> : (
        <>
          <div style={s.tabs}>
            <button style={s.tab(tab === "received")} onClick={() => setTab("received")}>Received</button>
            <button style={s.tab(tab === "issued")} onClick={() => setTab("issued")}>Issued</button>
            <button style={s.tab(tab === "issue")} onClick={() => setTab("issue")}>Issue</button>
          </div>
          {tab === "received" && <div>{(received as bigint[])?.length ? (received as bigint[]).map(id => <BadgeCard key={id.toString()} id={id} />) : <div style={{ color: "#64748b", padding: 20 }}>No badges received</div>}</div>}
          {tab === "issued" && <div>{(issued as bigint[])?.length ? (issued as bigint[]).map(id => <BadgeCard key={id.toString()} id={id} />) : <div style={{ color: "#64748b", padding: 20 }}>No badges issued</div>}</div>}
          {tab === "issue" && (
            <div style={s.card}>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>Issue Badge</div>
              <label style={s.label}>Recipient Address</label>
              <input style={s.input} value={form.recipient} onChange={e => setForm({ ...form, recipient: e.target.value })} placeholder="0x..." />
              <label style={s.label}>Badge Name</label>
              <input style={s.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Top Contributor, MVP, etc..." />
              <label style={s.label}>Description</label>
              <input style={s.input} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Reason for this badge..." />
              <button style={{ ...s.btn, opacity: isPending || confirming ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "issue", args: [form.recipient as `0x${string}`, form.name, form.description] })} disabled={isPending || confirming}>{isPending || confirming ? "Issuing..." : "Issue Badge 🏅"}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
