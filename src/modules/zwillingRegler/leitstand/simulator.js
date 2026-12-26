// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LE SIMULATEUR COMMUN, NOUVELLES SORTES (clé zwilling:leitstand_voll_1213 ;
//  concept ch. 13 « Simuler avant d'agir », ch. 15 Regler). Pur.
//  Une seule entrée, `simulieren(art, eingaben, ctx)`, une seule forme de résultat (deux colonnes « heute » / « simuliert »,
//  des lignes comparables), pour comparer deux scénarios côte à côte :
//   · « frist », « vertretung »   → le serveur d'hier (zwilling_szenario_vorschau), mis en lignes ici (vorschauZeilen) ;
//   · « ausfall_personal » (cas dur : « drei Sipo krank ») → sur le plan de la semaine : n personnes d'une fonction
//     manquent ; la chaîne (Geplant, Bestätigt) avant / après, les Schichten sans personne, les chantiers touchés ;
//   · « plan_baustelle » (« Was wäre, wenn » du plan) → un chantier ne travaille pas : heures et Schichten retirées ;
//   · « ablauf_ausfall » → le « Was wäre, wenn » du Netz (tagesbericht/wasWaere.js#ausfallSzenario), repris tel quel ;
//   · « fahrgemeinschaft » → les Szenarien de la Fahrgemeinschaft (fahrgemeinschaft/szenarien.js#szenarienFuer), repris.
//  Rien n'est écrit : simuler ne change jamais rien. Aucun nom de personne dans le résultat ; aucune paie.
// ============================================================
import { ketteVoll } from "./kette.js";
import { ausfallSzenario } from "../../tagesbericht/wasWaere.js";
import { szenarienFuer } from "../../fahrgemeinschaft/szenarien.js";
import { q6An } from "../q6/schalter.js";   // Q6 l.136/143
import { ersatzSimulieren } from "../../einsatzsteuerung/wochePruefen.js";
import { machbarkeit, ZEILEN_STAND } from "../../../lib/zwilling/machbarkeit.js";
import { ukBedarf } from "../../unterkunft/ukBedarf.js";   // Q6 l.148 : le logement sur la même copie
import { kwVon } from "../../gemeinsam/modulNavigation.js";
import { dayDate } from "../../../lib/dates.js";
import { wochePruefen } from "../../einsatzsteuerung/wochePruefen.js";   // lot F2B : « Diese Woche prüfen » (Machbarkeit)

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;

export const SIM_ARTEN = Object.freeze([
  { key: "ausfall_personal", label: "Personal fällt aus", satz: "Mehrere Personen einer Funktion fehlen in der Woche." },
  { key: "plan_baustelle", label: "Baustelle fällt aus", satz: "Eine Baustelle arbeitet in der Woche nicht." },
  { key: "vertretung", label: "Büro fehlt", satz: "Profile fehlen; der Katalog wird über die Vertretung verteilt.", server: true },
  { key: "ablauf_ausfall", label: "Funktion im Ablauf fehlt", satz: "Die Abläufe in Arbeit, wenn eine Funktion fehlt." },
  { key: "fahrgemeinschaft", label: "Fahrgemeinschaft", satz: "Die Szenarien der Fahrgemeinschaft für eine Fahrt." },
  // lot F2B : les deux simulateurs de l'app, dans la même entrée et la même forme
  { key: "machbarkeit", label: "Machbarkeit der Woche", satz: "Die offenen Posten der Woche, auf dem Zwilling besetzt: was bleibt offen?" },
]);

/** Lot F2B — la sorte du simulateur serveur (zwilling_szenario_rechnen, clé du Leitstand) pour une sorte d'ici. */
//  HF3 (arbitrage Z1, 13.12) : ausfall_personal, ablauf_ausfall et fahrgemeinschaft sont les sortes de Q6 (un seul simulateur :
//  simulierenQ6, enregistrées et übernommen par 640800 / 730400) ; le serveur F2B ne calcule plus que « plan ».
export const SERVER_ART = Object.freeze({ plan_baustelle: "plan" });
export const Q6_ARTEN = Object.freeze(["ausfall_personal", "ablauf_ausfall", "fahrgemeinschaft"]);

