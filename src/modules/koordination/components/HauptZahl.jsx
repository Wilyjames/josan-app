// MA-3 · 23.12.2026 — die große Zahl einer Kachel (« 0 offen », « 0,00 € ») : aus einer gefallenen Lesung wird keine 0.
import { zahlOderStrich } from "../../../lib/planUngelesen.js";
export default function HauptZahl({ children }) {
  return <>{zahlOderStrich(String(children ?? "").replace(/^0(?= \p{L})/u, (n) => zahlOderStrich(n)))}</>;
}
