// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LE CALCUL, À CÔTÉ ET APRÈS L'AFFICHAGE.
//  L'entrée est exactement celle de la page du Zwilling (planspielFassung/direkt/teile/eingang.js) et de la carte avant « Plan senden »
//  (einsatzsteuerung/besterPlan/rechnen.js) : l'état que l'app a déjà lu, complété par sa porte « Zusatz » (véhicules, lits, trajets).
//  Le moteur est celui de la ville (simkern/index.js, rechnen) : aucun deuxième calcul, le même nombre partout. Rien n'est écrit.
//  Tout est chargé à la demande : l'écran du geste ne porte pas ce code.
// ============================================================
export const WORKER_MAX_MS = 20000;
let fabrik = () => new Worker(new URL("./folgen.worker.js", import.meta.url), { type: "module" });
/** Pour les essais : la fabrique du Worker ; null = pas de Worker. Rend la fonction qui remet l'ancienne. */
export function _workerFabrik(f) { const alt = fabrik; fabrik = f; return () => { fabrik = alt; }; }

/** Le calcul dans un Worker → ERGEBNIS, ou null (pas de Worker, entrée qui ne se copie pas, panne, délai) : l'appelant calcule dans la page. */
export async function imHintergrund(EIN, ereignisse, { maxMs = WORKER_MAX_MS } = {}) {
  let w = null, uhr = null;
  try {
    if (!fabrik || typeof Worker === "undefined") return null;
    const [SK, WT] = await Promise.all([import("../../lib/schalterKarte.js"), import("../v2/anschluss/werkzeugTor.js")]);
    return await new Promise((ja) => {
      try {
        w = fabrik(); w.onmessage = (e) => { const d = e.data || {}; if (d.nr === 1) ja(d.fehler || !d.wert ? null : d.wert); }; w.onerror = () => ja(null); w.onmessageerror = () => ja(null);
        uhr = setTimeout(() => ja(null), maxMs);
        w.postMessage({ nr: 1, EIN, ereignisse, karte: { ...SK.readFromKarte() }, werkzeuge: Object.keys(WT.v2Werkzeuge()) });
      } catch { ja(null); }
    });
  } catch { return null; } finally { clearTimeout(uhr); if (w) try { w.terminate(); } catch { /* déjà parti */ } }
}

const txt = (x) => (x == null ? "" : String(x)).trim();
/** « name:… » → l'id de la fiche, si UNE seule personne active porte ce nom ; sinon l'événement reste tel quel et le moteur le refuse en mots. */
export function mitPersonId(ereignisse, stand) {
  const leute = Array.isArray(stand && stand.sd && stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : [];
  return ereignisse.map((e) => {
    const m = /^name:(.+)$/.exec(txt(e && e.personId)); if (!m) return e;
    const n = m[1].trim().toLowerCase(), da = leute.filter((p) => p && p.id != null && !p.archiviert && txt(p.name).toLowerCase() === n);
    return da.length === 1 ? { ...e, personId: String(da[0].id) } : e;
  });
}
/** Une Schicht désignée par sa case (« schicht: { datum, block, tag } ») reçoit l'id du moteur « <semaine>|<block>|<tag> ». Semaine pas chargée : pas d'id, le moteur refuse, la ligne le dit. */
export function mitSchichtId(ereignisse, stand) {
  const wochen = Array.isArray(stand && stand.weeks) ? stand.weeks : [];
  const tagIso = (w, d) => { const t = new Date(w && w.monday).getTime() + d * 864e5; return Number.isFinite(t) ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t)) : ""; };
  return ereignisse.map((e) => {
    if (e && e.zelle) {   // un jour désigné par sa semaine (week.tag) et son rang : sa date, lue dans la semaine chargée ; pas chargée : pas de date, le moteur refuse
      const { zelle: z, ...ohne } = e, w = wochen.filter((x) => x && txt(x.tag) === z.woche), d = w.length === 1 ? tagIso(w[0], z.tag) : "";
      return d ? { ...ohne, von: d, bis: d } : ohne;
    }
    if (!e || !e.schicht) return e;
    const { schicht: c, ...rest } = e, da = wochen.filter((w) => w && txt(w.tag) && (c.woche ? txt(w.tag) === c.woche : tagIso(w, c.tag) === c.datum) && Array.isArray(w.blocks) && w.blocks[c.block]);
    return da.length === 1 ? { ...rest, schichtId: `${txt(da[0].tag)}|${c.block}|${c.tag}` } : rest;
  });
}
/** Un changement déjà fait à l'écran (« vorher » : { uhrzeit } ou { status } d'avant) : l'état reçoit l'heure d'avant dans cette case, pour que le moteur rejoue le changement
 *  lui-même, que l'app ait déjà déposé la nouvelle heure ou pas encore. Rien n'est écrit : une copie, pour ce calcul seulement. */
