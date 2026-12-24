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
    if (e && e.zeilen) {   // une personne retirée : l'équipe d'avant revient dans son Kasten, pour ce calcul seulement
      const { zeilen: z, ...ohne } = e;
      if (Array.isArray(st && st.weeks)) st = { ...st, weeks: st.weeks.map((w) => (w && txt(w.tag) === z.woche && Array.isArray(w.blocks) && w.blocks[z.block] ? { ...w, blocks: w.blocks.map((b, i) => (i === z.block ? { ...b, pers: z.pers } : b)) } : w)) };
      return ohne;
    }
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
/** L'app n'a pas encore lu le Wochenplan dans cette séance (l'écran du geste a été ouvert en premier) : on le fait lire par le chemin de la maison
 *  (v2/anschluss/wocheSelbst1221.js : la lecture de l'app, ses clés, le droit « plan » du profil), au lieu de se taire. Pas lu : false, la ligne se tait. */
export async function wocheHolen(da, laden = null) {
  if (da()) return true;
  try { const stoss = laden || (await import("../v2/anschluss/wocheSelbst1221.js")).wocheSelbstAnstossen; await stoss({ sofort: true }); } catch (e) { console.warn("[folgen] Wochenplan nicht gelesen", e); }
  return !!da();
}
const ISO = /^\d{4}-\d{2}-\d{2}$/, isoPlus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagIso = (w) => { const m = txt(w && w.monday).slice(0, 10); return ISO.test(m) ? m : ""; };
/** Les jours que le geste nomme (von, bis, datum — aussi dans « schicht »), triés. */
export function tageDesGestes(ereignisse) {
  const out = new Set();
  for (const e of ereignisse || []) for (const o of [e, e && e.schicht]) if (o && typeof o === "object") for (const k of ["von", "bis", "datum"]) if (ISO.test(txt(o[k]))) out.add(txt(o[k]));
  return [...out].sort();
}
/** Le geste touche des jours hors des semaines que l'app a chargées (elle garde la semaine passée, la courante et la suivante) : les semaines du plan
 *  qui couvrent ces jours sont LUES (v2Zufuhr.js `v2HorizontLaden`, lecture pure, le chemin de la Lage) et ajoutées à une copie, pour ce calcul seulement.
 *  Sans cela le moteur ne verrait aucune Schicht ces jours-là et la ligne dirait « rien ne s'ouvre » à tort. Une semaine que le serveur n'a pas rendue,
 *  ou une lecture tombée : null, la ligne se tait. Un jour sans semaine dans le plan : rien à ajouter, il n'y a pas de Schicht. */
