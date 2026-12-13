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

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;

export const SIM_ARTEN = Object.freeze([
  { key: "ausfall_personal", label: "Personal fällt aus", satz: "Mehrere Personen einer Funktion fehlen in der Woche." },
  { key: "plan_baustelle", label: "Baustelle fällt aus", satz: "Eine Baustelle arbeitet in der Woche nicht." },
  { key: "vertretung", label: "Büro fehlt", satz: "Profile fehlen; der Katalog wird über die Vertretung verteilt.", server: true },
  { key: "ablauf_ausfall", label: "Funktion im Ablauf fehlt", satz: "Die Abläufe in Arbeit, wenn eine Funktion fehlt." },
  { key: "fahrgemeinschaft", label: "Fahrgemeinschaft", satz: "Die Szenarien der Fahrgemeinschaft für eine Fahrt." },
]);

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

/**
 * @param art       une clé de SIM_ARTEN
 * @param eingaben  selon la sorte
 * @param ctx       { week, opt (options de ketteVoll), netz: { modelle, funktionen, laufend, zuordnungen, heute }, fahrt: { eingabe, regeln } }
 * @returns { art, zeilen:[{key,label,einheit,heute,simuliert,hoeherBesser}], betroffen:[…], fehler? }
 */
export function simulieren(art, eingaben = {}, ctx = {}) {
  if (art === "ausfall_personal" || art === "plan_baustelle") {
    if (!ctx.week) return { art, fehler: "plan_fehlt", zeilen: [] };
    const vor = ketteVoll([ctx.week], { ...(ctx.opt || {}), vorschau: true });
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
  return { art, fehler: "unbekannt", zeilen: [] };
}

/** Le résultat du serveur (frist, vertretung) mis dans la même forme. */
export function vorschauZeilen(art, r) {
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
  { key: "machbarkeit", label: "Machbarkeit", satz: "Ein Auftrag auf dem Plan: Personal, Material, Unterkunft — wo es Lücken gäbe." },
  { key: "einstellung", label: "Einstellung testen", satz: "Ein anderer Wert einer Stellschraube auf den echten Fällen der letzten 4 Wochen.", server: true },
]);
export const UEBUNG_SATZ = "Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen.";

/** La copie commune : chaque simulateur lit la même, jamais l'original (les semaines sont clonées). */
export function simKopie(q = {}) {
  const o = q && typeof q === "object" ? q : {};
  const klon = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
  return { ...o, weeks: Array.isArray(o.weeks) ? klon(o.weeks) : null, week: o.week ? klon(o.week) : null, kopie: true };
}

const mitModus = (r, ctx) => (ctx && ctx.modus === "training" ? { ...r, modus: "training", annehmbar: false, satz: r.satz || UEBUNG_SATZ } : r);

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
  if (art === "machbarkeit") {
    const e = machbarkeit({ auftrag: eingaben.auftrag || eingaben, weeks: z.weeks, sd: z.sd, verf: z.verf, antraege: z.antraege,
      dokumente: z.dokumente, material: z.material, unterkuenfte: z.unterkuenfte, preise: z.preise, jetzt: z.jetzt });
    const fn = (e.zeilen || []).filter((x) => x && x.art === "funktion");
    if (!fn.length) return mitModus({ art, fehler: "nicht_gelesen", zeilen: [], roh: e }, z);
    const zaehl = (st) => (e.zeilen || []).filter((x) => x && x.status === st).length;
    return mitModus({ art, roh: e, betroffen: [txt(eingaben.auftrag ? eingaben.auftrag.baustelle : eingaben.baustelle)].filter(Boolean), zeilen: [
      { key: "luecken", label: "Nächte mit Lücke", einheit: "", heute: 0, simuliert: fn.reduce((s, x) => s + (x.luecken || []).length, 0), hoeherBesser: false },
      { key: "gedeckt", label: "Punkte gedeckt", einheit: "", heute: null, simuliert: zaehl(ZEILEN_STAND.GEDECKT), hoeherBesser: true },
      { key: "offen", label: "Punkte noch zu bestätigen", einheit: "", heute: null, simuliert: zaehl(ZEILEN_STAND.ZU_BESTAETIGEN), hoeherBesser: false },
      { key: "unklar", label: "Punkte nicht beurteilbar", einheit: "", heute: null, simuliert: zaehl(ZEILEN_STAND.NICHT_BEURTEILBAR), hoeherBesser: false },
    ] }, z);
  }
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
