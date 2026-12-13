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
import { wochePruefen } from "../../einsatzsteuerung/wochePruefen.js";   // lot F2B : « Diese Woche prüfen » (Machbarkeit)
import { aenderungAus, rejeuVergleich } from "../../tagesbericht/rejeuReglage.js";   // lot F2B : « Einstellung testen »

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
  { key: "einstellung", label: "Einstellung testen", satz: "Eine Frist eines Schritts, auf den letzten 4 Wochen des Netzes nachgespielt." },
]);

/** Lot F2B — la sorte du simulateur serveur (zwilling_szenario_rechnen, clé du Leitstand) pour une sorte d'ici. */
export const SERVER_ART = Object.freeze({ ausfall_personal: "ausfall_personal", plan_baustelle: "plan", ablauf_ausfall: "ablauf_ausfall", fahrgemeinschaft: "fahrgemeinschaft" });

/** Ce que l'appareil envoie au serveur : ses nombres mesurés (jamais un nom). null : rien à envoyer. */
export function serverEingaben(art, eingaben = {}, ergebnis = null) {
  const z = (ergebnis && Array.isArray(ergebnis.zeilen) ? ergebnis.zeilen : []).slice(0, 12)
    .map((x) => ({ key: x.key, heute: x.heute == null ? null : Math.max(0, Number(x.heute) || 0), simuliert: Math.max(0, Number(x.simuliert) || 0) }));
  if (art === "ausfall_personal") return z.length ? { funktion: txt(eingaben.funktion), anzahl: Math.max(1, Math.min(20, Math.trunc(Number(eingaben.anzahl) || 1))), zeilen: z, baustellen: (ergebnis.betroffen || []).length } : null;
  if (art === "plan_baustelle") return z.length ? { baustelle: txt(eingaben.baustelle), zeilen: z } : null;
  if (art === "fahrgemeinschaft") return z.length ? { empfohlen: ergebnis.empfohlen || null, zeilen: z } : null;
  if (art === "ablauf_ausfall") return { funktion_id: txt(eingaben.funktionId), tage: Math.max(1, Math.min(60, Math.trunc(Number(eingaben.tage) || 10))), ab_tag: Math.max(0, Math.min(30, Math.trunc(Number(eingaben.abTag) || 0))) };
  return null;
}

/**
 * Lot F2B — le simulateur COMMUN : le calcul d'ici, puis le serveur (bornes, cohérence, profils touchés sur le catalogue ;
 * pour « ablauf_ausfall » : les étapes ouvertes du Netz comptées par le serveur). `vorschau(art, eingaben)` → résultat
 * serveur ou { fehler, code }. Le serveur muet : le résultat d'ici, marqué `serverFehler`.
 */
export async function simulierenGemeinsam(art, eingaben = {}, ctx = {}, vorschau = null) {
  const lokal = art === "ablauf_ausfall" && !ctx.netz ? { art, zeilen: [], betroffen: [] } : simulieren(art, eingaben, ctx);
  const sa = SERVER_ART[art];
  if (!sa || typeof vorschau !== "function" || lokal.fehler) return lokal;
  const e = serverEingaben(art, eingaben, lokal);
  if (!e) return lokal;
  let r;
  try { r = await vorschau(sa, e); } catch { r = { fehler: true, code: "" }; }
  if (!r || r.fehler) return lokal.zeilen.length ? { ...lokal, serverFehler: String((r && r.code) || "") } : { art, fehler: "nicht_gelesen", zeilen: [] };
  const out = { ...lokal, server: true, profile: r.profile || null };
  if (art === "ablauf_ausfall") {
    const lab = { schritte: "Schritte in der Zeit", ablaeufe: "Abläufe betroffen" };
    out.zeilen = (r.zeilen || []).map((x) => ({ key: x.key, label: lab[x.key] || x.key, einheit: "", heute: x.heute, simuliert: x.simuliert, hoeherBesser: false }));
  }
  return out;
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
  if (art === "machbarkeit") {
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
  if (art === "einstellung") {
    if (!ctx.verlauf) return { art, fehler: "nicht_gelesen", zeilen: [] };
    const a = aenderungAus(eingaben.entwurf || {}, ctx.verlauf);
    if (!a || a.fehler) return { art, fehler: "ungueltig", text: a && a.fehler ? String(a.fehler) : null, zeilen: [] };
    const r = rejeuVergleich(ctx.verlauf, a);
    if (!r || r.fehler) return { art, fehler: "nicht_gelesen", zeilen: [] };
    const e = r.ergebnis || {};
    return { art, zeilen: [
      { key: "verspaetung", label: "Verspätete Schritte", einheit: "", heute: e.verspaetung_alt, simuliert: e.verspaetung_neu, hoeherBesser: false },
      { key: "glocken", label: "Glocken im Netz", einheit: "", heute: e.glocken_alt, simuliert: e.glocken_neu, hoeherBesser: false },
      { key: "ueberfaellig", label: "Überfällig am Ende", einheit: "", heute: e.ueberfaellig_alt, simuliert: e.ueberfaellig_neu, hoeherBesser: false },
      { key: "gesten", label: "Geänderte Gesten des Netzes", einheit: "", heute: 0, simuliert: Number(e.gesten_geaendert) || 0, hoeherBesser: null },
    ], betroffen: [], hinweise: r.hinweise || [] };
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
