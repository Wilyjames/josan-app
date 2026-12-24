// ============================================================
//  30.10.2026 · AUDIT 15-H1 (W2-e) — DER KNOPF DER SAMMEL-FREIGABE.
//
//  Ein Klick prüft die gezeigten Zeilen (die Auswahl der Suche, sonst der
//  ganze Monat) über `lohnSammelRepository.sammelPruefen`, EINE Rückfrage
//  zeigt, wer freigegeben wird und wer mit welchem Grund draußen bleibt, und
//  ein Ja schreibt alles in einem Lauf (`sammelFreigeben`). Sichtbar nur mit
//  dem bestehenden Recht `lohn` (wie der Knopf je Zeile). `hinweisVon(name)` :
//  ein Hinweis je Person in der Liste (für 15-M6, offene Konstate), sonst nichts.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { istFreigegeben, lohnZeilenVon } from "../repository.js";
import { lohnSammelRepository, freigabeFehler } from "../sammelfreigabe.js";
import { FREIGABE_IN_SCHLANGE_TEXT } from "../freigabeWartet.js";
import { sammelRueckfrage } from "./sammelRueckfrage.jsx"; import BetragLive from "../betragLive.jsx";   // 24.12 : die Frage sagt selbst, wenn sich ein Betrag ändert

export default function SammelFreigabeKnopf({ monat, zeilen = [], sd = null, lohnRes = null, freigaben = {},
  darf = false, drole = null, schreibRechte = null, maIdVon, toast = null, hinweisVon = null,
  // 04.11.2026 · AUD-D16-G5-009 — mesuré au staging : « Alle prüfbaren freigeben (8) »
  // pour 8 lignes dont 3 🔒 (Dokumente), et « (16) » sur un octobre « 🔒 geschlossen ».
  // Le chiffre comptait ce qui n'est pas freigegeben, pas ce qui est PRÜFBAR.
  // `gesperrt(A)` : la même lecture que le jeton 🔒 de la ligne (Dokumente,
  // Klärung, taux manquant) ; `monatZu` : le mois clos ne propose aucune Freigabe.
  // La porte (`sammelPruefen`) reste le juge au clic ; ceci n'est que le compte honnête.
  gesperrt = null, monatZu = false, vorher = null, zu = "", geaendert = null, frisch = null }) {
  const [laeuft, setLaeuft] = useState(false);
  if (!darf || monatZu) return null;
  const kandidaten = (zeilen || []).filter((A) => !(gesperrt && gesperrt(A)))
    .map((A) => ({ name: A.name, mitarbeiterId: maIdVon(A.name, A), auszahlung: A.auszahlung,
    hinweis: hinweisVon ? hinweisVon(A.name) || null : null }))
    .filter((k) => !istFreigegeben(freigaben, monat, k.mitarbeiterId, lohnZeilenVon(lohnRes, k.mitarbeiterId, k.name)[0] || null));   // L-2 (porte c-lohn1, L-M8) : une Freigabe PÉRIMÉE ne compte plus
  if (kandidaten.length < 2) return null;
  const los = async () => {
    setLaeuft(true);
    try { if (vorher && !(await vorher())) return;   // A5 (23.12) : le plan du mois n'est pas lu, ou une semaine d'avant manque
      const plan = await lohnSammelRepository.sammelPruefen({ monat, kandidaten, stammdaten: sd, lohnRes });
      if (plan.monatZu) { toast && toast(plan.monatZu, "err"); return; }
      if (!plan.frei.length) {
        toast && toast(`${tt("Nichts freizugeben")}: ${plan.draussen.map((z) => `${z.name} — ${z.grund}`).join(" · ")}`, "err");
        return;
      }
      const q = sammelRueckfrage(plan, monat), ids = plan.frei.map((z) => z.mitarbeiterId); if (!(await frage(geaendert ? { ...q, details: <><BetragLive frisch={frisch} satz={() => geaendert(ids)} />{q.details}</> } : q))) return;
      const anders = geaendert ? geaendert(plan.frei.map((z) => z.mitarbeiterId)) : null;   // 24.12 : ein Betrag hat sich während der Rückfrage geändert → niemand geht mit einer Zahl hinaus, die keiner mehr sieht
      if (anders) { toast && toast(anders, "err"); return; }
      const r = await lohnSammelRepository.sammelFreigeben({ monat, kandidaten, nur: plan.frei.map((z) => z.mitarbeiterId),
        akteur: akteurPerson(verlaufAkteur()) || tt("Lohnbuchhaltung"), drole, schreibRechte, stammdaten: sd, lohnRes });
      const rest = r.draussen.length ? ` · ${r.draussen.length} ${tt("nicht freigegeben")}: ${r.draussen.map((z) => `${z.name} — ${z.grund}`).join(" · ")}` : "";
      const gezeigt = new Set(plan.frei.map((z) => z.mitarbeiterId)), schon = (r.schon || []).filter((z) => gezeigt.has(z.mitarbeiterId)).length;   // 24.12 : jemand anderes war schneller — « 0 Löhne freigegeben » sagte es nicht
      const inzwischen = schon ? ` · ${schon} ${tt("inzwischen schon von jemand anderem freigegeben")}` : "";
      if (r.wartet) toast && toast(`${r.freigegeben.length} ${tt("Freigaben")}: ${tt(FREIGABE_IN_SCHLANGE_TEXT)}${inzwischen}${rest}`, "warn");
      else toast && toast(`${r.freigegeben.length} ${tt("Löhne freigegeben")}${inzwischen}${rest}`, r.draussen.length ? "err" : undefined);
    } catch (e) { freigabeFehler(e); toast && toast((e && e.message) || tt("Freigabe fehlgeschlagen"), "err"); }
    finally { setLaeuft(false); }
  };
  return (
    <div className="no-print" style={{ margin: "6px 0" }}>
      <button type="button" className="btn-prim sm" data-anker="lohn.sammelfreigabe" disabled={laeuft || !!zu} title={zu || undefined} onClick={los}>
        💶 {tt("Alle prüfbaren freigeben")} ({kandidaten.length})</button></div>
  );
}
