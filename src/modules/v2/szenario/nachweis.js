// ============================================================
//  V2 · R-B vague 2 — §7.9 LE JUSTIFICATIF DE FAISABILITÉ REMIS À LA DISPOSITION (en données, aucune UI).
//  Une ligne par engagement : POURQUOI c'est faisable (ou pas), AVEC QUI (identifiants internes, jamais de nom),
//  avec QUEL DEGRÉ DE CERTITUDE, les ressources et leurs preuves, la RÉSERVE après affectation, la PREMIÈRE ÉCHÉANCE
//  à risque. Le détail d'un conflit : besoins concurrents, nombre de ressources distinctes, motifs d'exclusion
//  autorisés (codes, jamais un motif d'absence), et une alternative TESTÉE (renfort fictif sur copie).
//  Toute modification d'un élément utilisé rend le justificatif « à revoir » (`nachweisVeraltet`) ; une variante
//  conservée garde son instantané (`stand`) pour comparaison.
//  PUR.
// ============================================================
import { ZUSTAND, personalBedarf } from "./gesamt.js";
import { mitVerstaerkung } from "../personal/fragen.js";
import { stundenText, tagVon } from "../kern/zeit.js"; import { fnv64 } from "../kern/verdikt.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const GEWISSHEIT = Object.freeze({
  bereit: "Geprüft: eine gemeinsame Lösung steht, alle Pflichtquellen sind gelesen und alle Zusagen liegen vor.",
  zu_bestaetigen: "Unter Bedingungen möglich: die genannten Zusagen oder Quellen fehlen noch.",
  nicht_moeglich: "Nicht möglich: eine Pflichtbedingung ist nachweislich nicht erfüllt.",
});

/** L'empreinte des éléments utilisés : chaque changement d'un de ces objets rend le justificatif « à revoir ». */
export function fingerabdruck(welt, engagementIds = null) {
  const ids = engagementIds ? new Set(engagementIds) : null;
  const e = liste(welt && welt.engagements).filter((x) => !ids || ids.has(x.engagementId));
  const p = welt && welt.personal ? welt.personal : {};
  const teile = {
    engagements: e.map((x) => [x.engagementId, x.segment, x.posten, x.fahrzeug || null, x.bett || null, x.material || null]),
    ressourcen: liste(p.ressourcen).map((r) => [r.id, r.verfuegbar, r.eigenschaften]).sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
    zuteilungen: liste(p.zuteilungen).map((z) => [z.ressourceId, z.engagementId, z.segment, z.rolle]),
    fahrzeuge: liste(welt && welt.fahrzeug && welt.fahrzeug.fahrzeuge).map((f) => [f.id, f.verfuegbar, f.eigenschaften]),
    unterkuenfte: (welt && welt.betten && welt.betten.unterkuenfte) || null,
    artikel: (welt && welt.material && welt.material.artikel) || null,
  };
  const je = Object.fromEntries(Object.entries(teile).map(([k, v]) => [k, fnv64(JSON.stringify(v))]));
  return { gesamt: fnv64(JSON.stringify(je)), je };
}

/**
 * @param {object} welt      le monde lu (celui de `gesamtPruefen`)
 * @param {object} ergebnis  le résultat de `gesamtPruefen(welt)`
 * @param {object} o         { gelesenAm (minute epoch, donnée par l'appelant), fristen: { [engagementId]: minute } }
 */
