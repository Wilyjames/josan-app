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
//  LE CODE FAUTIF, TEL QU'IL ETAIT (logic.js, l'appel a `expiredCerts` dans
//  `befund`) :
//      expiredCerts(k.qualis, wer, e.datum, zellenMaId(e) || (e && e.maId) || "")
//  `zellenMaId` est declaree `(sd, zelle) => ...` (logic.js:221). Elle etait
//  appelee la avec UN SEUL argument : l'ENTWURF partait en place des
//  Stammdaten, et la cellule etait `undefined`. `personDerZelle(sd, undefined)`
//  rend la cellule vide, donc `zellenMaId(e)` rendait "" — TOUJOURS. L'entwurf
//  ne porte pas non plus de `maId`. La cellule du poste (`p.zelle`), qui porte
//  l'identifiant, n'etait jamais consultee.
//
//  CHIFFRES DE LA MESURE (03.09.2026) :
//      expiredCerts(QUALIS, "Anna Müller", "2026-05-05", "7f3a91") -> ["SKT-Schein"]
//      befund(...).b filtre sur ZERTIFIKAT                          -> []   (avant)
//                                                                   -> ["SKT-Schein"] (apres)
//
//  REPARE le 03.09.2026 : `befund` passe desormais l'identifiant de la
//  personne QU'IL VIENT DE RESOUDRE (`ma.id`, U0.1) au lieu de rappeler
//  `zellenMaId` sur le mauvais objet. Les deux preuves ci-dessous sont
//  retournees ; le chemin historique par slug du nom est epingle a part et
//  garde, lui aussi, un test qui MORD (il n'etait pas mordant avant : le
//  certificat y etait cle « anna-mueller » quand slug("Anna Müller") rend
//  « anna-muller », donc les deux cotes de l'egalite etaient vides).
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, expiredCerts, planungsKontext, HINWEIS, EBENE } from "../logic.js";
import { slug } from "../../../lib/format.js";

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

  // ---- LA PREUVE RETOURNEE ---------------------------------------------
  it("REPARE — le tiroir du plan montre le certificat expire d'une fiche recente", () => {
    const reference = expiredCerts(QUALIS, "Anna Müller", DATUM, ZELLE.maId);
    const b = befund(KTX, ENTWURF);
    const vus = b.b.filter((x) => x.code === HINWEIS.ZERTIFIKAT).map((x) => x.text);
    // Ce que la brique sait dire, le Befund le dit.
    expect(reference).toEqual(["SKT-Schein"]);   // la reference n'est pas vide
    expect(vus).toEqual(reference);
  });

  it("REPARE — la couche B porte le Schein perime depuis cinq mois", () => {
    const b = befund(KTX, ENTWURF);
    expect(b.b.some((x) => x.ebene === EBENE.B && x.code === HINWEIS.ZERTIFIKAT)).toBe(true);
  });

  // Le certificat AVERTIT, il ne bloque jamais (doctrine E1 · U1.1) : la
  // reparation ne doit pas avoir fait tomber le Schein dans la couche A.
  it("SAIN — le Schein perime avertit, il ne bloque pas", () => {
    const b = befund(KTX, ENTWURF);
    expect(b.a.some((x) => x.code === HINWEIS.ZERTIFIKAT)).toBe(false);
    expect(b.erlaubt).toBe(true);
  });

  it("SAIN — quand le certificat est cle par le SLUG du nom, le Befund le voit (l'ancien format marche)", () => {
    // On ne SUPPOSE pas le slug, on le demande a la brique qui le fabrique :
    // ecrire « anna-mueller » a la main rendait ce test muet des deux cotes.
    const ktx = planungsKontext({
      stammdaten: SD,
      qualis: [{ maId: slug("Anna Müller"), name: "Alt-Schein", ablauf: "2025-12-31" }],
    });
    const b = befund(ktx, ENTWURF);
    const parBrique = expiredCerts(ktx.qualis, "Anna Müller", DATUM, "");
    const parBefund = b.b.filter((x) => x.code === HINWEIS.ZERTIFIKAT).map((x) => x.text);
    expect(parBrique).toEqual(["Alt-Schein"]);   // le test MORD des deux cotes
    expect(parBefund).toEqual(parBrique);
  });

  // Garde-fou de la reparation : l'identifiant passe est celui de la PERSONNE
  // resolue, pas une chaine ramassee au hasard. Le Schein d'un AUTRE
  // identifiant ne doit jamais atterrir sur Anna.
  it("SAIN — un Schein porte par un autre identifiant ne remonte pas sur elle", () => {
    const ktx = planungsKontext({
      stammdaten: SD,
      qualis: [{ maId: "b41c02", name: "Fremd-Schein", ablauf: "2025-12-31" }],
    });
    const b = befund(ktx, ENTWURF);
    expect(b.b.filter((x) => x.code === HINWEIS.ZERTIFIKAT)).toEqual([]);
  });
});
