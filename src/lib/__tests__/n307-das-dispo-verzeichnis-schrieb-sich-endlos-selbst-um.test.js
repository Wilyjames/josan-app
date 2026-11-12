// ============================================================
//  n°307 — L'ANNUAIRE DISPO SE RÉ-ÉCRIVAIT SANS FIN, SANS UN SEUL GESTE
//  HUMAIN, DÈS QUE DEUX SESSIONS DU MÊME ACCÈS PORTAIENT DEUX PROFILS.
//
//  LA MESURE D'AVANT, EN PRODUCTION (21.08.2026, chunk `index-BnxFKHir.js`,
//  accès `wilfried_r@yahoo.fr`) :
//
//   · UNE session — la promesse du code (« N'écrit que si absent / rôle
//     changé ») était TENUE : `Profil wechseln` → même profil, aller-retour
//     dans une Mitarbeiter-Ansicht (montage/démontage complet de l'écran
//     Disposition) = ZÉRO `PATCH` sur `state:dispoprofiles` ;
//   · UNE session, vrai changement de profil = EXACTEMENT une écriture
//     (`3472 → 3473` Administrator→Geschäftsführung, `3473 → 3474` retour) ;
//   · DEUX sessions du même accès, l'une Administrator, l'autre
//     Geschäftsführung, PERSONNE NE TOUCHE À RIEN : écriture après écriture,
//     `3474 · 3476 · 3478` d'un côté, `3475 · 3477 · 3479 · 3481` de l'autre
//     — un pas chacun par tour, indéfiniment, jusqu'à ce qu'un onglet parte.
//     Dix versions brûlées en deux minutes pour un contenu qui, à la fin,
//     est REVENU AU MÊME OCTET PRÈS.
//
//  LA CAUSE — famille (ii), un fait rangé là où il n'est pas vrai : le drole
//  est un fait de SESSION (le profil que CE navigateur affiche), et
//  l'annuaire n'a qu'UNE case par E-MAIL. Chaque session lisait donc la case
//  de l'autre comme « le rôle a changé » et la corrigeait ; le balayage des
//  15 s rendait la correction perpétuelle. Le Showroom, lui, adresse ses
//  messages à une FONCTION (`roster.filter(p => p.drole === r)`) : la
//  fonction de cette personne clignotait au même rythme.
//
//  LE SOLL NE VIENT PAS DU CODE CORRIGÉ. Il vient de la phrase que le code
//  promettait déjà, mot pour mot, avant le défaut : « N'écrit que si absent
//  / rôle changé » — plus la lecture honnête de « rôle changé », qui ne peut
//  désigner que le rôle changé PAR CETTE SESSION. Aucune règle de métier
//  n'est inventée ici : la valeur finale reste celle que le code visait
//  déjà — le dernier profil ÉTABLI — sans le bruit.
//
//  TROIS ÉTAGES :
//   UNIT   — la règle par la surface exportée de `lib/roles.js`.
//   SOURCE — le dépôt n'a NI jsdom NI testing-library : un effet React ne se
//            rend pas au banc. Le branchement est donc prouvé sur la source,
//            comme n°297, n°301, n°302, n°303 et n°304 — et le banc EXIGE
//            que la mémoire vive AU-DESSUS de l'écran Disposition, sinon
//            elle mourrait à chaque démontage et la boucle reviendrait.
//   KETTE  — les VRAIS modules voisins, dans les DEUX sens :
//            · AMONT `lib/roles.js` (la décision) → `lib/storage.js` (le
//              VRAI magasin, seul le KV est simulé) : la boucle des deux
//              sessions y est rejouée, et la règle d'AVANT y est rejouée
//              aussi — c'est le ROUGE-AVANT, mesuré et non raconté ;
//            · AVAL  `lib/storage.js` → `lib/backup.js` (le VRAI Werksreset,
//              qui garde l'annuaire) → `lib/roles.js` (les VRAIS lecteurs
//              `dispoName` / `dispoVorname`) : les noms du Showroom
//              survivent à la boucle ET à la remise à zéro.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM, sSet, sGet } from "../storage.js";
import { dispoEintragFaellig, dispoName, dispoVorname } from "../roles.js";
import { dashboardsZuruecksetzen } from "../backup.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

