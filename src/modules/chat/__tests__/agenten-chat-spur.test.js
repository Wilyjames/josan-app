// ============================================================
//  SPUR · CHAT — la dette des ecritures muettes, cote fils de discussion.
//
//  CE QUI A FAIT NAITRE CE BANC. Le banc n°158 nommait TROIS methodes de ce
//  module dans sa liste BEKANNT : `senden`, `alsGelesen`,
//  `bloeckeVerschieben`. Le module n'importait meme pas `logEreignis` : pas
//  une seule ligne de chat n'existait dans le journal universel, alors qu'un
//  fil porte des consignes de chantier et que la borne CHAT_MAX (300) les
//  efface en silence.
//
//  CE QUE CE BANC ETABLIT, 03.09.2026 :
//   · `senden` se dit — le FAIT, pas le TEXTE. Le Verlauf est lu par la
//     Disposition entiere ; un message prive entre deux collegues ne l'est
//     pas. On trace le fil, l'auteur, l'id du message, la piece jointe et la
//     longueur ; le contenu reste dans le fil, son seul endroit.
//   · `bloeckeVerschieben` se dit — c'est la seule ecriture du module qui
//     puisse faire croire qu'un message a ete dit sur un AUTRE chantier.
//   · `alsGelesen` ne se trace PAS : Q8, tranchee par le propriétaire. Prouve ici,
//     pas declare.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sSet, sGet } from "../../../lib/storage.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                    // DEMO ⇒ backend kv en memoire
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

// Un id de banc : `konvArchiviert` rend null dessus (pas de semaine datable),
// donc la garde Q30 laisse passer l'envoi — on mesure la trace, pas la garde.
const FADEN = "faden-spur-1";

