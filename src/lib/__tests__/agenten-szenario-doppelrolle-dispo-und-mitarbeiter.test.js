// ============================================================
//  13.10.2026 · LA DOUBLE CASQUETTE — « Dimitri, Nya, Arthur : Disposition
//  UND Mitarbeiter, un seul compte, un seul monde ».
//
//  CE QUE PROPRIETAIRE A RAPPORTÉ. Une personne qui travaille à la Disposition et
//  sur les chantiers n'a qu'un compte (Auth refuse deux comptes sur un même
//  e-mail, admin-accounts l.287). Ce compte n'avait qu'un monde :
//    · `role=disposition` → la coquille dispo, où sa propre fiche ne se regarde
//      qu'en vue EMPRUNTÉE (`viewAs`, « n'écrit rien ») — ni Schicht à
//      confirmer, ni premier login, ni Verfügbarkeit ;
//    · `role=mitarbeiter` → sa vue salarié, et son profil dispo ignoré.
//
//  CE QUI EST POSÉ. La règle descend dans `lib/profil-laden.js`, lisible sans
//  DOM : `eigeneAkte` (la fiche d'un compte — par `mitarbeiter_id`, sinon par
//  e-mail, UNE copie que `maStartZiel` reprend) et `profilEinstieg` (où entre
//  un compte Disposition : l'écran de choix, un profil, ou SA fiche). App.jsx
//  câble : la tuile sur « Profil wählen », « Profil wechseln » dans les deux
//  sens, et le routeur qui attend les fiches comme le routeur Mitarbeiter.
//
//  LA LIGNE ROUGE : pour un compte SANS fiche, `profilEinstieg` rend mot pour
//  mot l'ancienne règle du 03.09 (« les deux replis master s'en vont »).
//
//  14.10.2026 · URGENCE (Proprietaire) — DEUX PORTES, DEUX MONDES. La fiche ne se
//  choisit plus sur « Profil wählen » ni par « Profil wechseln » : elle
//  s'ouvre par l'onglet « Mitarbeiter » de la porte, et seulement par lui.
//  `profilEinstieg` garde sa règle (ci-dessous, inchangée) ; App.jsx ne lui
//  passe la fiche QUE dans le monde Mitarbeiter, où il ne l'appelle plus —
//  dans la Disposition, `eigeneFiche` vaut `null`. Banc de la porte :
//  agenten-urgence-zwei-welten-an-der-tuer.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { eigeneAkte, profilEinstieg, maStartZiel, EIGENE_AKTE } from "../profil-laden.js";
import { droleListe, istProfil, ansichtenVon, KEIN_PROFIL } from "../roles.js";

// Jamais les 66 fiches réelles : des semis préfixés, comme le terrain.
const FICHES = [
  { id: "p-dk-1", name: "P-DK Dimitri", email: "P-DK-Dimitri@josan-test.invalid " },
  { id: "p-dk-2", name: "P-DK Nya", email: "p-dk-nya@josan-test.invalid" },
  { id: "p-dk-3", name: "   ", email: "p-dk-leer@josan-test.invalid" },   // une fiche sans nom n'est pas une fiche
];

describe("doppelrolle · eigeneAkte — la fiche d'un compte, une seule copie de la correspondance", () => {
  it("① par `mitarbeiter_id` d'abord", () => {
    expect(eigeneAkte({ mitarbeiterId: "p-dk-2", email: "autre@x.invalid", mitarbeiter: FICHES }))
      .toEqual({ id: "p-dk-2", name: "P-DK Nya" });
  });
  it("② sinon par e-mail, casse et espaces indifférentes", () => {
    expect(eigeneAkte({ email: "p-dk-dimitri@JOSAN-test.invalid", mitarbeiter: FICHES }))
      .toEqual({ id: "p-dk-1", name: "P-DK Dimitri" });
  });
  it("③ `null` tant que les fiches ne sont pas là — et « aucune » quand elles le sont", () => {
    expect(eigeneAkte({ mitarbeiterId: "p-dk-1", mitarbeiter: null })).toBeNull();
    expect(eigeneAkte({ mitarbeiterId: "p-dk-9", email: "nix@x.invalid", mitarbeiter: FICHES })).toBeNull();
    expect(eigeneAkte({ mitarbeiter: FICHES })).toBeNull();                 // ni id ni e-mail : rien n'est inventé
  });
  it("④ une fiche sans nom n'est pas une identité", () => {
    expect(eigeneAkte({ mitarbeiterId: "p-dk-3", mitarbeiter: FICHES })).toBeNull();
  });
  it("⑤ `maStartZiel` (S26) dit encore la même chose, par la même copie", () => {
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "p-dk-1", mitarbeiter: FICHES })).toEqual({ ziel: "ma", name: "P-DK Dimitri" });
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "w3a8s42", mitarbeiter: FICHES })).toEqual({ ziel: "keine_akte", name: null });
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "p-dk-1", mitarbeiter: null }).ziel).toBe("warten");
    expect(maStartZiel({ role: "disposition", mitarbeiterId: "p-dk-1", mitarbeiter: FICHES }).ziel).toBe("rolle_unbekannt");
  });
});

const AKTE = { id: "p-dk-1", name: "P-DK Dimitri" };

