// ============================================================
//  AGENT PLAN (R8) — LE BEFUND ET L'IDENTIFIANT PERDU EN ROUTE.
//
//  CE QUI A FAIT NAITRE CE BANC. `expiredCerts` porte au-dessus d'elle un
//  commentaire de production (logic.js:585-600) : les certificats des fiches
//  RECENTES sont clees par IDENTIFIANT, pas par slug de nom, « et c'est le
//  format de toute fiche creee desormais ». D'ou sa signature a quatre
//  arguments, `maId` en dernier — « l'identifiant D'ABORD, le slug ensuite ».
//
//  CE QUI EST MESURE. On appelle la meme fonction de production DEUX fois :
//  directement avec l'identifiant (ce que la doctrine promet), puis a travers
//  `befund` (ce que l'ecran du plan appelle reellement). On compare les deux.
//  Aucune attente ecrite a la main : le premier appel FABRIQUE la reference.
//
//  LE CODE FAUTIF, logic.js:706 :
//      expiredCerts(k.qualis, wer, e.datum, zellenMaId(e) || (e && e.maId) || "")
//  `zellenMaId` est declaree `(sd, zelle) => ...` (logic.js:221). Elle est
//  appelee ici avec UN SEUL argument : l'ENTWURF part en place des
//  Stammdaten, et la cellule est `undefined`. `personDerZelle(sd, undefined)`
//  rend la cellule vide, donc `zellenMaId(e)` rend "" — TOUJOURS. L'entwurf
//  ne porte pas non plus de `maId`. La cellule du poste (`p.zelle`), qui
//  porte l'identifiant, n'est jamais consultee.
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, expiredCerts, planungsKontext, HINWEIS, EBENE } from "../logic.js";

const SD = { mitarbeiter: [{ id: "7f3a91", name: "Anna Müller", start: "20095 Hamburg" }] };
// Un certificat cle par IDENTIFIANT — le format des fiches recentes.
const QUALIS = [{ maId: "7f3a91", name: "SKT-Schein", ablauf: "2025-12-31" }];
const DATUM = "2026-05-05";

const ZELLE = { gemeldet: "Anna Müller", maId: "7f3a91", abgerechnet: "", abMaId: "", funktion: "100 SI", auto: "" };

const KTX = planungsKontext({ stammdaten: SD, qualis: QUALIS });
const ENTWURF = {
  datum: DATUM, tag: 1, baustelle: "P-Baustelle",
  posten: [{ zelle: ZELLE, funktion: "100 SI" }],
};

describe("PLAN · le certificat expire et l'identifiant de la cellule", () => {
  it("SAIN — la brique elle-meme sait lire un certificat cle par identifiant", () => {
    const trouve = expiredCerts(QUALIS, "Anna Müller", DATUM, "7f3a91");
    expect(trouve).toEqual(["SKT-Schein"]);
  });

  it("SAIN — sans identifiant, la brique ne trouve rien (c'est sa regle, pas un accident)", () => {
    expect(expiredCerts(QUALIS, "Anna Müller", DATUM, "")).toEqual([]);
  });

  it("SAIN — le Befund rend bien une personne resolue, sans Datenlage sur son identite", () => {
    const b = befund(KTX, ENTWURF);
    expect(b.d.map((x) => x.code)).not.toContain(HINWEIS.PERSON_UNKLAR);
  });

  // ---- LE DEFAUT ------------------------------------------------------
  it.fails("DEFAUT — le tiroir du plan ne montre jamais le certificat expire d'une fiche recente", () => {
    const reference = expiredCerts(QUALIS, "Anna Müller", DATUM, ZELLE.maId);
    const b = befund(KTX, ENTWURF);
    const vus = b.b.filter((x) => x.code === HINWEIS.ZERTIFIKAT).map((x) => x.text);
    // Ce que la brique sait dire, le Befund doit le dire.
    expect(vus).toEqual(reference);
  });

  it.fails("DEFAUT — la couche B du Befund est vide alors que le Schein est perime depuis cinq mois", () => {
    const b = befund(KTX, ENTWURF);
    expect(b.b.some((x) => x.ebene === EBENE.B && x.code === HINWEIS.ZERTIFIKAT)).toBe(true);
  });

  it("SAIN — quand le certificat est cle par le SLUG du nom, le Befund le voit (l'ancien format marche)", () => {
    const ktx = planungsKontext({ stammdaten: SD, qualis: [{ maId: "anna-mueller", name: "Alt-Schein", ablauf: "2025-12-31" }] });
    const b = befund(ktx, ENTWURF);
    // On ne suppose pas le slug : on mesure que l'ancien chemin, lui, vit.
    const parBrique = expiredCerts(ktx.qualis, "Anna Müller", DATUM, "");
    const parBefund = b.b.filter((x) => x.code === HINWEIS.ZERTIFIKAT).map((x) => x.text);
    expect(parBefund).toEqual(parBrique);
  });
});
