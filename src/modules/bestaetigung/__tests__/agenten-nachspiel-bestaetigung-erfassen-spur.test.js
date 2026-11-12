// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ITEM ECARTE, mot pour mot : « bestaetigung — 1 ecriture muette
//  (erfassen) / Reparation due a l'agent du module (cluster bestaetigung,
//  1 item). » Verdict rendu sans jouer le geste. le propriétaire : « tout ce qui a
//  ete mis en faux positif doit etre REJOUE et RE-EVALUE ».
//
//  L'ETAT DENONCE : quelqu'un ecrit une reponse A LA PLACE d'un Mitarbeiter
//  (canal WhatsApp / telephone), la file `state:rueckmeldungen` grossit — et
//  le journal universel ne dit ni qui l'a transcrite, ni d'ou elle venait.
//  Un retour saisi puis jamais valide ne laissait alors AUCUNE trace.
//
//  PORTES REELLES essayees : rueckRepository.erfassen (celle de
//  RueckmeldungErfassen), puis validieren et erinnern — les deux voisines du
//  meme magasin — pour verifier que les trois moities parlent.
//
//  VERDICT MESURE : SAIN. La saisie ecrit sa ligne (le FAIT, pas l'effet),
//  avec le canal et le motif. Le banc reste comme garde-fou.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { rueckRepository } from "../repository.js";

const RUECK = {
  id: "rm-1", tag: "2026-09-07", name: "Anna Weber", antwort: "ja",
  quelle: "whatsapp", umfang: "woche", erfasst_von: "Bernd Kraus",
  grund: "per WhatsApp bestaetigt", st: "offen", empfangen_am: "2026-09-07T08:00:00.000Z",
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("REJEU · bestaetigung — la saisie d'un retour a la place de quelqu'un", () => {
  it("① erfassen : la file grossit ET le journal nomme qui a transcrit, et d'ou (defaut non reproduit)", async () => {
    const avant = (await verlaufListe("bestaetigung")).length;
    await rueckRepository.erfassen(RUECK);

    // le magasin a REELLEMENT bouge
    const uebersicht = await rueckRepository.uebersicht("2026-09-07");
    expect(uebersicht.rueck).toHaveLength(1);
    expect(uebersicht.rueck[0].id).toBe("rm-1");

    const log = await verlaufListe("bestaetigung");
    expect(log.length, "un acte durable de plus : une ligne de plus").toBe(avant + 1);
    const erf = log.find((e) => e.aktion === "whatsapp_rueckmeldung_erfasst");
    expect(erf, "transcrire la reponse d'un homme est un fait : il se journalise").toBeTruthy();
    expect(erf.akteur, "sans nom, personne ne sait qui a repondu a sa place").toBe("Bernd Kraus");
    expect(erf.nachher).toBe("offen");
    expect(erf.grund).toBe("per WhatsApp bestaetigt");
    expect(erf.details.quelle, "le canal doit rester dans le dossier (§3.4)").toBe("whatsapp");
    expect(erf.details.antwort).toBe("ja");
    expect(erf.ref.name).toBe("Anna Weber");
    expect(erf.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("② un retour saisi puis JAMAIS valide garde quand meme sa trace — c'etait tout le manque", async () => {
    await rueckRepository.erfassen(RUECK);
    const log = await verlaufListe("bestaetigung");
    // aucune decision n'a suivi : la seule ligne du journal est la saisie
    expect(log.map((e) => e.aktion)).toEqual(["whatsapp_rueckmeldung_erfasst"]);
    expect((await rueckRepository.uebersicht("2026-09-07")).rueck[0].st).toBe("offen");
  });

  it("③ la relance groupee du meme magasin parle aussi, et le rejeu du meme geste ne compte qu'un cran", async () => {
    const jetzt = new Date("2026-09-07T09:00:00.000Z");
    await rueckRepository.erinnern("2026-09-07", ["Anna Weber"], jetzt);
    const apres1 = (await verlaufListe("bestaetigung")).length;
    await rueckRepository.erinnern("2026-09-07", ["Anna Weber"], jetzt); // double-clic
    expect((await verlaufListe("bestaetigung")).length,
      "deux relances du meme instant comptent pour UN cran — journal compris").toBe(apres1);
    const rel = (await verlaufListe("bestaetigung")).find((e) => e.aktion === "bestaetigung_erinnert");
    expect(rel).toBeTruthy();
    expect(rel.details.namen).toEqual(["Anna Weber"]);
  });

  it("④ DEUX saisies distinctes font DEUX lignes : aucun acte n'est avale par l'autre", async () => {
    await rueckRepository.erfassen(RUECK);
    await rueckRepository.erfassen({ ...RUECK, id: "rm-2", name: "Milan Alder",
      antwort: "nein", quelle: "telefon", grund: "krank gemeldet" });

    const erfasst = (await verlaufListe("bestaetigung"))
      .filter((e) => e.aktion === "whatsapp_rueckmeldung_erfasst");
    expect(erfasst, "deux hommes transcrits, deux lignes").toHaveLength(2);
    expect(erfasst.map((e) => e.details.quelle).sort()).toEqual(["telefon", "whatsapp"]);
    // sans semaine en main, la porte ne peut pas dire que c'est retroactif :
    // elle l'ecrit tel quel plutot que de le deviner.
    expect(erfasst.every((e) => e.details.rueckwirkend === false)).toBe(true);
    expect((await rueckRepository.uebersicht("2026-09-07")).rueck).toHaveLength(2);
  });
});
