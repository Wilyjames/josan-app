// ============================================================
//  16.08 · TEST 30 · DÉFAUT n°199 — LA RELANCE GROUPÉE ANNONÇAIT
//  TROIS ENVOIS ET N'EN DÉLIVRAIT QU'UN JEU SUR DEUX.
//
//  Trouvé en jouant la clause « réception » du TEST 30 : la boîte du salarié
//  ne contenait pas ce que le journal disait avoir envoyé.
//
//  LES DEUX MESURES, dans les boîtes réelles de deux comptes de test :
//
//                      relance 21:05      relance 21:12
//      T4-MA-STORNO      ✅ arrivé          ❌ ABSENT
//      T14-MA-C          ❌ ABSENT          ✅ arrivé
//
//  Chaque relance groupée n'a délivré que les messages de la DERNIÈRE
//  Baustelle de sa boucle. Et les deux fois, la trace annonçait
//  `3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK · → T4-MA-STORNO, T14-MA-B,
//  T14-MA-C`. **Un journal qui déclare un envoi non délivré est pire qu'un
//  journal muet : le muet fait chercher, le faux fait croire.**
//
//  Les deux mesures sont COMPLÉMENTAIRES, et c'est ce qui les rend probantes :
//  l'une seule aurait pu venir d'un rendu, d'un filtre, d'un hasard. Le miroir
//  exact — chacun a précisément ce que l'autre n'a pas — ne laisse qu'une
//  explication.
//
//  CAUSE — un écrasement d'écriture d'état. `sendMitteilung` lisait `msgs`
//  depuis `ref.current` puis faisait `setMsgs([...M, ...add])`. Dans la boucle
//  de `anmahnen`, chaque tour relisait **le même `M` périmé** (React ne
//  ré-affecte pas `ref.current` entre deux appels synchrones) : le dernier
//  `setMsgs` écrasait tous les précédents. C'est mot pour mot le piège
//  APP_TRAPS « *react writes: two synchronous writes collapse* » — écrit dans
//  le contrat, et payé quand même.
//
//  CORRECTIF — séparer CONSTRUIRE et ÉCRIRE. `baueMitteilungen` construit et
//  ne touche à rien ; `sendMitteilung` (unitaire) construit puis écrit une
//  fois ; `anmahnen` accumule sur toute la boucle et écrit **une seule fois**
//  à la fin. Aucun changement de comportement pour l'envoi unitaire.
//
//  EN PRIME, la trace devient exacte : `empfaenger` vient désormais des
//  messages RÉELLEMENT construits, plus de `ziele` — un nom absent des
//  Stammdaten ne produit aucun message et n'a donc rien à faire dans le
//  journal. Le n°198 avait rendu la trace bavarde ; le n°199 la rend vraie.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { sakraZiele, lnManagementListe, arbeitsliste } from "../management.js";

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const HOOKS = strip(readFileSync(new URL("../hooks.js", import.meta.url), "utf8"));

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** La semaine mesurée : deux Baustellen pourvues, comme KW 34. */
function mkWeek() {
  const b0 = emptyBlock();
  b0.titles[3] = "P-TEST17-STORNO";
  b0.days[3] = { ...b0.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b0.pers = [mkPers(), mkPers()];
  b0.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
  b0.pers[1].perDay[3] = { funktion: "100 SI", gemeldet: "T14-MA-B", abgerechnet: "", auto: "" };

  const b1 = emptyBlock();
  b1.titles[6] = "T18-BAU-NACH-KRANK";
  b1.days[6] = { ...b1.days[6], uhrzeit: "09:00-17:00", kunde: "InfraGo" };
  b1.pers = [mkPers()];
  b1.pers[0].perDay[6] = { funktion: "100 SI", gemeldet: "T14-MA-C", abgerechnet: "", auto: "" };

  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b0, b1] };
}
const SD = { mitarbeiter: [
  { id: "s1", name: "T4-MA-STORNO" }, { id: "s2", name: "T14-MA-B" }, { id: "s3", name: "T14-MA-C" },
] };