// ------------------------------------------------------------
//  L'ENVOI SE DIT — sans que le journal ne recopie le message.
// ------------------------------------------------------------
describe("SPUR chat · senden laisse une trace", () => {
  it("un envoi s'inscrit au Verlauf avec son fil, son auteur et son id de message", async () => {
    const r = await chatRepository.senden(FADEN, {
      text: "Treffpunkt morgen 06:00 an der Schranke.",
      vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    expect(r.msg, "le message n'a pas ete pose").toBeTruthy();

    const e = (await verlaufListe("chat")).find((x) => x.aktion === "nachricht_gesendet");
    expect(e, "l'envoi est passe en silence").toBeTruthy();
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // n°159 : l'AUTEUR du message est une personne, pas un role ni le systeme.
    expect(e.akteur).toBe("Dorian Hellmann");
    expect(e.ref, "sans reference de fil").toBe(FADEN);
    expect(e.nachher).toBe(r.msg.id);
    expect(e.details.konvId).toBe(FADEN);
    expect(e.details.nachrichtId).toBe(r.msg.id);
    expect(e.details.zeichen).toBe("Treffpunkt morgen 06:00 an der Schranke.".length);
    expect(e.details.datei).toBe(false);
    expect(e.details.fadenLaenge).toBe(1);
  });

  it("LE TEXTE NE VA PAS AU JOURNAL — un fil prive reste prive", async () => {
    const geheim = "Kannst du mir 200 Euro leihen bis Freitag?";
    await chatRepository.senden(FADEN, { text: geheim, vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    const journal = JSON.stringify(await verlaufListe("chat"));
    expect(journal, "le message a ete recopie dans le journal universel").not.toContain(geheim);
    expect(journal, "…meme un fragment").not.toContain("200 Euro");
    // mais le fil, lui, l'a bien garde
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].text).toBe(geheim);
  });

  it("un message VIDE n'est pas pose, donc n'ecrit aucune ligne (A5)", async () => {
    const r = await chatRepository.senden(FADEN, { text: "   ", vonName: "Dorian Hellmann" });
    expect(r.leer).toBe(true);
    expect(await verlaufListe("chat")).toEqual([]);
  });

  it("Q31 · un rejeu sous la MEME cle d'envoi ne pose ni second message ni seconde ligne", async () => {
    const msg = { text: "Absperrung ist gestellt.", vonName: "Dorian Hellmann",
      vonId: "ma-dorian", sendeSchluessel: "envoi-42" };
    const a = await chatRepository.senden(FADEN, msg);
    const b = await chatRepository.senden(FADEN, msg);
    expect(b.doppelt, "le rejeu a pose un second message").toBe(true);
    expect(b.msg.id).toBe(a.msg.id);
    const lignes = (await verlaufListe("chat")).filter((x) => x.aktion === "nachricht_gesendet");
    expect(lignes, "le rejeu s'est raconte deux fois").toHaveLength(1);
  });

  it("n°159 · un envoi SANS auteur nomme retombe sur l'acteur de session, jamais sur « — »", async () => {
    await chatRepository.senden(FADEN, { text: "Anonymer Zuruf" });
    const e = (await verlaufListe("chat")).find((x) => x.aktion === "nachricht_gesendet");
    expect(e.akteur, "un tiret s'est inscrit dans la colonne « qui »").toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
  });

  it("une piece jointe se voit dans la trace (sans son contenu)", async () => {
    await chatRepository.senden(FADEN, { text: "", dateiName: "Lieferschein.pdf",
      dateiId: "d-1", vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    const e = (await verlaufListe("chat")).find((x) => x.aktion === "nachricht_gesendet");
    expect(e, "un envoi de fichier est passe en silence").toBeTruthy();
    expect(e.details.datei).toBe(true);
  });
});

// ------------------------------------------------------------
//  LE DEPLACEMENT DE KASTEN — le fil change de Baustelle, il le dit.
// ------------------------------------------------------------
describe("SPUR chat · bloeckeVerschieben laisse une trace", () => {
  const WOCHE = "01.09-07.09.26";

  it("le decalage des fils s'inscrit, avec sa semaine, son point de depart et ses paires", async () => {
    // deux fils de Baustelle dans l'index de backup, bi 1 et bi 2
    await sSet("state:chatindex", [`b_01-09-07-09-26_b1`, `b_01-09-07-09-26_b2`]);
    await sSet(CHAT_KONV_KEY("b_01-09-07-09-26_b1"), { messages: [{ id: "m1", text: "hallo" }] });

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);
    expect(n, "aucun fil deplace — le banc ne mesure rien").toBe(2);

    const e = (await verlaufListe("chat")).find((x) => x.aktion === "faeden_verschoben");
    expect(e, "le deplacement des fils est passe en silence").toBeTruthy();
    expect(e.akteur).toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
    expect(e.ref).toBe(WOCHE);
    expect(e.details.abBi).toBe(1);
    expect(e.details.verschoben).toBe(2);
    // ancien → nouveau : on doit pouvoir refaire le chemin a la main
    expect(e.vorher).toContain("b_01-09-07-09-26_b1");
    expect(e.nachher).toContain("b_01-09-07-09-26_b2");
    expect(e.details.faeden).toContainEqual(
      { von: "b_01-09-07-09-26_b1", nach: "b_01-09-07-09-26_b2" });
    // et le contenu a bien suivi
    const ziel = await sGet(CHAT_KONV_KEY("b_01-09-07-09-26_b2"), null);
    expect(ziel.messages[0].id).toBe("m1");
  });

  it("rien a deplacer = rien a raconter", async () => {
    await sSet("state:chatindex", ["b_01-09-07-09-26_b0"]);
    const n = await chatRepository.bloeckeVerschieben(WOCHE, 5);
    expect(n).toBe(0);
    expect((await verlaufListe("chat")).filter((x) => x.aktion === "faeden_verschoben")).toEqual([]);
  });
});

// ------------------------------------------------------------
//  Q8 · L'ACCUSE DE LECTURE NE VA PAS AU JOURNAL — et on le PROUVE.
// ------------------------------------------------------------
describe("SPUR chat · Q8 — la lecture ne se trace pas", () => {
  it("alsGelesen marque les messages, PAS le Verlauf", async () => {
    await chatRepository.senden(FADEN, { text: "Bis morgen!", vonName: "Anna", vonId: "ma-anna" });
    const vorher = (await verlaufListe("chat")).length;

    await chatRepository.alsGelesen(FADEN, "ma-dorian");
    const store = await sGet(CHAT_KONV_KEY(FADEN), { messages: [] });
    expect(store.messages[0].gelesenVon, "la quittance n'a pas ete posee").toContain("ma-dorian");
    expect((await verlaufListe("chat")).length,
      "une lecture a ecrit au Verlauf — Q8 dit le contraire").toBe(vorher);
  });
});