// L'annuaire tel qu'il est en production le 21.08 (extrait fidèle : le compte
// qui a deux sessions, et un collègue qui porte un NOM — c'est lui qui prouve
// que la correction n'efface rien).
const MICH = "wilfried_r@yahoo.fr";
const KOLLEGE = "asaphnana@yahoo.fr";
const ANNUAIRE = {
  [MICH]: { email: MICH, drole: "master", name: "", tel: "", geburtstag: "" },
  [KOLLEGE]: { email: KOLLEGE, drole: "lnb", name: "Asaph Nana", tel: "", geburtstag: "" },
};

// ------------------------------------------------------------
//  UNIT — la règle, par la surface exportée.
// ------------------------------------------------------------
describe("n°307 UNIT — dispoEintragFaellig", () => {
  it("sans e-mail : aucune écriture, et rien à écrire", () => {
    const e = dispoEintragFaellig({ email: "", drole: "master", dispoProfiles: ANNUAIRE, zuletzt: null });
    expect(e.schreiben).toBe(false);
    expect(e.eintrag).toBeNull();
  });

  it("fiche ABSENTE : on inscrit — c'est la raison d'être de l'auto-inscription", () => {
    const e = dispoEintragFaellig({ email: "neu@josan.de", drole: "fuhrpark", dispoProfiles: ANNUAIRE, zuletzt: null });
    expect(e.schreiben).toBe(true);
    expect(e.grund).toBe("neu");
    expect(e.schluessel).toBe("neu@josan.de");
    expect(e.eintrag).toEqual({ email: "neu@josan.de", drole: "fuhrpark" });
  });

  it("la clé est l'e-mail en minuscules, la fiche garde l'e-mail TEL QU'ÉCRIT", () => {
    const e = dispoEintragFaellig({ email: "  Neu@Josan.DE ", drole: "lohn", dispoProfiles: {}, zuletzt: null });
    expect(e.schluessel).toBe("neu@josan.de");
    expect(e.eintrag.email).toBe("  Neu@Josan.DE ");
  });

  it("fiche présente au MÊME drole : aucune écriture (la promesse d'origine)", () => {
    const e = dispoEintragFaellig({ email: MICH, drole: "master", dispoProfiles: ANNUAIRE, zuletzt: null });
    expect(e.schreiben).toBe(false);
  });

  it("vrai changement de profil DANS CETTE SESSION : une écriture, et une seule raison", () => {
    const e = dispoEintragFaellig({ email: MICH, drole: "chefin", dispoProfiles: ANNUAIRE, zuletzt: null });
    expect(e.schreiben).toBe(true);
    expect(e.grund).toBe("rollenwechsel");
    expect(e.eintrag.drole).toBe("chefin");
  });

  it("LA CLAUSE DU n°307 : ce que cette session a déjà inscrit, elle ne le ré-inscrit pas", () => {
    // L'annuaire porte « chefin » — écrit par l'AUTRE onglet du même accès.
    // Cette session-ci affiche « master » et l'a déjà inscrit : elle se tait.
    const annuaireFremd = { ...ANNUAIRE, [MICH]: { ...ANNUAIRE[MICH], drole: "chefin" } };
    const e = dispoEintragFaellig({ email: MICH, drole: "master", dispoProfiles: annuaireFremd, zuletzt: "master" });
    expect(e.schreiben).toBe(false);
    expect(e.grund).toBe("fremde_sitzung");
  });

  it("l'ABSENCE passe avant tout : une inscription refusée se rattrape à la session suivante (R3.4 : pas à chaque vue)", () => {
    const e = dispoEintragFaellig({ email: "neu@josan.de", drole: "fuhrpark", dispoProfiles: ANNUAIRE, zuletzt: "fuhrpark" });
    expect(e.schreiben).toBe(false);
    expect(e.grund).toBe("versucht");
    const n = dispoEintragFaellig({ email: "neu@josan.de", drole: "fuhrpark", dispoProfiles: ANNUAIRE, zuletzt: null });
    expect(n.schreiben).toBe(true);
    expect(n.grund).toBe("neu");
    const w = dispoEintragFaellig({ email: "neu@josan.de", drole: "fuhrpark", dispoProfiles: ANNUAIRE, zuletzt: "lohn" });
    expect(w.schreiben).toBe(true);
  });

  it("la fiche n'efface RIEN de ce qui s'y trouvait : nom, téléphone, anniversaire", () => {
    const annuaire = { [MICH]: { email: MICH, drole: "master", name: "le propriétaire", tel: "0176", geburtstag: "1980-01-02" } };
    const e = dispoEintragFaellig({ email: MICH, drole: "chefin", dispoProfiles: annuaire, zuletzt: null });
    expect(e.schreiben).toBe(true);
    expect(e.eintrag).toEqual({ email: MICH, drole: "chefin", name: "le propriétaire", tel: "0176", geburtstag: "1980-01-02" });
  });
});