/** Ce que l'appareil envoie au serveur : ses nombres mesurés (jamais un nom). null : rien à envoyer. */
export function serverEingaben(art, eingaben = {}, ergebnis = null) {
  const z = (ergebnis && Array.isArray(ergebnis.zeilen) ? ergebnis.zeilen : []).slice(0, 12)
    .map((x) => ({ key: x.key, heute: x.heute == null ? null : Math.max(0, Number(x.heute) || 0), simuliert: Math.max(0, Number(x.simuliert) || 0) }));
  if (art === "plan_baustelle") return z.length ? { baustelle: txt(eingaben.baustelle), zeilen: z } : null;
  return null;
}

/**
 * Lot F2B — le simulateur COMMUN : le calcul d'ici, puis le serveur (bornes, cohérence, profils touchés sur le catalogue).
 * `vorschau(art, eingaben)` → résultat serveur ou { fehler, code }. Le serveur muet : le résultat d'ici, marqué `serverFehler`.
 * HF3 (arbitrage Z1) : « einstellung » → zwilling_hebel_rejeu (einstellungZeilen) ; les sortes de Q6 (Q6_ARTEN) passent par simulierenQ6, sans serveur F2B ; clé Q6 éteinte : le calcul
 * d'ici. « ablauf_ausfall » sans les données du Netz (ctx.netz) : « nicht_gelesen », jamais un zéro.
 */
export async function simulierenGemeinsam(art, eingaben = {}, ctx = {}, vorschau = null) {
  if (art === "einstellung") {   // HF3 : le moteur de Q6 seul (zwilling_hebel_rejeu) ; `ctx.hebelRejeu(element, wert, tage)`
    if (!q6An()) return { art, fehler: "aus", zeilen: [] };
    if (!EINSTELLUNG_ELEMENTE.includes(eingaben.element) || typeof ctx.hebelRejeu !== "function") return { art, fehler: "nicht_gelesen", zeilen: [] };
    let r;
    try { r = await ctx.hebelRejeu(eingaben.element, eingaben.wert, 28); } catch { r = null; }
    return einstellungZeilen(r, ctx);
  }
  if (Q6_ARTEN.includes(art)) {
    if (art === "ablauf_ausfall" && !ctx.netz) return { art, fehler: "nicht_gelesen", zeilen: [] };
    return q6An() ? simulierenQ6(art, eingaben, ctx) : simulieren(art, eingaben, ctx);
  }
  const lokal = simulieren(art, eingaben, ctx);
  const sa = SERVER_ART[art];
  if (!sa || typeof vorschau !== "function" || lokal.fehler) return lokal;
  const e = serverEingaben(art, eingaben, lokal);
  if (!e) return lokal;
  let r;
  try { r = await vorschau(sa, e); } catch { r = { fehler: true, code: "" }; }
  if (!r || r.fehler) return lokal.zeilen.length ? { ...lokal, serverFehler: String((r && r.code) || "") } : { art, fehler: "nicht_gelesen", zeilen: [] };
  return { ...lokal, server: true, profile: r.profile || null };
}

/** Une semaine sans certaines cases (copie : la semaine d'origine n'est jamais touchée). `weg(e)` : la case disparaît. */
function wocheOhne(week, weg) {
  const kopie = JSON.parse(JSON.stringify(week));
  for (const [bi, b] of (kopie.blocks || []).entries()) {
    for (const [pi, p] of (b.pers || []).entries()) {
      for (const d of Object.keys((p && p.perDay) || {})) {
        if (weg({ block: bi, person: pi, tag: Number(d), pd: p.perDay[d], titel: (b.titles || [])[d] })) delete p.perDay[d];
      }
    }
  }
  return kopie;
}

function ketteZeilen(vor, nach) {
  const g = (k, nr) => (k.kette.glieder[nr - 1].gemessen ? k.kette.glieder[nr - 1].wirksam : null);
  const zeilen = [1, 2, 3].map((nr) => ({ key: `glied:${nr}`, label: ["Beauftragt", "Geplant", "Bestätigt"][nr - 1], einheit: "h", heute: g(vor, nr), simuliert: g(nach, nr), hoeherBesser: true }));
  zeilen.push({ key: "schichten", label: "Schichten mit Person", einheit: "", heute: vor.einsaetze.filter((x) => x.geplant).length, simuliert: nach.einsaetze.filter((x) => x.geplant).length, hoeherBesser: true });
  return zeilen;
}

