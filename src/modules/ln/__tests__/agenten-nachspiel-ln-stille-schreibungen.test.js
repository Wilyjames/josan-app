// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ITEM ECARTE, mot pour mot : « ln — 2 ecritures muettes (einreichen,
//  entfernen) / Reparation due a l'agent du module ; aucun cluster « ln »
//  dans la liste de travail — la garde la nomme desormais. »
//  Verdict rendu en LISANT le texte de la source. le propriétaire : « tout ce qui a
//  ete mis en faux positif doit etre REJOUE ». On rejoue donc le GESTE.
//
//  L'etat denonce : un Leistungsnachweis entre (ou sort) du magasin
//  state:ln — c'est-a-dire une journee de travail qui entre (ou sort) du
//  paiement — sans une ligne au journal universel.
//
//  PORTES REELLES essayees, toutes celles que l'app offre :
//    lnRepository.einreichen  (SakraLnKachel / LnUpload → depot et CORRECTION)
//    lnRepository.entfernen   (« pouvoir les loschen », Wortlaut)
//  Le magasin est le vrai (MEM/DEMO), le journal est le vrai.
//
//  VERDICT MESURE : SAIN — les deux portes nomment leur acte, et le depot
//  distingue le premier controle de la correction d'un refus (S-085). Le banc
//  reste comme garde-fou : il rougira le jour ou une des deux redeviendra
//  muette, et il le dira par le geste, pas par une regexp sur la source.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { lnRepository } from "../repository.js";

const KEY = "2026-09-01|0|1"; // clef v1 : tag|bi|d

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("REJEU · ln — le depot et le retrait d'un Leistungsnachweis", () => {
  it("① einreichen : le depot laisse SA ligne, avec son auteur et son fichier (defaut non reproduit)", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f-ln-1", fname: "LN.pdf",
      wer: "Anna Weber", quelle: "sakra" });

    const log = await verlaufListe("ln");
    const dep = log.find((e) => e.aktion === "ln_eingereicht");
    expect(dep, "une journee de travail entre en paiement : ca se journalise").toBeTruthy();
    expect(dep.akteur).toBe("Anna Weber");
    expect(dep.ref).toBe(KEY);
    expect(dep.nachher).toBe("hochgeladen");
    expect(dep.dateien).toEqual(["f-ln-1"]);
    expect(dep.details.runde, "le premier controle est la ronde 1").toBe(1);
    expect(dep.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // le magasin a REELLEMENT bouge
    expect((await lnRepository.list())[KEY].st).toBe("hochgeladen");
  });

  it("② einreichen apres un refus : le journal dit CORRECTION, pas un premier depot (S-085)", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f-ln-1", wer: "Anna Weber" });
    // on rejoue l'etat que le LN-Management laisse derriere lui : refuse, compte a 1
    const ln = await lnRepository.list();
    MEM["state:ln"] = { ...ln, [KEY]: { ...ln[KEY], st: "abgelehnt", anzahlAblehnungen: 1 } };

    await lnRepository.einreichen({ key: KEY, fileId: "f-ln-2", wer: "Anna Weber" });
    const korr = (await verlaufListe("ln")).find((e) => e.aktion === "ln_korrigiert");
    expect(korr, "la correction d'un refus est un autre acte que le premier depot").toBeTruthy();
    expect(korr.vorher).toBe("abgelehnt");
    expect(korr.nachher).toBe("hochgeladen");
    expect(korr.details.runde, "un refus derriere soi : c'est le DEUXIEME controle").toBe(2);
  });

  it("③ entfernen : retirer la preuve d'une journee nomme ce qu'elle emportait (n°129)", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f-ln-1", wer: "Anna Weber" });
    await lnRepository.entfernen({ key: KEY, grund: "Banc: Nachweis zurückgezogen" });

    const weg = (await verlaufListe("ln")).find((e) => e.aktion === "ln_entfernt");
    expect(weg, "retirer un LN depose est une suppression : elle se nomme").toBeTruthy();
    expect(weg.ref).toBe(KEY);
    expect(weg.vorher).toBe("hochgeladen");
    expect(weg.nachher).toBeNull();
    expect(weg.dateien).toEqual(["f-ln-1"]);
    expect(KEY in (await lnRepository.list()), "et le magasin a bien perdu la clef").toBe(false);
  });

  it("④ le REFUS de retrait n'ecrit rien : un LN deja juge ne bouge pas, donc rien a dire", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f-ln-1", wer: "Anna Weber" });
    const ln = await lnRepository.list();
    MEM["state:ln"] = { ...ln, [KEY]: { ...ln[KEY], st: "geprueft" } };
    const avant = (await verlaufListe("ln")).length;

    const res = await lnRepository.entfernen({ key: KEY, grund: "Banc: Nachweis zurückgezogen" });
    expect(res.verweigert, "un LN geprueft ne se retire pas").toBe(true);
    expect((await verlaufListe("ln")).length,
      "un refus n'ecrit pas le magasin : il n'ecrit pas le journal non plus").toBe(avant);
    expect(KEY in (await lnRepository.list())).toBe(true);
  });
});