// ------------------------------------------------------------
//  SOURCE — le branchement, là où l'effet vit.
// ------------------------------------------------------------
describe("n°307 SOURCE — l'effet d'auto-inscription est branché sur la règle", () => {
  it("l'effet appelle la règle et ne recopie plus la comparaison en dur", () => {
    expect(APP).toMatch(/dispoEintragFaellig\(\{\s*email:props\.account\.email,\s*drole,/);
    // Le littéral d'avant — `cur.drole!==drole` — ne doit plus exister nulle part :
    // deux exemplaires de la même décision, c'est la divergence qui renaît.
    expect(APP).not.toMatch(/cur\.drole!==drole/);
  });

  it("la mémoire de session vit AU-DESSUS de l'écran Disposition", () => {
    // Déclarée dans App (au milieu des autres refs de l'App), pas dans `Dispo` :
    // sinon `Profil wechseln` ou un aller-retour Mitarbeiter-Ansicht la
    // remettrait à zéro — et la boucle repartirait à chaque montage.
    expect(APP).toMatch(/const dpEintragRef=useRef\(null\);/);
    expect(APP).toMatch(/<Dispo[\s\S]{0,900}?dpEintragRef=\{dpEintragRef\}/);
    expect(APP).toMatch(/ref\.current=drole;/);
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais voisins, les deux sens.
// ------------------------------------------------------------
describe("n°307 KETTE — deux sessions, le vrai magasin, les vrais lecteurs", () => {
  beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; await sSet("state:dispoprofiles", ANNUAIRE); });

  // Une session de l'app : elle relit le magasin partagé (le balayage des 15 s),
  // décide, et n'écrit QUE si la décision le dit. `zuletzt` est sa mémoire —
  // en production, le ref porté par App.
  const sitzung = (drole) => ({ drole, zuletzt: null, schreibt: 0 });
  const einTakt = async (s, regel) => {
    const annuaire = await sGet("state:dispoprofiles", {});
    const e = regel(s, annuaire);
    s.zuletzt = s.drole;
    if (e.schreiben) { s.schreibt++; await sSet("state:dispoprofiles", { ...annuaire, [e.schluessel]: e.eintrag }); }
  };
  const REGEL_JETZT = (s, annuaire) =>
    dispoEintragFaellig({ email: MICH, drole: s.drole, dispoProfiles: annuaire, zuletzt: s.zuletzt });
  // La règle d'AVANT, recopiée telle qu'elle était dans App.jsx — c'est elle
  // qui doit exploser. Le rouge-avant est MESURÉ ICI, pas raconté.
  const REGEL_VORHER = (s, annuaire) => {
    const cur = (annuaire || {})[MICH];
    return (!cur || cur.drole !== s.drole)
      ? { schreiben: true, schluessel: MICH, eintrag: { ...(cur || {}), email: MICH, drole: s.drole } }
      : { schreiben: false };
  };

  it("ROUGE-AVANT : avec la règle d'avant, les deux sessions s'écrivent dessus à chaque tour", async () => {
    const a = sitzung("master"), b = sitzung("chefin");
    for (let i = 0; i < 6; i++) { await einTakt(a, REGEL_VORHER); await einTakt(b, REGEL_VORHER); }
    // Un pas chacun par tour, à partir du moment où l'un des deux a écrit :
    // 11 écritures pour 6 tours, et ça ne s'arrête jamais — la signature
    // relevée en production (versions qui montent de deux en deux).
    expect(a.schreibt + b.schreibt).toBe(11);
    expect(a.schreibt).toBeGreaterThan(0);
    expect(b.schreibt).toBeGreaterThan(0);
  });

  it("APRÈS : chaque session établit son profil UNE fois, puis le silence", async () => {
    const a = sitzung("master"), b = sitzung("chefin");
    for (let i = 0; i < 6; i++) { await einTakt(a, REGEL_JETZT); await einTakt(b, REGEL_JETZT); }
    // A trouve déjà « master » dans l'annuaire : elle n'écrit rien du tout.
    // B établit « chefin » à son premier tour, et plus rien ensuite.
    expect(a.schreibt).toBe(0);
    expect(b.schreibt).toBe(1);
    // Et le magasin s'immobilise sur le dernier profil ÉTABLI, sans clignoter.
    const fin = await sGet("state:dispoprofiles", {});
    expect(fin[MICH].drole).toBe("chefin");
  });

  it("APRÈS : un vrai changement de profil s'écrit encore — une fois", async () => {
    const a = sitzung("master");
    await einTakt(a, REGEL_JETZT);                    // rien : l'annuaire dit déjà master
    expect(a.schreibt).toBe(0);
    a.drole = "einsatzleiter";                        // la personne change de profil
    for (let i = 0; i < 4; i++) await einTakt(a, REGEL_JETZT);
    expect(a.schreibt).toBe(1);
    expect((await sGet("state:dispoprofiles", {}))[MICH].drole).toBe("einsatzleiter");
  });

  it("APRÈS : un accès NEUF apparaît toujours dans l'annuaire (messagerie & Showroom)", async () => {
    const annuaire = await sGet("state:dispoprofiles", {});
    const e = dispoEintragFaellig({ email: "neu@josan.de", drole: "unterkunft", dispoProfiles: annuaire, zuletzt: null });
    expect(e.schreiben).toBe(true);
    await sSet("state:dispoprofiles", { ...annuaire, [e.schluessel]: e.eintrag });
    const fin = await sGet("state:dispoprofiles", {});
    expect(Object.keys(fin)).toContain("neu@josan.de");
    expect(fin["neu@josan.de"].drole).toBe("unterkunft");
  });

  it("AVAL : la boucle passée, le Werksreset garde l'annuaire et les noms se relisent", async () => {
    const a = sitzung("master"), b = sitzung("chefin");
    for (let i = 0; i < 6; i++) { await einTakt(a, REGEL_JETZT); await einTakt(b, REGEL_JETZT); }
    // Le VRAI Werksreset (backup.js) : l'annuaire fait partie de ce qu'il garde.
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "Banc n°307", grund: "preuve de chaîne" });
    const fin = await sGet("state:dispoprofiles", null);
    expect(fin).not.toBeNull();
    // Les VRAIS lecteurs de roles.js, sur ce que le magasin rend :
    expect(dispoName(KOLLEGE, fin, null)).toBe("Asaph Nana");
    expect(dispoVorname(KOLLEGE, fin)).toBe("Asaph");
    expect(fin[KOLLEGE].drole).toBe("lnb");           // le collègue n'a pas bougé
    // Et le routage par FONCTION du Showroom trouve toujours quelqu'un :
    expect(Object.values(fin).filter((p) => p.drole === "lnb").map((p) => p.email)).toEqual([KOLLEGE]);
  });
});
