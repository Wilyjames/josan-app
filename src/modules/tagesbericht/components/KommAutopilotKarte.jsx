// ============================================================
//  AUTO-KOMM (14.12.2026) — carte « Kommunikation » : « Heute automatisch erledigt: n », et en « wartet auf dich » le seul
//  vrai humain (ses offres de Weitergabe encore dans le délai). Clés AUS : rien n'est rendu (la lecture rend {an:false}).
//  Styles : jetons du thème (--sp-*, --t-*, --r-*, --tinte, --flaeche) ; aucun px hors 1px ; aucun texte technique.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { kommKarteSicht, kommHeuteLesen } from "../kommAutopilot.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 800, lineHeight: 1.25 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, lineHeight: 1.35 },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--sp-1)" },
  zeile: { display: "flex", justifyContent: "space-between", gap: "var(--sp-2)", fontSize: "var(--fs-sm)", lineHeight: 1.45 },
  wartet: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 700, lineHeight: 1.45 },
  muted: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)" },
});

export function KommAutopilotKarteAnsicht({ sicht }) {
  if (!sicht) return null;
  return (
    <section style={S.karte} aria-label={tt(sicht.titel)} data-komm-autopilot="">
      <h3 style={S.h}>{tt(sicht.titel)}</h3>
      <p style={S.satz}>{tt(sicht.erledigt)}</p>
      {sicht.zeilen.length > 0 && <ul style={S.liste}>{sicht.zeilen.map((z) => <li key={z.art} style={S.zeile}><span>{tt(z.text)}</span><strong>{z.n}</strong></li>)}</ul>}
      {sicht.wartet.length ? sicht.wartet.map((w) => <p key={w} style={S.wartet}>{tt(w)}</p>) : <p style={S.muted}>{tt(sicht.leer)}</p>}
    </section>
  );
}

export default function KommAutopilotKarte({ lesen = kommHeuteLesen }) {
  const [sicht, setSicht] = useState(null);
  const tabRunde = useTabellenRunde(/^zwilling_auftraege$|^smart_relais$/); useEffect(() => { let lebt = true; lesen().then((d) => { if (lebt) setSicht(kommKarteSicht(d)); }, () => {}); return () => { lebt = false; }; }, [lesen, tabRunde]);
  return <KommAutopilotKarteAnsicht sicht={sicht} />;
}
