// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « AUFTRÄGE » : LES LECTURES ET LES GESTES (lot 4). Rien que des portes de l'app :
//   · le livre des ordres : `assistent/wilyAuftraege.js` (S2) ; défaire passe par `wilyZurueck`, une seule fois, avec les portes de la carte de Wily ;
//   · les ordres permanents : `dauerKonto()` sous la clé de cache de l'onglet « Heute » (DauerKonto.jsx) — une seule lecture pour les deux ;
//   · mes questions à un autre service : `useRelaisLage` (la carte de la Lage).
//  Aucun geste ne part sans le clic de la personne. Un livre pas lu reste `null`.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { auftraegeLesen, auftragSetzen, STAND } from "../../../lib/assistent/auftraege.js";
import { auftragAusfuehren, gefallenerSchritt, laufOffen } from "../../../lib/assistent/auftragLauf.js";
import { dauerauftraegeLesen } from "../../../lib/assistent/dauerauftraege.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { ausstehendeSchreibungen } from "../../../lib/storage.js";
import { DAUER_EREIGNIS, dauerKonto, dauerKontoAn, dauerUmziehen, istLaufZeile, kontoHandelnAn, laufNehmen } from "../../assistent/handelnKonto.js";
import { wilyAuftraege, wilyZurueck } from "../../assistent/wilyAuftraege.js";
import { KONTO_EREIGNIS } from "../../smart/auftragRepository.js";
import { josanRelaisAn, josanRelaisZurueckziehen, relaisLageLesen, useRelaisLage } from "../../smart/relaisRepository.js";
import { geraeteSpeicher } from "../../smart/speicher.js";

/** Le livre a changé ici : l'écran de Wily et la coque relisent leur copie (le même signal qu'un autre appareil). */
const melden = () => { try { window.dispatchEvent(new CustomEvent(KONTO_EREIGNIS)); } catch { /* hors navigateur */ } };

/** Le livre des ordres de la personne : `{ zeilen, laufend, verwerfen, zurueck, zweite }`. */
export function useBuch({ kontext, tueren }) {
  const person = (kontext && kontext.person) || null, name = person ? person.name : "", rolle = (kontext && kontext.drole) || null, [sp] = useState(() => geraeteSpeicher());
  const lesen = useCallback(() => ({ zeilen: name ? wilyAuftraege({ person: name, speicher: sp }) : null, laufend: new Set((auftraegeLesen(sp) || []).filter(istLaufZeile).map((a) => a.id)) }), [name, sp]);
  const [buch, setBuch] = useState(lesen);
  useEffect(() => {
    const neu = () => setBuch(lesen()), t = setTimeout(neu, 0);
    window.addEventListener(KONTO_EREIGNIS, neu); window.addEventListener("storage", neu);
    return () => { clearTimeout(t); window.removeEventListener(KONTO_EREIGNIS, neu); window.removeEventListener("storage", neu); };
  }, [lesen]);
  const akteur = name ? { name, rolle } : null;
  return {
    ...buch,
    /** Un brouillon écarté : sur cet appareil et, sous la clé, sur les autres (le geste de la liste d'hier). */
    verwerfen: (z) => { laufNehmen(z.id, z.titel); const r = auftragSetzen(sp, z.id, STAND.VERWORFEN, "Von der Person verworfen."); melden(); return r && r.refus ? r.refus : null; },
    zurueck: async (z) => { try { return await wilyZurueck(z.id, { tueren, akteur }); } finally { melden(); } },
    /** La seconde nouvelle, quand un message est déjà parti : le chemin du bouton de la carte (AssistentFrage.jsx#befehlGegen). */
    zweite: async (id, a, frage) => {
      const nein = await laufNehmen(`${id}:gegen`, a.titel); if (nein) return { ok: false, text: nein.text };
      const r = await auftragAusfuehren(a, { akteur, tueren, speicher: sp, frage, wahl: kontoHandelnAn(), ausstand: () => ausstehendeSchreibungen() }), weg = gefallenerSchritt(r.bericht); melden();
      return { ok: r.ok, text: r.ok ? "Die zweite Nachricht ist gesendet." : laufOffen(r) ? "Die zweite Nachricht ist nicht bestätigt." : "Die zweite Nachricht ist nicht gesendet.", grund: r.ok ? "" : (weg && weg.refus && weg.refus.text) || (r.refus && r.refus.text) || "" };
    },
  };
}

/** La clé de l'onglet « Heute » : les deux écrans lisent la même réponse. */
export const DAUER_QK = Object.freeze(["josan", "dauer-konto"]);
/** Les ordres permanents, ce qu'ils ont préparé, ce que Wily surveille. `an` faux : la liste reste sur l'appareil, et se change dans « Heute ». */
export function useDauer(name) {
  const an = dauerKontoAn(), qc = useQueryClient(), [k] = useState(() => dauerKonto()), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null), umzug = useRef(false);
  const q = useQuery({ queryKey: DAUER_QK, queryFn: () => k.lage(), staleTime: 0, enabled: an });
  useEffect(() => { const neu = () => qc.invalidateQueries({ queryKey: DAUER_QK }); window.addEventListener(DAUER_EREIGNIS, neu); return () => window.removeEventListener(DAUER_EREIGNIS, neu); }, [qc]);
  // ce que l'appareil tenait encore passe sur le compte, une fois : la règle de « Heute », sinon la liste d'ici serait incomplète
  useEffect(() => {
    if (!an || umzug.current || !q.data || !name) return;
    umzug.current = true; const sp = geraeteSpeicher();
    if (sp) dauerUmziehen(sp, q.data.auftraege, name).then((r) => { if (r.umgezogen) qc.invalidateQueries({ queryKey: DAUER_QK }); }, () => {});
  }, [an, q.data, name, qc]);
  const tun = (f) => async (...a) => {
    if (laeuft) return { code: "laeuft", text: "" };
    setLaeuft(true); setMeldung(null);
    try { const refus = await f(...a); setMeldung(refus || null); return refus; } finally { setLaeuft(false); qc.invalidateQueries({ queryKey: DAUER_QK }); }
  };
  return {
    an, lage: an ? q.data || null : null, geraet: an ? null : dauerauftraegeLesen(geraeteSpeicher()), fehler: an && q.isError, laedt: an && !q.data && !q.isError, laeuft, meldung,
    anlegen: tun((n) => k.anlegen(n)), stand: tun((a, s) => k.stand(a, s)), nicht: tun((v) => k.nehmen(v, false)), wacheWeg: tun((w) => k.wacheWeg(w.id)),
  };
}

const stumm = () => relaisLageLesen().then((r) => r || { stumm: true, meine: [] });
/** Mes questions à un autre service. `undefined` : la clé est éteinte ; `null` : en lecture ; `stumm` : pas lu. */
export function useFragen() {
  const r = useRelaisLage({ laden: stumm }), [meldung, setMeldung] = useState("");
  return r === undefined ? undefined : r && { ...r, meldung, zurueckziehen: josanRelaisAn() ? async (x) => { setMeldung(""); try { await josanRelaisZurueckziehen(x.id); } catch (e) { setMeldung(fehlerKlartext(e)); } } : null };
}
