// ============================================================
//  16.08 · TEST 10 · DÉFAUT n°169 — ACCORDER UN ACCÈS NE LAISSAIT AUCUNE
//  TRACE.
//
//  Mesuré dans le journal de production (`state:eventlog`, 334 entrées) :
//  le domaine `zugaenge` ne contient QUE deux verbes —
//  `zugang_deaktiviert` et `zugang_aktiviert`.
//
//  Or l'écran « Mein Konto → TEAM & ROLLEN » porte ONZE accès, chacun avec
//  ses rôles. Ces accès ont donc bel et bien été INVITÉS et DOTÉS de rôles :
//  les actes ont eu lieu, et le journal n'en sait rien. « Pas trouvé » n'est
//  pas « jamais fait » — ici, les comptes eux-mêmes prouvent l'acte.
//
//  CAUSE, famille (iii) — un déclencheur manquant, et un SWEEP INCOMPLET.
//  Le défaut n°127 (13.08) avait justement traité « les actes sur les
//  comptes ne laissaient aucune trace » — mais sur UN SEUL des deux écrans,
//  et sans l'invitation ni le changement de rôles. Restaient sans trace :
//     · inviter un accès Disposition avec un rôle   (Mein Konto)
//     · changer les rôles d'un accès                (Mein Konto)
//     · inviter un Mitarbeiter                      (Stammdaten)
//     · supprimer un accès                          (Stammdaten)
//  soit QUATRE actes sur huit — dont les deux plus lourds : accorder un
//  droit d'entrer, et changer ce que quelqu'un peut voir et écrire.
//
//  RÉFÉRENCE : le Wortlaut du TEST 10 — « le Verlauf de CHAQUE changement
//  d'accès ». Et la leçon 21 : quand un correctif ne balaie qu'une porte,
//  l'autre porte garde le défaut.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { logEreignis, akteurPerson } from "../lib/verlauf.js";

