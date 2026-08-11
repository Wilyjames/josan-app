// ============================================================
//  Test final 10.08 · DÉFAUT n°53 — LA CLOCHE DOIT ÊTRE LE CENTRE DE TOUS
//  LES PROFILS.
//
//  Demande de Wilfrid, au mot : « la cloche de notification principale doit
//  recevoir toutes les notifications relatives au profil… et ça pour tous les
//  profils de l'app ».
//
//  Deux profils entiers n'étaient JAMAIS destinataires — leur cloche ne
//  pouvait pas sonner :
//
//    · Unterkunft        — un problème de logement partait à Verwaltung et
//                          Einsatzleitung ; le profil qui gère les logements,
//                          jamais.
//    · Fahrgemeinschaft  — un problème de covoiturage partait à la seule
//                          Einsatzleitung.
//
//  Le plus net : les deux notifications ouvraient `view: "unterkunft"` et
//  `view: "fahrgemeinschaft"` — les écrans de ces profils. On envoyait
//  quelqu'un chez eux sans jamais les avertir chez eux.
//
//  La correction n'est pas seulement d'ajouter un destinataire : la liste est
//  désormais EXPORTÉE. « Qui est prévenu » est une règle métier — elle se lit
//  et s'éprouve, elle ne se devine pas au milieu d'une boucle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { ROLLEN_DEF } from "../lib/roles.js";
import { UNTERKUNFT_PROBLEM_EMPFAENGER } from "../modules/unterkunft/repository.js";
import { FG_PROBLEM_EMPFAENGER } from "../modules/fahrgemeinschaft/repository.js";
import { KRAFTSTOFF_FREIGABE_UEBERWACHUNG } from "../modules/kraftstoff/repository.js";

const SRC = path.resolve(process.cwd(), "src");

function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(f);
    return /\.(js|jsx)$/.test(e.name) ? [f] : [];
  });
}

// Le balayage relit TOUT `src` : sous la charge de la suite complète il
// dépassait les 5 s et faisait rougir ce banc sans qu'aucune règle n'ait bougé.
// Même leçon que `backup-portee` : un test qui rougit sur la charge envoie
// chercher au mauvais endroit. On le calcule UNE fois.
let _cache = null;

/** Destinataires `dispo:<rôle>` écrits en clair, plus les listes exportées. */
function tousLesDestinataires() {
  if (_cache) return _cache;
  const trouves = new Set([
    ...UNTERKUNFT_PROBLEM_EMPFAENGER,
    ...FG_PROBLEM_EMPFAENGER,
    ...KRAFTSTOFF_FREIGABE_UEBERWACHUNG,
  ]);
  for (const f of fichiers(SRC)) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/["']dispo:([a-z]+)["']/g)) trouves.add(m[1]);
  }
  _cache = trouves;
  return trouves;
}

const PROFILE = ["master", ...Object.keys(ROLLEN_DEF)];

describe("n°53 · aucun profil n'a une cloche qui ne sonne jamais", () => {
  it("① le profil Unterkunft est prévenu d'un problème de logement, et EN PREMIER", () => {
    expect(UNTERKUNFT_PROBLEM_EMPFAENGER[0]).toBe("unterkunft");
  });

  it("② le profil Fahrgemeinschaft est prévenu d'un problème de covoiturage, et EN PREMIER", () => {
    expect(FG_PROBLEM_EMPFAENGER[0]).toBe("fahrgemeinschaft");
  });

  it("③ l'Einsatzleitung reste informée des deux — on ajoute, on ne remplace pas", () => {
    expect(UNTERKUNFT_PROBLEM_EMPFAENGER).toContain("einsatzleiter");
    expect(FG_PROBLEM_EMPFAENGER).toContain("einsatzleiter");
  });

  it("④ la Verwaltung garde le logement — le loyer et la paie en dépendent", () => {
    expect(UNTERKUNFT_PROBLEM_EMPFAENGER).toContain("verwaltung");
  });

  it("⑤ aucun doublon : personne ne reçoit deux fois le même avis", () => {
    for (const l of [UNTERKUNFT_PROBLEM_EMPFAENGER, FG_PROBLEM_EMPFAENGER,
      KRAFTSTOFF_FREIGABE_UEBERWACHUNG]) {
      expect(new Set(l).size).toBe(l.length);
    }
  });

  it("⑥ le Statistiker et la GF suivent chaque Freigabe de carburant", () => {
    // Il n'est PAS muet — mais sa liste vivait enfouie dans une boucle, donc
    // invérifiable. C'est exactement l'angle mort qui a coûté deux profils.
    expect(KRAFTSTOFF_FREIGABE_UEBERWACHUNG).toEqual(["chefin", "statistiker"]);
  });

  it("⑦ chaque profil de l'app est destinataire d'au moins un événement de son métier", () => {
    // `aufgabe_zugewiesen` vise `dispo:<n'importe quel rôle>` : tout profil peut
    // recevoir une tâche assignée à la main. Ce banc exige davantage — qu'un
    // événement de SON métier le vise, sans qu'un humain ait à y penser.
    const muets = PROFILE.filter((p) => !tousLesDestinataires().has(p));
    expect(muets,
      "ces profils n'apparaissent nulle part comme destinataires : leur cloche "
      + "ne peut sonner que si quelqu'un leur assigne une tâche à la main")
      .toEqual(["master"]);
    // `master` est le seul admis : l'Administrator n'a pas de métier propre et
    // voit tout par ailleurs. Le jour où un autre profil le rejoint dans cette
    // liste, ce banc tombe — et c'est exactement le but.
  });
});