/** Construit les messages d'une entrée — la fonction PURE du correctif. */
const baue = (e) => sakraZiele(e).ziele
  .map((n) => (SD.mitarbeiter.find((m) => m.name === n) ? { name: n, titel: e.title } : null))
  .filter(Boolean);

/** L'ANCIEN geste : une écriture PAR TOUR, chacune relisant le même `M`. */
const ancien = (entrees, M0) => {
  let ecrit = M0, compte = 0;
  for (const e of entrees) {
    const add = baue(e);
    if (!add.length) continue;
    compte += add.length;
    ecrit = [...M0, ...add];        // ← relit TOUJOURS M0 : le tour precedent est perdu
  }
  return { boite: ecrit, compte };
};

/** Le NOUVEAU geste : on accumule, puis UNE écriture. */
const nouveau = (entrees, M0) => {
  const alle = [], empf = [];
  for (const e of entrees) {
    const add = baue(e);
    if (!add.length) continue;
    alle.push(...add);
    for (const m of add) if (!empf.includes(m.name)) empf.push(m.name);
  }
  return { boite: alle.length ? [...M0, ...alle] : M0, compte: alle.length, empf };
};

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : l'écrasement, reproduit et refusé.
// ------------------------------------------------------------
describe("n°199 · UNIT — une boucle qui écrit à chaque tour perd ses tours", () => {
  const E = [
    { title: "A", teamFns: [{ name: "T4-MA-STORNO", funktion: "100 SI" }, { name: "T14-MA-B", funktion: "100 SI" }],
      team: ["T4-MA-STORNO", "T14-MA-B"] },
    { title: "B", teamFns: [{ name: "T14-MA-C", funktion: "100 SI" }], team: ["T14-MA-C"] },
  ];

  it("① ⭐ LE DÉFAUT REJOUÉ : le compte dit 3, la boîte n'en garde qu'1", () => {
    const r = ancien(E, []);
    expect(r.compte, "trois messages construits").toBe(3);
    expect(r.boite.length, "un seul survit — celui du DERNIER chantier").toBe(1);
    expect(r.boite[0].name).toBe("T14-MA-C");
  });

  it("② ⭐ LE MIROIR MESURÉ : inverser l'ordre inverse le survivant", () => {
    // C'est exactement ce que montrent les deux boites reelles a 21:05 et 21:12.
    const r = ancien([E[1], E[0]], []);
    expect(r.compte).toBe(3);
    expect(r.boite.map((m) => m.name), "cette fois c'est l'autre chantier qui arrive")
      .toEqual(["T4-MA-STORNO", "T14-MA-B"]);
    expect(r.boite.some((m) => m.name === "T14-MA-C"), "et T14-MA-C est perdu").toBe(false);
  });

  it("③ ⭐ LE CORRECTIF : les trois arrivent, et le compte dit vrai", () => {
    const r = nouveau(E, []);
    expect(r.compte).toBe(3);
    expect(r.boite.map((m) => m.name))
      .toEqual(["T4-MA-STORNO", "T14-MA-B", "T14-MA-C"]);
  });

  it("④ ⭐ l'ordre n'a plus d'effet — c'était toute la maladie", () => {
    const a = nouveau(E, []).boite.map((m) => m.name).sort();
    const b = nouveau([E[1], E[0]], []).boite.map((m) => m.name).sort();
    expect(a).toEqual(b);
  });

  it("⑤ les messages DÉJÀ présents ne sont jamais perdus", () => {
    const avant = [{ name: "ancien", titel: "X" }];
    const r = nouveau(E, avant);
    expect(r.boite[0], "l'historique reste en tete").toEqual(avant[0]);
    expect(r.boite).toHaveLength(4);
  });

  it("⑥ aucun destinataire → aucune écriture du tout", () => {
    const vide = [{ title: "Z", teamFns: [], team: [] }];
    const avant = [{ name: "ancien", titel: "X" }];
    const r = nouveau(vide, avant);
    expect(r.compte).toBe(0);
    expect(r.boite, "la boite n'est meme pas reecrite").toBe(avant);
  });

  it("⑦ ⭐ la TRACE ne nomme que les destinataires réellement servis", () => {
    // `sakraZiele` peut nommer quelqu'un d'absent des Stammdaten : aucun message
    // n'est alors construit, et il n'a rien a faire dans le journal.
    const fantome = [{ title: "C", teamFns: [{ name: "INCONNU", funktion: "100 SI" }], team: ["INCONNU"] }];
    expect(sakraZiele(fantome[0]).ziele, "le verdict le nomme").toEqual(["INCONNU"]);
    expect(nouveau(fantome, []).empf, "la trace, elle, ne le nomme pas").toEqual([]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la vraie semaine, les vraies entrées, et le source.
//  Sens 1 (semaine → entrées → destinataires) : la file de travail produit
//    bien DEUX chantiers et TROIS destinataires — sans quoi le defaut serait
//    invisible (un seul chantier ne peut rien ecraser).
//  Sens 2 (geste → boite → trace) : ce qui est ecrit dans la boite et ce que
//    le journal annonce coincident, nombre pour nombre.
// ------------------------------------------------------------
describe("n°199 · KETTE — la file de travail, la boîte et le journal s'accordent", () => {
  const entrees = arbeitsliste(lnManagementListe(mkWeek(), {}, SD)).filter((e) => e.needsLn);

  it("⑧ ⭐ la vraie file donne DEUX chantiers — la condition du défaut", () => {
    const titres = [...new Set(entrees.map((e) => e.title))];
    expect(titres.length, "avec un seul chantier, rien ne peut s'ecraser")
      .toBeGreaterThanOrEqual(2);
    expect(titres).toContain("P-TEST17-STORNO");
    expect(titres).toContain("T18-BAU-NACH-KRANK");
  });

  it("⑨ ⭐ sur cette vraie file, l'ancien geste perdait des lettres", () => {
    const a = ancien(entrees, []);
    const n = nouveau(entrees, []);
    expect(n.compte, "les deux comptent pareil").toBe(a.compte);
    expect(a.boite.length, "mais l'ancien n'en delivrait qu'une partie")
      .toBeLessThan(n.boite.length);
    expect(n.boite.length, "le nouveau delivre tout").toBe(n.compte);
  });

  it("⑩ ⭐ P8 — le journal et la boîte disent le MÊME nombre", () => {
    const n = nouveau(entrees, []);
    expect(n.compte, "`anzahl` de la trace").toBe(n.boite.length);
    expect(n.empf.length, "et chaque destinataire annonce a bien recu")
      .toBe(new Set(n.boite.map((m) => m.name)).size);
  });

  it("⑪ ⭐ le source SÉPARE bien construire et écrire", () => {
    expect(HOOKS.includes("const baueMitteilungen = (e, text, topic = \"ln\") => {")).toBe(true);
    expect(HOOKS.includes("setM([...(M || []), ...alle]);"),
      "une seule ecriture, apres la boucle").toBe(true);
    expect(HOOKS.includes("const add = setM ? baueMitteilungen(e) : [];")).toBe(true);
  });

  it("⑫ ⭐ et la boucle n'appelle PLUS `sendMitteilung` — la forme fautive "
    + "a disparu", () => {
    expect(HOOKS.includes("const n = sendMitteilung(e);\n"),
      "l'appel qui ecrivait a chaque tour").toBe(false);
    // L'envoi unitaire, lui, ecrit toujours — et c'est correct : un seul appel.
    expect(HOOKS.includes("const n = sendMitteilung(e, text);"),
      "l'unitaire est intact").toBe(true);
  });

  it("⑬ ⭐ la trace tire ses destinataires des MESSAGES, plus de `ziele`", () => {
    expect(HOOKS.includes("for (const m of add) if (m.name && !empf.includes(m.name)) empf.push(m.name);")).toBe(true);
    expect(HOOKS.includes("for (const z of sakraZiele(e).ziele) if (!empf.includes(z)) empf.push(z);"),
      "l'ancienne forme, qui pouvait nommer un fantome").toBe(false);
  });
});
