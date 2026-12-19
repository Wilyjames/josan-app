// ============================================================
//  V2 · SZENARIO · kreuzRichter.js (C2-BANC-CROISE, I37, 19.12.2026) — LE JUMEAU INVERSÉ AVEC LES RÈGLES DU DIRECT
//  (concept 8.1 : « les deux utilisent les mêmes règles et le même état de départ »).
//  Écart trouvé par ziel/__tests__/banc-croise-8-1-1219.test.js : le jumeau inversé juge les personnes par R-B
//  (ziel/rbPruefer.js) mais les VÉHICULES seulement par Zulassung, places et disponibilité (ziel/suche.js `passt`). Il
//  proposait donc un véhicule que le direct (R-C, ressources/fahrzeug.js `fahrzeugEignung`) refuse : à l'atelier ou
//  stillgelegt, gesperrt, déjà pris ailleurs (`fahrzeug.belegt`), et il refusait un véhicule dont la disponibilité n'est pas
//  lue, que R-C admet « zu bestätigen ».
//  Correction SANS toucher ziel/suche.js ni ziel/varianten.js (sortie identique clé AUS) : un juge `fahrzeug` = R-C, un juge
//  `person` = R-B, le repos de la maison (ziel/hausregeln.js) ; un véhicule à disponibilité inconnue reçoit « toujours »
//  sur la copie de calcul, et R-C le rend « unsicher » (jamais « bereit »).
//  Deuxième écart, le conducteur : R-C exige dans l'équipe affectée un permis « gueltig » (ou « unbekannt », à confirmer) ;
//  c'est une règle entre postes, pas un jugement de créneau : `regeln.fahrerRegel` l'allume dans ziel/suche.js (`fahrerDa`,
//  appliquée aux solutions complètes), absent partout ailleurs = sortie identique.
//  Clé concept:v2_banc_croise_1219 (AUS) : seul l'aiguillage ansicht/haus/hausSchalter.js l'importe, et ne l'appelle que si la
//  clé est « an » (I37b) ; AUS, `sucheFuer()` reste zielSuche lui-même.
//  PUR : v2 seulement (ziel, ressources/fahrzeug.js, kern).
// ============================================================
import { rbPruefer } from "../ziel/rbPruefer.js";
import { hausZustand, zielSucheHaus } from "../ziel/hausregeln.js";
import { fahrzeugEignung } from "../ressourcen/fahrzeug.js";

export const KREUZ_REGELN = Object.freeze(["Personal: Prüfung von R-B", "Fahrzeug: Prüfung von R-C", "Ruhezeit 11 Std.", "Führerschein im Team (R-C)"]);
const IMMER = [{ von: -1e12, bis: 1e12 }];
const liste = (x) => (Array.isArray(x) ? x : []);

/** L'état du jumeau inversé avec les juges du direct (R-B personnes, R-C véhicules) et le repos de la maison. */
export function kreuzZustand(zustand = {}) {
  const h = hausZustand(zustand);
  const z = { ...h, regeln: { ...h.regeln, fahrerRegel: true } };
  const belegt = liste(z.welt && z.welt.fahrzeug && z.welt.fahrzeug.belegt);
  const ressourcen = liste(z.ressourcen).map((r) => (r && r.typ === "fahrzeug" && !Array.isArray(r.verfuegbar) ? { ...r, verfuegbar: IMMER, verfuegbarUnbekannt: true } : r));
  const rb = rbPruefer({ engagements: liste(z.engagements), ressourcen, zuteilungen: liste(z.bestehend), quellen: z.quellen || {}, regeln: z.regeln });
  const pruefer = {
    person: (r, e, slot) => rb.person(r, e, slot),
    fahrzeug: (r, e, slot) => {
      const f = r.verfuegbarUnbekannt ? { ...r, verfuegbar: null } : r;
      const u = fahrzeugEignung(f, { engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, personen: slot.plaetze }, { belegt });
      return u.ok ? { ok: true, unsicher: !u.sicher } : { ok: false, grund: (u.gruende[0] && u.gruende[0].code) || "R-C" };
    },
  };
  return { ...z, ressourcen, pruefer };
}

/** Le jumeau inversé avec les mêmes règles que le direct (KREUZ_REGELN). */
export const zielSucheKreuz = (mandat, zustand, opt) => zielSucheHaus(mandat, kreuzZustand(zustand), opt);   // la règle de repos est déjà posée : hausZustand la garde