describe("doppelrolle · profilEinstieg — où entre un compte Disposition", () => {
  it("① LA LIGNE ROUGE : sans fiche, l'ancienne règle, mot pour mot", () => {
    // un profil : lui
    expect(profilEinstieg({ droleList: ["einsatzleiter"], kontoDrole: "einsatzleiter", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "dispo", drole: "einsatzleiter" });
    // `account.drole` hors liste : le premier de la liste
    expect(profilEinstieg({ droleList: ["lohn"], kontoDrole: "master", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "dispo", drole: "lohn" });
    // plusieurs : l'écran de choix…
    expect(profilEinstieg({ droleList: ["chefin", "lohn"], kontoDrole: "chefin", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "wahl" });
    // …sauf choix mémorisé valable
    expect(profilEinstieg({ droleList: ["chefin", "lohn"], gemerkt: "lohn", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "dispo", drole: "lohn" });
    // choix mémorisé périmé : comme s'il n'y en avait pas
    expect(profilEinstieg({ droleList: ["chefin", "lohn"], gemerkt: "master", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "wahl" });
    // aucun profil connu : KEIN_PROFIL, 0 vue — jamais master (03.09)
    const r = profilEinstieg({ droleList: droleListe({ role: "disposition", drole: "controlling" }), kontoDrole: "controlling", keinProfil: KEIN_PROFIL });
    expect(r).toEqual({ ziel: "dispo", drole: KEIN_PROFIL });
    expect(istProfil(r.drole)).toBe(false);
    expect(ansichtenVon(r.drole)).toEqual([]);
  });

  it("② LE CAS DE DIMITRI : un profil + une fiche = deux mondes → l'écran de choix", () => {
    expect(profilEinstieg({ droleList: ["einsatzleiter"], akte: AKTE, kontoDrole: "einsatzleiter", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "wahl" });
  });

  it("③ la fiche choisie et mémorisée : sa vue salarié, par son nom", () => {
    expect(profilEinstieg({ droleList: ["einsatzleiter"], akte: AKTE, gemerkt: EIGENE_AKTE, keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "ma", name: "P-DK Dimitri" });
  });

  it("④ le choix mémorisé « ma fiche » dont la fiche a disparu ne vaut plus rien : la règle ordinaire", () => {
    expect(profilEinstieg({ droleList: ["einsatzleiter"], akte: null, gemerkt: EIGENE_AKTE, kontoDrole: "einsatzleiter", keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "dispo", drole: "einsatzleiter" });
  });

  it("⑤ UN REPLI DE MOINS : aucun profil reconnu mais une fiche → sa vue salarié, jamais la coquille vide", () => {
    expect(profilEinstieg({ droleList: [KEIN_PROFIL], akte: AKTE, kontoDrole: null, keinProfil: KEIN_PROFIL }))
      .toEqual({ ziel: "ma", name: "P-DK Dimitri" });
  });

  it("⑥ `EIGENE_AKTE` n'est pas un métier : ni dans la matrice, ni une vue", () => {
    expect(istProfil(EIGENE_AKTE)).toBe(false);
    expect(ansichtenVon(EIGENE_AKTE)).toEqual([]);
    expect(droleListe({ role: "disposition", drole: EIGENE_AKTE })).toEqual([KEIN_PROFIL]);
  });
});

describe("doppelrolle · App.jsx est câblé sur la règle, pas sur une copie", () => {
  const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
  it("① le routeur Disposition attend les fiches et passe par `profilEinstieg`", () => {
    // 7ce792859cb (C2-EINSTELLEN K3) : l'entrée se décide sur les profils du compte lui-même, sans la Vertretung du jour.
    expect(APP).toContain("if(!data)return;\n      const ein=profilEinstieg({droleList:droleListEigen,akte:eigeneFiche,gemerkt:rem,kontoDrole:account.drole,keinProfil:KEIN_PROFIL});");
    expect(APP).toContain('if(ein.ziel==="ma"){setViewAsMa(null);setSession({role:"ma",name:ein.name,maId:(eigeneFiche&&eigeneFiche.id)||null});setScreen("ma");');
  });
  it("② la validation du choix dispo (chooseDrole) n'a pas bougé d'un octet", () => {
    expect(APP).toContain("const chooseDrole=(d)=>{if(!droleList.includes(d))return;");
  });
  it("③ 14.10 — la tuile et « Profil wechseln » ne passent plus d'un monde à l'autre", () => {
    // La fiche n'existe que dans le monde « Mitarbeiter » : dans la
    // Disposition, `eigeneFiche` est nulle — ni tuile, ni retour vers elle.
    expect(APP).toContain("const eigeneFiche=kontoWelt===WELT_MA?akteDesKontos:null;");
    expect(APP).toContain("eigeneAkte={eigeneFiche} onPickAkte={chooseEigeneAkte}");
    expect(APP).toContain('onProfilwahl={(droleList.length>1||eigeneFiche)?zurProfilwahl:null}');
    // La vue salarié n'offre plus « Profil wechseln » vers la Disposition.
    expect(APP).not.toContain('onProfilwahl={(account&&account.role==="disposition"&&eigeneFiche)?zurProfilwahl:null}');
    expect(APP).toMatch(/screen==="ma"&&data&&<MA \{\.\.\.shared\}(?:(?!\/>\})[\s\S]){0,600}?onProfilwahl=\{null/);   // 10.12 : 00452f902d (konto-fix 1208 G2) allonge `name=` (nom actuel de la fiche) — même montage (pas de `/>}` entre les deux), même fait
    expect(APP).toContain('data-anker="ma-profilwahl"');
  });
  it("④ sa vue salarié s'ouvre en ÉCRITURE : jamais par `viewAsMa`, qui n'écrit rien", () => {
    expect(APP).toContain('setViewAsMa(null);setSession({role:"ma",name:eigeneFiche.name,maId:eigeneFiche.id||null});setScreen("ma");');
    expect(APP).not.toMatch(/chooseEigeneAkte=\(\)=>\{[^}]*setViewAsMa\(eigeneFiche/);
  });
});