/** Ce qu'un changement du plan retire de la semaine : la case `weg(e)` et les chantiers touchés (vor : ketteVoll de la semaine). */
function planWeg(art, eingaben, vor) {
  let weg;
  const betroffen = new Set();
  if (art === "ausfall_personal") {
    const fn = txt(eingaben.funktion);
    const n = Math.max(1, Math.min(20, Math.trunc(Number(eingaben.anzahl) || 1)));
    const stunden = new Map();
    for (const x of vor.einsaetze) if (x.geplant && txt(x.e.funktion) === fn) stunden.set(txt(x.e.name), (stunden.get(txt(x.e.name)) || 0) + x.stunden);
    const raus = new Set([...stunden].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n).map(([name]) => name));
    const zellen = new Set();
    for (const x of vor.einsaetze) {
      if (!raus.has(txt(x.e.name)) || txt(x.e.funktion) !== fn) continue;
      betroffen.add(x.baustelle);
      const t = String(x.e.id || "").split("_").slice(-3);   // « tag_bloc_jour_personne » : la case du plan
      if (t.length === 3) zellen.add(`${t[0]}_${t[1]}_${t[2]}`);
    }
    // la case perd sa personne : retirée du plan (le besoin reste, sans personne)
    weg = ({ block, tag, person }) => zellen.has(`${block}_${tag}_${person}`);
  } else {
    const b = txt(eingaben.baustelle);
    weg = ({ titel }) => txt(titel) === b;
    betroffen.add(b);
  }
  return { weg, betroffen };
}

/**
 * @param art       une clé de SIM_ARTEN
 * @param eingaben  selon la sorte
 * @param ctx       { week, opt (options de ketteVoll), netz: { modelle, funktionen, laufend, zuordnungen, heute }, fahrt: { eingabe, regeln } }
 * @returns { art, zeilen:[{key,label,einheit,heute,simuliert,hoeherBesser}], betroffen:[…], fehler? }
 */
export function simulieren(art, eingaben = {}, ctx = {}) {
  // Q10 (13.12) · Übungswelt du tutoriel (l.136/143/211) : `ctx.modus === "training"` → le même résultat marqué Übung
  // (mitModus : jamais annehmbar). Sans modus : le résultat d'hier, au caractère près.
  return mitModus(simulierenRoh(art, eingaben, ctx || {}), ctx);
}
function simulierenRoh(art, eingaben, ctx) {
  if (art === "ausfall_personal" || art === "plan_baustelle") {
    if (!ctx.week) return { art, fehler: "plan_fehlt", zeilen: [] };
    const vor = ketteVoll([ctx.week], { ...(ctx.opt || {}), vorschau: true });
    const { weg, betroffen } = planWeg(art, eingaben, vor);
    const nach = ketteVoll([wocheOhne(ctx.week, weg)], { ...(ctx.opt || {}), vorschau: true });
    const zeilen = ketteZeilen(vor, nach);
    if (art === "ausfall_personal") zeilen[0].simuliert = zeilen[0].heute;   // la commande reste : seule la personne manque
    if (art === "ausfall_personal") zeilen.push({ key: "offen", label: "Schichten ohne Person", einheit: "", heute: 0, simuliert: Math.max(0, zeilen[3].heute - zeilen[3].simuliert), hoeherBesser: false });
    return { art, zeilen, betroffen: [...betroffen].filter(Boolean).sort() };
  }
  if (art === "ablauf_ausfall") {
    const n = ctx.netz || {};
    const r = ausfallSzenario({ ...n, funktionId: eingaben.funktionId, abTag: Number(eingaben.abTag) || 0, tage: Number(eingaben.tage) || 10, heute: n.heute });
    if (!r || r.gueltig === false) return { art, fehler: "nicht_gelesen", zeilen: [] };
    const zahl = (x) => (Array.isArray(x) ? x.length : Number(x) || 0);
    return { art, zeilen: [
      { key: "schritte", label: "Schritte in der Zeit", einheit: "", heute: 0, simuliert: zahl(r.schritte), hoeherBesser: false },
      { key: "ablaeufe", label: "Abläufe betroffen", einheit: "", heute: 0, simuliert: zahl(r.ablaeufe), hoeherBesser: false },
    ], betroffen: [], satz: r.satz || null };
  }
  if (art === "fahrgemeinschaft") {
    const f = ctx.fahrt || {};
    const l = szenarienFuer(f.eingabe || eingaben, f.regeln || null);
    const liste = l && Array.isArray(l.szenarien) ? l.szenarien : [];
    return { art, zeilen: liste.map((s) => ({ key: `sz:${s.id}`, label: `Szenario ${s.id}`, einheit: "", heute: null, simuliert: Number(s.fahrzeuge) || 0, hoeherBesser: false })),
      betroffen: [], empfohlen: l ? l.empfohlen : null };
  }
  if (art === "machbarkeit") {
    // HF3 (demande Z1) : UNE Machbarkeit. Un Auftrag donné : son besoin sur le plan (lib/zwilling/machbarkeit, Q6 l.143) ;
    // sinon : la semaine (wochePruefen, F2B). Même entrée, même forme.
    if (eingaben && eingaben.auftrag) return machbarkeitAuftrag(eingaben, ctx);
    const m = ctx.machbarkeit || {};
    if (!ctx.week || !m.sd) return { art, fehler: "plan_fehlt", zeilen: [] };
    const r = wochePruefen({ week: ctx.week, weeks: ctx.weeks || [ctx.week], sd: m.sd, verf: m.verf || null, antraege: m.antraege || null, dokumente: m.dokumente || null, jetzt: ctx.jetzt || null });
    if (!r || !r.gelesen) return { art, fehler: "nicht_gelesen", zeilen: [] };
    const rest = (r.zeilen || []).reduce((s, z) => s + (z.fehlt == null ? z.offen : Math.min(z.offen, z.fehlt)), 0);
    return { art, zeilen: [
      { key: "posten", label: "Posten ohne Person", einheit: "", heute: r.posten, simuliert: rest, hoeherBesser: false },
      { key: "luecken", label: "Lücken ohne Kandidat", einheit: "", heute: null, simuliert: r.luecken, hoeherBesser: false },
    ], betroffen: [...new Set((r.zeilen || []).map((z) => z.baustelle).filter(Boolean))].sort() };
  }
  return { art, fehler: "unbekannt", zeilen: [] };
}

