// ============================================================
//  WAS GEPRÜFT IST (geprueft.js) : eine kleine gemeinsame Tabelle auf dem Server (20261224017600), sieben Tage, nur für Profile, die den Schirm der Sache haben ; eine Kopie je Konto auf dem Gerät (konto-liste.js).
//  Gelegt vom Beweis selbst (beweis-lauf.js), in der App und in der Stadt.
// ============================================================
import { verlaufAkteur } from "../../akteurKarte.js";
import { dossierAn } from "./beweis-lauf.js";
import { anwenden, merkId } from "./geprueft.js";
import { kontoListe } from "./konto-liste.js";
import { dienstVon } from "./vertrag.js";

const LISTE = kontoListe({ art: "geprueft", ort: "josan:zwilling:geprueft", anwenden, an: () => dossierAn(), frisch: 300000,
  tausch: async (rpc, offen) => { const l = await rpc("zwilling_geprueft_tausch", { p: offen.flatMap((a) => a.ids.map((id) => ({ id, dienst: a.dienst || "", da: !!a.da, am: a.am }))) }); return Array.isArray(l) ? l : []; } });
const werJetzt = () => { const a = verlaufAkteur() || {}; return { id: a.id || a.userId || null }; };
export const geprueftSetzen = LISTE.setzen, geprueftWarten = LISTE.warten, geprueftAbonnieren = LISTE.abonnieren;
/** [{ id, am }] ; null : aus oder ohne Konto. Derselbe Text ergibt dasselbe Ergebnis (useSyncExternalStore). */
export const geprueftListe = (wer = werJetzt()) => LISTE.liste(wer);
/** Der Beweis hat gelesen : gelöst (`da`), oder wieder offen, oder die Person nimmt es zurück. Nur Neues wird geschrieben. */
export function geprueftMerken(ursache, dinge, da, { wer = werJetzt(), am = new Date() } = {}) {
  if (!LISTE.bereit(wer)) return false; const ids = [...new Set(dinge.map((d) => merkId(ursache, d.id, am)))]; if (da) wiederWeg(ids); const alt = new Set((LISTE.liste(wer) || []).map((e) => e.id)); return ids.length && (da || ids.some((x) => alt.has(x))) ? LISTE.aendern(wer, { ids, da: !!da, am: am.toISOString(), dienst: dienstVon(ursache, dinge) }) : false;
}

/** Gleich nach dem Öffnen ist manches noch nicht gerechnet : kein Urteil heißt noch einmal fragen, nicht « nichts ». */
const NOCHMAL = Object.freeze([4000, 10000, 30000]);
/** Die Liste zeichnet sich oft neu : dieselbe Sache wird höchstens einmal je Minute nachgelesen. */
const PAUSE = 60000;
const WIEDER = new Map(), LIEST = new Map(), hoerer = new Set();
/** Was gestern geprüft war und heute nachgelesen wieder offen ist : { [merkId]: { am, grund } }. */
export const wiederGestern = () => Object.fromEntries(WIEDER);
/** Nur für Bänke. */
export const wiederLeer = () => { WIEDER.clear(); LIEST.clear(); };
export const wiederAbonnieren = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
export function wiederWeg(ids) { let n = 0; for (const x of ids) if (WIEDER.delete(x)) n += 1; if (n) for (const f of [...hoerer]) f(); }
/**
 * Diese Sachen stehen auf dem Schirm, und manche waren schon geprüft : die Quelle entscheidet, nicht die Liste (sie kann einen Augenblick alt sein).
 * @param sachen [{ ursache, ding: { id, … } }]
 */
export async function wiederPruefen(sachen, { wer = werJetzt(), jetzt = () => new Date(), lesen = null, warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), noch = NOCHMAL } = {}) {
  const am = new Map((LISTE.liste(wer) || []).map((e) => [e.id, e.am])); let l = [];
  for (const { ursache, ding } of sachen) { const k = merkId(ursache, ding.id, jetzt()); if (!am.has(k) || WIEDER.has(k) || +jetzt() < (LIEST.get(k) || 0)) continue; LIEST.set(k, Infinity); l.push({ k, ursache, ding }); }
  const alle = l;
  try {
    for (let i = 0; l.length; i += 1) {
      const unklar = [];
      for (const ursache of new Set(l.map((x) => x.ursache))) {
        const teil = l.filter((x) => x.ursache === ursache), dinge = teil.map((x) => x.ding); let neu = false;
        try {
          const B = lesen ? null : await import("./beweis-leser.js"); if (B && !B.leserFuer(ursache, dinge)) continue; const lagen = await (lesen || B.lageLesen)(ursache, dinge);
          for (const x of teil) { const y = lagen.get(x.ding.id); if (!y || typeof y.offen !== "boolean") unklar.push(x); else if (y.offen) { WIEDER.set(x.k, { am: am.get(x.k), grund: y.grund || "" }); neu = true; } }
        } catch (e) { console.warn("[geprueft]", e && e.message); unklar.push(...teil); }
        if (neu) for (const f of [...hoerer]) f();
      }
      if (!unklar.length || i >= noch.length) return; await warte(noch[i]); l = unklar.filter((x) => !WIEDER.has(x.k));
    }
  } finally { for (const x of alle) LIEST.set(x.k, +jetzt() + PAUSE); }
}
