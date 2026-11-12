// ============================================================
//  BUGS-947 · L04 · annexe partie B, constat 008 — « Auteur du journal =
//  texte libre » (verlauf.js:319).  >>> REFUS MOTIVE, ET LA MESURE DU MOTIF.
//
//  CE QUE LE CONSTAT DEMANDE : que `logEreignis` cesse d'accepter n'importe
//  quel texte dans la colonne « qui ». Les deux corrections possibles sont
//  l'une et l'autre DEJA TRANCHEES CONTRE, par des bancs scelles hors de mon
//  perimetre, et ce banc-ci mesure les deux decisions pour qu'une inversion
//  future tombe en rouge ICI aussi :
//
//   (a) INVERSER L'ORDRE (l'acteur de session devant le texte de l'appelant)
//       est interdit par src/modules/lohn/__tests__/
//       agenten-nachspiel-lohn-konfig-akteur.test.js ② — « un acteur passe
//       explicitement gagne toujours — c'est lui qui a clique » :
//       session = « le propriétaire », appel = « Anna Weber », attendu
//       « Anna Weber ». Mesure (b) ci-dessous rejoue cette regle sur la
//       porte universelle.
//
//   (b) ELARGIR LE JEU DE MOTS NON-PERSONNES aux libelles de service que la
//       maison passe elle-meme (« Lohnbüro », « P-Verwaltung »,
//       « Fuhrpark-Manager », « Skript ») est interdit par le ③ du meme banc
//       — « hors session ET sans acteur, la PORTE signe encore » — et par
//       agenten-lohnkern-konfig-spur.test.js, qui exige `akteur ===
//       "Lohnbüro"`. Mesure (c).
//
//  ET CE QUE LA LIGNE 319 FAIT DEJA : la garde `akteurPerson` du n°159 refuse
//  un ROLE, un `[object Object]` interpole et un IDENTIFIANT BRUT, et verse le
//  role dans SA colonne. Le « texte libre » qui reste est la decision ② : le
//  reparer est le travail des appelants (chaque repository), nomme a la
//  coordination, pas celui de ce fichier.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, logEreignis, verlaufListe, akteurPerson } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

const eintrag = async (aktion) =>
  (await verlaufListe("app")).find((e) => e.aktion === aktion);

describe("BUGS-947 L04 · 008 · l'auteur du journal, tel que la maison l'a tranche", () => {
  it("① la garde du n°159 est en place : role, objet interpole et identifiant brut ne sont pas des personnes", () => {
    expect(akteurPerson("Einsatzleitung")).toBe(null);
    expect(akteurPerson("Verwaltung")).toBe(null);
    expect(akteurPerson("[object Object]")).toBe(null);
    expect(akteurPerson("p99mdwp")).toBe(null);
    expect(akteurPerson({ name: "Anna Weber" })).toBe("Anna Weber");
  });

  it("② un role passe comme auteur ne s'inscrit pas comme personne : il rejoint sa colonne", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
    await logEreignis({ aktion: "l04_008_rolle", akteur: "Einsatzleitung" });
    const ev = await eintrag("l04_008_rolle");
    expect(ev.akteur).toBe("le propriétaire");
    expect(ev.rolle).toBe("Administrator");
  });

  it("③ REFUS (a) — un acteur nomme par l'appelant gagne sur l'acteur de session : c'est lui qui a clique", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
    await logEreignis({ aktion: "l04_008_person", akteur: "Anna Weber" });
    expect((await eintrag("l04_008_person")).akteur).toBe("Anna Weber");
  });

  it("④ REFUS (b) — hors session, le libelle de la porte signe encore, et ce n'est pas « System »", async () => {
    await logEreignis({ aktion: "l04_008_porte", akteur: "Lohnbüro" });
    expect((await eintrag("l04_008_porte")).akteur).toBe("Lohnbüro");
  });

  it("⑤ sans rien du tout, la colonne « qui » n'invente personne : « System »", async () => {
    await logEreignis({ aktion: "l04_008_rien" });
    const ev = await eintrag("l04_008_rien");
    expect(ev.akteur).toBe("System");
    expect(ev.rolle).toBe(null);
  });
});
