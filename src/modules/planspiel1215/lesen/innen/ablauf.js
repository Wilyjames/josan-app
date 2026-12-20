// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — UN INTÉRIEUR POUR CHACUN DES 700 ABLÄUFE (ordre COORD 22:31 ; clé planspiel:ablauf_innen_1218, AUS).
//  LECTEUR PUR : ni React, ni Supabase, ni backendFlag, ni horloge, ni la paie. Il ne lit que ce qu'on lui passe, plus deux
//  tables générées déjà dans lesen/ : le catalogue 1217 (ablaeufeKatalog1217.gen.json, enrichi par katalog1217.js) et le relevé du
//  Steuerpult (pupitre.gen.json, lu par pupitre.js#pupitreLesen — LE lecteur des Stufen : rien n'est recalculé ici).
//  Un Ablauf (id 1217, ou id 1216 traduit par la table de passage) → l'intérieur au contrat commun (_innen.js) :
//   · objekte : l'Ablauf (art « ablauf » : Stufe wirksam, Obergrenze, ce qu'il fait seul, signal), ses pas (art « schritt » :
//     écran, droit, déclencheur, qui le porte, Obergrenze du pas, Aufträge offen), la semaine (art « woche », curseur KW), et les
//     Aufträge offen (art « auftrag » : jamais entwurf, ergebnis ni grund) ;
//   · links : pas → pas suivant ; Ablauf → Abläufe suivants (« ablauf:<id> », ouvrables par ablaufInnen) ; pas → profil ;
//   · signale : le signal du relevé (Glocke, Chat, …) et son compte dans la file `quellen.signale` (par ablauf) ;
//  Qui porte un pas : le profil ; noms selon namenRegel (bureau : le nom du profil si l'hôte le passe ; Mitarbeiter : « Du » pour
//  ses propres pas ; sinon aucun nom). Paie (72 Abläufe « lohn ») : le titre seul, « Lohn: manuell », aucun pas.
//  Source absente → « nicht gelesen » (jamais 0). Sources (l'hôte les lit, les MÊMES que host/pupitre/pupitreDaten.js#pultLesen) :
//   { karte, ablaufStufen, autopilotStufen, auftraege, netzVerlauf, profilNamen, signale, pupitreGen? }.
// ============================================================
import { katalog1217Angereichert, id1217 } from "../katalog1217.js";
import { pupitreLesen, DOMAENE_NAME, STUFE_NAME } from "../pupitre.js";
import PUPITRE from "../pupitre.gen.json";
import { NICHT_GELESEN, LEITUNG, BUERO, txt, liste, istObj, isoTag, namenRegel, nichtGelesenEintrag, nachLink, gestenBauen, gestenNullAn, ausloeserText, ablaufOhnePfadAn, PFAD_IM_TEXT } from "./_innen.js";
import { kwVon, kwPlus } from "./kw.js";

export const DOMAENE = "ablauf";
export const ABLAUF_INNEN_SCHALTER = "planspiel:ablauf_innen_1218";
export const INNEN_SCHLUESSEL = ABLAUF_INNEN_SCHALTER;
export const QUELLEN = Object.freeze(["karte", "ablaufStufen", "autopilotStufen", "auftraege", "netzVerlauf", "profilNamen", "signale"]);

