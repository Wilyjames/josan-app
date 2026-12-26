// « Wer ist da? » · die Zeile im Wochenplan (Inhalt, nicht Kopf noch Menü) und die Feuille, die sie öffnet. Clé AUS : planHost ne la monte pas.
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../i18n.js";
import { faul } from "../../components/FaulerBildschirm.jsx";
import { heuteIso, isoDay, revDate } from "../../lib/dates.js";
import { usePersonenLage } from "../abwesenheit/usePersonenLage1224.js";
import { kwVon, montagVon, personLage, zaehlen } from "./form.js";
import { blattAbo, blattSchliessen, blattStand, blattWoche, werIstDaOeffnen } from "./oeffnen.js";
import { personenVon } from "./personen.js";
import { pruefen, schreiben, useWerIstDa } from "./useWerIstDa.js";
import { warten } from "./tuer.js";
import "./zeile.css";

const Blatt = faul(() => import("./Blatt.jsx"), { still: true });
const planWoche = (week, heute) => { const d = week && week.monday ? isoDay(revDate(week.monday)) : ""; return montagVon(d || heute); };

/** Nach dem Zeichnen, und erst wenn die Finger ruhen : die Rechnung hält keinen Druck auf. */
function useMangel(an, ein) {
  const [m, setM] = useState(null), { woche, stand, weeks, sd, verf, antraege, qualis, vw } = ein;
  useEffect(() => { if (!an || !stand) return undefined; let lebt = true; const u = setTimeout(() => import("./mangel.js").then((x) => { if (lebt) setM({ woche, wert: x.mangelDerWoche({ woche, stand, weeks, sd, verf, antraege, qualis, vw }) }); }).catch((e) => { console.warn("[wer-ist-da] Mangel", e && e.message); if (lebt) setM(null); }), 250);
    return () => { lebt = false; clearTimeout(u); }; }, [an, woche, stand, weeks, sd, verf, antraege, qualis, vw]);
  return an && m && m.woche === woche ? m.wert : null;
}

export function WerIstDaZeile({ weeks, sd, verf, antraege, qualis, vw, week }) {
  const heute = heuteIso(), blatt = useSyncExternalStore(blattAbo, blattStand, blattStand), woche = (blatt.offen && blatt.woche) || planWoche(week, heute);
  const { d, liest, fehler, verweigert, abgelehnt } = useWerIstDa(woche), { freigaben } = usePersonenLage(), mitarbeiter = sd && sd.mitarbeiter, [hinweis, setHinweis] = useState("");
  const personen = useMemo(() => personenVon({ mitarbeiter, antraege: antraege || [], freigaben, verf, weeks: blatt.offen ? weeks : null, woche, heute }), [mitarbeiter, antraege, freigaben, verf, weeks, blatt.offen, woche, heute]);
  const zeilen = d ? d.zeilen : null, n = useMemo(() => (zeilen ? zaehlen(personen.map((p) => personLage(p, { zeilen, woche, heute }))) : null), [personen, zeilen, woche, heute]);
  const mangel = useMangel(blatt.offen, { woche, stand: d, weeks, sd, verf, antraege, qualis, vw });
  if (verweigert) return null;
  const geprueft = (d && d.geprueft.find((g) => g.woche === woche)) || null;
  const text = !personen.length ? tt("Die Mitarbeiter sind noch nicht gelesen.") : !n ? (liest ? tt("Wird gelesen …") : tt("Gerade nicht lesbar")) : geprueft ? `${tt("Woche geprüft")}${geprueft.von_name ? ` · ${geprueft.von_name}` : ""}` : n.offen ? `${n.offen} ${tt("noch nicht geprüft")}` : tt("Alle haben eine Antwort.");
  const zu = () => { blattSchliessen(); setHinweis(""); for (const e of abgelehnt) warten.verwerfen(e.id); };
  const meldung = hinweis || (abgelehnt.length ? tt("Eine Eingabe von vorhin hat der Server nicht angenommen. Bitte sieh noch einmal nach.") : !d && fehler ? tt("Gerade nicht lesbar. Bitte später noch einmal öffnen.") : "");
  return <>
    <button type="button" className="wid-zeile no-print" data-anker="plan.wer-ist-da" onClick={() => werIstDaOeffnen(woche)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M15.5 11l2 2 4-4.5" /></svg>
      <span><b>{tt("Wer ist da?")}</b><i>{tt("KW")} {kwVon(woche)} · {text}</i></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
    </button>
    {blatt.offen ? <Blatt woche={woche} setWoche={blattWoche} heute={heute} personen={personen} mangel={mangel} zeilen={zeilen || []} geprueft={geprueft} darf={!!(d && d.darf)} liest={!d && liest} fehler={meldung}
      schreiben={(z) => schreiben(z, zeilen || [])} pruefen={async (w) => { const r = await pruefen(w); setHinweis(r.ok ? "" : r.text); }} zu={zu} /> : null}
  </>;
}