/** Le résultat du serveur (frist, vertretung) mis dans la même forme. */
export function vorschauZeilen(art, r, modus = null) {
  if (modus === "training") return mitModus(vorschauZeilen(art, r), { modus });   // Q10 : Übungswelt
  if (!r || r.fehler) return { art, fehler: "nicht_gelesen", zeilen: [] };
  if (art === "vertretung") {
    const zeilen = [{ key: "ohne", label: "Zeilen ohne Empfänger", einheit: "", heute: r.heute.ohne_empfaenger, simuliert: r.simuliert.ohne_empfaenger, hoeherBesser: false }];
    for (const p of Object.keys(r.simuliert.je_profil || {})) if (r.heute.je_profil[p] !== r.simuliert.je_profil[p]) zeilen.push({ key: `p:${p}`, label: p, einheit: "", heute: r.heute.je_profil[p], simuliert: r.simuliert.je_profil[p], hoeherBesser: null, profil: true });
    return { art, zeilen, betroffen: r.abwesend || [] };
  }
  if (art === "frist") return { art, zeilen: (r.modelle || []).map((m) => ({ key: m.modell, label: m.name, einheit: "", heute: m.heute && m.heute.spaet, simuliert: m.simuliert && m.simuliert.spaet, hoeherBesser: false })), betroffen: [] };
  return { art, fehler: "unbekannt", zeilen: [] };
}

/** Deux scénarios côte à côte : pour chaque ligne commune, la valeur de A, celle de B, et lequel est meilleur. */
export function vergleichen(a, b) {
  const keys = [...new Set([...(a && a.zeilen ? a.zeilen.map((z) => z.key) : []), ...(b && b.zeilen ? b.zeilen.map((z) => z.key) : [])])];
  return keys.map((k) => {
    const za = a && a.zeilen ? a.zeilen.find((z) => z.key === k) : null;
    const zb = b && b.zeilen ? b.zeilen.find((z) => z.key === k) : null;
    const ref = za || zb;
    const va = za ? za.simuliert : null, vb = zb ? zb.simuliert : null;
    let besser = null;
    if (va != null && vb != null && va !== vb && ref.hoeherBesser != null) besser = (ref.hoeherBesser ? va > vb : va < vb) ? "a" : "b";
    return { key: k, label: ref.label, einheit: ref.einheit, profil: !!ref.profil, heute: ref.heute, a: va, b: vb, besser };
  });
}

