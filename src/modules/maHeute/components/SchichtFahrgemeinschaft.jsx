// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — LA FAHRGEMEINSCHAFT DANS LA SCHICHT (maquette v22).
//
//  Dans la carte de la Schicht (Plan) : qui conduit, l'heure, le Treffpunkt,
//  et « ✓ Ich komme » / « ✗ Kann nicht mitfahren » / « ⚠ Problem ».
//  Les MÊMES portes que « Meine Fahrgemeinschaft » du Profil
//  (empfangBestaetigen, mitfahrtAbsagen, fgProblemRepository.melden) ; le
//  refus et le problème portent un MOTIF obligatoire ; en lecture seule, rien
//  ne s'écrit. Le refus ne touche jamais la Schicht, seulement la voiture.
// ============================================================
import { wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js"; import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { fahrgemeinschaftenRepository, fgProblemRepository } from "../../fahrgemeinschaft/repository.js"; import { useMitHandfahrten } from "../../fahrgemeinschaft/handfahrtenHeute1223.js"; import FgWartet from "../../fahrgemeinschaft/components/FgWartet.jsx";
import { fgDerSchicht } from "../logic.js"; import { tagDe } from "../../fahrgemeinschaft/fgTueren1111.js"; import { absageWeiterAn, eigeneAbsageWeiterText } from "../../fahrgemeinschaft/absageWeiter.js"; const KOMMEN_LAEUFT = new Set();   // rev-maheute 1 : « Ich komme » en cours, par Fahrgemeinschaft — un double tap n'envoie qu'une fois

export default function SchichtFahrgemeinschaft({ me, name, datum, baustelle, toast, nurLesen = false }) {
  const fgQ = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  const maId = (me && me.id) || "";
  const [fgAlle] = useMitHandfahrten(fgQ.data), f = fgDerSchicht(fgAlle, { maId, name, datum, baustelle });
  if (!f) return null;
  const sperre = () => { toast && toast(tt(MA_ANSICHT_SPERRWORT), "warn"); };
  const gesperrt = nurLesen ? { disabled: true, title: tt(MA_ANSICHT_SPERRWORT) } : {};
  const kommen = async () => {
    if (nurLesen) return sperre(); if (KOMMEN_LAEUFT.has(f.fg.id)) return; KOMMEN_LAEUFT.add(f.fg.id);
    try { await fahrgemeinschaftenRepository.empfangBestaetigen(f.fg.id, { maId: me && me.id, name }, name); toast && toast(tt(wortOderWartet("✓ Bestätigt — gute Fahrt!", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
    catch (e) { toast && toast(tt(e.message), "err"); } finally { KOMMEN_LAEUFT.delete(f.fg.id); }
  };
  const absagen = async () => {
    if (nurLesen) return sperre();
    const a = await frage({ titel: tt("Nicht mitfahren?"), text: `${f.fg.baustelle || "—"} · ${tagDe(f.fg.datum)}`,
      details: tt("Die Fahrgemeinschaft geht danach auf „Problem“ — die Schicht selbst bleibt bestehen."),
      eingabe: { label: tt("Warum kannst du nicht mitfahren? (Pflicht — die Planung organisiert neu)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Absagen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try { await fahrgemeinschaftenRepository.mitfahrtAbsagen(f.fg.id, { maId: me && me.id, name }, a.text, name); toast && toast(tt(wortOderWartet("✓ Gemeldet — die Einsatzleitung organisiert neu", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const problem = async () => {
    if (nurLesen) return sperre();
    const a = await frage({ titel: tt("Problem melden"), gefahr: false, text: `${f.fg.baustelle || "—"} · ${tagDe(f.fg.datum)}`,
      eingabe: { label: tt("Was ist das Problem? (Verspätung, Treffpunkt, Fahrzeug …)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Melden") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try { await fgProblemRepository.melden({ fgId: f.fg.id, typ: "sonstiges", text: `${name} (${[f.fg.baustelle, f.fg.datum].filter(Boolean).join(" ")}): ${a.text}` }, name); toast && toast(tt(wortOderWartet("✓ Gemeldet", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <div className="mc-fg no-print" data-anker="ma-plan-fahrgemeinschaft" data-id={f.fg.id}>
      <div className="mc-line">🚗 <b>{tt("Meine Fahrgemeinschaft")}</b>{" · "}
        {f.binFahrer ? tt("du fährst") : `${tt("Fahrer")}: ${(f.fg.fahrer && f.fg.fahrer.name) || "—"}`}
        {(f.fg.abfahrtZeit || f.fg.uhrzeit) ? ` · ${tt("Abfahrt")} ${f.fg.abfahrtZeit || f.fg.uhrzeit}` : ""}</div>
      {f.abgesagt ? <div className="warnrow" data-anker="ma-fg-absage-weiter">↩ {tt("Du hast abgesagt")} — <FgWartet id={f.fg.id}>{tt((absageWeiterAn() && eigeneAbsageWeiterText(fgQ.data, f.fg, { maId, name })) || "Die Einsatzleitung organisiert neu.")}</FgWartet></div>
        : f.zugesagt ? <div className="hint"><FgWartet id={f.fg.id}>✓ {tt("Du hast zugesagt")}</FgWartet></div> : null}
      {f.fg.hand ? null : <div className="mc-acts">
        {!f.zugesagt && !f.abgesagt && <button type="button" className="mc-btn gold" data-anker="ma-plan-fg-komme" {...gesperrt} onClick={kommen}>✓ {tt("Ich komme")}</button>}
        {!f.binFahrer && !f.abgesagt && <button type="button" className="mc-btn" data-anker="ma-plan-fg-absage" {...gesperrt} onClick={absagen}>✗ {tt("Kann nicht mitfahren")}</button>}
        <button type="button" className="mc-btn" data-anker="ma-plan-fg-problem" {...gesperrt} onClick={problem}>⚠ {tt("Problem")}</button>
      </div>}
    </div>
  );
}
