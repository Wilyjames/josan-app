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
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

describe("n°169 · UNIT — une trace d'accès nomme QUI, et dit l'avant/après", () => {
  it("① le journal accepte un acte d'accès complet et le rend relisible", async () => {
    const e = await logEreignis({
      domaene: "zugaenge", aktion: "rollen_geaendert",
      akteur: "Proprietaire", rolle: "master",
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
    expect(akteurPerson("Proprietaire")).toBe("Proprietaire");
    expect(akteurPerson({ name: "Proprietaire", rolle: "master" })).toBe("Proprietaire");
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
const APP = quelle()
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

// 04.11.2026 · AUD-D01-G1-009 — LA TRACE EST DEVENUE SERVEUR. Chaque geste
// était tracé DEUX fois au Verlauf (le navigateur ET admin-accounts), et un
// appel direct à l'API n'en laissait aucune. Le FAIT de ce banc — aucun acte
// sur un accès sans sa trace, sur les DEUX écrans, sans le secret, avec
// l'avant/après — se lit désormais là où la trace est écrite.
const SRV = readFileSync(new URL("../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
const zweig = (action) => {
  const i = SRV.indexOf(`if (action === "${action}")`);
  expect(i, `le serveur traite « ${action} »`).toBeGreaterThan(-1);
  return SRV.slice(i, SRV.indexOf("\n    if (action === ", i + 10));
};

describe("n°169 · KETTE — aucun acte sur un accès sans sa trace", () => {
  const MUTIERT = [
    { aktion: "invite", verb: "zugang_eingeladen" },
    { aktion: "setDroles", verb: "rollen_geaendert" },
    { aktion: "setActive", verb: "zugang_" },
    { aktion: "delete", verb: "zugang_geloescht" },
    { aktion: "resetPassword", verb: "passwort_zurueckgesetzt" },
  ];

  it("③ chaque appel admin qui MUTE un compte pose son entrée au Verlauf (côté serveur)", () => {
    for (const { aktion, verb } of MUTIERT) {
      const h = handlerUm(aktion);
      expect(h, `« ${aktion} » : la trace client en double est retirée`).not.toMatch(/logEreignis\(\{domaene:"zugaenge"/);
      expect(zweig(aktion), `« ${aktion} » agit sans laisser de trace`).toMatch(new RegExp(`await spur\\("${aktion}"`));
      expect(SRV, `« ${aktion} » ne pose pas le bon verbe`).toMatch(new RegExp(`${aktion}: "${verb}`));
    }
    expect(SRV, "la trace se range dans le domaine des accès").toContain('domaene: "zugaenge"');
  });

  it("④ les DEUX écrans passent par la même porte — et la porte trace", () => {
    const bloc = (name) => {
      const von = APP.indexOf(`const ${name}=async`);
      expect(von, `${name} existe`).toBeGreaterThan(0);
      return APP.slice(von, APP.indexOf("\n  const ", von + 10));
    };
    for (const name of ["inviteRole", "inviteMA", "reinviteMA", "alleEinladen"]) {
      const h = bloc(name);
      expect(h, `« ${name} » passe par admin-accounts`).toMatch(/action:"(?:in|rein)vite"/);
      expect(h, `« ${name} » : plus de trace client en double`).not.toMatch(/logEreignis\(\{domaene:"zugaenge"/);
    }
    expect(zweig("reinvite")).toMatch(/await spur\("reinvite"/);
    // La série « Alle einladen » se dit au Verlauf, comme la trace client le disait.
    expect(bloc("alleEinladen")).toMatch(/sammel:true/);
    expect(zweig("invite")).toMatch(/body\.sammel === true/);
    expect(zweig("reinvite")).toMatch(/body\.sammel === true/);
    const rufe = [...APP.matchAll(/action:"(?:in|rein)vite"/g)].length;
    expect(rufe, "cinq appels pour quatre gestes — le groupé en porte deux").toBe(5);
    expect([...APP.matchAll(/action:"delete",userId/g)].length, "les deux écrans suppriment").toBe(2);
  });

  it("⑤ le mot de passe temporaire n'entre JAMAIS au Verlauf", () => {
    const appels = [...zweig("resetPassword").matchAll(/await spur\("resetPassword"[^\n]*/g)].map((m) => m[0]);
    expect(appels.length).toBe(2);
    for (const a of appels) expect(a, "on trace le geste, jamais le secret").not.toMatch(/\btemp\b|\bnewPassword\b/);
  });

  it("⑥ un changement de rôles dit l'AVANT et l'APRÈS", () => {
    const z = zweig("setDroles");
    // la valeur d'avant est lue AVANT l'écriture : après, l'état est perdu
    expect(z.indexOf("vorZiel"), "l'ancien état se capture avant l'écriture").toBeGreaterThan(-1);
    expect(z.indexOf("vorZiel")).toBeLessThan(z.indexOf('await spur("setDroles"'));
    expect(z).toMatch(/vorZiel\.drole, uniq/);
  });
});