export const delta = (z) => (z && z.heute != null && z.simuliert != null ? R1(z.simuliert - z.heute) : null);

// ============================================================
//  Z1 · Q6 lignes 136/143 (13.12.2026) — LES AUTRES SIMULATEURS DANS LE MÊME (concept l.288, l.299 ; clé zwilling:q6_konzept_1213).
//  Même entrée, même forme : Ersatz-Simulation (wochePruefen#ersatzSimulieren), Machbarkeit (lib/zwilling/machbarkeit),
//  « Einstellung testen » (le rejeu serveur zwilling_hebel_rejeu, mis en lignes), et l'Übung : `modus: "training"` marque le
//  résultat comme exercice, jamais annehmbar — comme le serveur (zwilling_szenario, modus training, « Eine Übung ändert nichts »).
//  Le résultat garde l'objet d'origine sous `roh` : les écrans d'hier se dessinent à l'identique depuis le simulateur commun.
//  AUS : ces sortes rendent { fehler: "aus" } ; les sortes d'hier ne changent pas.
// ============================================================

export const SIM_ARTEN_Q6 = Object.freeze([
  { key: "ersatz", label: "Ersatz prüfen", satz: "Ein Ersatz für eine Schicht: welche Konflikte er auf dem Plan hätte." },
  { key: "einstellung", label: "Einstellung testen", satz: "Ein anderer Wert einer Stellschraube auf den echten Fällen der letzten 4 Wochen.", server: true },
]);
/** HF3 (arbitrage Z1, 13.12) : « Einstellung testen » = UN moteur, le serveur (zwilling_hebel_rejeu). Les Stellschrauben
 *  qu'il rejoue (sa liste, 20261213640600) — les deux Vergleiche (premium Q6, F2B) n'en proposent pas d'autre. */
export const EINSTELLUNG_ELEMENTE = Object.freeze(["plan_bestaetigt", "ln_3t", "abwesenheit_tag", "ruecklauf_2t", "blockiert_2t", "beleg_48h", "nk_5t", "vorschuss_2t"]);
/** Le plus grand nombre que zwilling_hebel_rejeu et zwilling_frist_wirkung acceptent, Frist par Frist ; au-dessus : 400. */
export const REJEU_MAX = Object.freeze({ plan_bestaetigt: 14, ln_3t: 20, abwesenheit_tag: 14, ruecklauf_2t: 20, blockiert_2t: 14, beleg_48h: 240, nk_5t: 20, vorschuss_2t: 20 });
export const UEBUNG_SATZ = "Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen.";

/** La Machbarkeit d'un Auftrag sur le plan (Q6 l.143) — appelée par simulieren("machbarkeit") quand un Auftrag est donné. */
function machbarkeitAuftrag(eingaben = {}, ctx = {}) {
  const art = "machbarkeit";
  const z = ctx && typeof ctx === "object" ? ctx : {};
  const e = machbarkeit({ auftrag: eingaben.auftrag || eingaben, weeks: z.weeks, sd: z.sd, verf: z.verf, antraege: z.antraege,
      dokumente: z.dokumente, material: z.material, unterkuenfte: z.unterkuenfte, preise: z.preise, jetzt: z.jetzt });
    const fn = (e.zeilen || []).filter((x) => x && x.art === "funktion");
    if (!fn.length) return { art, fehler: "nicht_gelesen", zeilen: [], roh: e };
    const zaehl = (st) => (e.zeilen || []).filter((x) => x && x.status === st).length;
    return { art, roh: e, betroffen: [txt(eingaben.auftrag ? eingaben.auftrag.baustelle : eingaben.baustelle)].filter(Boolean), zeilen: [
      { key: "luecken", label: "Nächte mit Lücke", einheit: "", heute: 0, simuliert: fn.reduce((s, x) => s + (x.luecken || []).length, 0), hoeherBesser: false },
      { key: "gedeckt", label: "Punkte gedeckt", einheit: "", heute: null, simuliert: zaehl(ZEILEN_STAND.GEDECKT), hoeherBesser: true },
      { key: "offen", label: "Punkte noch zu bestätigen", einheit: "", heute: null, simuliert: zaehl(ZEILEN_STAND.ZU_BESTAETIGEN), hoeherBesser: false },
      { key: "unklar", label: "Punkte nicht beurteilbar", einheit: "", heute: null, simuliert: zaehl(ZEILEN_STAND.NICHT_BEURTEILBAR), hoeherBesser: false },
    ] };
}

