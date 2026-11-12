// ============================================================
//  01.10.2026 — DÉCISION 37 : « VON JOSAN BESTÄTIGEN », ET QUI CONFIRME A UN NOM.
//
//  LE TEXTE QUI FAIT FOI (décisions 21 à 57, n° 37) : « Un geste "von JOSAN
//  bestätigen", oui, et tant qu'il n'est pas posé la valeur s'affiche comme
//  proposée et non comme fixée. Une valeur par défaut qu'on prend pour une
//  décision de la maison est exactement le piège que cette app passe son
//  temps à fermer. »
//
//  CE QUI MANQUAIT. Les deux champs existaient, la marque se lisait déjà à
//  l'écran, la porte d'écriture existait. Seul le GESTE manquait : « le
//  déclencheur manquant » de la maison, la règle juste que rien n'appelle.
//
//  POURQUOI CE BANC PARLE SURTOUT D'UN NOM. Le 01.10, dix-sept endroits de
//  l'app passaient un LIBELLÉ DE RÔLE là où il fallait une personne. Les
//  dix-sept sont corrigés, et leur patron garde un dernier recours :
//  `akteurPerson(…) || DROLE_LABEL[drole] || "Verwaltung"`. Une session sans
//  personne peut donc encore présenter une FONCTION à cette porte. Sur un
//  registre qui dit « la maison a tranché ces sept seuils », ce dernier
//  recours serait un faux nom, et dans six mois personne ne saurait qui a
//  décidé. La porte refuse, et elle dit pourquoi.
//
//  Aucune donnée personnelle : les noms sont inventés (« … Muster »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import {
  bestaetigerPruefen, bestaetigungStand, bestaetigungText, bestaetigungPatch,
  parameterMarken, parameterMitStandard, VORSCHLAG_FELDER,
} from "../entscheidung.js";
import { tankParameterMarken, TANK_PRUEFUNG_FELDER } from "../tankgeld.js";
import { unterkunftEntscheidungRegelnRepository } from "../repository.js";
import { heuteIso } from "../../../lib/dates.js";

