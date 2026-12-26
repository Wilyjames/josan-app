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
export async function imHintergrund(EIN, ereignisse, { maxMs = WORKER_MAX_MS, opt = null } = {}) {
  let w = null, uhr = null;
  try {
    if (!fabrik || typeof Worker === "undefined") return null;
    const [SK, WT, WD] = await Promise.all([import("../../lib/schalterKarte.js"), import("../v2/anschluss/werkzeugTor.js"), import("../../lib/verfuegbarkeit/wirksam1226.js")]);
    return await new Promise((ja) => {
      try {
        w = fabrik(); w.onmessage = (e) => { const d = e.data || {}; if (d.nr === 1) ja(d.fehler || !d.wert ? null : d.wert); }; w.onerror = () => ja(null); w.onmessageerror = () => ja(null);
        uhr = setTimeout(() => ja(null), maxMs);
        w.postMessage({ nr: 1, EIN, ereignisse, ...(opt ? { opt } : {}), karte: { ...SK.readFromKarte() }, ...(WD.werDaPaket() ? { werDa: WD.werDaPaket() } : {}), werkzeuge: Object.keys(WT.v2Werkzeuge()) });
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
  const { werDaZeichen } = await import("../../lib/verfuegbarkeit/zeichen1226.js"), k = `${werDaZeichen()}|${JSON.stringify(ereignisse)}`, da = GEMERKT.get(k);   // A4 26.12 : une réponse de « Wer ist da? » change le résultat, pas les événements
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
/**
 * 25.12.2026 (zwilling:dossier_1225, vu au banc) : un profil qui ne voit pas les pièces médicales recevait « Hier fehlt niemand mehr » là où la Chefin voyait une personne gesperrt. Le moteur ne savait pas ce que le
 * serveur, lui, sait dire par oui ou non. On le lui demande d'avance, sur la même fenêtre que la ville (teile/appstand.js) ; les réponses restent en mémoire. Pas le droit, ou pas de réponse : « nicht gelesen », comme hier.
 */
const FRAGE_MS = 5 * 60000; let GEFRAGT = { am: -Infinity, p: null };
export const nachweiseVergessen = () => { GEFRAGT = { am: -Infinity, p: null }; };
async function nachweiseFragen() {
  try {
    const { schalterAn } = await import("../../lib/schalterKarte.js"); if (schalterAn("zwilling:dossier_1225") !== true) return; const M = await import("../verwaltung/medizinUrteil.js"); if (!M.medizinVerdeckt() || M.medizinGesperrt()) return;
    if (!GEFRAGT.p || Date.now() - GEFRAGT.am > FRAGE_MS) GEFRAGT = { am: Date.now(), p: (async () => { const [A, SG, D] = await Promise.all([import("../planspielFassung/direkt/teile/appstand.js"), import("../../lib/storage.js"), import("../../lib/dates.js")]), sd = await SG.sGet("app:stammdaten", null), heute = D.berlinTag(new Date());
      const tage = A.urteilTage(isoPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7))); return M.medizinVorfragen(((sd && sd.mitarbeiter) || []).filter((m) => m && m.id != null).flatMap((m) => tage.map((datum) => ({ maId: String(m.id), datum })))); })() };
    await GEFRAGT.p;
  } catch (e) { GEFRAGT = { am: -Infinity, p: null }; console.warn("[folgen] Nachweise nicht gefragt", e && e.message); }
}
/** T2 lot 20 (vu au banc le 24.12) — L'ÉTAT D'AUJOURD'HUI, PAS CELUI DE LA DERNIÈRE VISITE. `appStand()` est vivant sur le Wochenplan ; ailleurs il garde les semaines du dernier passage, et une ligne
 *  jugeait un plan déjà changé. Hors du Wochenplan : relu par le chemin de l'app (v2WocheLaden, lecture pure), une fois pour toutes les lignes de l'écran. Illisible : l'état d'avant. */
const FRISCH_MS = 20000; let FRISCH = { am: -Infinity, p: null };
export const frischVergessen = () => { FRISCH = { am: -Infinity, p: null }; };
const imWochenplan = () => { try { return /^\/plan(\/|$)/.test(globalThis.location.pathname); } catch { return false; } };
export async function standHeute(AS, laden, { imPlan = imWochenplan, uhr = Date.now } = {}) {
  const da = () => { const x = AS.appStand(); return !!(x && Array.isArray(x.weeks)); };
  if (!da()) { await wocheHolen(da); FRISCH = { am: uhr(), p: Promise.resolve(null) }; return AS.appStand(); }   // elle vient d'être lue
  if (imPlan()) return AS.appStand();
  if (!FRISCH.p || uhr() - FRISCH.am > FRISCH_MS) FRISCH = { am: uhr(), p: Promise.resolve().then(laden).catch(() => null) };
  const n = await FRISCH.p, s = AS.appStand(); if (!n || !Array.isArray(n.weeks) || !n.weeks.length || !s) return s;
  const neu = new Map(n.weeks.map((w) => [txt(w.tag), w])), alt = (s.weeks || []).map((w) => { const t = txt(w && w.tag), x = neu.get(t); neu.delete(t); return x || w; });
  const { standWirksam } = await import("../../lib/verfuegbarkeit/wirksam1226.js");   // A4 26.12 : la carte relue est brute, le mot de l'Einsatzleitung (« Wer ist da? ») se repose dessus
  return standWirksam({ ...s, ...Object.fromEntries(["sd", "verf", "antraege", "qualis"].filter((k) => n[k]).map((k) => [k, n[k]])), weeks: neu.size ? [...alt, ...neu.values()].sort((a, b) => String(a.monday).localeCompare(String(b.monday))) : alt });
}
/** Dieselben Nachweise wie « Bester Plan » (planung:plan_ungeprueft_1226 ; aus : derselbe Stand). */
const mitNachweisen = async (stand, jetzt = Date.now()) => (await import("../einsatzsteuerung/besterPlan/nachweise1226.js")).nachweiseFuerPlan(stand, { jetzt });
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
  if (!dazu.length) return stand;
  const { standWirksam } = await import("../../lib/verfuegbarkeit/wirksam1226.js"), mehr = standWirksam({ ...stand, weeks: [...wochen, ...dazu].sort((a, b) => String(a.monday).localeCompare(String(b.monday))) });
  return mehr.nachweise ? mitNachweisen(mehr, h.getTime()) : mehr;   // die neuen Tage brauchen auch ihr Ja / Nein
}
async function rechnenJetzt(ereignisse, { jetzt = Date.now(), standVon = null, wocheLaden = null, fernLaden = null } = {}) {
  const [AS, EI, SK, TL, KG, ZF, MO] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../planspiel1215/host/plan1222/simkern/index.js"), import("../planspielFassung/direkt/faelle/tuevLuecke.js"),
    import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../lib/v2Zufuhr.js"), import("../planspielFassung/direkt/teile/motoren.js")]);
  if (!standVon && wocheLaden) await wocheHolen(() => { const x = AS.appStand(); return !!(x && Array.isArray(x.weeks)); }, wocheLaden);
  if (!standVon) { try { await nachweiseFragen(); await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const da = standVon ? standVon() : await standHeute(AS, ZF.v2WocheLaden), roh = !standVon && da && Array.isArray(da.weeks) ? await mitNachweisen(da, jetzt) : da;
  if (!roh || !Array.isArray(roh.weeks)) return null;
  const weit = standVon && !fernLaden ? roh : await mitFernenWochen(roh, ereignisse, { laden: fernLaden, heute: new Date(jetzt) });
  if (!weit) return null;
  const { stand, ereignisse: ev0 } = vorherSetzen(weit, ereignisse);
  const preise = await (await import("../planspielFassung/direkt/kosten/preiseLesen.js")).preiseLesen(stand.weeks), EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke(stand, jetzt), katalog: KG.default || KG, jetzt, preise }), ev = mitSchichtId(mitPersonId(ev0, stand), stand);
  let r = await imHintergrund(EIN, ev);                // hors du fil de l'écran : le téléphone ne se fige pas
  if (!r) { await new Promise((ok) => setTimeout(ok, 0)); r = SK.rechnen(EIN, ev); }   // pas de Worker : dans la page, comme le Zwilling
  return { r, stand, titelVon: MO.optionsTitel };
}
/** « Material ausgeben » : l'état que l'app a lu (stock, mouvements, semaines — celle du jour visé comprise) et ses outils, passés au juge (material.js). Pas lu : null. */
export async function materialRechnen(ausgabe, { standVon = null, werkzeugeVon = null, fernLaden = null, jetzt = Date.now() } = {}) {
  const [AS, ZF, WT, MA] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../../lib/v2Zufuhr.js"), import("../v2/anschluss/werkzeugTor.js"), import("./material.js")]);
  if (!standVon) { try { await nachweiseFragen(); await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const roh = standVon ? standVon() : await standHeute(AS, ZF.v2WocheLaden);
  if (!roh || !Array.isArray(roh.weeks)) return null;
  const weit = standVon && !fernLaden ? roh : await mitFernenWochen(roh, [{ datum: ausgabe && ausgabe.datum }], { laden: fernLaden, heute: new Date(jetzt) });
  if (!weit) return null;
  return MA.ausgabeSicht({ material: weit.material || null, weeks: weit.weeks, werkzeuge: werkzeugeVon ? werkzeugeVon() : WT.v2Werkzeuge(), ausgabe });
}
/** Un geste qui n'est pas un événement du moteur (un jour copié, un Tausch) : la semaine d'avant et celle d'après passent par le même moteur, sans événement.
 *  Si l'après ouvre des heures, le moteur cherche ensuite la meilleure solution pour CES Schichten-là seulement (`umfang`), sans déplacer personne d'autre. */
async function nachherRechnen(roh, { woche, alt, neu, ohne = [] }, offeneIds, jetzt) {   // `ohne` : des absences pour la recherche seule (qui veut rendre sa Schicht ne la reprend pas)
  const [EI, SK, TL, KG, MO] = await Promise.all([import("../planspiel1215/host/plan1222/simkern/eingang.js"), import("../planspiel1215/host/plan1222/simkern/index.js"),
    import("../planspielFassung/direkt/faelle/tuevLuecke.js"), import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../planspielFassung/direkt/teile/motoren.js")]);
  // sans événement daté, le moteur s'arrête au dimanche de CETTE semaine : la semaine du geste doit être dans sa fenêtre, sinon « rien ne manque » (vu au banc le 25.12.)
  const { isoDay, dayDate } = await import("../../lib/dates.js"), bis = isoDay(dayDate((neu || alt || {}).monday, 6)), mit = async (w1, umfang = null, ev = []) => { const opt = { ...(ISO.test(bis) ? { bis } : {}), ...umfang };
    const EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke({ ...roh, weeks: roh.weeks.map((w) => (w && txt(w.tag) === woche ? w1 : w)) }, jetzt), katalog: KG.default || KG, jetzt, preise: await (await import("../planspielFassung/direkt/kosten/preiseLesen.js")).preiseLesen(roh.weeks) });
    const r = await imHintergrund(EIN, ev, { opt }); if (r) return r;
    await new Promise((ok) => setTimeout(ok, 0)); return SK.rechnen(EIN, ev, opt);
  };
  const vor = await mit(alt), nach = await mit(neu), ids = offeneIds(vor, nach);
  return { vor, nach, r: ids.length ? await mit(neu, { umfang: ids }, ohne) : null, stand: { ...roh, weeks: roh.weeks.map((w) => (w && txt(w.tag) === woche ? neu : w)) }, titelVon: MO.optionsTitel };
}
/** L'état que l'app a lu, avec ses véhicules, lits et trajets. Pas lu : null. */
export async function standLesen(standVon) {
  const [AS, ZF] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../../lib/v2Zufuhr.js")]);
  if (!standVon) { try { await nachweiseFragen(); await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[folgen] Zusatz nicht gelesen", e); } }
  const roh = standVon ? standVon() : await standHeute(AS, ZF.v2WocheLaden);
  return roh && Array.isArray(roh.weeks) ? (standVon ? roh : mitNachweisen(roh)) : null;
}
/** « Der Zwilling löst » (ersatzLoesen.js) : la meilleure solution pour CES Schichten (`ids`), telles que le plan est, avec les absences connues (`ereignisse`). Un seul calcul : `r.woche` dit ce qui manque, `r.optionen` les chemins. */
export async function sucheFuer(roh, { ids, ereignisse = [], anzahl = 3, bis = "" }, jetzt) {
  const [EI, SK, TL, KG, MO] = await Promise.all([import("../planspiel1215/host/plan1222/simkern/eingang.js"), import("../planspiel1215/host/plan1222/simkern/index.js"),
    import("../planspielFassung/direkt/faelle/tuevLuecke.js"), import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../planspielFassung/direkt/teile/motoren.js")]);
  const preise = await (await import("../planspielFassung/direkt/kosten/preiseLesen.js")).preiseLesen(roh.weeks), EIN = EI.eingangAusApp({ stand: TL.mitTuevLuecke(roh, jetzt), katalog: KG.default || KG, jetzt, preise }), ev = mitPersonId(ereignisse, roh), opt = { umfang: ids, anzahl, ...(bis ? { bis } : {}) };   // `bis` : le dernier jour cherché, sinon la fenêtre s'arrête à cette semaine
  let r = await imHintergrund(EIN, ev, { opt }); if (!r) { await new Promise((ok) => setTimeout(ok, 0)); r = SK.rechnen(EIN, ev, opt); }
  return { r, stand: roh, titelVon: MO.optionsTitel };
}
/** « Jour copié » : ce que la copie laisse ouvert, et ce qui le comblerait (sicht.js#kopieSicht).
 *  @param k { woche, alt, neu, zellen } : la semaine avant et après le geste, les cases copiées
 *  @returns {{ sicht, r, stand, titelVon }} | null */
export async function kopieRechnen(k, { standVon = null, jetzt = Date.now(), geld = false } = {}) {
  const SI = await import("./sicht.js"), roh = await standLesen(standVon);
  if (!roh || !roh.weeks.some((w) => w && txt(w.tag) === k.woche)) return null;
  const ids = k.zellen.map((z) => `${k.woche}|${z.block}|${z.tag}`), e = await nachherRechnen(roh, k, (vor, nach) => SI.nachherOffen(vor, nach, ids).map((x) => x.schichtId), jetzt);
  const sicht = SI.kopieSicht(e.vor, e.nach, ids, { r: e.r, titelVon: e.titelVon, geld, bettJeNacht: geld && e.r ? await bettJeNacht() : null });
  return sicht ? { sicht, r: e.r, stand: e.stand, titelVon: e.titelVon } : null;
}
/** « Schichttausch genehmigen » : l'échange est posé sur une COPIE de la semaine par la règle de l'app (antraege/logic.js#tauschImPlan, celle de « im Plan eintragen »),
 *  puis le moteur juge avant et après. L'app refuserait l'échange : son motif, dans ses mots. Rien n'est écrit.
 *  @returns {{ sicht, r, stand, titelVon }} | null */
export async function tauschRechnen(antrag, { standVon = null, sperre = null, fernLaden = null, jetzt = Date.now(), geld = false } = {}) {
  const [SI, LG, { gleicherName }, { effektiveZelle }] = await Promise.all([import("./sicht.js"), import("../antraege/logic.js"), import("../../lib/format.js"), import("../../lib/schichtKern.js")]), a = antrag || {}, ref = a.schichtRef || {}, roh0 = await standLesen(standVon);
  if (!roh0) return null;
  const roh = standVon && !fernLaden ? roh0 : await mitFernenWochen(roh0, [{ datum: ref.datum }], { laden: fernLaden, heute: new Date(jetzt) });
  const alt = roh && roh.weeks.find((w) => w && txt(w.tag) === txt(ref.weekTag)), ma = ((roh && roh.sd && roh.sd.mitarbeiter) || []).find((m) => m && txt(m.id) === txt(a.zielMitarbeiterId));
  if (!alt || !ma || !txt(ma.name)) return null;
  const z0 = (((((alt.blocks || [])[ref.block] || {}).pers || [])[ref.pi] || {}).perDay || [])[ref.tag];
  if (z0 && gleicherName(effektiveZelle(z0).name, ma.name)) return { sicht: SI.tauschNein({ grund: "anderer", wer: ma.name }, {}, { von: a.name, ziel: ma.name }), r: null, stand: roh, titelVon: null };
  const neu = structuredClone(alt), v = LG.tauschImPlan(neu, ref, ma.name, { maId: ma.id, vonName: a.name, vonMaId: a.mitarbeiterId });
  if (!v || !v.ok) return { sicht: SI.tauschNein(v, LG.TAUSCH_REFUS_TEXT, { von: a.name, ziel: ma.name }), r: null, stand: roh, titelVon: null };
  // l'app verrouille cet échange (fonction ou papier, « Tausch gesperrt ») : le collègue ne vient pas. La ligne ne dit donc pas « bleibt besetzt », elle cherche qui peut prendre la place.
  const zu = sperre || !standVon ? await (sperre || (await import("../antraege/tauschPruefungLesen1213.js")).tauschZusageSperre)(a).catch(() => null) : null;
  if (zu) { const c = neu.blocks[ref.block].pers[ref.pi].perDay[ref.tag]; c.gemeldet = ""; c.maId = ""; }
  const ohne = mitPersonId(mitSchichtId([{ art: "ausfall", personId: txt(a.mitarbeiterId) || `name:${txt(a.name)}`, zelle: { woche: txt(alt.tag), tag: Number(ref.tag) } }, ...(zu ? [{ art: "ausfall", personId: txt(ma.id), zelle: { woche: txt(alt.tag), tag: Number(ref.tag) } }] : [])], roh), roh).filter((x) => x.von);
  const e = await nachherRechnen(roh, { woche: txt(alt.tag), alt, neu, ohne }, (vor, nach) => SI.nachherOffen(vor, nach).map((x) => x.schichtId), jetzt);
  const sicht0 = SI.tauschSicht(e.vor, e.nach, `${txt(alt.tag)}|${ref.block}|${ref.tag}`, { wer: ma.name, gesperrt: !!zu, r: e.r, titelVon: e.titelVon, geld, bettJeNacht: geld && e.r ? await bettJeNacht() : null });
  // « bleibt so besetzt wie jetzt » sagt bei einer Schicht, die schon läuft, zu wenig
  const begonnen = !zu && (!sicht0 || (sicht0.art === "ruhig" && !sicht0.ton)) ? (await import("./laeuftSchon.js")).tauschBegonnen(alt, ref, ma.name, jetzt) : "", sicht = begonnen ? { art: "ruhig", satz: begonnen } : sicht0;
  return sicht ? { sicht, r: e.r, stand: e.stand, titelVon: e.titelVon, datum: ohne.length ? ohne[0].von : "", ziel: { name: ma.name, id: txt(ma.id) }, ...(zu ? { gesperrt: true } : {}) } : null;
}
/** « Zur selben Zeit auf zwei Baustellen » (lib/planung/zweiOrte1224.js) : deux essais, chacun sur une COPIE : la personne reste sur l'une, sa place sur l'autre se libère ces jours-là, et le moteur cherche
 *  qui peut la prendre (jamais elle-même). Gardé : l'essai qui laisse le moins d'heures ouvertes ; à égalité, la première Schicht de la journée reste. Rien n'est écrit.
 *  @param g une groupe de zweiOrteGruppen()  @returns {{ sicht, r, stand, titelVon, bleibt, frei, tage }} | null */
export async function zweiOrteRechnen(g, { standVon = null, jetzt = Date.now(), geld = false } = {}) {
  const [SI, SK, { tagDerSchicht }] = await Promise.all([import("./sicht.js"), import("../../lib/schichtKern.js"), import("./kette.js")]), roh = await standLesen(standVon); if (!roh || !g || !g.liste.length) return null;
  const versuch = async (frei, bleibt) => {
    const alt = roh.weeks.find((w) => w && txt(w.tag) === g[frei].weekTag); if (!alt) return null;
    const neu = structuredClone(alt), ids = [];
    for (const k of g.liste) {
      const s = k[frei], c = ((((neu.blocks || [])[s.block] || {}).pers || [])[s.pi] || { perDay: [] }).perDay[s.tag]; if (!c || SK.effektiveZelle(c).name !== k.name) return null;   // la semaine a changé entre-temps
      Object.assign(c, { gemeldet: "", maId: "", abgerechnet: "", abMaId: "" }); ids.push(s.id);
    }
    // pas d'absence à dire : elle est occupée sur l'autre à la même heure, le moteur ne la propose donc pas ; une absence rouvrirait aussi la place qu'elle garde
    const e = await nachherRechnen(roh, { woche: g[frei].weekTag, alt, neu }, () => ids, jetzt), sicht = SI.zweiOrteSicht(e.nach, ids, { r: e.r, titelVon: e.titelVon, geld, bettJeNacht: geld && e.r ? await bettJeNacht() : null });
    return sicht ? { sicht, r: e.r, stand: e.stand, titelVon: e.titelVon, bleibt: g[bleibt], frei: g[frei], tage: ids.map((id) => tagDerSchicht(id, roh.weeks)) } : null;
  };
  const a = await versuch("b", "a"), b = a && a.sicht.rest === 0 ? null : await versuch("a", "b");
  return !a ? b : !b || a.sicht.rest <= b.sicht.rest ? a : b;
}
/** Le prix d'une nuit de la maison (standardwerte), ou null : pas lu, pas réglé, clé éteinte. Jamais 0. */
export async function bettJeNacht() {
  try { const S = await import("../standardwerte/repository.js"), s = await S.standardLaden(); const w = s && s.nacht ? Number(s.nacht.wert) : NaN; return Number.isFinite(w) && w > 0 ? w : null; } catch { return null; }
}
/** Dépose le choix pour la feuille « Übernehmen » de l'app et l'ouvre (le chemin des « Entscheidungen » : elle relit, demande Ja, garde « Rückgängig »). */
export async function folgenUebergeben(geste) {
  const A = await import("../zwillingNeu/entscheidung/anschluss.js"); frischVergessen();   // après ce geste, la semaine d'avant ne vaut plus
  return A.uebergeben(geste);
}