export function machbarkeitsNachweis(welt, ergebnis, { gelesenAm = null, fristen = {} } = {}) {
  const pr = ergebnis.personal;
  const zeilen = ergebnis.jeEngagement.map((x) => {
    const pv = x.domaene.personal;
    const teams = pv ? pv.detail.teams : [];
    const personen = teams.flatMap((t) => t.posten.filter((p) => p.ressourceId).map((p) => ({ ressourceId: p.ressourceId, rolle: p.funktion, sicher: p.sicher, fest: p.fest })));
    const ressourcen = ["fahrzeug", "bett", "material"].map((d) => x.domaene[d] && { domaene: d, zustand: x.domaene[d].zustand,
      ressourceIds: [...new Set(liste((ergebnis[d === "bett" ? "betten" : d] || {}).zuteilungen).filter((z) => z.engagementId === x.engagementId).map((z) => z.ressourceId))],
      belege: x.domaene[d].gruende.map((g) => g.code) }).filter(Boolean);
    // la réserve après affectation : par fonction, les personnes admissibles à ce créneau qui ne sont affectées nulle part au même instant
    const belegtJetzt = new Set(pr.zuteilungen.filter((z) => z.segment.von < x.segment.bis && x.segment.von < z.segment.bis).map((z) => z.ressourceId));
    const reserve = {};
    for (const t of teams) for (const p of t.posten) {
      const frei = p.kandidaten.filter((k) => k.zulaessig && !belegtJetzt.has(k.ressourceId)).map((k) => k.ressourceId);
      reserve[p.funktion] = [...new Set([...(reserve[p.funktion] || []), ...frei])];
    }
    const reserveZahl = Object.fromEntries(Object.entries(reserve).map(([f, l]) => [f, l.length]));
    // les conditions encore ouvertes, avec leur domaine ; la première échéance à risque
    const bedingungen = Object.entries(x.domaene).filter(([, v]) => v && v.zustand !== ZUSTAND.BEREIT)
      .flatMap(([d, v]) => v.gruende.filter((g) => !["NUR_PERSONAL"].includes(g.code)).map((g) => ({ domaene: d, code: g.code, text: g.text })));
    const frist = Number.isInteger(fristen[x.engagementId]) ? fristen[x.engagementId] : x.segment.von;
    // le conflit : besoins concurrents, ressources distinctes, motifs, une alternative testée
    let konflikt = null;
    if (pv && pv.fehlend.length) {
      const konkurrenten = [...new Set(pv.gruende.filter((g) => g.code === "RESSOURCE_GETEILT").map((g) => g.text.match(/bei (.+?) eingeteilt/)).filter(Boolean).map((m) => m[1]))];
      // seulement les postes en défaut : les ressources disputées et les motifs d'exclusion qui les concernent
      const offenePosten = teams.flatMap((t) => t.posten.filter((p) => !p.ressourceId));
      const kandidaten = new Set(offenePosten.flatMap((p) => p.kandidaten.filter((k) => k.zulaessig).map((k) => k.ressourceId)));
      const motive = {};
      for (const p of offenePosten) for (const k of p.kandidaten) for (const g of k.gruende) motive[g] = (motive[g] || 0) + 1;
      const f = pv.fehlend[0];
      const alt = mitVerstaerkung({ ...(welt.personal || {}), bedarfe: liste(welt.engagements).map(personalBedarf) },
      { id: "fiktiv:verstaerkung", eigenschaften: { funktionen: { [f.funktion]: { gueltig: [{ von: f.segment.von, bis: f.segment.bis }] } }, baustellen: [x.baustelle], anzeige: "Verstärkung" } });
      konflikt = {
        konkurrenten, verschiedeneRessourcen: kandidaten.size, motive,
        alternative: { art: "verstaerkung", funktion: f.funktion, tag: tagVon(f.segment.von), loest: alt.geloest.some((g) => g.engagementId === x.engagementId), text: alt.text },
      };
    }
    return {
      engagementId: x.engagementId, baustelle: x.baustelle, segment: { ...x.segment }, geschuetzt: x.geschuetzt,
      zustand: x.zustand, gewissheit: GEWISSHEIT[x.zustand],
      warum: x.zustand === ZUSTAND.BEREIT ? ["Alle Pflichtfunktionen gemeinsam besetzt", ...ressourcen.map((r) => `${r.domaene}: ${r.belege.join(", ")}`)] : bedingungen.map((b) => b.text),
      mitWem: personen, ressourcen, reserve: reserveZahl, bedingungen,
      ersteRisikoFrist: x.zustand === ZUSTAND.BEREIT ? null : frist,
      stunden: { gefordert: stundenText(x.minuten.gefordert), bereit: stundenText(x.minuten.bereit), bedingt: stundenText(x.minuten.bedingt) },
      konflikt, quellen: pv ? pv.quellen : {},
    };
  });
  return {
    kopie: true, schreibt: false, art: "machbarkeitsnachweis",
    stand: { gelesenAm, fingerabdruck: fingerabdruck(welt), engagements: zeilen.map((z) => z.engagementId) },
    zeilen,
    zusammenfassung: ergebnis.summe.text,
  };
}

/** Le justificatif est-il périmé ? Compare l'empreinte de l'instantané à celle du monde courant ; dit CE qui a changé. */
export function nachweisVeraltet(nachweis, weltJetzt) {
  const alt = nachweis && nachweis.stand && nachweis.stand.fingerabdruck;
  if (!alt) return { veraltet: true, geaendert: ["stand"], text: "Kein Stand gespeichert: neu prüfen." };
  const neu = fingerabdruck(weltJetzt);
  const geaendert = Object.keys(alt.je).filter((k) => alt.je[k] !== neu.je[k]);
  return { veraltet: geaendert.length > 0, geaendert,
    text: geaendert.length ? `Nachweis neu prüfen: geändert haben sich ${geaendert.join(", ")}.` : "Nachweis gilt weiter: nichts Verwendetes hat sich geändert." };
}