const AKTEUR = "Anna Muster";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ------------------------------------------------------------
//  ① LA GARDE : UNE FONCTION N'EST PAS UN NOM.
// ------------------------------------------------------------
describe("Qui confirme pour JOSAN a un nom", () => {
  it("TOUS les libellés de rôle sont refusés (quinze depuis le Qualitätsmanagement, 01.10), et ils sont lus de leur source", () => {
    const labels = Object.values(DROLE_LABEL);
    // 01.10.2026, le soir même : ce cas épinglait le chiffre QUATORZE, et une
    // quinzième fonction est née dans la journée (« Qualitätsmanagement »). La
    // garde, elle, n'a pas bougé d'une ligne : elle lit `DROLE_LABEL`, donc
    // elle couvrait la nouvelle avant qu'elle existe. C'est le banc qui gardait
    // un chiffre périmé, et un chiffre épinglé ici aurait fini par être
    // « corrigé » en montant le nombre, c'est à dire sans rien vérifier.
    // L'énumération a son propre banc (roles.test.js) ; celui-ci vérifie la
    // FORME : quel que soit leur nombre, aucune fonction ne passe pour un nom.
    // Le plancher suit donc la réalité, et la quinzième est citée par son NOM
    // pour que la prochaine main sache CE QUI a changé.
    expect(labels.length, "la liste vient de DROLE_LABEL, elle suit tout profil neuf")
      .toBeGreaterThanOrEqual(15);
    expect(labels).toContain("Qualitätsmanagement");
    for (const label of labels) {
      const p = bestaetigerPruefen(label);
      expect(p.ok, `« ${label} » est passé pour un nom`).toBe(false);
      // Un refus dit son motif, et ne rend jamais le nom qu'il refuse.
      expect(p.grund).toMatch(/mit Namen eingetragen/);
      expect(p.name).toBe("");
    }
  });

  it("la casse et les espaces ne contournent pas la garde", () => {
    for (const faux of ["  verwaltung ", "VERWALTUNG", "GeschäftsFührung", " LN-Management"])
      expect(bestaetigerPruefen(faux).ok, faux).toBe(false);
  });

  it("une session SANS personne est refusée, et le motif le dit", () => {
    for (const rien of ["", "   ", null, undefined, 0, false, {}]) {
      const p = bestaetigerPruefen(rien);
      expect(p.ok).toBe(false);
      expect(p.grund).toMatch(/keinen Namen/);
    }
  });

  it("un nom de personne passe, et revient nettoyé", () => {
    const p = bestaetigerPruefen("  Anna Muster  ");
    expect(p.ok).toBe(true);
    expect(p.name).toBe("Anna Muster");
    expect(p.grund).toBe("");
  });

  it("un vrai nom qui CONTIENT un mot de fonction n'est pas refusé", () => {
    // La garde compare le libellé ENTIER. Refuser tout ce qui contient
    // « Verwaltung » condamnerait un homme pour son patronyme.
    for (const vrai of ["Verwaltungsleiter Muster", "Muster-Verwaltung GmbH", "Fuhrparkmann Muster"])
      expect(bestaetigerPruefen(vrai).ok, vrai).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② LE PATCH : LE GESTE N'EST QUE LE JOUR ET LE NOM.
// ------------------------------------------------------------
describe("Le geste écrit deux champs, et pas un seuil", () => {
  it("il ne porte QUE le jour et le nom", () => {
    const patch = bestaetigungPatch(AKTEUR, "2026-10-01");
    expect(Object.keys(patch).sort()).toEqual(["bestaetigtAm", "bestaetigtVon"]);
    expect(patch).toEqual({ bestaetigtAm: "2026-10-01", bestaetigtVon: AKTEUR });
  });

  it("sans personne, il n'y a RIEN à écrire — `null`, et non un patch vide", () => {
    expect(bestaetigungPatch("Verwaltung", "2026-10-01")).toBeNull();
    expect(bestaetigungPatch("", "2026-10-01")).toBeNull();
  });

  it("le jour par défaut est aujourd'hui, et un jour illisible ne s'écrit pas", () => {
    expect(bestaetigungPatch(AKTEUR).bestaetigtAm).toBe(heuteIso());
    expect(bestaetigungPatch(AKTEUR, "irgendwann").bestaetigtAm).toBe(heuteIso());
  });

  it("LE PIÈGE DE LA PORTE : la confirmation survit à l'étalement des défauts", () => {
    // `parameterSetzen` finit par « les mêmes seuils, reposés, ne sont pas un
    // réglage » (Gate Sweep ⑦). Si `parameterMitStandard` ne gardait que les
    // champs connus, la confirmation serait avalée et la garde dirait « rien
    // n'a changé ». Ce cas épingle ce chemin exact.
    const alt = parameterMitStandard({});
    const neu = parameterMitStandard({ ...alt, ...bestaetigungPatch(AKTEUR, "2026-10-01") });
    expect(neu.bestaetigtVon).toBe(AKTEUR);
    expect(neu.bestaetigtAm).toBe("2026-10-01");
    expect(JSON.stringify(neu)).not.toBe(JSON.stringify(alt));
    // Et aucun des sept seuils n'a bougé.
    for (const f of VORSCHLAG_FELDER) expect(neu[f]).toEqual(alt[f]);
  });
});

// ------------------------------------------------------------
//  ③ LA MARQUE : PROPOSÉ TANT QUE PERSONNE N'A SIGNÉ.
// ------------------------------------------------------------
describe("Tant que le geste n'est pas posé, les sept sont des propositions", () => {
  it("sans confirmation : « Vorschlag, von JOSAN zu bestätigen » sur les sept", () => {
    const m = parameterMarken({});
    expect(m).toHaveLength(7);
    expect(m.every((x) => x.marke === "vorschlag")).toBe(true);
    expect(m[0].text).toMatch(/Vorschlag/);
  });

  it("avec confirmation : le jour ET le nom, au format de date de la maison", () => {
    const regeln = { ...bestaetigungPatch(AKTEUR, "2026-10-01") };
    const m = parameterMarken(regeln);
    expect(m.every((x) => x.marke === "bestaetigt")).toBe(true);
    // Le jour se STOCKE en ISO et s'AFFICHE en allemand : une forme qui ne
    // colle pas à celle de la ligne voisine se lit comme une absence.
    expect(m[0].text).toBe(`Von JOSAN bestätigt am 01.10.2026 (${AKTEUR})`);
    expect(m[0].text).not.toMatch(/2026-10-01/);
  });

  it("une date ILLISIBLE n'est pas une confirmation — jamais « bestätigt am — »", () => {
    for (const faux of ["irgendwann", "00.00.0000", "   "]) {
      const stand = bestaetigungStand({ bestaetigtAm: faux, bestaetigtVon: AKTEUR });
      expect(stand.bestaetigt, faux).toBe(false);
      expect(bestaetigungText(stand)).toBe("");
      expect(parameterMarken({ bestaetigtAm: faux, bestaetigtVon: AKTEUR })
        .every((x) => x.marke === "vorschlag")).toBe(true);
    }
  });

  it("les QUATRE seuils du Tankgeld ne sont PAS les sept de la clause 224", () => {
    expect(VORSCHLAG_FELDER).toHaveLength(7);
    expect(TANK_PRUEFUNG_FELDER.length).toBeGreaterThanOrEqual(4);
    // Sans confirmation, ils citent déjà le propriétaire (Wortlaut 273) et ne portent
    // AUCUN « Vorschlag » : les confondre avec les sept est la faute que ma
    // propre sonde a failli commettre le 01.10 au matin.
    const t = tankParameterMarken({});
    expect(t.every((x) => x.marke === "bestaetigt")).toBe(true);
    expect(t[0].text).toMatch(/Entschieden von le propriétaire am 30\.09\.2026 \(Wortlaut 273\)/);
    expect(t.some((x) => /Vorschlag/.test(x.text))).toBe(false);
    // Et une confirmation de JOSAN se dit par-dessus, d'une seule lecture.
    const t2 = tankParameterMarken({ ...bestaetigungPatch(AKTEUR, "2026-10-01") });
    expect(t2[0].text).toBe(`Von JOSAN bestätigt am 01.10.2026 (${AKTEUR})`);
  });
});

// ------------------------------------------------------------
//  ④ LA PORTE : ELLE REFUSE LA FONCTION, ET ELLE DIT POURQUOI.
// ------------------------------------------------------------
describe("La porte d'écriture, et non seulement l'écran", () => {
  it("un libellé de rôle est REFUSÉ à la porte, avec son motif", async () => {
    // La garde vit à la PORTE : une garde chez l'appelant est une garde qu'on
    // oublie. Même si un écran l'appelait sans vérifier, rien ne s'écrit.
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ bestaetigtAm: "2026-10-01", bestaetigtVon: "Verwaltung" }, "Verwaltung"))
      .rejects.toThrow(/Funktion und kein Name/);
    const P = await unterkunftEntscheidungRegelnRepository.lesen();
    expect(bestaetigungStand(P).bestaetigt, "un refus n'a rien laissé derrière lui").toBe(false);
  });

  it("un nom sans jour, ou un jour illisible, est refusé aussi", async () => {
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ bestaetigtVon: AKTEUR }, AKTEUR)).rejects.toThrow(/bestaetigtAm/);
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ bestaetigtAm: "irgendwann", bestaetigtVon: AKTEUR }, AKTEUR))
      .rejects.toThrow(/bestaetigtAm/);
    // Et un jour sans nom ne confirme rien non plus.
    await expect(unterkunftEntscheidungRegelnRepository
      .parameterSetzen({ bestaetigtAm: "2026-10-01" }, AKTEUR)).rejects.toThrow(/keinen Namen/);
  });

  it("un NOM passe : les sept sont datés, signés, et le Verlauf le porte", async () => {
    const neu = await unterkunftEntscheidungRegelnRepository
      .parameterSetzen(bestaetigungPatch(AKTEUR, "2026-10-01"), AKTEUR);
    expect(neu.bestaetigtVon).toBe(AKTEUR);
    const P = await unterkunftEntscheidungRegelnRepository.lesen();
    expect(parameterMarken(P).every((m) => m.marke === "bestaetigt")).toBe(true);
    const spur = (await verlaufListe())
      .filter((x) => x.aktion === "unterkunft_entscheidung_regeln_geaendert");
    expect(spur).toHaveLength(1);
    expect(spur[0].akteur).toBe(AKTEUR);
    // Et le nom tracé n'est AUCUN des quatorze libellés de rôle.
    const labels = Object.values(DROLE_LABEL).map((l) => l.toLowerCase());
    expect(labels).not.toContain(String(spur[0].akteur).toLowerCase());
  });

  it("confirmer ne déplace AUCUN des sept seuils", async () => {
    const avant = await unterkunftEntscheidungRegelnRepository.lesen();
    await unterkunftEntscheidungRegelnRepository
      .parameterSetzen(bestaetigungPatch(AKTEUR, "2026-10-01"), AKTEUR);
    const apres = await unterkunftEntscheidungRegelnRepository.lesen();
    for (const f of VORSCHLAG_FELDER) expect(apres[f]).toEqual(avant[f]);
  });
});