/** Le profil qui porte un pas, en allemand (jamais un nom de personne : les noms passent par la règle des noms). */
export const TRAEGER_TEXT = Object.freeze({
  einsatzleiter: "Einsatzleiter", mitarbeiter: "Mitarbeiter", chefin: "Chefin", master: "Master", verwaltung: "Verwaltung",
  system: "Zwilling (System)", teamleiter: "Teamleiter", lnb: "LN-Bearbeitung", projektmanager: "Projektmanager", jedes: "Jedes Profil",
  unterkunft: "Unterkunft", kraftstoff: "Kraftstoff", material: "Material", qm: "QM", statistiker: "Statistiker", fuhrpark: "Fuhrpark",
  fahrgemeinschaft: "Fahrgemeinschaft", lohn: "Lohn",
});
const AUFTRAG_OFFEN = Object.freeze({ vorschlag: "Vorschlag offen", wartet_ja: "wartet auf Ja", einspruch_frist: "Einspruchsfrist läuft", faellig: "fällig" });
const AUFTRAG_ZU = Object.freeze({ ausgefuehrt: "ausgefuehrt", abgelehnt: "abgelehnt", einspruch: "abgelehnt", verworfen: "abgelehnt", fehler: "fehler", rueckgaengig: "rueckgaengig" });
const IST_LOHN = /lohn|gehalt|abzug/i;
const ABWESENHEIT = /abwesen|krank|urlaub|arbeitsunf/i;
const istPaie = (a) => !!a && (a.paie === true || txt(a.profil) === "lohn" || txt(a.bereich) === "lohn");
const traegerText = (p) => TRAEGER_TEXT[p] || (p ? p[0].toUpperCase() + p.slice(1) : NICHT_GELESEN);
const stufeText = (n) => (Number.isInteger(n) && n >= 0 && n <= 5 ? `Stufe ${n} · ${STUFE_NAME[n]}` : "nicht gemessen");

let INDEX = null;
function index() {
  if (!INDEX) INDEX = new Map(liste(katalog1217Angereichert().ablaeufe).map((a) => [a.id, a]));
  return INDEX;
}

/** L'id 1217 d'un Ablauf qui a un intérieur (id 1217 ou id 1216 avec pendant) ; sinon null. */
export function ablaufInnenId(id) {
  const n = id1217(txt(id));
  return n && index().has(n) ? n : null;
}
/** Un id d'Ablauf a-t-il un intérieur ? (lesen/liste.js : le bouton « Innen » de la ligne). Les 700 du catalogue : oui. */
export function ablaufInnen(id) {
  return ablaufInnenId(id) != null;
}

/** Ce qu'un clic « Ablauf öffnen » passe à l'hôte (InnenAnsicht, prop ablaufZiel) : « ablauf:<id 1217> », ou null sans intérieur. */
export function ablaufZiel(id) {
  const n = ablaufInnenId(id);
  return n ? `ablauf:${n}` : null;
}

/** Le droit : `rechte` lisible ET (Leitung ou bureau : tous les Abläufe ; un autre profil : ceux qui portent son profil ou « jedes »). */
export function darfAblauf(a, profil, rechte) {
  if (!Array.isArray(rechte) || !a) return false;
  const p = txt(profil);
  if (!p) return false;
  if (LEITUNG.includes(p) || BUERO.includes(p)) return true;
  const traeger = new Set([txt(a.profil), ...liste(a.schritte).map((s) => txt(s.profil))]);
  return traeger.has(p) || traeger.has("jedes");
}

/** Le Berlin-jour d'un horodatage (la KW des ordres). */
function berlinTag(iso) {
  const d = typeof iso === "string" && iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
}

/**
 * L'intérieur d'un Ablauf.
 * @param quellen voir l'en-tête ; @param opts { profil, heute, rechte, selbst, ziel: id d'Ablauf, kw: « AAAA-Wnn » (curseur) }
 */