export async function mitFernenWochen(stand, ereignisse, { laden = null, heute = null } = {}) {
  const tage = tageDesGestes(ereignisse), wochen = Array.isArray(stand && stand.weeks) ? stand.weeks : [];
  const deckt = (m, t) => m && t >= m && t <= isoPlus(m, 6), fern = tage.filter((t) => !wochen.some((w) => deckt(montagIso(w), t)));
  if (!fern.length) return stand;
  const h = heute || new Date(), bisTage = Math.ceil((new Date(`${fern[fern.length - 1]}T12:00:00Z`).getTime() - h.getTime()) / 864e5);
  if (bisTage < 0) return stand;   // des jours passés : le plan d'alors n'est pas rejoué
  let L = null;
  try { L = await (laden || (await import("../../lib/v2Zufuhr.js")).v2HorizontLaden)({ tage: Math.max(7, bisTage + 1) }); } catch { L = null; }
  if (!L || !Array.isArray(L.weeks)) return null;
  if ((L.ungelesen || []).some((m) => fern.some((t) => deckt(m, t)))) return null;
  const da = new Set(wochen.map((w) => txt(w && w.tag))), a = fern[0], z = fern[fern.length - 1];
  const dazu = L.weeks.filter((w) => { const m = montagIso(w); return w && m && txt(w.tag) && !da.has(txt(w.tag)) && m <= z && isoPlus(m, 6) >= a; });
  return dazu.length ? { ...stand, weeks: [...wochen, ...dazu].sort((a, b) => String(a.monday).localeCompare(String(b.monday))) } : stand;
}
async function rechnenJetzt(ereignisse, { jetzt = Date.now(), standVon = null, wocheLaden = null, fernLaden = null } = {}) {
  const [AS, EI, SK, TL, KG, ZF, MO] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../planspiel1215/host/plan1222/simkern/index.js"), import("../planspielFassung/direkt/faelle/tuevLuecke.js"),
    import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../lib/v2Zufuhr.js"), import("../planspielFassung/direkt/teile/motoren.js")]);
  if (!standVon) await wocheHolen(() => { const x = AS.appStand(); return !!(x && Array.isArray(x.weeks)); }, wocheLaden);
  if (!standVon) { try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const roh = standVon ? standVon() : AS.appStand();
  if (!roh || !Array.isArray(roh.weeks)) return null;
  const weit = standVon && !fernLaden ? roh : await mitFernenWochen(roh, ereignisse, { laden: fernLaden, heute: new Date(jetzt) });
  if (!weit) return null;
  const { stand, ereignisse: ev0 } = vorherSetzen(weit, ereignisse);
  const EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke(stand, jetzt), katalog: KG.default || KG, jetzt }), ev = mitSchichtId(mitPersonId(ev0, stand), stand);
  let r = await imHintergrund(EIN, ev);                // hors du fil de l'écran : le téléphone ne se fige pas
  if (!r) { await new Promise((ok) => setTimeout(ok, 0)); r = SK.rechnen(EIN, ev); }   // pas de Worker : dans la page, comme le Zwilling
  return { r, stand, titelVon: MO.optionsTitel };
}
/** « Material ausgeben » : l'état que l'app a lu (stock, mouvements, semaines — celle du jour visé comprise) et ses outils, passés au juge (material.js). Pas lu : null. */
export async function materialRechnen(ausgabe, { standVon = null, werkzeugeVon = null, fernLaden = null, jetzt = Date.now() } = {}) {
  const [AS, ZF, WT, MA] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../../lib/v2Zufuhr.js"), import("../v2/anschluss/werkzeugTor.js"), import("./material.js")]);
  if (!standVon) { await wocheHolen(() => { const x = AS.appStand(); return !!(x && Array.isArray(x.weeks)); }); try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const roh = standVon ? standVon() : AS.appStand();
  if (!roh || !Array.isArray(roh.weeks)) return null;
  const weit = standVon && !fernLaden ? roh : await mitFernenWochen(roh, [{ datum: ausgabe && ausgabe.datum }], { laden: fernLaden, heute: new Date(jetzt) });
  if (!weit) return null;
  return MA.ausgabeSicht({ material: weit.material || null, weeks: weit.weeks, werkzeuge: werkzeugeVon ? werkzeugeVon() : WT.v2Werkzeuge(), ausgabe });
}
/** « Jour copié » : pas un événement du moteur. La semaine d'avant et celle d'après passent par le même moteur, sans événement ; la ligne dit la différence (sicht.js#kopieSicht).
 *  @param k { woche, alt, neu, zellen } : la semaine avant et après le geste, les cases copiées */
export async function kopieRechnen(k, { standVon = null, jetzt = Date.now() } = {}) {
  const [AS, EI, SK, TL, KG, ZF, SI] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../planspiel1215/host/plan1222/simkern/eingang.js"), import("../planspiel1215/host/plan1222/simkern/index.js"),
    import("../planspielFassung/direkt/faelle/tuevLuecke.js"), import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../lib/v2Zufuhr.js"), import("./sicht.js")]);
  if (!standVon) { try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const roh = standVon ? standVon() : AS.appStand();
  if (!roh || !Array.isArray(roh.weeks) || !roh.weeks.some((w) => w && txt(w.tag) === k.woche)) return null;
  const mit = async (woche) => {
    const EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke({ ...roh, weeks: roh.weeks.map((w) => (w && txt(w.tag) === k.woche ? woche : w)) }, jetzt), katalog: KG.default || KG, jetzt });
    const r = await imHintergrund(EIN, []); if (r) return r;
    await new Promise((ok) => setTimeout(ok, 0)); return SK.rechnen(EIN, []);
  };
  const vor = await mit(k.alt), nach = await mit(k.neu);
  return SI.kopieSicht(vor, nach, k.zellen.map((z) => `${k.woche}|${z.block}|${z.tag}`));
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
