// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · anwendung.js — AVANT L'APPLICATION, ET QUAND ELLE N'EST QUE PARTIELLE (14.3, 14.4, R15, R17, 9.4).
//   AUCUNE exécution ici : on dit ce qui reste valable, ce qui est invalidé et ce qu'il faut reprendre. Les gestes
//   réels passent par les portes Autopilot existantes (autopilot:<code>_1214) — hors de ce lot (L7, lecture seule chez T-D).
//   · vorAnwendungPruefen : une ressource de la prévisualisation a disparu (ex. V-L retiré) → les actions qui en
//     dépendent sont invalidées, les autres engagements (A+B) sont conservés ; aucune action fondée sur l'ancienne version.
//   · teilErgebnis : véhicule obtenu, lit échoué → dossier PARTIEL : ce qui est obtenu est gardé, les suites du lit sont
//     suspendues, une reprise est proposée, et aucune action déjà réussie n'est répétée (pas de double location).
//   · ablehnen : le nouveau chantier est refusé → seules ses dépendances provisoires tombent ; dépenses déjà engagées signalées.
//  PUR : kern + modell.
// ============================================================
import { liste, unbrauchbar, verfuegbarFuer, preisVon } from "./modell.js"; import { ersatzEchtAn, istEchtePerson, tauglich } from "./ersatzEcht.js"; import { euroSatz } from "../../../lib/format.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * @param vorschau { version, zuteilungen, aktionen: [{ id, art, ressourceId?, engagementId, abhaengig?: [aktionId] }] }
 * @param welt     l'état COURANT relu (ressourcen, version)
 */
export function vorAnwendungPruefen(vorschau = {}, welt = {}, { ohne = [] } = {}) {
  const weg = unbrauchbar(welt.ressourcen, ohne);
  const byId = new Map(liste(welt.ressourcen).map((r) => [r.id, r]));
  const fehlt = liste(vorschau.zuteilungen).filter((z) => weg.has(z.ressourceId) || !byId.has(z.ressourceId) || !(ersatzEchtAn() && istEchtePerson(byId.get(z.ressourceId)) ? tauglich(byId.get(z.ressourceId), z) : verfuegbarFuer(byId.get(z.ressourceId), z.segment)));
  const kaputtE = new Set(fehlt.map((z) => z.engagementId));
  const ungueltig = new Set();
  for (const a of liste(vorschau.aktionen)) if (kaputtE.has(a.engagementId) || (a.ressourceId && fehlt.some((z) => z.ressourceId === a.ressourceId))) ungueltig.add(a.id);
  let neu = true;
  while (neu) { neu = false; for (const a of liste(vorschau.aktionen)) if (!ungueltig.has(a.id) && liste(a.abhaengig).some((x) => ungueltig.has(x))) { ungueltig.add(a.id); neu = true; } }
  const versionGeaendert = vorschau.version != null && welt.version != null && vorschau.version !== welt.version;
  return {
    versionGeaendert,
    fehlendeRessourcen: [...new Set(fehlt.map((z) => z.ressourceId))].sort(),
    ungueltig: liste(vorschau.aktionen).filter((a) => ungueltig.has(a.id)).map((a) => a.id),
    gueltig: liste(vorschau.aktionen).filter((a) => !ungueltig.has(a.id)).map((a) => a.id),
    erhalten: [...new Set(liste(vorschau.zuteilungen).map((z) => z.engagementId))].filter((e) => !kaputtE.has(e)).sort(),
    neuRechnen: [...kaputtE].sort(),
    text: fehlt.length ? `Die Vorschau ist veraltet: ${[...new Set(fehlt.map((z) => z.ressourceId))].join(", ")} nicht mehr verfügbar. Abhängige Schritte gestoppt, ${[...kaputtE].sort().join(", ")} neu rechnen. Nichts wird auf der alten Version gebucht.` : "Vorschau noch gültig.",
  };
}

/**
 * @param schritte [{ id, art, ressourceId?, zustand: "erhalten"|"gescheitert"|"offen", abhaengig?: [id], referenz? }]
 * @returns { erhalten, gescheitert, ausgesetzt, offen, reprise[], nichtWiederholen[], zustand: "teilweise"|… }
 */
export function teilErgebnis(schritte = []) {
  const s = liste(schritte);
  const gescheitert = s.filter((x) => x.zustand === "gescheitert").map((x) => x.id);
  const aus = new Set();
  let neu = true;
  while (neu) { neu = false; for (const x of s) if (x.zustand !== "erhalten" && !aus.has(x.id) && liste(x.abhaengig).some((d) => gescheitert.includes(d) || aus.has(d))) { aus.add(x.id); neu = true; } }
  const erhalten = s.filter((x) => x.zustand === "erhalten");
  return {
    zustand: gescheitert.length && erhalten.length ? "teilweise" : gescheitert.length ? "gescheitert" : s.every((x) => x.zustand === "erhalten") ? "ausgefuehrt" : "offen",
    erhalten: erhalten.map((x) => ({ id: x.id, referenz: x.referenz || null })),
    gescheitert, ausgesetzt: [...aus],
    offen: s.filter((x) => x.zustand === "offen" && !aus.has(x.id)).map((x) => x.id),
    // ce qui est obtenu n'est JAMAIS redemandé (même ressource = même clé de requête, autopilotRessourcen/planer.js:8)
    nichtWiederholen: erhalten.map((x) => x.ressourceId || x.id),
    reprise: s.filter((x) => x.zustand === "gescheitert").map((x) => ({ schritt: x.id, art: x.art, vorschlag: x.art === "bett" ? "Anderes Bett suchen (Suchauftrag), Buchung bestätigt ein Mensch." : "Alternative prüfen und bestätigen lassen." })),
  };
}

/**
 * Le nouveau chantier est refusé : on retire seulement ses dépendances provisoires.
 * @param plan { zuteilungen }  ; o.gebucht : ressources déjà réservées pour cet engagement (location obtenue…)
 */
export function ablehnen(plan = {}, engagementId, { gebucht = [], ressourcen = [] } = {}) {
  const z = liste(plan.zuteilungen);
  const byId = new Map(liste(ressourcen).map((r) => [r.id, r]));
  const ausgaben = liste(gebucht).map((rid) => {
    const p = preisVon(byId.get(rid));
    return { ressourceId: rid, betrag: p.art === "betrag" ? p.betrag : null, quelle: p.art === "betrag" ? p.quelle : null,
      text: p.art === "betrag" ? `${rid}: bereits gebucht (${euroSatz(p.betrag)}, Quelle ${p.quelle}) — Storno und Gebühren prüfen` : `${rid}: bereits gebucht — Betrag nicht gemessen, Storno prüfen` };
  });
  return {
    zuteilungen: z.filter((x) => txt(x.engagementId) !== txt(engagementId)),
    freigegeben: z.filter((x) => txt(x.engagementId) === txt(engagementId)).map((x) => x.ressourceId),
    erhalten: [...new Set(z.filter((x) => txt(x.engagementId) !== txt(engagementId)).map((x) => x.engagementId))].sort(),
    bereitsAusgegeben: ausgaben,
  };
}
