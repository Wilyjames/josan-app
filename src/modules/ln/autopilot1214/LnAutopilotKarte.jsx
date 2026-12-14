// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — LA CARTE « LN läuft von allein » (LN-Management).
//  « Heute automatisch erledigt: n » ; en « wartet auf dich » SEULEMENT ce qui attend vraiment un humain : une action
//  irréversible pendant son délai d'Einspruch (bouton « Stoppen », motif obligatoire). Rendue sous les deux clés
//  seulement (useLnAutopilot rend null sinon). Textes en allemand, durées en « Std. ».
// ============================================================
import "./lnAutopilotKarte.css";
import { frage } from "../../../lib/frage.js";
import { restText } from "./regeln.js";

const ART_TEXT = Object.freeze({
  anfrage_erstanforderung: "LN angefordert",
  anfrage_erinnerung: "Erinnerungen",
  versand_nachholen: "Versand nachgeholt",
  nachtrag_aus_mehrleistung: "Nachträge aus Mehrleistungen",
});

export default function LnAutopilotKarte({ autopilot }) {
  if (!autopilot) return null;
  const h = autopilot.heute || {};
  const n = Number(h.erledigt_heute) || 0;
  const offen = Array.isArray(h.einspruch_offen) ? h.einspruch_offen : [];
  const je = h.je_art && typeof h.je_art === "object" ? Object.entries(h.je_art).filter(([, z]) => z > 0) : [];
  const stoppen = async (v) => {
    const a = await frage({ titel: "Automatische Aktion stoppen", text: `${v.titel} — sie läuft sonst von allein.`, okLabel: "Stoppen",
      eingabe: { label: "Warum soll sie nicht laufen?", pflicht: true } });
    const grund = a && a.ok ? String(a.text || "").trim() : "";
    if (grund.length < 3) return;
    try { await autopilot.einspruch(v.id, grund); } catch { /* le serveur garde l'action ; la carte se relit au passage suivant */ }
  };
  return (
    <section className="lnap-karte" aria-label="LN läuft von allein">
      <div className="lnap-kopf">
        <span className="lnap-titel">LN läuft von allein · Heute automatisch erledigt</span>
        <span className="lnap-zahl">{n}</span>
      </div>
      {je.length > 0 && <div className="lnap-leise">{je.map(([art, z]) => `${ART_TEXT[art] || art}: ${z}`).join(" · ")}</div>}
      {offen.length > 0 && <div className="lnap-leise">Wartet auf dich (Einspruch möglich, danach läuft es von allein):</div>}
      {offen.map((v) => (
        <div className="lnap-zeile" key={v.id}>
          <span><b>{v.titel}</b> · {restText(v.faellig_ab)}</span>
          <button type="button" className="lnap-knopf" onClick={() => stoppen(v)}>Stoppen</button>
        </div>
      ))}
    </section>
  );
}
