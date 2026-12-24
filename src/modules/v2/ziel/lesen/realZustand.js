// ============================================================
//  V2 · ZIEL · lesen/realZustand.js (T-B, vague 2, 16.12.2026) — LA RECHERCHE PAR OBJECTIF SUR LE PLAN RÉEL (lecture seule).
//  Reçoit des lignes DÉJÀ lues (par l'app, ou par le lecteur nurLesend scripts/v2-ziel/rejeu.mjs) et rend
//  { mandat, zustand } pour `zielSuche`. N'écrit rien, n'appelle rien.
//  · Plan → Bedarf/Zuteilung : le câblage de R-B (`personalEingabeAusApp`, v2/personal/lesen/quellen.js), sans juge
//    injecté (les juges de la maison chargent la paie). Sans registre des qualifications, R-B rend `funktionen: null`
//    (tout candidat « à confirmer ») ; DÉCISION T-B : on restreint chaque personne aux fonctions qu'elle a TENUES au plan
//    lu (« offen » sur tout l'horizon : jamais « gültig », donc jamais « bereit »). Source nommée « Funktionen aus dem Plan ».
//  · MANDAT de rejeu (8.1) : protéger tout Kasten entièrement tenu au plan ; objectif = tenir les Kästen qui ont des
//    postes ouverts ; leviers = umplanen (intern) et externe Verstärkung ; `planFest` : le plan tenu reste en place.
//  · PRIX (CONTRAT §0) : renfort = `auftrag.fremdPreise` {code → € je Schicht} (lib/zwilling/machbarkeit.js:316,716) s'il
//    est fourni ; sinon « nicht gemessen ». Lit : `unterkunft_entscheidungen.daten` (preise.js) — informatif, aucun besoin
//    de lit n'est déduit du plan ici (R-C). Véhicule, lit, matériel : sources « nicht gelesen » → aucun verdict « bereit ».
//  · Repos : RUHE_MINUTEN de R-B (= ARBZG_MINUTEN.ruhe, lib/arbzg.js:51).
//  Aucun nom ne sort : les ressources gardent l'identifiant de R-B (maId) ; le rapport n'imprime que des agrégats.
// ============================================================
import { personalEingabeAusApp, RUHE_MINUTEN } from "../../personal/lesen/quellen.js";
import { wocheEntpacken } from "./wocheEntpacken.js";
import { rbPruefer } from "../rbPruefer.js";
import { slotsVon } from "../suche.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Les fonctions tenues par chaque personne dans le plan lu → format R-B `funktionen` (offen sur l'horizon). */
function funktionenAusPlan(ressourcen, zuteilungen, horizont) {
  const je = new Map();
  for (const z of zuteilungen) { const s = je.get(z.ressourceId) || new Set(); s.add(txt(z.rolle)); je.set(z.ressourceId, s); }
  return ressourcen.map((r) => {
    const reg = r.eigenschaften && r.eigenschaften.funktionen;
    //  KRISE-RESERVE (22.12) : le registre est lu (`echt`) — il décide ; une fonction TENUE au plan sans titre saisi reste « offen »
    //  (à confirmer), un titre périmé ou une fonction bloquée ne redevient jamais « offen » par le plan.
    if (reg) {
      const g = {};
      for (const c of new Set([...Object.keys(reg), ...(je.get(r.id) || [])])) {
        const q = reg[c] || { gueltig: [], offen: [], abgelaufen: [], gesperrt: [] };
        if (q.gueltig.length || q.offen.length || q.abgelaufen.length || q.gesperrt.length) g[c] = q;
        else if ((je.get(r.id) || new Set()).has(c)) g[c] = { ...q, offen: [{ ...horizont }] };
      }
      return { ...r, eigenschaften: { ...r.eigenschaften, funktionen: g } };
    }
    const f = {};
    for (const c of je.get(r.id) || []) f[c] = { gueltig: [], offen: [{ ...horizont }], abgelaufen: [], gesperrt: [] };
    return { ...r, eigenschaften: { ...r.eigenschaften, funktionen: f } };
  });
}

/**
 * @param o.wochen        valeurs `plan:week:<tag>` (compactées ou non)
 * @param o.stammdaten    `app:stammdaten` (on n'en lit que `mitarbeiter[].id/name/kuerzel`) ; null = non lu
 * @param o.verf          `state:verf` ; null = non lu
 * @param o.von, o.bis    « AAAA-MM-JJ » : l'horizon (4 semaines)
 * @param o.fremdPreise   { code: € je Schicht } lu d'une demande Machbarkeit ; null = non lu
 * @param o.echt          { antraege, qualis, schulungen, richter, abdeckungAn, serverSperreAn } : les sources et les juges sans paie de
 *                        l'appelant (KRISE-RESERVE, fix:krise_reserve_echt_1222) ; null = comme hier (registre et absences non lus)
 * @param o.mittelQuellen { Fahrzeuge, Unterkunft, Material: "gelesen"|"nicht gelesen" } : l'état vrai lu par le moteur (ansicht/inverse/alleQuellen1224.js) ; null = comme hier
 * @param o.mitRichter    false : pas de juge R-B (mesure du moteur seul)
 */
