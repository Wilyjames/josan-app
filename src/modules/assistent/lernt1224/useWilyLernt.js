// WILY LERNT (A5, 24.12.2026) : regarde le fil. Une réponse « rien trouvé » compte la phrase ; si la suivante marche et dit la même chose, Wily propose le lien lui-même.
import { useEffect, useRef, useState } from "react";
import { paarVon } from "../../../lib/assistent/wilyLernt1224.js";
import { lerntAn, lerntLaden, lerntMelden, lerntPaar } from "./speicher.js";

const FENSTER_MS = 180000, OFFEN = /^(?:Dazu habe ich in der App nichts gefunden|Das habe ich (?:nicht|so nicht) (?:sicher |ganz )?verstanden|Diese Frage kenne ich nicht|Das kann ich noch nicht|Da bin ich nicht sicher|Ich bin nicht sicher\.|Diese Antwort sagt nichts zu)/u;
const erste = (x) => ((x && x.f && x.f.saetze) || [])[0] || {}, kopf = (x) => String(erste(x).text || "");
/** 25.12. : l'échec se lit à sa marque, plus à son texte : les textes ont changé deux fois et la table restait vide (COORD, wily_lernt vide en production). */
const NICHT_GELESEN = new Set(["wissen:frage_nah", "ki:unklar", "ki:auswahl", "ki:fehlt"]), OFFEN_SATZ = new Set(["ki_unklar", "ki_auswahl", "ki_fehlt", "auftrag_offen", "meinst_du"]);
const ausHandbuch = (x) => ((x.f && x.f.saetze) || []).some((s) => s && s.quelle === "handbuch");
const nichtGelesen = (x) => { const e = x.e || {}; return OFFEN_SATZ.has(erste(x).schluessel) || OFFEN.test(kopf(x)) || (!ausHandbuch(x) && (NICHT_GELESEN.has(e.frage) || !!(e.refus && e.refus.code === "nicht_erkannt"))); };
/** « offen » (pas compris), « gut » (une réponse, ou une carte prête), null (en attente, refus, politesse). */
export function urteil(x) {
  if (!x || x.gelernt || x.denkt || x.briefing) return null; if (x.befehl) { const a = x.befehl.antwort; if (a && x.befehl.blockiert) return OFFEN.test(kopf({ f: a })) ? "offen" : null; return x.befehl.auftrag && !x.befehl.blockiert && !(x.befehl.fehlt || []).length ? "gut" : null; }
  if (!x.f || !kopf(x)) return null; if (nichtGelesen(x)) return "offen"; return x.f.art === "antwort" && !x.f.folge && !x.f.kurz && x.e && x.e.frage ? "gut" : null;
}
export function useWilyLernt({ faden, woerter, regelt = false, jetzt = Date.now, an = lerntAn }) {
  const offen = useRef(null), gesehen = useRef(new Set()), [paar, setPaar] = useState(null), letzte = (faden || []).at(-1) || null;
  useEffect(() => { if (an()) lerntLaden(); }, [an, faden && faden.length]);   // eslint-disable-line react-hooks/exhaustive-deps -- à chaque question ; speicher.js ne relit que toutes les dix minutes
  useEffect(() => {
    if (!an() || !letzte || gesehen.current.has(letzte.id)) return; const u = urteil(letzte); if (!u) return; gesehen.current.add(letzte.id); const w = woerter ? woerter() : null, dann = (v) => Promise.resolve().then(() => setPaar(v));
    if (u === "offen") { offen.current = { text: letzte.text, t: jetzt() }; dann(null); lerntMelden(letzte.text, w); return; }
    const o = offen.current; offen.current = null; const p = o && jetzt() - o.t < FENSTER_MS ? paarVon(o.text, letzte.text, w) : null; dann(p ? { ...p, erst: o.text, bei: letzte.id, stand: "frage" } : null);
  }, [letzte, an, jetzt, woerter]);
  const ja = () => { if (!paar) return; const p = paar; setPaar({ ...p, stand: "laeuft" }); lerntPaar(p, { regelt }).then((r) => setPaar({ ...p, stand: r && r.ok ? (r.alle ? "alle" : "gemerkt") : "hier" })); };
  return { paar: paar && letzte && paar.bei === letzte.id ? paar : null, ja, nein: () => setPaar(null) };
}
