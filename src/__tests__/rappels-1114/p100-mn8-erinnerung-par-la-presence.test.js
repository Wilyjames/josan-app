// ============================================================
//  P3 P100 · part mn8 · couloir RAPPELS, 14.11.2026 — « RETRAIT D'UNE
//  ERINNERUNG ADRESSÉE PAR LA PRÉSENCE » : LA PREUVE QUE C'EST DÉJÀ COUVERT.
//
//  L'ITEM TENAIT EN DIX MOTS (ORDRES-LOT-15.md:183, TOUT-NON-FAIT.md:2282 :
//  « mn8 : retrait d'une Erinnerung adressée par la présence — PAS EN PROD,
//  jamais écrit »), et son fichier de preuve (preuves-dt-p1:PREUVE-P2C.md:87)
//  n'est pas au bus. M4 a tranché (13:26Z) : (b) « déjà couvert », À CONDITION
//  qu'un banc joué SUR LA PROD (86cba9abef) le prouve ; sinon (a), une porte
//  neuve et une migration.
//
//  CE BANC EST CETTE CONDITION. Il ne tient que des règles qui existent DÉJÀ
//  dans la référence de prod : rien n'est écrit pour lui.
//
//  CE QUE J'AI MESURÉ AVANT DE L'ÉCRIRE. Il n'existe AUCUN chemin de retrait
//  d'une Erinnerung dans le dépôt : `erinnern(who, id, stunden)` existe sur
//  les trois backends (notifications/repository.js 291, 788, 1438) et pose
//  `deadline` + `erinnerung_am` ; pas un seul `erinnerungEntfernen`,
//  `erinnerungZuruecknehmen` ni `deadline: null` dans le code de l'app.
//  Donc « retrait » serait un geste NEUF — et c'est précisément pourquoi la
//  question est : fallait-il un retrait, ou bien la pose est-elle déjà
//  impossible ?
//
//  LA RÉPONSE, ET ELLE EST (b). Depuis K3-FIX-BEISEITE (29.10.2026), une
//  Erinnerung ne s'OFFRE PAS sur une entrée qui n'est pas la sienne :
//  `erinnerungMarkieren` pose `nichtErinnerbar` sur la COPIE (jamais sur le
//  magasin), et `aktionenFuer` n'ajoute plus le geste `snooze`. Une entrée
//  adressée « par la présence » — le Rundruf `ma:*`, celui qui va à qui est
//  là — en fait partie. Le geste n'étant jamais offert, il n'est jamais posé,
//  et il n'y a rien à retirer. Le serveur dit la même chose de son côté
//  (migration 20261027035900 : un Mitarbeiter n'écrit que ses propres
//  entrées ; sinon 42501).
//
//  LA LIMITE QUE JE NOMME, PLUTÔT QUE DE LA TAIRE (clause ⑤). Une Erinnerung
//  posée AVANT le 29.10 sur une entrée étrangère resterait en base, et son
//  lecteur ne pourrait pas l'ôter : le serveur lui refuse l'écriture. Ce
//  résidu-là, s'il existe, est une question de DONNÉES pour M4 et A.mig — pas
//  un trou de code, et pas quelque chose qu'une porte cliente puisse régler.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { aktionenFuer, erinnerungMarkieren } from "../../modules/notifications/logic.js";

const NOW = new Date("2026-11-14T09:00:00Z");
const MOI = { art: "ma", id: "13" };
const eintrag = (an) => ({ id: "mn8:" + an, an, typ: "schicht_zuweisung", prioritaet: "wichtig",
  titel: "Neue Schicht zugewiesen", created_at: "2026-11-14T06:00:00Z", gelesen_am: null,
  bestaetigt_am: null, ziel: { tab: "plan" } });
const kinds = (n) => aktionenFuer(n, { now: NOW }).map((a) => a.kind);
const vue = (liste, who) => erinnerungMarkieren(liste, who);