/** La copie commune : chaque simulateur lit la même, jamais l'original (les semaines sont clonées). */
export function simKopie(q = {}) {
  const o = q && typeof q === "object" ? q : {};
  const klon = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
  return { ...o, weeks: Array.isArray(o.weeks) ? klon(o.weeks) : null, week: o.week ? klon(o.week) : null, kopie: true };
}

export const mitModus = (r, ctx) => (ctx && ctx.modus === "training" ? { ...r, modus: "training", annehmbar: false, satz: r.satz || UEBUNG_SATZ } : r);

/** Ersatz et Machbarkeit (client) ; l'Einstellung vient du serveur → einstellungZeilen. */
export function simulierenQ6(art, eingaben = {}, ctx = {}) {
  if (!q6An()) return { art, fehler: "aus", zeilen: [] };
  const z = ctx && typeof ctx === "object" ? ctx : {};
  if (art === "ersatz") {
    const sim = ersatzSimulieren({ weeks: z.weeks, sd: z.sd, verf: z.verf, antraege: z.antraege, dokumente: z.dokumente, kontext: eingaben });
    if (!sim.gelesen) return mitModus({ art, fehler: "nicht_gelesen", zeilen: [], roh: sim }, z);
    return mitModus({ art, roh: sim, betroffen: [], zeilen: [
      { key: "konflikte", label: "Konflikte mit dem Ersatz", einheit: "", heute: 0, simuliert: sim.anzahl, hoeherBesser: false },
      { key: "zu_bestaetigen", label: "Noch zu bestätigen", einheit: "", heute: 0, simuliert: sim.unsicher.length, hoeherBesser: false },
    ] }, z);
  }
  if (art === "machbarkeit") return mitModus(simulieren(art, eingaben, z), z);   // HF3 : la Machbarkeit unique (simulieren)
  return mitModus(simulieren(art, eingaben, z), z);   // les sortes d'hier, sur la même copie
}

/** « Einstellung testen » : la réponse de zwilling_hebel_rejeu dans la même forme (quote rechtzeitig, en %). */
export function einstellungZeilen(r, ctx = {}) {
  const art = "einstellung";
  if (!q6An()) return { art, fehler: "aus", zeilen: [] };
  if (!r || r.fehler) return { art, fehler: "nicht_gelesen", zeilen: [] };
  if (r.gemessen === false) return { art, fehler: r.grund || "nicht_gemessen_grund", zeilen: [] };
  const h = r.heute || {}, s = r.simuliert || {};
  return mitModus({ art, roh: r, betroffen: [], zeilen: [
    { key: "rechtzeitig", label: "Rechtzeitig", einheit: "%", heute: h.quote == null ? null : Number(h.quote), simuliert: s.quote == null ? null : Number(s.quote), hoeherBesser: true },
    { key: "spaet", label: "Zu spät", einheit: "", heute: h.spaet == null ? null : Number(h.spaet), simuliert: s.spaet == null ? null : Number(s.spaet), hoeherBesser: false },
  ] }, ctx);
}

// ============================================================
//  Z1 · Q6 ligne 148 (13.12.2026) — UN SCÉNARIO MÊLÉ (concept l.309 : « un scénario peut mêler plan, logement, trajets et
//  Fristen »), sur UNE copie. Les pas s'appliquent l'un après l'autre à la même semaine copiée :
//   · plan      : « ausfall_personal », « plan_baustelle » (cumulés : la deuxième part de la semaine déjà changée) ;
//   · logement  : « unterkunft_weg » (un hébergement manque) — le besoin d'Unterkunft est recalculé (ukBedarf) sur la copie ;
//   · trajets   : conséquence mesurée sur la copie — les personnes qui font la route chaque jour (sans besoin de logement) ;
//   · Fristen   : « einstellung » — la réponse de zwilling_hebel_rejeu (le serveur), passée par l'appelant (ctx.einstellung).
//  Rien n'est écrit. Une source absente : la ligne le dit (« nicht_gelesen »), jamais un zéro. Clé zwilling:q6_konzept_1213.
// ============================================================
export const GEMISCHT_SCHRITTE = Object.freeze(["ausfall_personal", "plan_baustelle", "unterkunft_weg", "einstellung"]);

