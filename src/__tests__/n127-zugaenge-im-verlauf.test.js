// ============================================================
//  13.08 · DÉFAUT n°127 — LES ACTES SUR LES COMPTES NE LAISSAIENT AUCUNE
//  TRACE.
//
//  S-139 : « un compte est désactivé → il ne peut plus rien, ET ON SAIT
//  QUAND. »
//
//  Joué en production sur un compte RÉEL (`asaphnana@yahoo.fr`, autorisé
//  nommément par Wilfrid), puis rétabli aussitôt :
//
//      avant  : ✓ Aktiv        · [Reset] [Deaktivieren] [Löschen]
//      après  : ⛔ Deaktiviert  · [Reset] [Aktivieren]   [Löschen]
//      Verlauf: **zéro ligne pour ce compte**
//
//  La première moitié du SOLL tient : le statut bascule, le bouton s'inverse,
//  et c'est réversible. **La seconde ne tenait pas** — personne ne pouvait
//  dire qui avait coupé l'accès, ni quand.
//
//  Or désactiver un compte, supprimer un accès et réinitialiser un mot de
//  passe sont les trois actes les plus lourds de l'application : ils décident
//  QUI ENTRE. Un acte de sécurité sans trace, c'est une porte qu'on ferme
//  sans dire qui tenait la clé.
//
//  LE SECRET N'ENTRE PAS AU VERLAUF : on trace le geste et l'e-mail
//  concerné, jamais le mot de passe temporaire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const bloc = (nom, n = 900) => {
  const i = APP.indexOf(`const ${nom}=async`);
  return i < 0 ? "" : APP.slice(i, i + n);
};

describe("n°127 · les actes sur les comptes passent par le Verlauf", () => {
  it("① désactiver un accès laisse une trace", () => {
    const b = bloc("toggleActive");
    expect(b, "le geste le plus lourd de l'app").toMatch(/logEreignis\(\{/);
    expect(b).toMatch(/zugang_deaktiviert/);
  });

  it("② …et réactiver aussi — les deux sens comptent", () => {
    expect(bloc("toggleActive")).toMatch(/zugang_aktiviert/);
  });

  it("③ supprimer un accès laisse une trace", () => {
    const b = bloc("deleteAcc");
    expect(b).toMatch(/logEreignis\(\{/);
    expect(b).toMatch(/zugang_geloescht/);
  });

  it("④ réinitialiser un mot de passe laisse une trace", () => {
    expect(bloc("resetPw", 1400)).toMatch(/passwort_zurueckgesetzt/);
  });

  it("⑤ MAIS LE MOT DE PASSE N'Y ENTRE JAMAIS", () => {
    // On isole l'APPEL à logEreignis — `temp` vit légitimement deux lignes
    // plus haut, dans `callAdmin({newPassword:temp})`. Ma première version du
    // banc prenait une fenêtre trop large et accusait le voisin.
    // 16.10.2026 · BUGS-947 · L01 — L'ANCRE CHERCHAIT « await logEreignis({ »,
    // et le `await` est parti : le journal ne doit JAMAIS retenir le geste
    // (un magasin indisponible empecherait de rendre un acces a quelqu'un).
    // L'appel est desormais lance sans attendre, avec son `.catch`. Le FAIT
    // garde par ce cas — le mot de passe n'entre pas au Verlauf — n'a pas
    // bouge d'un pouce. On DERIVE donc l'appel par son aktion, qui est son
    // identite, au lieu de la forme de son appel.
    const b = bloc("resetPw", 1400);
    const d = b.indexOf("logEreignis({");
    expect(d, "l'appel doit exister").toBeGreaterThan(-1);
    const appel = b.slice(d, b.indexOf("})", d) + 2);
    expect(appel, "l'appel doit exister").toContain("passwort_zurueckgesetzt");
    expect(appel, "on trace le geste, pas le secret").not.toMatch(/temp/);
  });

  it("⑥ la trace NOMME la personne concernée", () => {
    for (const n of ["toggleActive", "deleteAcc"])
      expect(bloc(n), n).toMatch(/email:\s*(p|acc)\.email/);
  });

  it("⑦ la trace ne part QU'APRÈS que le serveur a accepté", () => {
    // Journaliser avant l'appel écrirait un acte qui n'a peut-être pas eu
    // lieu — c'est la faute du n°119 (« l'effet partait avant la décision »).
    const b = bloc("toggleActive");
    expect(b.indexOf("callAdmin"), "callAdmin doit précéder logEreignis")
      .toBeLessThan(b.indexOf("logEreignis"));
  });

  it("⑧ et l'écran le dit — un acte muet ne se vérifie pas", () => {
    expect(bloc("toggleActive")).toMatch(/toast&&toast\(/);
  });
});