export function realZustand({ wochen = [], stammdaten = null, verf = null, von = "", bis = "", fremdPreise = null, mitRichter = true, echt = null, mittelQuellen = null } = {}) {
  const weeks = (Array.isArray(wochen) ? wochen : []).map(wocheEntpacken).filter(Boolean);
  const pe = personalEingabeAusApp({ weeks: weeks.length ? weeks : null, sd: stammdaten, verf, von, bis, ...(echt || {}) });
  const bedarfe = pe.bedarfe.filter((b) => b.posten.some((p) => p.anzahl > 0));
  const horizont = bedarfe.length ? { von: Math.min(...bedarfe.map((b) => b.segment.von)) - 1440, bis: Math.max(...bedarfe.map((b) => b.segment.bis)) + 1440 } : { von: 0, bis: 1 };
  const personen = funktionenAusPlan(pe.ressourcen, pe.zuteilungen, horizont);
  const festJe = new Map();
  for (const z of pe.zuteilungen) { const l = festJe.get(z.engagementId) || []; l.push(z); festJe.set(z.engagementId, l); }
  const engagements = bedarfe.map((b) => ({ engagementId: b.engagementId, baustelle: b.baustelle, segment: b.segment, posten: b.posten, teilbar: b.teilbar === true, fest: true }));
  const offen = [], geschuetzt = [];
  for (const e of engagements) {
    const slots = slotsVon(e, festJe.get(e.engagementId) || null);
    (slots.some((s) => !s.fest) ? offen : geschuetzt).push(e.engagementId);
  }
  // le levier « externe Verstärkung » : un renfort par poste ouvert, prix seulement s'il existe (fremdPreise)
  const verstaerkung = [];
  const engJe = new Map(engagements.map((x) => [x.engagementId, x]));
  for (const id of offen) {
    const e = engJe.get(id);
    const slots = slotsVon(e, festJe.get(id) || null).filter((s) => !s.fest && s.art === "person");
    slots.forEach((s, k) => {
      const preis = fremdPreise && typeof fremdPreise === "object" && Number.isFinite(Number(fremdPreise[s.funktion])) ? Number(fremdPreise[s.funktion]) : null;
      verstaerkung.push({ typ: "person", id: `extern:${id}:${s.funktion}:${k}`, verfuegbar: [{ ...e.segment }],
        eigenschaften: { funktionen: [s.funktion], zulaessig: [id], hebel: "verstaerkung", bestaetigt: false, fiktiv: true,
          kosten: { betrag: preis, quelle: preis == null ? "auftrag.fremdPreise (nicht erfasst)" : "auftrag.fremdPreise" } } });
    });
  }
  const quellen = { ...pe.quellen, "Funktionen aus dem Plan": weeks.length ? "gelesen" : "nicht gelesen", Fahrzeuge: "nicht gelesen", Unterkunft: "nicht gelesen", Material: "nicht gelesen",
    ...(mittelQuellen && typeof mittelQuellen === "object" ? mittelQuellen : {}) };   // JUMEAU-3 24.12 (zwilling:ziel_alle_quellen_1224 ; AUS : null, les trois « nicht gelesen » d'hier)
  const regeln = { ruheMinuten: RUHE_MINUTEN };
  // R-B ne juge que les postes OUVERTS (les postes tenus restent à leur personne, planFest) et les personnes qui ont la
  // fonction (16.4 : ne recalculer que ce qui peut changer)
  const offenSet = new Set(offen);
  const offenEng = engagements.filter((e) => offenSet.has(e.engagementId)).map((e) => {
    const frei = slotsVon(e, festJe.get(e.engagementId) || null).filter((x) => !x.fest && x.art === "person");
    const n = new Map(); for (const x of frei) n.set(x.funktion, (n.get(x.funktion) || 0) + 1);
    return { ...e, posten: [...n].map(([funktion, anzahl]) => ({ funktion, anzahl, pflicht: true })) };
  });
  const gesucht = new Set(offenEng.flatMap((e) => e.posten.map((p) => p.funktion)));
  const kandidaten = personen.filter((r) => !r.eigenschaften.funktionen || Object.keys(r.eigenschaften.funktionen).some((f) => gesucht.has(f)));
  const pruefer = mitRichter ? rbPruefer({ engagements: offenEng, ressourcen: kandidaten, zuteilungen: pe.zuteilungen, quellen: pe.quellen, regeln }) : null;
  return {
    mandat: { id: `rejeu:${von}:${bis}`, ziel: { neue: offen }, geschuetzt, hebel: ["intern", "verstaerkung"], planFest: true,
      robustheit: [], empfaenger: { entscheider: "Geschäftsführung" } },
    zustand: { engagements, ressourcen: [...personen, ...verstaerkung], bestehend: pe.zuteilungen, quellen, regeln, pruefer },
    stand: { wochen: weeks.length, kaesten: engagements.length, offen: offen.length, geschuetzt: geschuetzt.length, personen: personen.length,
      offenePosten: verstaerkung.length, fremdPreise: fremdPreise ? Object.keys(fremdPreise).length : 0, hinweise: pe.hinweise.length },
  };
}