function unterkunftLage(weeks, kw, q) {
  const b = ukBedarf({ kw, weeks, unterkuenfte: q.unterkuenfte, mitarbeiter: q.mitarbeiter, baustellenAdr: q.baustellenAdr || {}, regeln: q.regeln || null });
  const mit = b.personen.filter((p) => p.status !== "ohne_bedarf");
  return {
    naechte: mit.reduce((a, p) => a + (Number(p.naechte) || 0), 0),
    offen: mit.filter((p) => p.status !== "versorgt").length,
    pendler: b.personen.filter((p) => p.status === "ohne_bedarf").length,
  };
}

/**
 * @param schritte [{ art, ...eingaben }] dans l'ordre (art ∈ GEMISCHT_SCHRITTE)
 * @param ctx      { week, unterkuenfte, mitarbeiter, baustellenAdr, regeln, einstellung (réponse serveur), modus }
 * @returns la même forme : { art: "gemischt", zeilen, betroffen, teile: [art…], fehlt: [source…] }
 */
export function simulierenGemischt(schritte = [], ctx = {}) {
  const art = "gemischt";
  if (!q6An()) return { art, fehler: "aus", zeilen: [] };
  const liste = (Array.isArray(schritte) ? schritte : []).filter((x) => x && GEMISCHT_SCHRITTE.includes(x.art));
  if (!liste.length) return { art, fehler: "leer", zeilen: [] };
  const k = simKopie(ctx);
  const planNoetig = liste.some((x) => x.art !== "einstellung");
  if (planNoetig && !k.week) return mitModus({ art, fehler: "plan_fehlt", zeilen: [] }, ctx);
  const zeilen = [], betroffen = new Set(), fehlt = [];
  if (planNoetig) {
    const opt = { ...(ctx.opt || {}), vorschau: true };
    const vor = ketteVoll([k.week], opt);
    let woche = k.week, ausfall = false, auftragWeg = 0, ohnePerson = 0;
    const g1 = (kv) => (kv.kette.glieder[0].gemessen ? kv.kette.glieder[0].wirksam : 0);
    const mitPerson = (kv) => kv.einsaetze.filter((x) => x.geplant).length;
    for (const x of liste) {
      if (x.art !== "ausfall_personal" && x.art !== "plan_baustelle") continue;
      const jetzt = ketteVoll([woche], opt);
      const pw = planWeg(x.art, x, jetzt);
      for (const b of pw.betroffen) betroffen.add(b);
      woche = wocheOhne(woche, pw.weg);
      const danach = ketteVoll([woche], opt);
      // l'absence : la case perd sa personne, la commande reste ; le chantier qui tombe : la commande part avec lui
      if (x.art === "ausfall_personal") { ausfall = true; ohnePerson += Math.max(0, mitPerson(jetzt) - mitPerson(danach)); }
      else auftragWeg += g1(jetzt) - g1(danach);
    }
    const nach = ketteVoll([woche], opt);
    const kz = ketteZeilen(vor, nach);
    if (ausfall && kz[0].heute != null) kz[0].simuliert = R1(Math.max(0, kz[0].heute - auftragWeg));
    if (ausfall) kz.push({ key: "offen", label: "Schichten ohne Person", einheit: "", heute: 0, simuliert: ohnePerson, hoeherBesser: false });
    zeilen.push(...kz);
    const kw = k.week.monday ? kwVon(dayDate(k.week.monday, 0)) : null;
    if (kw && Array.isArray(k.unterkuenfte) && Array.isArray(k.mitarbeiter)) {
      const weg = new Set(liste.filter((x) => x.art === "unterkunft_weg").map((x) => txt(x.unterkunft)));
      const h = unterkunftLage([k.week], kw, k);
      const s2 = unterkunftLage([woche], kw, { ...k, unterkuenfte: k.unterkuenfte.filter((u) => !weg.has(txt(u && u.id))) });
      zeilen.push(
        { key: "uk:naechte", label: "Übernachtungen nötig", einheit: "", heute: h.naechte, simuliert: s2.naechte, hoeherBesser: null },
        { key: "uk:offen", label: "Personen ohne Unterkunft", einheit: "", heute: h.offen, simuliert: s2.offen, hoeherBesser: false },
        { key: "fahrt:pendler", label: "Personen, die täglich fahren", einheit: "", heute: h.pendler, simuliert: s2.pendler, hoeherBesser: null },
      );
    } else fehlt.push("unterkunft");
  }
  if (liste.some((x) => x.art === "einstellung")) {
    const e = einstellungZeilen(ctx.einstellung);
    if (e.fehler) fehlt.push(`einstellung:${e.fehler}`);
    else zeilen.push(...e.zeilen.map((z) => ({ ...z, key: `frist:${z.key}`, label: `Frist: ${z.label}` })));
  }
  return mitModus({ art, zeilen, betroffen: [...betroffen].filter(Boolean).sort(), teile: liste.map((x) => x.art), fehlt }, ctx);
}

