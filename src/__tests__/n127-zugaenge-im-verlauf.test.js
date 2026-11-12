// ============================================================
//  13.08 · DÉFAUT n°127 — LES ACTES SUR LES COMPTES NE LAISSAIENT AUCUNE
//  TRACE.
//
//  S-139 : « un compte est désactivé → il ne peut plus rien, ET ON SAIT
//  QUAND. »
//
//  Joué en production sur un compte RÉEL (`asaphnana@yahoo.fr`, autorisé
//  nommément par le propriétaire), puis rétabli aussitôt :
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
// 04.11.2026 · AUD-D01-G1-009 — LA TRACE EST DEVENUE SERVEUR. Le navigateur
// écrivait la sienne, le serveur (admin-accounts → verlauf_anhaengen) aussi :
// chaque geste apparaissait 2× au Verlauf, et un appel direct à l'API n'en
// laissait aucune. Le FAIT gardé par ce banc ne bouge pas (chaque acte lourd
// laisse sa trace, après l'acceptation, sans le secret) ; il se lit
// désormais là où la trace est écrite.
const SRV = readFileSync(new URL("../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
const zweig = (action) => {
  const i = SRV.indexOf(`if (action === "${action}")`);
  return i < 0 ? "" : SRV.slice(i, SRV.indexOf("\n    if (action === ", i + 10));
};
const ohneClientSpur = (b) => {
  expect(b, "la trace client en double est retirée").not.toMatch(/logEreignis\(\{domaene:"zugaenge"/);
  expect(b).toContain("AUD-D01-G1-009");
};
const bloc = (nom, n = 900) => {
  const i = APP.indexOf(`const ${nom}=async`);
  return i < 0 ? "" : APP.slice(i, i + n);
};

describe("n°127 · les actes sur les comptes passent par le Verlauf", () => {
  it("① désactiver un accès laisse une trace", () => {
    const b = bloc("toggleActive");
    expect(b).toMatch(/callAdmin\(\{action:"setActive"/);
    ohneClientSpur(b);
    expect(zweig("setActive"), "le geste le plus lourd de l'app").toMatch(/await spur\("setActive"/);
    expect(SRV).toMatch(/action === "setActive" && nachher === "inaktiv"\) aktion = "zugang_deaktiviert"/);
  });

  it("② …et réactiver aussi — les deux sens comptent", () => {
    expect(SRV).toMatch(/setActive: "zugang_aktiviert"/);
    expect(zweig("setActive")).toMatch(/aktiv \? "aktiv" : "inaktiv"/);
  });

  it("③ supprimer un accès laisse une trace", () => {
    const b = bloc("deleteAcc");
    expect(b).toMatch(/callAdmin\(\{action:"delete"/);
    ohneClientSpur(b);
    expect(zweig("delete")).toMatch(/await spur\("delete"/);
    expect(SRV).toMatch(/delete: "zugang_geloescht"/);
  });

  it("④ réinitialiser un mot de passe laisse une trace", () => {
    ohneClientSpur(bloc("resetPw", 1400));
    expect(SRV).toMatch(/resetPassword: "passwort_zurueckgesetzt"/);
    expect([...zweig("resetPassword").matchAll(/await spur\("resetPassword"/g)].length, "les deux chemins").toBe(2);
  });

  it("⑤ MAIS LE MOT DE PASSE N'Y ENTRE JAMAIS", () => {
    // On isole les APPELS de trace du serveur : `newPassword` vit légitimement
    // dans l'appel Auth juste au-dessus.
    const appels = [...zweig("resetPassword").matchAll(/await spur\("resetPassword"[^\n]*/g)].map((m) => m[0]);
    expect(appels.length, "l'appel doit exister").toBe(2);
    for (const a of appels) expect(a, "on trace le geste, pas le secret").not.toMatch(/\bnewPassword\b|\btemp\b/);
  });

  it("⑥ la trace NOMME la personne concernée", () => {
    expect(zweig("setActive"), "setActive").toMatch(/email: vorKonto\?\.email/);
    expect(zweig("delete"), "delete").toMatch(/email: weg/);
    expect(SRV).toMatch(/ref: JSON\.stringify\(\{ userId \}\)/);
  });

  it("⑦ la trace ne part QU'APRÈS que le serveur a accepté", () => {
    // Journaliser avant l'écriture écrirait un acte qui n'a peut-être pas eu
    // lieu — c'est la faute du n°119 (« l'effet partait avant la décision »).
    const b = zweig("setActive");
    expect(b.indexOf(".update({ aktiv"), "l'écriture doit précéder la trace")
      .toBeLessThan(b.indexOf('await spur("setActive"'));
    expect(b.indexOf("if (error) return"), "un refus ne trace rien").toBeLessThan(b.indexOf('await spur("setActive"'));
  });

  it("⑧ et l'écran le dit — un acte muet ne se vérifie pas", () => {
    expect(bloc("toggleActive")).toMatch(/toast&&toast\(/);
  });
});