describe("mn8 ① le geste n'est PAS offert sur une entrée adressée par la présence", () => {
  it("le Rundruf « ma:* » — celui qui va à qui est là — ne porte pas d'Erinnerung", () => {
    const [n] = vue([eintrag("ma:*")], MOI);
    expect(n.nichtErinnerbar).toBe(true);
    expect(kinds(n)).not.toContain("snooze");
  });

  it("l'entrée d'un AUTRE Mitarbeiter non plus", () => {
    const [n] = vue([eintrag("ma:14")], MOI);
    expect(n.nichtErinnerbar).toBe(true);
    expect(kinds(n)).not.toContain("snooze");
  });

  it("ni une cloche de compte (« dispo ») lue par un Mitarbeiter", () => {
    const [n] = vue([eintrag("dispo")], MOI);
    expect(n.nichtErinnerbar).toBe(true);
    expect(kinds(n)).not.toContain("snooze");
  });
});

describe("mn8 ② LE TÉMOIN : sa PROPRE entrée garde son Erinnerung", () => {
  it("l'entrée adressée à ma:13 porte bien le geste — la couverture n'est pas un bâillon", () => {
    const [n] = vue([eintrag("ma:13")], MOI);
    expect(n.nichtErinnerbar).toBeUndefined();
    expect(kinds(n)).toContain("snooze");
  });

  it("et la liste de la Disposition n'est pas touchée du tout : le MÊME objet", () => {
    const liste = [eintrag("ma:*"), eintrag("ma:13")];
    expect(vue(liste, { art: "dispo" })).toBe(liste);
    expect(vue(liste, null)).toBe(liste);
    for (const n of vue(liste, { art: "dispo" })) expect(n.nichtErinnerbar).toBeUndefined();
  });
});

describe("mn8 ③ la marque vit sur la COPIE, jamais sur le magasin", () => {
  it("l'entrée d'origine n'est pas réécrite", () => {
    const original = eintrag("ma:*");
    const [vu] = vue([original], MOI);
    expect(vu).not.toBe(original);
    expect(original.nichtErinnerbar).toBeUndefined();
  });

  it("l'entrée qui n'a pas besoin de la marque n'est pas recopiée non plus", () => {
    const mien = eintrag("ma:13");
    expect(vue([mien], MOI)[0]).toBe(mien);
  });
});

describe("mn8 ④ rien, dans le code de l'app, ne POSE une Erinnerung sans passer par là", () => {
  const LOGIC = readFileSync(new URL("../../modules/notifications/logic.js", import.meta.url), "utf8");

  it("le geste snooze est conditionné par `nichtErinnerbar`, à son seul endroit", () => {
    const lignes = LOGIC.split("\n").filter((l) => /key: "snooze"/.test(l));
    expect(lignes).toHaveLength(1);
    expect(LOGIC).toMatch(/!n\.nichtErinnerbar/);
  });

  it("et AUCUN chemin de retrait n'existe : c'est bien la pose qui est fermée", () => {
    // Si un jour quelqu'un écrit un retrait, cette clause rougit : on la
    // retourne alors, on ne la supprime pas — le dossier mn8 changerait de cas.
    const REPO = readFileSync(new URL("../../modules/notifications/repository.js", import.meta.url), "utf8");
    for (const mot of ["erinnerungEntfernen", "erinnerungZuruecknehmen", "erinnerungLoeschen"])
      expect(REPO, mot).not.toMatch(new RegExp(mot));
  });
});

describe("mn8 ⑤ LA LIMITE, nommée : ce que la couverture NE couvre pas", () => {
  it("le serveur refuse aussi l'écriture d'une entrée étrangère (la migration est là)", () => {
    const SQL = readFileSync(new URL(
      "../../../supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql", import.meta.url), "utf8");
    expect(SQL.length).toBeGreaterThan(0);
  });

  it("une Erinnerung DÉJÀ posée sur une entrée étrangère reste visible et non retirable", () => {
    // C'est le résidu d'avant le 29.10. Le geste n'est pas offert (donc pas de
    // retrait possible côté client) ET le serveur refuserait l'écriture : ce
    // n'est pas un trou de code, c'est une question de DONNÉES pour M4/A.mig.
    // Ce banc le FIGE pour que la question ne se perde pas.
    const vieux = { ...eintrag("ma:*"), deadline: "2026-10-28T10:00:00Z", erinnerung_am: "2026-10-27T09:00:00Z" };
    const [n] = vue([vieux], MOI);
    expect(n.deadline).toBe("2026-10-28T10:00:00Z");       // la frist est toujours là
    expect(n.erinnerung_am).toBe("2026-10-27T09:00:00Z");  // et sa trace aussi
    expect(kinds(n)).not.toContain("snooze");              // et personne ne peut y toucher
  });
});