// ============================================================
//  Z1 · Q6 ligne 166 (13.12.2026) — LES « AKTIONEN » : les cases exactes du plan que la simulation change (indices
//  bloc / jour / ligne, AUCUN nom). Les mêmes vont au serveur (zwilling_szenario_speichern), reviennent à l'Übernehmen
//  et sont appliquées par l'app (q6/planUebernehmen.js) : simuler et exécuter passent par le même mécanisme.
// ============================================================
export const PLAN_ARTEN = Object.freeze(["ausfall_personal", "plan_baustelle"]);
export function planAktionen(art, eingaben = {}, week = null) {
  if (!q6An() || !PLAN_ARTEN.includes(art) || !week) return [];
  const { weg } = planWeg(art, eingaben, ketteVoll([week], { vorschau: true }));
  const out = [];
  for (const [bi, b] of (week.blocks || []).entries()) {
    for (const [pi, p] of (b.pers || []).entries()) {
      for (const d of Object.keys((p && p.perDay) || {})) {
        const pd = p.perDay[d];
        const mitPerson = !!pd && ["gemeldet", "abgerechnet", "maId", "abMaId"].some((k) => txt(pd[k]) !== "");   // une case vide ne change rien
        if (mitPerson && weg({ block: bi, person: pi, tag: Number(d), pd, titel: (b.titles || [])[d] })) out.push({ b: bi, t: Number(d), p: pi });
      }
    }
  }
  return out;
}

// ============================================================
//  Z1 · Q6 ligne 159 part 2 (13.12.2026) — « Et si cet événement arrivait ? » : la Kette qu'il lancerait, calculée par le
//  serveur (zwilling_szenario_vorschau('ereignis'), 20261213640800), mise dans la même forme. Rien n'est écrit.
// ============================================================
export const EREIGNIS_ARTEN = Object.freeze([
  ["neuer_auftrag", "Neuer Auftrag"], ["baustellenende", "Baustellenende"], ["aufnahme", "Neue Person"],
  ["nachweis_ablauf", "Nachweis läuft ab"], ["ausfall", "Schicht ohne Person"], ["ln_abgelehnt", "LN abgelehnt"], ["planaenderung", "Planänderung"],
]);
export const EREIGNIS_START = Object.freeze({
  selbst_moeglich: "startet selbst (Stufe 2 oder höher)", wartet_auf_ja: "wartet auf ein Ja der Leitung", nie_automatisch: "nie automatisch (Lohn)",
});
export function ereignisZeilen(r) {
  const art = "ereignis";
  if (!q6An()) return { art, fehler: "aus", zeilen: [] };
  if (!r || r.fehler) return { art, fehler: "nicht_gelesen", zeilen: [] };
  if (r.grund) return { art, fehler: r.grund, zeilen: [] };
  const n = Array.isArray(r.schritte) ? r.schritte.length : 0;
  const ab = r.ab ? new Date(`${r.ab}T00:00:00Z`) : null, ende = r.ende ? new Date(`${r.ende}T00:00:00Z`) : null;
  return { art, roh: r, betroffen: [], name: r.name || r.ablauf, start: r.start, schon: !!r.schon, zeilen: [
    { key: "ereignis:schritte", label: "Schritte der Kette", einheit: "", heute: 0, simuliert: n, hoeherBesser: null },
    { key: "ereignis:tage", label: "Kalendertage bis zum Ende", einheit: "", heute: 0, simuliert: ab && ende ? Math.round((ende - ab) / 86400000) : null, hoeherBesser: null }   // deux événements différents : pas de « meilleur »,
  ] };
}
