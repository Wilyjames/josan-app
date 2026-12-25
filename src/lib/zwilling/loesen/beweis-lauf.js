// ============================================================
//  DER BEWEIS · DER LAUF (ZWILLING-SMART-3, 25.12.2026). Nach dem Druck liest er die Quelle nach, meldet den Stand und schaut noch eine Weile hin : kommt das Problem zurück, ist die Sache wieder offen.
//  Kein Knopf, kein Haken, kein zweites « Ja » : die Person tut nichts. Im Hintergrund (Seite verdeckt) wird nicht gelesen. Höchstens LAEUFE zugleich ; nach dem letzten Blick ist Schluss.
// ============================================================
import { schalterAn } from "../../schalterKarte.js";
import { geprueftMerken } from "./geprueft-speicher.js";
import { beweisAus, bittetNur, DOSSIER_SCHALTER, ERST_MS, naechsteLesung, NOCHMAL_MS } from "./beweis.js";

let forciert = null;
export function dossierAn() { if (forciert !== null) return forciert; try { return schalterAn(DOSSIER_SCHALTER) === true; } catch { return false; } }
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export function dossierSetzen(an) { forciert = an == null ? null : !!an; }

const HOECHSTENS_MS = 25000, LAEUFE = 20, LAUF = new Set();
const verdeckt = () => typeof document !== "undefined" && document.visibilityState === "hidden";
/** Das Netz ist zurück : was nicht gelesen war, liest sich von allein nach. */
const wiederDa = () => { for (const x of [...LAUF]) x.netz(); };
let hoert = false;   // erst mit dem ersten Blick : beim Laden tut diese Datei nichts
const netzHoeren = () => { if (hoert) return; hoert = true; try { window.addEventListener("online", wiederDa); } catch { /* kein Fenster (Bänke) */ } };
/** Alle laufenden Blicke beenden (Abmelden, Bänke). */
export const beweisAlleAus = () => { for (const x of [...LAUF]) x.aus(); };

/**
 * @param nachlesen { ursache, porte, dinge: [{ id, von? }] }   vom Druck (ausfuehren.js) : die Sache des Motors ; `von` : die Zeilen, für die sie steht
 * @param melden    (beweis) => void ; « { stand: "liest" } » zuerst
 * @returns { neu(), aus(), zurueck() } | null   `zurueck` : die Person hat es zurückgenommen, also gilt auch « geprüft » nicht mehr (geprueft-speicher.js)
 *            null : für diese Sachen gibt es keinen Leser, die Seite behauptet dann nichts
 */
export async function beweisStarten(nachlesen, melden, { lesen = null, warte = (f, ms) => setTimeout(f, ms), stopp = (t) => clearTimeout(t), jetzt = () => new Date(), kann = null } = {}) {
  const { ursache, porte, dinge } = nachlesen || {}; if (!dinge || !dinge.length) return null;
  let lies = lesen; if (!lies) { let B; try { B = await import("./beweis-leser.js"); } catch { return null; } if (!B.leserFuer(ursache, dinge)) return null; lies = () => B.lageLesen(ursache, dinge); } else if (kann && !kann()) return null;
  let zu = false, uhr = null, n = 0, vor = null, liest = false; const ids = dinge.map((d) => d.id), ich = { neu: () => { if (!zu && !liest) { n = 0; stopp(uhr); return blick(); } return undefined; }, netz: () => (vor && vor.stand === "ungelesen" ? ich.neu() : undefined), aus: () => { zu = true; stopp(uhr); LAUF.delete(ich); }, zurueck: () => { ich.aus(); geprueftMerken(ursache, dinge, false); } };
  if (LAUF.size >= LAEUFE) [...LAUF][0].aus(); LAUF.add(ich); netzHoeren();
  const plan = (ms) => { if (zu) return; if (ms == null) return; uhr = warte(blick, ms); };
  // eine Lesung, die hängen bleibt (Netz weg, während sie lief), darf « Neu lesen » nicht sperren
  const einmal = async () => { let t; try { return await Promise.race([lies(), new Promise((_, nein) => { t = setTimeout(() => nein(new Error("Lesung zu lang")), HOECHSTENS_MS); })]); } catch (e) { console.warn("[beweis]", e && e.message); return null; } finally { clearTimeout(t); } };
  async function blick() {
    if (zu) return; if (verdeckt()) return plan(30000); liest = true; let b = beweisAus({ ids, porte, lagen: await einmal(), am: jetzt(), vor });
    if ((b.stand === "offen" && !(vor && vor.stand === "offen")) || (b.stand === "geprueft" && !vor && bittetNur(porte))) { await new Promise((ok) => warte(ok, NOCHMAL_MS)); if (!zu) b = beweisAus({ ids, porte, lagen: await einmal(), am: jetzt(), vor }); }   // ein einziger Blick ruft niemanden zurück ; und eine Bitte, die nach zwei Sekunden « gelöst » heißt, kann eine Kopie von eben sein (A4)
    liest = false; if (zu) return; n = vor && vor.stand === b.stand ? n + 1 : 0; if (b.stand === "geprueft" ? !(vor && vor.stand === "geprueft") : b.stand === "offen") geprueftMerken(ursache, dinge, b.stand === "geprueft", { am: jetzt() }); vor = b; melden({ ...b, offen: b.offen.flatMap(([id, g]) => zeilen(dinge, id).map((z) => [z, g])) }); plan(naechsteLesung(b.stand, n));
  }
  melden({ stand: "liest", satz: "Wird nachgelesen …", schritte: [], offen: [] }); plan(ERST_MS); return ich;
}
const zeilen = (dinge, id) => { const d = dinge.find((x) => x.id === id); return d && d.von && d.von.length ? d.von : [id]; };
