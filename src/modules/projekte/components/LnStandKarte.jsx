// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (11.12.2026) — la trace À L'ÉCRAN de ce qui fait foi (clé
//  `projekte:ln_stand_massgeblich_1211` ; monté seulement AN, pour un projet « Infrago Büro »). Lecture seule : rien n'est écrit.
//  Montre : les LN envoyés qui font foi (Nr · Version · comment · quand), par Los la quantité « verbraucht laut LN » de chaque
//  position, le rapprochement avec un Abruf saisi / facturé de la même LN-Nr. (écart), un LN sans Los déterminable et les
//  lignes « ungeklärt » (ni position, ni Mehrleistung). Aucun nom de personne.
// ============================================================
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { QUELLE_TEXT } from "../lnStandMassgeblich.js";

const zahl = (n) => (+n || 0).toLocaleString("de-DE", { maximumFractionDigits: 3 });
const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const OHNE = [];

export default function LnStandKarte({ lnStand = null, losId = null, positionen = OHNE, versandGelesen = true }) {
  if (!lnStand) return null;
  const los = losId ? (lnStand.jeLos || {})[losId] || null : null;
  const lns = los ? los.lns : lnStand.lns || OHNE;
  const pos = (Array.isArray(positionen) ? positionen : OHNE).filter(Boolean);
  const kurz = (nr) => { const p = pos.find((x) => String(x.nr || "").replace(/\.+$/, "") === nr); return p ? `${nr} · ${p.kurztext || ""}` : nr; };
  const mengen = los ? Object.entries(los.mengen || {}) : [];
  const abgleich = los ? (los.abgleich || []).filter((a) => a.abweichung.length) : [];
  const ungeklaert = los ? los.lns.flatMap((l) => l.ungeklaert.map((u) => ({ ...u, ln: l.ln }))) : [];
  return (
    <div className="hint" role="status" data-testid={losId ? `ln-stand-los-${losId}` : "ln-stand"} style={{ minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <LinienIcon name="doc" size={16} /><b>{tt("Stand laut gesendeten LN (maßgeblich)")}</b>
        <span className="fns">{lns.length ? `${lns.length} LN` : tt("noch kein gesendeter LN")}</span>
      </div>
      {lns.length > 0 && <ul className="fns" style={{ margin: "6px 0 0", paddingLeft: 18 }} data-testid="ln-stand-lns">
        {lns.map((l) => <li key={l.schluessel} data-testid="ln-stand-ln">{l.ln || tt("ohne Nr.")} · v{l.version} · {tt(QUELLE_TEXT[l.quelle] || l.quelle)}{l.am ? ` ${tag(l.am)}` : ""}</li>)}
      </ul>}
      {mengen.length > 0 && <ul className="fns" style={{ margin: "6px 0 0", paddingLeft: 18 }} data-testid="ln-stand-mengen">
        {mengen.map(([nr, m]) => <li key={nr}>{kurz(nr)}: <b className="tnum">{zahl(m)}</b> {tt("verbraucht laut LN")}</li>)}
      </ul>}
      {abgleich.map((a) => <div key={a.ln} className="fns trk-ocker" data-testid="ln-stand-abgleich">⚠ {a.ln}{a.rechnungNr ? ` (${tt("Rechnung")} ${a.rechnungNr})` : ""}: {tt("Abruf weicht vom gesendeten LN ab — es zählt der LN")} · {a.abweichung.map((d) => `${d.nr}: ${zahl(d.abruf)} → ${zahl(d.ln)}`).join(" · ")}</div>)}
      {ungeklaert.length > 0 && <div className="fns" data-testid="ln-stand-ungeklaert">{tt("Ungeklärte LN-Zeilen (nicht gezählt)")}: {ungeklaert.map((u, i) => <span key={i}>{i ? " · " : ""}{u.ln} {tt(u.text)} ({zahl(u.menge)})</span>)}</div>}
      {!losId && (lnStand.ohneLos || OHNE).length > 0 && <div className="fns trk-rot" data-testid="ln-stand-ohne-los">⚠ {tt("LN ohne bestimmbares Los (nicht gezählt)")}: {lnStand.ohneLos.map((x) => x.ln || x.schluessel).join(", ")}</div>}
      {!versandGelesen && <div className="fns" data-testid="ln-stand-versand-ungelesen">{tt("E-Mail-Versandjournal nicht gelesen — es zählen die Versand-Marken der Dokumente.")}</div>}
    </div>
  );
}
