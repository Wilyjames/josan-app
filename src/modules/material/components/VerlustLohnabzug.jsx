// A4, 24.12.2026 — unter dem Blatt « Material als verloren melden » : die gebuchten Verluste und, je Verlust, « Lohnabzug vorschlagen »
// (Schalter material:verlust_lohnabzug_1224 ; aus : nichts). Nur ein Vorschlag, der Lohn entscheidet. Regeln : ../verlustLohnabzug1224.js.
import { useRef, useState } from "react"; import "./verlustLohnabzug.css"; import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { clean, euro } from "../../../lib/format.js"; import { berlinDatum } from "../../../lib/dates.js"; import { frage } from "../../../lib/frage.js"; import { sGet } from "../../../lib/storage.js"; import { klartextBreit } from "../../../lib/klartextBreit.js";
import { queryClient } from "../../../data/queryClient.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { normName, mengeZahl } from "../logic.js";
import { verlustLohnabzugAn, darfVorschlagen, gebuchteVerluste, abzugStand, vorschlaegeLesen, vorschlagFehler, motivText, materialAbzugTuer } from "../verlustLohnabzug1224.js";

const Q = ["material", "lohnabzug"], ZEIGT = 5, monatWort = (m) => (/^\d{4}-\d{2}$/.test(String(m || "")) ? `${m.slice(5)}.${m.slice(0, 4)}` : "");
const neueId = () => "mla-" + (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

/** Was der Lohn gesagt hat, in einem Satz. */
export function StandWort({ s }) {
  const { v, stand } = s; if (stand === "frei") return null;
  const wort = stand === "bestaetigt" ? `${tt("Vom Lohn abgezogen")}${v.entscheid && v.entscheid.monat ? `, ${tt("Lohn")} ${monatWort(v.entscheid.monat)}` : ""}` : stand === "abgelehnt" ? `${tt("Vom Lohn abgelehnt")}${v.entscheid && v.entscheid.grund ? `: ${v.entscheid.grund}` : ""}` : stand === "zurueckgezogen" ? tt("Vorschlag zurückgezogen") : tt("Vorgeschlagen, die Lohnbuchhaltung entscheidet");
  return <span className="mvl-stand" data-stand={stand}>{euro(v.betrag)} · {v.maName || v.maId} · {wort}</span>;
}

export function VerlustLohnabzugAnsicht({ verluste = [], vorschlaege = [], personen = [], offenAmAnfang = null, ungelesen = false, onVorschlagen = null, onZurueck = null }) {
  const [offen, setOffen] = useState(offenAmAnfang), [alle, setAlle] = useState(false), [f, setF] = useState({}), [fehler, setFehler] = useState(""), [busy, setBusy] = useState(false), lauf = useRef(null);
  if (!verluste.length) return null;
  const auf = (v) => { const p = personen.find((x) => x.id === v.maId) || personen.find((x) => normName(x.name) === normName(v.maName || "")); lauf.current = neueId(); setF({ maId: p ? p.id : "", betrag: v.wert == null ? "" : String(v.wert).replace(".", ","), grund: v.grund }); setFehler(""); setOffen(v.id); };
  const senden = async (v) => {
    const p = personen.find((x) => x.id === f.maId), w = { maId: f.maId, maName: p ? p.name : null, betrag: mengeZahl(f.betrag), grund: f.grund }, x = vorschlagFehler(v, w); if (x) { setFehler(tt(x)); return; }
    setBusy(true); setFehler(""); try { if (await onVorschlagen({ v, ...w, id: lauf.current })) setOffen(null); } catch (e) { setFehler(klartextBreit(tt(e.message))); } setBusy(false);
  };
  return (
    <section className="mvl" data-anker="material-verlust-lohnabzug">
      <b>{tt("Verlust vom Lohn abziehen")}</b>
      <p className="muted">{tt("Du schlägst vor, die Lohnbuchhaltung entscheidet. Ohne ihre Bestätigung wird nichts abgezogen.")}</p>
      {ungelesen ? <p role="alert">{tt("Vorschläge gerade nicht gelesen. Bitte neu laden.")}</p> : null}
      <ul>{verluste.slice(0, alle ? verluste.length : ZEIGT).map((v) => { const s = abzugStand(v.id, vorschlaege), frei = !ungelesen && ["frei", "abgelehnt", "zurueckgezogen"].includes(s.stand); return (
        <li key={v.id} data-id={v.id}>
          <div className="mvl-zeile"><span className="mvl-was"><b>{v.artikel}</b> · {String(v.menge).replace(".", ",")} {v.einheit}{v.baustelle ? ` · ${v.baustelle}` : ""} · {berlinDatum(v.ts)}{v.wert != null ? ` · ${euro(v.wert)}` : ""}</span>
            {frei && offen !== v.id ? <button type="button" className="btn-ghost sm" data-anker="material-verlust-lohnabzug-auf" onClick={() => auf(v)}>{tt("Lohnabzug vorschlagen")}</button> : null}
            {s.offen ? <button type="button" className="btn-ghost sm" disabled={busy} onClick={() => onZurueck(s.v)}>{tt("Zurückziehen")}</button> : null}</div>
          <StandWort s={s} />
          {offen === v.id ? <div className="mvl-form">
            <label className="lbl">{tt("Mitarbeiter")} *<JosanWahl className="inp" value={f.maId || ""} onChange={(e) => setF({ ...f, maId: e.target.value })} data-anker="material-verlust-lohnabzug-person"><option value="">{tt("— Mitarbeiter wählen —")}</option>{personen.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</JosanWahl></label>
            <label className="lbl">{tt("Betrag €")} *<ZahlFeld className="inp" geld min="0" value={f.betrag || ""} onChange={(e) => setF({ ...f, betrag: e.target.value })} /></label>
            <label className="lbl">{tt("Grund")} *<input className="inp" value={f.grund || ""} onChange={(e) => setF({ ...f, grund: e.target.value })} /></label>
            {fehler ? <p className="hint rot" role="alert">{fehler}</p> : null}
            <div className="mvl-tun"><button type="button" className="btn-prim" disabled={busy} data-anker="material-verlust-lohnabzug-senden" onClick={() => senden(v)}>{tt("Vorschlagen")}</button><button type="button" className="btn-ghost" disabled={busy} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button></div>
          </div> : null}
        </li>); })}</ul>
      {!alle && verluste.length > ZEIGT ? <button type="button" className="btn-ghost sm" onClick={() => setAlle(true)}>{tt("Alle zeigen")} (+{verluste.length - ZEIGT})</button> : null}
    </section>
  );
}

export default function VerlustLohnabzug({ material = {}, akteur = {}, melden = null }) {
  const an = verlustLohnabzugAn() && darfVorschlagen(akteur.drole), q = useQuery({ queryKey: Q, queryFn: vorschlaegeLesen, enabled: an }), pq = useQuery({ queryKey: [...Q, "personen"], enabled: an, queryFn: async () => (((await sGet("app:stammdaten", null)) || {}).mitarbeiter || []).filter((m) => m && m.id && clean(m.name)).map((m) => ({ id: m.id, name: m.name })).sort((a, b) => a.name.localeCompare(b.name, "de")) });
  if (!an) return null;
  const wer = { wer: akteur.name || "", rolle: akteur.drole }, frisch = () => { queryClient.invalidateQueries({ queryKey: Q }); queryClient.invalidateQueries({ queryKey: ["lohn", "fuhrpark_abzug"] }); }, sag = (t, art) => melden && melden(t, art);
  const vorschlagen = async ({ v, id, maId, maName, betrag, grund }) => {
    if (!(await frage({ titel: tt("Lohnabzug vorschlagen?"), text: `${maName} · ${euro(betrag)} · ${motivText(v, grund)}`, details: tt("Nur ein Vorschlag: die Lohnbuchhaltung entscheidet. Der Mitarbeiter wird sofort informiert."), okLabel: tt("Vorschlagen") }))) return false;
    await materialAbzugTuer.vorschlagen({ id, verlustId: v.id, maId, maName, betrag, grund, ...wer }); frisch(); sag("✓ " + tt("Lohnabzug vorgeschlagen — die Lohnbuchhaltung entscheidet")); return true;
  };
  const zurueck = async (v) => {
    const r = await frage({ titel: tt("Vorschlag zurückziehen?"), text: `${v.maName || v.maId} · ${euro(v.betrag)}`, eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Zurückziehen") }); if (!r || !r.ok || !clean(r.text)) return;
    try { await materialAbzugTuer.zurueckziehen({ id: v.id, grund: r.text, ...wer }); sag("✓ " + tt("Vorschlag zurückgezogen")); } catch (e) { sag(klartextBreit(tt(e.message)), "err"); } frisch();
  };
  return <VerlustLohnabzugAnsicht verluste={gebuchteVerluste(material)} vorschlaege={q.data || []} ungelesen={q.isError} personen={pq.data || []} onVorschlagen={vorschlagen} onZurueck={zurueck} />;
}