export function vorherSetzen(stand, ereignisse) {
  let st = stand;
  const ev = ereignisse.map((e) => {
    if (!e || e.vorher == null) return e;
    const { vorher, ...ohne } = e, c = e.schicht;
    if (c && Array.isArray(st && st.weeks)) st = { ...st, weeks: st.weeks.map((w) => (w && Array.isArray(w.blocks) && w.blocks[c.block] && Array.isArray(w.blocks[c.block].days) && mitSchichtId([{ schicht: c }], { weeks: [w] })[0].schichtId
      ? { ...w, blocks: w.blocks.map((b, i) => (i === c.block ? { ...b, days: b.days.map((D, j) => (j === c.tag ? { ...(D || {}), ...vorher } : D)) } : b)) } : w)) };
    return ohne;
  });
  return { stand: st, ereignisse: ev };
}

/**
 * @param ereignisse  les événements du geste (ereignis.js)
 * @returns {{ r, stand, titelVon }} | null   null : l'état de l'app n'est pas là, la ligne se tait.
 */
export async function folgenRechnen(ereignisse, o = {}) {
  if (o.standVon) return rechnenJetzt(ereignisse, o);
  const k = JSON.stringify(ereignisse), da = GEMERKT.get(k);
  if (da && Date.now() - da.am < MERK_MS) return da.p;
  const p = (REIHE = REIHE.then(() => rechnenJetzt(ereignisse, o), () => rechnenJetzt(ereignisse, o)));   // un seul calcul à la fois, dans l'ordre des demandes
  GEMERKT.set(k, { am: Date.now(), p }); p.then((x) => { if (!x) GEMERKT.delete(k); }, () => GEMERKT.delete(k));
  if (GEMERKT.size > 200) for (const [s, v] of GEMERKT) if (Date.now() - v.am >= MERK_MS) GEMERKT.delete(s);
  return p;
}
/** Le même geste redemandé dans la minute (une liste qui se redessine) rend le même calcul ; au-delà, il est refait sur l'état du moment. */
export const MERK_MS = 60000;
const GEMERKT = new Map(); let REIHE = Promise.resolve();
/** Banc : oublie la mémoire courte. */
export function _folgenVergessen() { GEMERKT.clear(); REIHE = Promise.resolve(); }
async function rechnenJetzt(ereignisse, { jetzt = Date.now(), standVon = null } = {}) {
  const [AS, EI, SK, TL, KG, ZF, MO] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../planspiel1215/host/plan1222/simkern/index.js"), import("../planspielFassung/direkt/faelle/tuevLuecke.js"),
    import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../lib/v2Zufuhr.js"), import("../planspielFassung/direkt/teile/motoren.js")]);
  if (!standVon) { try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const roh = standVon ? standVon() : AS.appStand();
  if (!roh || !Array.isArray(roh.weeks)) return null;
  const { stand, ereignisse: ev0 } = vorherSetzen(roh, ereignisse);
  const EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke(stand, jetzt), katalog: KG.default || KG, jetzt }), ev = mitSchichtId(mitPersonId(ev0, stand), stand);
  let r = await imHintergrund(EIN, ev);                // hors du fil de l'écran : le téléphone ne se fige pas
  if (!r) { await new Promise((ok) => setTimeout(ok, 0)); r = SK.rechnen(EIN, ev); }   // pas de Worker : dans la page, comme le Zwilling
  return { r, stand, titelVon: MO.optionsTitel };
}
/** Le prix d'une nuit de la maison (standardwerte), ou null : pas lu, pas réglé, clé éteinte. Jamais 0. */
export async function bettJeNacht() {
  try { const S = await import("../standardwerte/repository.js"), s = await S.standardLaden(); const w = s && s.nacht ? Number(s.nacht.wert) : NaN; return Number.isFinite(w) && w > 0 ? w : null; } catch { return null; }
}
/** Dépose le choix pour la feuille « Übernehmen » de l'app et l'ouvre (le chemin des « Entscheidungen » : elle relit, demande Ja, garde « Rückgängig »). */
export async function folgenUebergeben(geste) {
  const A = await import("../zwillingNeu/entscheidung/anschluss.js");
  return A.uebergeben(geste);
}
