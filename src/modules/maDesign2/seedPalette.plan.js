// ============================================================
//  MA-DESIGN-2b · Fragment « Plan » du monde palette (dev seulement,
//  ?dev=ma&welt=palette ; assembleur : src/modules/ma-design/seedPalette.js,
//  fenêtre MA-DESIGN-1b). Jamais en production : DONNÉES seulement, aux formes
//  que lisent les hooks de la prod (semaine = emptyBlock/leereZeile ;
//  conf2 = magasin du tri-état, `schichten[sKey]` avec la version confirmée).
//
//  Le contenu est celui de ecrans/plan.png et dk-plan.png (MA-13, KW 46) :
//   Mo bestätigt (heute) · Di bestätigt, nur Uhrzeit geändert (06:30–15:30) ·
//   Mi neu zu bestätigen (Treffpunkt geändert) · Do storniert · Fr offen ·
//   Sa Nacht, kritisch, offen, nach der Wochenbestätigung dazugekommen · So frei.
//  Noms fictifs (MA-n, BS-n, « Auftraggeber A »).
// ============================================================
import { emptyBlock, weekEinsaetze, schnappschuss, fingerprint } from "../../lib/woche.js";
import { leereZeile } from "../einsatzsteuerung/logic.js";
import { weekTagFor } from "../../lib/dates.js";
import { sKey, wKey } from "../bestaetigung/logic.js";

export const PALETTE_ICH = "MA-13";
export const PALETTE_MONTAG = "2026-11-09";   // Mo., 09.11.2026 — le jour des images

const AG = "Auftraggeber A";
const TP_ALT = "Container am Tor 4, Hafenstraße";

/** Un Kasten : `tage` = { d: { u, a, st, kr, tp, p: [[funktion, name, auto]] } }. */
function kasten(titel, addr, tage, mat = []) {
  const b = emptyBlock();
  b.addr = addr;
  const leute = new Map();
  for (const [d0, t] of Object.entries(tage)) {
    const d = +d0;
    b.titles[d] = titel;
    Object.assign(b.days[d], { uhrzeit: t.u || "", kunde: t.k == null ? AG : t.k, anr: t.a || "", status: t.st || "",
      kritisch: t.kr ? "JA" : "", tp: t.tp || "", ap: t.ap || "", sap: t.sap || "", shareId: t.share || "" });
    for (const [fn, wer, auto] of t.p || []) {
      if (!leute.has(wer)) { const r = leereZeile(); leute.set(wer, r); b.pers.push(r); }
      leute.get(wer).perDay[d] = { funktion: fn, gemeldet: wer, abgerechnet: "", auto: auto ? "X" : "" };
    }
  }
  for (const m of mat) b.mat.push(m);
  return b;
}

/** La semaine KW 46 et le tri-état de MA-13, comme sur les images.
 *  `montag` : Date du lundi (défaut 09.11.2026). Retour : { week, conf2, fahrgemeinschaften }.
 *  `jetzt` : le monde dit ce qui s'est passé JUSQU'À MAINTENANT (comme le check-in de seedPalette.heute.js) :
 *  avant le lundi (heute-frei.png, So. 08.11.) MA-13 a tout confirmé et la Fahrt du lundi est zugesagt ; la
 *  Fahrt du mardi n'est proposée que le lundi matin. Le lundi, l'Einsatzleitung change Mi, ajoute Sa et Fr
 *  attend (plan.png). */
