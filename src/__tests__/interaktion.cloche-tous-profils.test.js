// ============================================================
//  Test final 10.08 · DÉFAUT n°53 — LA CLOCHE DOIT ÊTRE LE CENTRE DE TOUS
//  LES PROFILS.
//
//  Demande de Proprietaire, au mot : « la cloche de notification principale doit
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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { ROLLEN_DEF } from "../lib/roles.js";
import { UNTERKUNFT_PROBLEM_EMPFAENGER } from "../modules/unterkunft/repository.js";
import { FG_PROBLEM_EMPFAENGER } from "../modules/fahrgemeinschaft/repository.js";
import { KRAFTSTOFF_FREIGABE_UEBERWACHUNG } from "../modules/kraftstoff/repository.js";
// r34 · A10 : qm steht jetzt in ROLLEN_DEF — seine Glocke läutet bei der QM-Freigabe (qmFreigabe.js).
import { QM_FREIGABE_MELDEN_AN } from "../modules/projekte/qmFreigabe.js";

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
    ...QM_FREIGABE_MELDEN_AN,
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

  it("⑥ les TROIS surveillants du Wortlaut suivent chaque Freigabe de carburant", () => {
    // Il n'est PAS muet — mais sa liste vivait enfouie dans une boucle, donc
    // invérifiable. C'est exactement l'angle mort qui a coûté deux profils.
    //
    // n°109 (12.08) : ce banc-ci attendait `["chefin","statistiker"]` — il
    // GELAIT l'omission. Le Wortlaut §1 nomme trois surveillants : « Ce
    // montant est überwacht par le geschäftfürung, LE CHEF D EQUIPE et le
    // statistiquer. » Le n°53 a exporté la liste pour la rendre relisable,
    // puis un test l'a verrouillée telle quelle — sans jamais la comparer à
    // l'exigence. **Rendre une règle visible ne la vérifie pas** ; un banc
    // qui recopie le code au lieu de citer la source ne prouve que la
    // constance de l'erreur.
    expect(KRAFTSTOFF_FREIGABE_UEBERWACHUNG)
      .toEqual(["chefin", "teamleiter", "statistiker"]);
  });

  it("⑦ chaque profil de l'app est destinataire d'au moins un événement de son métier", () => {
    // `aufgabe_zugewiesen` vise `dispo:<n'importe quel rôle>` : tout profil peut
    // recevoir une tâche assignée à la main. Ce banc exige davantage — qu'un
    // événement de SON métier le vise, sans qu'un humain ait à y penser.
    const muets = PROFILE.filter((p) => !tousLesDestinataires().has(p));
    expect(muets,
      "ces profils n'apparaissent nulle part comme destinataires : leur cloche "
      + "ne peut sonner que si quelqu'un leur assigne une tâche à la main")
      .toEqual([]);
    // 11.09.2026 — LA LISTE EST VIDE, ET C'EST UN GAIN. `master` était le seul
    // admis ici (« l'Administrator n'a pas de métier propre et voit tout par
    // ailleurs ») ; l'ordre de Proprietaire du 11.09 lui donne son premier avis
    // adressé — « la documentation de chaque Abteilung doit pouvoir être
    // envoyée à la Chefin, au Teamleiter ou AU MASTER » (`dispo:master`,
    // modules/dokumentation). Le seuil que ce banc garde ne change pas d'un
    // mot : le jour où un profil retombe dans cette liste, il tombe — et c'est
    // exactement le but.
  });
});

// ============================================================
//  n°56 (11.08) — LE SEUIL NE SUFFISAIT PAS.
//
//  Proprietaire : « les autres profils ne recevaient pas toutes les notifications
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

