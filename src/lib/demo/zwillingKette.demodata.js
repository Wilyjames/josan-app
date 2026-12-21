// ============================================================
//  08.10.2026 · WORTLAUT 484 — UNE CHAÎNE QUI COURT ET UNE VARIANTE DU ZWILLING.
//
//  L'inventaire du 08.10 a lu la Lage des quinze profils : sur ses sept
//  comptes, « Zwilling » et « Kette » valaient 0 partout. Ce n'était pas un
//  inconnu, c'était un vide : aucune chaîne ouverte, aucune variante en
//  attente. La Lage ne pouvait donc pas montrer à quoi servent ces deux
//  dimensions.
//
//  CE QUE LA DÉMO RACONTE ICI.
//   · LA CHAÎNE D'ABSENCE. Mitarbeiter 90 s'est déclaré malade (la demande
//     « Krank » de la démo, encore à traiter). Sa Schicht du mercredi à
//     Mannheim Rbf (200 ARB) doit être reprise : l'Einsatzleitung a ouvert la
//     chaîne « Ersatz » avec Mitarbeiter 71 comme remplaçant. Le dossier est
//     PRÉPARÉ, aucune étape n'est partie : chaque étape attend son oui, comme
//     la maison l'exige (« un oui par étape », clause 393).
//   · LA VARIANTE DU ZWILLING. Le client de Mannheim demande trois nuits de
//     plus sur la Strecke la semaine prochaine. La Machbarkeit a été simulée
//     sur le plan de la démo, et la variante « plan » est ENREGISTRÉE, pas
//     encore tranchée : le plan n'a pas bougé, la variante attend la
//     Geschäftsführung.
//
//  PAR LES PORTES : `kettenRepository.vorbereiten`, `machbarkeit` (pur) puis
//  `projekteRepository.varianteSpeichern`. Rejoué, la chaîne se retrouve par
//  son identifiant calculé, et la variante n'est pas posée deux fois (le
//  semis lit d'abord s'il y en a une). Les dates suivent la semaine affichée.
// ============================================================
import { dayDate, isoDay } from "../dates.js";

const WER = "Demo";

/** La Schicht du mercredi à Mannheim Rbf de l'homme absent, lue dans le plan. */
function schichtVon(week, baustelle, tag, name) {
  if (!week || !Array.isArray(week.blocks)) return null;
  for (let bi = 0; bi < week.blocks.length; bi++) {
    const b = week.blocks[bi];
    if (!b || !b.titles || b.titles[tag] !== baustelle) continue;
    for (let pi = 0; pi < (b.pers || []).length; pi++) {
      const c = b.pers[pi] && b.pers[pi].perDay && b.pers[pi].perDay[tag];
      if (c && c.gemeldet === name) return { bi, pi, funktion: c.funktion || "" };
    }
  }
  return null;
}

async function kette(l) {
  const { kettenRepository } = await import("../ketten/repository.js");
  const w = l.w1;
  const s = schichtVon(w, "Mannheim Rbf", 2, "Sverre Morgental");
  if (!s) return "keine Kette: Schicht in Mannheim Rbf fehlt im Plan";
  const kontext = { weekTag: w.tag, block: s.bi, tag: 2, pi: s.pi, abwesender: "Sverre Morgental",
    baustelle: "Mannheim Rbf", datum: isoDay(dayDate(w.monday, 2)), funktion: s.funktion, ersatz: "Joris Fernbach" };
  const r = await kettenRepository.vorbereiten({ kontext, von: WER, drole: "einsatzleiter" });
  if (!r || r.refus) return `Kette abgelehnt: ${(r && r.refus && r.refus.code) || "?"}`;
  return r.neu === false ? "1 Kette schon da" : "1 Kette vorbereitet";
}

async function variante(l) {
  const { projekteRepository } = await import("../../modules/projekte/repository.js");
  const { machbarkeit, anfrageSchnappschuss } = await import("../zwilling/machbarkeit.js");
  const projekte = (await projekteRepository.liste()) || [];
  const p = projekte.find((x) => x && (x.anrs || []).includes("A-2301")) || projekte[0];
  if (!p) return "keine Variante: kein Projekt";
  if ((p.varianten || []).length) return `${p.varianten.length} Variante(n) schon da`;
  const w2 = l.w2 || l.w1;
  const auftrag = { baustelle: "Mannheim Strecke", von: isoDay(dayDate(w2.monday, 3)), bis: isoDay(dayDate(w2.monday, 5)),
    uhrzeit: "22:00-06:00", funktionen: [{ code: "100", anzahl: 1 }, { code: "300", anzahl: 1 }] };
  const d = l.data || {};
  const ergebnis = machbarkeit({
    auftrag, weeks: Array.isArray(d.weeks) ? d.weeks : null,
    sd: d.stammdaten && Array.isArray(d.stammdaten.mitarbeiter) ? d.stammdaten : null,
    verf: null, antraege: d.demoStates && Array.isArray(d.demoStates.antraege) ? d.demoStates.antraege : null,
    dokumente: { maDokumente: null, dokumentTypen: null, schulungen: null, qualis: null },
    material: null, unterkuenfte: { entscheidungen: null, regeln: null, kraftstoff: null, baustellenAdr: null },
    preise: { projekt: p, katalogKunde: null }, jetzt: new Date().toISOString(),
  });
  const v = await projekteRepository.varianteSpeichern(p.id, { option: "plan",
    grund: "Drei zusätzliche Nächte auf der Strecke: mit dem bestehenden Team machbar, Entscheidung bei der Geschäftsführung.",
    ergebnis, anfrage: anfrageSchnappschuss(auftrag) }, WER);
  return v ? "1 Variante erfasst" : "Variante nicht gespeichert";
}

export async function seede(l) {
  if (!l || !l.w1) return "keine Woche: nichts gesät";
  const teile = []; const fehler = [];
  for (const [name, fn] of [["Kette", kette], ["Zwilling", variante]]) {
    try { teile.push(await fn(l)); }
    catch (e) { fehler.push(`${name}: ${String((e && e.message) || e).slice(0, 60)}`); }
  }
  if (fehler.length) throw new Error([...fehler, ...teile].join(" · "));
  return teile.join(" · ");
}