export function planPalette(montag = new Date(`${PALETTE_MONTAG}T00:00:00`), jetzt = new Date()) {
  const monday = new Date(montag);
  const mo = monday.toISOString();
  const jour = (d) => { const x = new Date(monday); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };   // jour local (Berlin), pas UTC
  const bs014 = { u: "07:00-16:00", a: "A-2291", tp: "Parkplatz an der Ladestraße, Bf Nordring",
    p: [["150 SA", PALETTE_ICH], ["100 SI", "MA-14", 1], ["200 HELFER", "MA-17"]] };
  const blocks = [
    kasten("BS-014 · Nordring · Gleis 3", "Bahnhofstraße 12, Nordring", { 0: { ...bs014, sap: "4500120017", share: "SH-4M9D" }, 1: bs014 }),
    kasten("BS-021 · Hafenblock · Weiche 12", "Hafenstraße 3", {
      2: { u: "07:00-15:30", a: "A-2304", tp: TP_ALT, sap: "4500118842",
        p: [["200 HELFER", PALETTE_ICH, 1], ["150 SA", "MA-15"], ["100 SI", "MA-16"]] },
      4: { u: "07:00-15:30", a: "A-2304", tp: TP_ALT,
        p: [["200 HELFER", PALETTE_ICH], ["150 SA", "MA-15"], ["100 SI", "MA-16", 1]] },
    }, [
      { tag: 2, name: "Warnweste", menge: "3", einheit: "Stück", status: "", standort: "auf Baustelle" },
      { tag: 2, name: "Absperrbake", menge: "6", einheit: "Stück", status: "Aufbau und Abbau", standort: "LKW 3" },
    ]),
    kasten("BS-033 · Stellwerk Süd", "", { 3: { u: "07:00-15:00", st: "Storniert", p: [["200 HELFER", PALETTE_ICH]] } }),
  ];
  const week = { tag: weekTagFor(mo), monday: mo, blocks };
  const meine = () => weekEinsaetze(week).filter((e) => e.name === PALETTE_ICH);
  const schichten = {};
  const conf = (e, extra = {}) => {
    const snap = schnappschuss(e, week.monday);
    schichten[sKey(e)] = { st: "bestaetigt", ts: `${jour(0)}T06:10:00.000Z`, quelle: "app", v: fingerprint(snap), snap, ...extra };
  };
  // Version confirmée AVANT les changements : Di à 06:30–15:30, Mi au vieux Treffpunkt.
  blocks[0].days[1].uhrzeit = "06:30-15:30";
  for (const e of meine()) if ((e.block === 0 && (e.tag === 0 || e.tag === 1)) || (e.block === 1 && e.tag === 2)) conf(e);
  blocks[0].days[1].uhrzeit = "07:00-16:00";
  blocks[1].days[2].tp = "Tor 2, Zufahrt Kaimauer";
  // Sa : ajoutée après la confirmation de la semaine (« kam NACH deiner Bestätigung »).
  blocks.push(kasten("BS-040 · BÜ Lindenweg", "", {
    5: { u: "21:00-05:00", a: "A-2280", kr: true, tp: "Rastplatz Ost, Ausfahrt 12",
      p: [["325 BÜP", PALETTE_ICH], ["100 SI", "MA-14", 1], ["200 HELFER", "MA-18"]] },
  }));
  // « Ganze Woche bestätigen » a couvert Mo–Fr (gedeckt) ; Sa est arrivée après.
  const gedeckt = { am: `${jour(0)}T06:10:00.000Z`, schluessel: meine().filter((e) => e.tag <= 4).map(sKey) };
  const conf2 = { [wKey(week.tag, PALETTE_ICH)]: { ts: `${jour(0)}T06:10:00.000Z`, schichten, gedeckt } };
  const vorMontag = jetzt.getTime() < monday.getTime();
  if (vorMontag) {   // heute-frei.png : rien à confirmer, la semaine entière confirmée le samedi soir
    const sa = `${jour(-2)}T18:00:00.000Z`;
    for (const k of Object.keys(schichten)) delete schichten[k];
    for (const e of meine()) conf(e, { ts: sa });
    conf2[wKey(week.tag, PALETTE_ICH)] = { ts: sa, schichten, gedeckt: { am: sa, schluessel: meine().map(sKey) } };
  }
  // « Meine Fahrgemeinschaft » (dk-plan.png, Mi.) : MA-13 fährt, Abfahrt 06:15 am Depot, niemand eingetragen.
  // Forme de state:fahrgemeinschaften (fahrgemeinschaftenRepository) : { fahrgemeinschaften: [...] }.
  const fahrgemeinschaften = { fahrgemeinschaften: [{ id: "palette-fg-mi", status: "Bestätigt", datum: jour(2),
    baustelle: blocks[1].titles[2], uhrzeit: "07:00", abfahrtEmpfohlen: "06:15", treffpunkt: "Depot Nord, Halle 2",
    fahrer: { maId: "ma-13", name: PALETTE_ICH, start: "Depot Nord, Halle 2" }, mitfahrer: [],
    empfangen: { "ma-13": `${jour(-2)}T17:40:00.000Z` } },   // le Fahrer l'a reçue samedi (fgOffen : sinon « Ich komme? »)
    // Mo. + Di. BS-014 : MA-14 fährt, MA-13 fährt mit (heute-vor.png « Fahrgemeinschaft: MA-14 fährt », « Ich komme?
    // Di., 10.11. »). Posées ICI, en données : le semis demoWeltRest de 1b prend la 2e semaine du monde (KW 41 ici)
    // et ne pose rien si la clé est pleine — la Fahrt du lundi n'aurait jamais existé. Lundi : déjà zugesagt.
    ...[0, 1].map((t) => ({ id: `palette-fg-bs014-${t}`, status: "Bestätigt", datum: jour(t), baustelle: blocks[0].titles[t],
      uhrzeit: "07:00", abfahrtEmpfohlen: "06:15", treffpunkt: "Depot Nord, Halle 2",
      fahrer: { maId: "ma-14", name: "MA-14", start: "Depot Nord, Halle 2" },
      mitfahrer: [{ maId: "ma-13", name: PALETTE_ICH }],
      // Di. : MA-13 répond le lundi après la Schicht (16:05) — heute-nach.png n'a plus « Ich komme? » ; vor/läuft l'ont.
      empfangen: t === 0 ? { "ma-13": `${jour(-2)}T17:40:00.000Z` }
        : jetzt.getTime() >= new Date(`${jour(0)}T16:05:00`).getTime() ? { "ma-13": new Date(`${jour(0)}T16:05:00`).toISOString() } : {} }))
      // la Fahrt du mardi n'existe qu'à partir du lundi 06:00 (heute-frei.png : aucune « Ich komme? » ouverte)
      .filter((f) => f.id !== "palette-fg-bs014-1" || jetzt.getTime() >= new Date(`${jour(0)}T06:00:00`).getTime())] };
  return { week, conf2, fahrgemeinschaften };
}

/** « Plan senden » pour MA-13 (state:wa), KW 40–47 : depuis le hotfix du 06.11, une semaine
 *  n'apparaît à l'homme que si elle lui a été envoyée. Envoi le Fr. avant chaque semaine
 *  (KW 46 : 06.11., avant la confirmation du lundi). Une seule clé `wa` dans le monde : ici. */
export function waPalette() {
  const wa = {};
  for (let k = -6; k <= 1; k++) {
    const mo = new Date(`${PALETTE_MONTAG}T00:00:00`); mo.setDate(mo.getDate() + 7 * k);
    const fr = new Date(mo); fr.setDate(fr.getDate() - 3); fr.setHours(15, 0, 0, 0);
    wa[wKey(weekTagFor(mo.toISOString()), PALETTE_ICH)] = fr.toISOString();
  }
  return { wa };
}