export function lesenInnenAblauf(quellen = {}, { profil = null, heute = null, rechte = null, selbst = null, ziel = null, kw = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const id = ablaufInnenId(ziel);
  if (!id) return { domaene: DOMAENE, unbekannt: true, ziel: txt(ziel) || null };
  const a = index().get(id);
  if (!darfAblauf(a, profil, rechte)) return { domaene: DOMAENE, verweigert: true };
  const tag = isoTag(heute) || null;
  const kwHeute = (tag && kwVon(tag)) || null;
  const kwZiel = (typeof kw === "string" && kwPlus(kw, 0)) || kwHeute;
  // fix:planspiel_ablauf_ohne_pfad_1220 : AN, un titre qui porte un nom de fichier (catalogue : « … aus App.jsx … ») prend le titre de son
  // premier pas sans chemin (texte du catalogue, rien d'inventé), sinon « Ablauf ».
  const ohnePfad = ablaufOhnePfadAn(q);
  const titelVon = (x) => { const n = txt(x && x.name); if (!ohnePfad || !PFAD_IM_TEXT.test(n)) return n; const s = liste(x.schritte).map((y) => txt(y.titel)).find((t) => t && !PFAD_IM_TEXT.test(t)); return s || "Ablauf"; };
  const kopf = { domaene: DOMAENE, ablaufId: id, titel: titelVon(a) || id };

  if (istPaie(a)) {
    return { ...kopf, paie: true,
      stand: { heute: tag || NICHT_GELESEN, kw: kwHeute || NICHT_GELESEN, quellen: {} },
      objekte: [{ id: `ablauf:${id}`, art: "ablauf", titel: kopf.titel, zustand: "manuell", zustandText: "Lohn: manuell", stand: null,
        werte: { bereich: DOMAENE_NAME.lohn || "Lohn", laeuft: "Lohn: manuell" }, innen: null }],
      links: [], ablaeufe: [], signale: [], gesten: gestenNullAn(q) ? NICHT_GELESEN : [], nichtGelesen: [] };   // GESTEN 1219 : paie, aucune geste montrée — AN « nicht gelesen »
  }

  // Stufen, Obergrenzen, signal, comptes d'ordres : LE relevé du Steuerpult (pupitreLesen), jamais recalculé ici
  const p = pupitreLesen({ gen: q.pupitreGen || PUPITRE, karte: q.karte || null, ablaufStufen: q.ablaufStufen || null,
    autopilot: q.autopilotStufen || null, auftraege: q.auftraege || null, netzVerlauf: q.netzVerlauf || null, namen: istObj(q.profilNamen) ? q.profilNamen : {} });
  const pa = p.domaenen.flatMap((d) => d.ablaeufe).find((x) => x.id === id) || null;
  const stufenGelesen = !!(pa && pa.stufe != null);
  const auftraegeGelesen = Array.isArray(q.auftraege);
  const signaleGelesen = Array.isArray(q.signale);

  // la règle des noms : bureau → nom du profil passé par l'hôte ; Mitarbeiter → « Du » sur ses propres pas ; sinon aucun nom
  const regel = namenRegel(profil, { selbst });
  const siehtNamen = regel.karte() !== undefined && BUERO.includes(txt(profil));
  const maSelbst = txt(profil) === "mitarbeiter" && !!txt(selbst);
  const namen = {};
  const wer = (pr) => {
    if (maSelbst && (pr === "mitarbeiter" || pr === "jedes")) return "Du";
    const n = siehtNamen && istObj(q.profilNamen) ? txt(q.profilNamen[pr]) : "";
    if (n && n !== pr) namen[`profil:${pr}`] = n;
    return n && n !== pr ? `${traegerText(pr)} (${n})` : traegerText(pr);
  };

  // ordres du Zwilling pour CET Ablauf (zwilling_auftraege_lesen ; jamais entwurf, ergebnis, grund)
  const meine = auftraegeGelesen ? q.auftraege.filter((o) => istObj(o) && txt(o.id) && txt(o.ablauf) === id && (AUFTRAG_OFFEN[o.status] || AUFTRAG_ZU[o.status])) : [];
  const offen = meine.filter((o) => AUFTRAG_OFFEN[o.status]);
  const ps = pa ? pa.schritte : [];
  const schritte = liste(a.schritte).filter((s) => !IST_LOHN.test(txt(s.gesteId)) && !IST_LOHN.test(txt(s.titel)));
  const objekte = [];
  const links = [];

  objekte.push({
    id: `ablauf:${id}`, art: "ablauf", titel: kopf.titel,
    zustand: pa ? pa.laeuft : "nicht gemessen", zustandText: pa ? pa.laeuft : "nicht gemessen", stand: null,
    werte: {
      bereich: pa ? DOMAENE_NAME[pa.domaene] || pa.domaene : NICHT_GELESEN,
      stufe: stufenGelesen ? stufeText(pa.stufe) : NICHT_GELESEN,
      wirksam: stufenGelesen ? stufeText(pa.wirksam) : NICHT_GELESEN,
      obergrenze: pa ? stufeText(pa.deckel) : NICHT_GELESEN,
      herkunft: stufenGelesen ? pa.quelleText || NICHT_GELESEN : NICHT_GELESEN,
      schritte: schritte.length,
      auftraegeOffen: auftraegeGelesen ? offen.length : NICHT_GELESEN,
    },
    innen: null,
  });

  schritte.forEach((s, i) => {
    const sid = `schritt:${id}#${s.nr}`;
    const pz = ps[i] && ps[i].id === s.gesteId ? ps[i] : ps.find((x) => x.id === s.gesteId) || null;
    const offenHier = offen.filter((o) => txt(o.schritt) === txt(s.gesteId));
    const pr = txt(s.profil);
    const absenz = ABWESENHEIT.test(`${id} ${s.gesteId}`);
    objekte.push({
      id: sid, art: "schritt", titel: `${s.nr}. ${txt(s.titel) || txt(s.gesteId)}`,
      zustand: auftraegeGelesen ? (offenHier.length ? "offen" : "ruhig") : NICHT_GELESEN,
      zustandText: auftraegeGelesen ? (offenHier.length ? `${offenHier.length} Auftrag/Aufträge offen` : "kein Auftrag offen") : NICHT_GELESEN,
      stand: null,
      werte: {
        traeger: pr ? wer(pr) : NICHT_GELESEN,
        ...(liste(s.auch).length ? { auch: liste(s.auch).map((x) => wer(txt(x))) } : {}),
        ...(ablaufOhnePfadAn(q) ? {} : { ecran: txt(s.ecran) || NICHT_GELESEN }),   // fix:planspiel_ablauf_ohne_pfad_1220 : AN = pas de chemin de code à l'écran
        recht: txt(s.recht) || NICHT_GELESEN,
        ausloeser: ausloeserText(s.ausloeser),   // { art, von } du catalogue → allemand (AUSLÖSER 1219)
        obergrenze: pz ? stufeText(pz.deckel) : NICHT_GELESEN,
        wirksam: stufenGelesen && pz ? stufeText(Math.min(pa.wirksam, pz.deckel)) : NICHT_GELESEN,
        rueckweg: pz ? pz.rueckweg : NICHT_GELESEN,
        ...(absenz ? { hinweis: "Schritt einer Abwesenheit: kein Grund, kein Name" } : {}),
      },
      innen: null,
    });
    if (pr) links.push({ von: sid, nach: `profil:${pr}`, art: "traeger" });
  });
  for (let i = 1; i < schritte.length; i += 1) links.push({ von: `schritt:${id}#${schritte[i - 1].nr}`, nach: `schritt:${id}#${schritte[i].nr}`, art: "folgt" });
  for (const w of liste(a.weiter)) if (ablaufInnen(w)) links.push({ von: `ablauf:${id}`, nach: `ablauf:${w}`, art: "weiter" });

  // la semaine (curseur KW) : les ordres de cet Ablauf créés / exécutés dans la KW
  if (kwZiel) {
    const inKw = (iso) => { const t = berlinTag(iso); return !!t && kwVon(t) === kwZiel; };
    const z = auftraegeGelesen ? {
      neuInKw: meine.filter((o) => inKw(o.erstellt_am)).length,
      offenInKw: offen.filter((o) => inKw(o.erstellt_am)).length,
      ausgefuehrtInKw: meine.filter((o) => o.status === "ausgefuehrt" && inKw(o.ausgefuehrt_am)).length,
      abgelehntInKw: meine.filter((o) => AUFTRAG_ZU[o.status] === "abgelehnt" && inKw(o.entschieden_am)).length,
    } : null;
    objekte.push({ id: `woche:${kwZiel}`, art: "woche", titel: kwZiel, zustand: z ? (z.offenInKw ? "offen" : "ruhig") : NICHT_GELESEN,
      zustandText: z ? (z.offenInKw ? `${z.offenInKw} offen` : "nichts offen") : NICHT_GELESEN, stand: null,
      werte: z || { neuInKw: NICHT_GELESEN, offenInKw: NICHT_GELESEN, ausgefuehrtInKw: NICHT_GELESEN, abgelehntInKw: NICHT_GELESEN }, innen: null });
  }

  // les Aufträge offen (titre du pas du catalogue ; absence → « Schritt einer Abwesenheit » ; jamais entwurf ni grund)
  for (const o of offen) {
    const s = schritte.find((x) => txt(x.gesteId) === txt(o.schritt));
    const absenz = ABWESENHEIT.test(`${id} ${txt(o.schritt)} ${txt(o.geste)}`);
    const erstellt = berlinTag(o.erstellt_am);
    objekte.push({ id: `auftrag:${txt(o.id)}`, art: "auftrag", titel: absenz ? "Schritt einer Abwesenheit" : (s && txt(s.titel)) || "Auftrag",
      zustand: AUFTRAG_OFFEN[o.status], zustandText: AUFTRAG_OFFEN[o.status], stand: erstellt,
      werte: { stufe: stufeText(o.stufe), erstellt: erstellt || NICHT_GELESEN,
        ...(o.status === "einspruch_frist" ? { einspruchBis: berlinTag(o.einspruch_bis) || NICHT_GELESEN } : {}) }, innen: null });
    if (s) links.push({ von: `auftrag:${txt(o.id)}`, nach: `schritt:${id}#${s.nr}`, art: "schritt" });
  }

  const sig = pa && pa.signal;
  const signale = sig ? [{
    code: `signal:${id}`, titel: `${sig.arten.join(", ") || "Signal"} an ${sig.an.map((x) => (TRAEGER_TEXT[x] || x)).join(", ") || "niemand"}${sig.mitarbeiter ? " und den Mitarbeiter" : ""}`,
    anzahl: signaleGelesen ? q.signale.filter((e) => istObj(e) && txt(e.ablauf || e.ablaufId) === id).length : NICHT_GELESEN,
    objekte: [`ablauf:${id}`],
  }] : [];

  const nichtGelesen = [];
  if (!q.karte) nichtGelesen.push(nichtGelesenEintrag("karte"));
  if (!stufenGelesen) nichtGelesen.push(nichtGelesenEintrag("ablaufStufen"));
  if (!auftraegeGelesen) nichtGelesen.push(nichtGelesenEintrag("auftraege"));
  if (!signaleGelesen) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (siehtNamen && !istObj(q.profilNamen)) nichtGelesen.push(nichtGelesenEintrag("profilNamen"));

  const quellenStand = {
    karte: q.karte ? "gelesen" : NICHT_GELESEN, ablaufStufen: stufenGelesen ? "gelesen" : NICHT_GELESEN,
    auftraege: auftraegeGelesen ? "gelesen" : NICHT_GELESEN, signale: signaleGelesen ? "gelesen" : NICHT_GELESEN,
  };
  return {
    ...kopf,
    stand: { heute: tag || NICHT_GELESEN, kw: kwHeute || NICHT_GELESEN, quellen: quellenStand },
    weiter: liste(a.weiter).filter(ablaufInnen).map((w) => ({ id: ablaufInnenId(w), titel: titelVon(index().get(ablaufInnenId(w))) || w })),
    woche: kwZiel ? { kw: kwZiel, vor: kwPlus(kwZiel, -1), nach: kwPlus(kwZiel, 1), heute: kwHeute } : null,
    objekte,
    links: links.sort(nachLink),
    ablaeufe: [{ ablaufId: id, name: kopf.titel, laufend: auftraegeGelesen ? offen.length : NICHT_GELESEN,
      schritte: schritte.map((s) => ({ nr: s.nr, titel: txt(s.titel), offen: auftraegeGelesen ? offen.filter((o) => txt(o.schritt) === txt(s.gesteId)).length : NICHT_GELESEN })),
      objekte: offen.map((o) => `auftrag:${txt(o.id)}`).sort() }],
    signale,
    // GESTEN 1219 (question de PLANSPIEL : « 0 Gesten » ; clé fix:planspiel_gesten_null_1219, AUS = [] comme hier) : AN, les gestes
    // de CET Ablauf, une par geste de ses pas (paie exclue) ; leur lien profond n'est pas lu ici (aucune table d'écrans pour un Ablauf
    // transversal) → link « nicht gelesen ». Aucune geste montrable (pas tus : absence, paie ; ou aucun pas) → « nicht gelesen », jamais 0.
    gesten: !gestenNullAn(q) ? [] : ((g) => (g.length ? g : NICHT_GELESEN))(gestenBauen([{ ...a, schritte }], [], () => null)),
    nichtGelesen,
    ...(Object.keys(namen).length || maSelbst ? { namen } : {}),
  };
}