describe("n°169 · UNIT — une trace d'accès nomme QUI, et dit l'avant/après", () => {
  it("① le journal accepte un acte d'accès complet et le rend relisible", async () => {
    const e = await logEreignis({
      domaene: "zugaenge", aktion: "rollen_geaendert",
      akteur: "Wilfrid", rolle: "master",
      ref: { userId: "u-1" }, vorher: "verwaltung", nachher: "verwaltung, kraftstoff",
      details: { email: "jemand@example.org" },
    });
    expect(e, "l'entrée doit exister").toBeTruthy();
    expect(e.domaene).toBe("zugaenge");
    expect(e.aktion).toBe("rollen_geaendert");
    expect(e.vorher, "l'ancien état fait la moitié de la preuve").toBe("verwaltung");
    expect(e.nachher).toBe("verwaltung, kraftstoff");
  });

  it("② un RÔLE ne peut pas se faire passer pour la personne qui a agi", () => {
    // héritage du n°159 : « master » n'est pas quelqu'un.
    expect(akteurPerson("master")).toBeNull();
    expect(akteurPerson("dispo")).toBeNull();
    expect(akteurPerson("Wilfrid")).toBe("Wilfrid");
    expect(akteurPerson({ name: "Wilfrid", rolle: "master" })).toBe("Wilfrid");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les deux écrans qui touchent aux accès, et le journal.
//  Sens 1 (écran -> journal) : CHAQUE appel qui MUTE un compte doit poser
//    une trace dans son propre gestionnaire.
//  Sens 2 (journal -> écran) : les verbes posés sont ceux du domaine
//    `zugaenge`, et le secret n'y entre jamais.
//
//  ⚠ OUTIL : sur App.jsx, retirer les commentaires de BLOC avale du code
//  (mesuré au n°168) — on ne retire donc que les commentaires de LIGNE.
// ------------------------------------------------------------
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

/** Le corps du gestionnaire qui contient cet appel admin — borné par
 *  STRUCTURE (la déclaration précédente et la suivante), jamais par une
 *  distance en caractères. */
function handlerUm(aktion) {
  const i = APP.indexOf(`action:"${aktion}"`);
  expect(i, `l'appel admin « ${aktion} » doit exister`).toBeGreaterThan(-1);
  const start = APP.lastIndexOf("const ", i);
  const ende = APP.indexOf("\n  const ", i);
  return APP.slice(start, ende > 0 ? ende : i + 1200);
}

describe("n°169 · KETTE — aucun acte sur un accès sans sa trace", () => {
  const MUTIERT = [
    { aktion: "invite", verb: "zugang_eingeladen" },
    { aktion: "setDroles", verb: "rollen_geaendert" },
    { aktion: "setActive", verb: "zugang_" },
    { aktion: "delete", verb: "zugang_geloescht" },
    { aktion: "resetPassword", verb: "passwort_zurueckgesetzt" },
  ];

  it("③ chaque appel admin qui MUTE un compte pose son entrée au Verlauf", () => {
    for (const { aktion, verb } of MUTIERT) {
      const h = handlerUm(aktion);
      expect(h, `« ${aktion} » agit sans laisser de trace`).toMatch(/logEreignis\(\{/);
      expect(h, `« ${aktion} » ne pose pas le bon verbe`).toContain(verb);
      expect(h, `« ${aktion} » doit ranger sa trace dans le domaine des accès`)
        .toMatch(/domaene:"zugaenge"/);
    }
  });

  it("④ les DEUX écrans tracent — pas seulement celui qu'on a corrigé au n°127", () => {
    // C'est la faute exacte du n°127 : un sweep qui s'arrête à une porte.
    // ------------------------------------------------------------
    //  07.10.2026 (n°463) — ON COMPTE DES GESTES, PLUS DES LITTÉRAUX.
    //
    //  Le cas comparait le nombre d'occurrences de `action:"invite"` au
    //  nombre de `aktion:"zugang_eingeladen"`. L'égalité tenait tant qu'un
    //  geste valait exactement un appel. Elle a cessé de tenir le jour où
    //  l'envoi groupé est arrivé : UNE fonction, UNE trace, mais DEUX formes
    //  d'appel selon que l'homme est invité pour la première fois ou relancé
    //  (`alleEinladen`, le ternaire). Le compte disait « 5 appels, 4
    //  traces » — et c'était juste.
    //
    //  Ce qui compte n'a jamais été le nombre : c'est que PAS UN chemin
    //  n'ouvre un accès en silence. On nomme donc les gestes et on vérifie
    //  chacun chez lui. Un cinquième chemin écrit demain sans trace ne passe
    //  pas non plus : le dernier cas de ce bloc le rattrape par balayage.
    // ------------------------------------------------------------
    const bloc = (name) => {
      const von = APP.indexOf(`const ${name}=async`);
      expect(von, `${name} existe`).toBeGreaterThan(0);
      return APP.slice(von, APP.indexOf("\n  const ", von + 10));
    };
    for (const name of ["inviteRole", "inviteMA", "reinviteMA", "alleEinladen"]) {
      const h = bloc(name);
      expect(h, `« ${name} » ouvre un accès sans laisser de trace`)
        .toMatch(/aktion:"zugang_eingeladen"/);
      expect(h, `« ${name} » doit ranger sa trace dans le domaine des accès`)
        .toMatch(/domaene:"zugaenge"/);
    }
    // Et AUCUN autre chemin : tout appel à la porte d'invitation vit dans
    // l'une de ces quatre fonctions, démo mise à part (`demoAdmin` ne fait
    // qu'imiter le serveur, il n'ouvre aucun accès réel).
    const rufe = [...APP.matchAll(/action:"(?:in|rein)vite"/g)].length;
    expect(rufe, "cinq appels pour quatre gestes — le groupé en porte deux").toBe(5);
    const geloescht = [...APP.matchAll(/action:"delete",userId/g)].length;
    expect([...APP.matchAll(/aktion:"zugang_geloescht"/g)].length,
      "chaque écran qui supprime doit tracer").toBe(geloescht);
  });

  it("⑤ le mot de passe temporaire n'entre JAMAIS au Verlauf", () => {
    const h = handlerUm("resetPassword");
    const log = (h.match(/logEreignis\(\{[\s\S]*?\}\)/) || [""])[0];
    expect(log).toMatch(/passwort_zurueckgesetzt/);
    expect(log, "on trace le geste, jamais le secret").not.toMatch(/temp|newPassword/);
  });

  it("⑥ un changement de rôles dit l'AVANT et l'APRÈS", () => {
    const h = handlerUm("setDroles");
    expect(h).toMatch(/vorher:alt/);
    expect(h).toMatch(/nachher:rollenSel\.join/);
    // la valeur d'avant est capturée AVANT l'appel : après, l'état est perdu
    expect(h.indexOf("const ziel=rollenEdit, alt="), "l'ancien état se capture avant l'appel")
      .toBeGreaterThan(-1);
  });
});