// ============================================================
//  n°59 (11.08) — LA DERNIÈRE CLOCHE MUETTE : L'ADMINISTRATOR.
//
//  Mesuré en production, profil par profil : 13 des 14 cloches portaient un
//  compteur. L'Administrator, aucun — et pas par hasard : `dispo:master`
//  n'existe NULLE PART dans le code applicatif. Sur 142 avis en base, zéro lui
//  était adressé, et aucune diffusion `an:'dispo'` non plus. Sa cloche ne
//  pouvait rien afficher, jamais.
//
//  Décision de Proprietaire : l'Administrator VOIT TOUT le Dispo. C'est une règle
//  de LECTURE — aucun émetteur ne change, aucun profil ne perd rien.
//
//  Le banc ⑦ plus haut reste vrai et INCHANGÉ : master n'est toujours la cible
//  d'aucun événement métier. Les deux choses sont distinctes, et il fallait
//  les séparer pour ne pas se mentir : « personne ne lui écrit » n'est pas
//  « il ne peut rien lire ».
// ============================================================
import { passtZuWho, wirdGeliefert, istDispoZiel } from "../modules/notifications/logic.js";

describe("n°59 · l'Administrator voit tout le Dispo — et rien de plus", () => {
  const admin = { art: "dispo", drole: "master" };

  it("① il reçoit le domaine de CHAQUE profil, sans exception", () => {
    const muets = PROFILE.filter((d) => !passtZuWho({ an: "dispo:" + d, typ: "t" }, admin));
    expect(muets, `l'Administrator ne verrait pas : ${muets.join(", ")}`).toEqual([]);
  });

  it("② un avis de domaine lui est DÉLIVRÉ, cible comprise", () => {
    expect(wirdGeliefert({ an: "dispo:kraftstoff", typ: "t", ziel: { view: "fuel" } }, admin)).toBe(true);
    expect(wirdGeliefert({ an: "dispo:unterkunft", typ: "t", ziel: { view: "unterkunft" } }, admin)).toBe(true);
  });

  it("③ les avis des Mitarbeiter restent chez les personnes", () => {
    expect(passtZuWho({ an: "ma:*" }, admin)).toBe(false);
    expect(passtZuWho({ an: "ma:enno-sandmark" }, admin)).toBe(false);
  });

  it("④ une adresse FAUTIVE n'atterrit chez personne — pas même chez lui", () => {
    // Sans ce contrôle, sa cloche deviendrait le dépotoir des fautes de frappe
    // et le garde-fou « adressée à personne » (szenario 15F ④) tomberait.
    expect(istDispoZiel("dispo:GibtEsNicht")).toBe(false);
    expect(passtZuWho({ an: "dispo:GibtEsNicht", typ: "t" }, admin)).toBe(false);
    expect(istDispoZiel("dispo:")).toBe(false);
    expect(istDispoZiel("")).toBe(false);
    expect(istDispoZiel("ma:enno-sandmark")).toBe(false);
  });

  it("⑤ l'exception s'arrête à lui : aucun AUTRE profil ne voit le domaine d'autrui", () => {
    const tank = { an: "dispo:kraftstoff", typ: "t" };
    const indiscrets = PROFILE
      .filter((d) => d !== "master" && d !== "kraftstoff")
      .filter((d) => passtZuWho(tank, { art: "dispo", drole: d }));
    expect(indiscrets, `ces profils voient le carburant sans y avoir droit : ${indiscrets.join(", ")}`)
      .toEqual([]);
  });

  it("⑥ chaque profil réel est un destinataire VALIDE — la liste ne peut pas vieillir", () => {
    for (const d of PROFILE) expect(istDispoZiel("dispo:" + d), d).toBe(true);
    expect(istDispoZiel("dispo"), "le tronc commun reste valide").toBe(true);
  });
});