// ============================================================
//  n°56 (11.08) — LE SEUIL NE SUFFISAIT PAS.
//
//  Wilfrid : « les autres profils ne recevaient pas toutes les notifications
//  par la cloche ». Le banc ⑦ ci-dessus ne vérifie qu'un SEUIL — « au moins un
//  événement métier par profil ». Il a attrapé le n°53 ; il ne dit rien des
//  événements MANQUANTS à un profil qui en reçoit déjà un.
//
//  L'inventaire l'a montré : quatre profils vivaient sur UN SEUL type
//  d'événement, et cinq avis ouvraient l'écran d'un profil qui n'en était pas
//  destinataire — exactement la faute du n°53, répétée ailleurs.
// ============================================================
import {
  UNTERKUNFT_ZUORDNUNG_EMPFAENGER, UNTERKUNFT_VERTRAG_EMPFAENGER,
} from "../modules/unterkunft/repository.js";
import {
  FG_ABLEHNUNG_EMPFAENGER, FG_STORNO_EMPFAENGER,
} from "../modules/fahrgemeinschaft/repository.js";
import {
  NACHTRAG_EINGEREICHT_EMPFAENGER, NACHTRAG_ABRECHENBAR_EMPFAENGER,
} from "../modules/projekte/repository.js";

describe("n°56 · un avis atteint le métier dont il relève", () => {
  it("① l'Unterkunft apprend ce qui touche SES logements", () => {
    expect(UNTERKUNFT_ZUORDNUNG_EMPFAENGER,
      "l'avis ouvre view:unterkunft — il doit lui être adressé").toContain("unterkunft");
    expect(UNTERKUNFT_VERTRAG_EMPFAENGER).toContain("unterkunft");
  });

  it("② …sans priver ceux qui l'apprenaient déjà", () => {
    expect(UNTERKUNFT_ZUORDNUNG_EMPFAENGER, "on ajoute, on ne remplace pas")
      .toContain("einsatzleiter");
    expect(UNTERKUNFT_VERTRAG_EMPFAENGER, "le loyer reste l'affaire de la Verwaltung")
      .toContain("verwaltung");
  });

  it("③ la Fahrgemeinschaft apprend l'annulation de SES covoiturages", () => {
    expect(FG_ABLEHNUNG_EMPFAENGER).toContain("fahrgemeinschaft");
    expect(FG_STORNO_EMPFAENGER).toContain("fahrgemeinschaft");
    expect(FG_ABLEHNUNG_EMPFAENGER).toContain("einsatzleiter");
    expect(FG_STORNO_EMPFAENGER).toContain("einsatzleiter");
  });

  it("④ le Statistiker apprend la recette EN ATTENTE — elle change sa prévision", () => {
    expect(NACHTRAG_EINGEREICHT_EMPFAENGER,
      "un Nachtrag eingereicht est un erloesOffen (§9.4)").toContain("statistiker");
    expect(NACHTRAG_EINGEREICHT_EMPFAENGER, "la GF tranche, elle reste prévenue")
      .toContain("chefin");
  });

  it("⑤ le Projektmanager suit SON Nachtrag jusqu'à la facture", () => {
    expect(NACHTRAG_ABRECHENBAR_EMPFAENGER).toContain("projektmanager");
    expect(NACHTRAG_ABRECHENBAR_EMPFAENGER, "le LN-Management facture — il reste prévenu")
      .toContain("lnb");
  });

  it("⑥ aucune liste ne contient de doublon — personne n'est prévenu deux fois", () => {
    for (const [nom, l] of [["zuordnung", UNTERKUNFT_ZUORDNUNG_EMPFAENGER],
      ["vertrag", UNTERKUNFT_VERTRAG_EMPFAENGER], ["fg-ablehnung", FG_ABLEHNUNG_EMPFAENGER],
      ["fg-storno", FG_STORNO_EMPFAENGER], ["nt-eingereicht", NACHTRAG_EINGEREICHT_EMPFAENGER],
      ["nt-abrechenbar", NACHTRAG_ABRECHENBAR_EMPFAENGER]])
      expect(new Set(l).size, nom).toBe(l.length);
  });

  it("⑦ les quatre profils qui vivaient sur UN SEUL événement en ont maintenant plusieurs", () => {
    // Mesure du progrès, pas seulement de l'absence de régression.
    const compte = (r) => [UNTERKUNFT_PROBLEM_EMPFAENGER, UNTERKUNFT_ZUORDNUNG_EMPFAENGER,
      UNTERKUNFT_VERTRAG_EMPFAENGER, FG_PROBLEM_EMPFAENGER, FG_ABLEHNUNG_EMPFAENGER,
      FG_STORNO_EMPFAENGER, NACHTRAG_EINGEREICHT_EMPFAENGER, NACHTRAG_ABRECHENBAR_EMPFAENGER,
      KRAFTSTOFF_FREIGABE_UEBERWACHUNG].filter((l) => l.includes(r)).length;
    expect(compte("unterkunft"), "unterkunft").toBeGreaterThanOrEqual(3);
    expect(compte("fahrgemeinschaft"), "fahrgemeinschaft").toBeGreaterThanOrEqual(3);
    expect(compte("statistiker"), "statistiker").toBeGreaterThanOrEqual(2);
    expect(compte("projektmanager"), "projektmanager").toBeGreaterThanOrEqual(1);
  });
});