// ============================================================
//  n°60 (11.08) — LE SEUIL PAR PROFIL NE SUFFISAIT PAS NON PLUS.
//
//  Les bancs ⑦ et n°56 vérifient qu'un profil reçoit « au moins un » puis
//  « les » événements de son métier. Un inventaire mécanique — pour chaque
//  notification, quel écran elle ouvre et qui elle prévient — a montré CINQ
//  points d'appel de plus où le propriétaire de l'écran n'était pas adressé.
//
//  Deux d'entre eux vivaient DANS UN ÉCRAN et non dans un dépôt : les listes
//  exportées du n°56 ne pouvaient pas les atteindre. C'est la leçon : corriger
//  un module ne corrige pas ses composants.
// ============================================================
import {
  UNTERKUNFT_KAPAZITAET_EMPFAENGER, UNTERKUNFT_ZAHLUNG_EMPFAENGER,
} from "../modules/unterkunft/repository.js";
import {
  FG_BESTAETIGUNG_EMPFAENGER, FG_VORSCHLAG_EMPFAENGER,
} from "../modules/fahrgemeinschaft/repository.js";
import { STATISTIK_ALARM_EMPFAENGER } from "../modules/statistik/entscheidungen.js";

describe("n°60 · le propriétaire de l'écran est toujours prévenu", () => {
  it("① l'Unterkunft apprend qu'une de ses maisons déborde — « Belegung & Kapazität »", () => {
    expect(UNTERKUNFT_KAPAZITAET_EMPFAENGER[0]).toBe("unterkunft");
    expect(UNTERKUNFT_KAPAZITAET_EMPFAENGER).toContain("einsatzleiter");
  });

  it("② …et que le loyer est dû — « Verträge & Zahlungen »", () => {
    expect(UNTERKUNFT_ZAHLUNG_EMPFAENGER[0]).toBe("unterkunft");
    expect(UNTERKUNFT_ZAHLUNG_EMPFAENGER, "le loyer reste l'affaire de la Verwaltung")
      .toContain("verwaltung");
  });

  it("③ la Fahrgemeinschaft apprend qu'un de ses trajets est confirmé", () => {
    expect(FG_BESTAETIGUNG_EMPFAENGER[0]).toBe("fahrgemeinschaft");
    expect(FG_BESTAETIGUNG_EMPFAENGER).toContain("einsatzleiter");
  });

  it("④ …et les propositions calculées — c'est le cœur de son métier", () => {
    expect(FG_VORSCHLAG_EMPFAENGER[0]).toBe("fahrgemeinschaft");
  });

  it("⑤ le Statistiker apprend les alarmes de rentabilité — son premier écran", () => {
    expect(STATISTIK_ALARM_EMPFAENGER[0]).toBe("statistiker");
    expect(STATISTIK_ALARM_EMPFAENGER, "la GF tranche, elle reste prévenue")
      .toContain("chefin");
  });

  it("⑥ aucune de ces listes ne fait doublon", () => {
    for (const l of [UNTERKUNFT_KAPAZITAET_EMPFAENGER, UNTERKUNFT_ZAHLUNG_EMPFAENGER,
      FG_BESTAETIGUNG_EMPFAENGER, FG_VORSCHLAG_EMPFAENGER, STATISTIK_ALARM_EMPFAENGER]) {
      expect(new Set(l).size).toBe(l.length);
    }
  });

  it("⑦ l'id de chaque avis porte son destinataire — sinon le second écrase le premier", () => {
    // Une notification à id déterministe REMPLACE celle de même id. Un id qui
    // ne distingue pas le destinataire ferait qu'un seul profil sur deux
    // recevrait quoi que ce soit — le correctif se serait annulé lui-même.
    const src = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
    expect(src("modules/unterkunft/repository.js")).toMatch(/uk-kap:\$\{drole\}/);
    expect(src("modules/unterkunft/components/UnterkunftUebersicht.jsx")).toMatch(/uk-zahlung:\$\{drole\}/);
    expect(src("modules/unterkunft/components/UnterkunftUebersicht.jsx")).toMatch(/uk-vertrag:\$\{drole\}/);
    expect(src("modules/fahrgemeinschaft/repository.js")).toMatch(/fg-vorschlag:\$\{drole\}/);
    expect(src("modules/statistik/components/WirtschaftCockpit.jsx")).toMatch(/stat-alarm:\$\{drole\}/);
  });
});
