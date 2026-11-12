// ============================================================
//  RONDE 6 · CONSTRUCTION — « LA PROMESSE DES 30 MINUTES, TENUE ».
//
//  CE QUI L'A FAIT NAÎTRE. L'app AFFICHE, sous les deux fils de chat,
//  « Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen. »
//  (src/legacy/App.jsx l.6466 et l.11220 — traduite dans les cinq langues
//  depuis toujours : i18n.js l.67, l.551, l.1001, l.1359, l.1717).
//
//  Sur le fil de CHANTIER, elle était fausse de bout en bout — audit
//  ENTSCHEIDUNGEN-OHNE-RUECKWEG-2026-09-04 l.262 : « Message envoyé (KV) ·
//  chat/repository.js:63 → :74 · terminal · retour : AUCUN —
//  MaChatSchichten.jsx:256-282 rend les bulles sans ✎ ni 🗑 · IRRÉVERSIBLE » ;
//  l.263 : « aucun `.update()` / `.delete()` sur `nachrichten` dans tout le
//  module » ; l.439 : « soit tenir la promesse des 30 minutes sur le fil de
//  chantier ». LE PROPRIÉTAIRE A TRANCHÉ : on la TIENT, on ne retire pas la phrase.
//
//  Et le second point du même audit, l.266 : « `alsGelesen` (KV) · quittance
//  idempotente · AUCUN retour, et l'acte est AUTOMATIQUE : MaChatSchichten
//  l.158 signe tous les messages à l'ouverture du fil · IRRÉVERSIBLE ».
//
//  Ce banc ne lit AUCUNE source : il joue les portes sur le magasin en
//  mémoire (MEM/DEMO), relit le fil par `chatRepository.nachrichten` et le
//  journal par `verlaufListe` — les deux lecteurs réels des écrans.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { chatRepository } from "../repository.js";
import { darfBearbeiten, nachrichtAlterMin, BEARBEITEN_FENSTER_MIN } from "../logic.js";

// Un fil dont l'id ne porte AUCUNE semaine datable : `konvArchiviert` rend
// alors `null` — « on ne ferme que ce qu'on SAIT fermé ».
const FADEN = "s_bank-r6_b1_t2";
// Un fil dont la semaine est passée : celui-là, on le SAIT archivé.
const ALTER_FADEN = "s_05-01-11-01-24_b1_t2";
const MICH = "dorian";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("chat")).filter((e) => e.aktion === aktion);

const schickeAlsMich = (text, minutenAlt = 0) => chatRepository.senden(FADEN, {
  text, vonId: MICH, vonName: "Dorian Hellmann",
  ts: new Date(Date.now() - minutenAlt * 60000).toISOString(),
});

describe("CHAT · R6 — bearbeiten dans la fenêtre des 30 minutes", () => {
  it("LA FENÊTRE EST CELLE QUE LA PHRASE PROMET : trente minutes, pas une de plus", () => {
    expect(BEARBEITEN_FENSTER_MIN).toBe(30);
    const jetzt = Date.parse("2026-09-04T12:00:00.000Z");
    const msg = (min) => ({ id: "c1", vonId: MICH,
      ts: new Date(jetzt - min * 60000).toISOString(), text: "x" });
    expect(nachrichtAlterMin(msg(10), jetzt)).toBeCloseTo(10, 5);
    expect(darfBearbeiten(msg(29), { michId: MICH, jetzt }).ok).toBe(true);
    expect(darfBearbeiten(msg(31), { michId: MICH, jetzt }).grund).toBe("fensterAbgelaufen");
    // Une date illisible ne prouve pas que la fenêtre est ouverte.
    expect(darfBearbeiten({ id: "c", vonId: MICH, ts: "grosse Uhr" },
      { michId: MICH, jetzt }).grund).toBe("fensterAbgelaufen");
  });

  it("LA PORTE : l'auteur corrige son message et le fil porte le nouveau texte", async () => {
    const { msg } = await schickeAlsMich("Treffpunkt 05:30");
    const r = await chatRepository.nachrichtBearbeiten(FADEN, msg.id,
      { text: "Treffpunkt 06:30", michId: MICH });
    expect(r.msg.text).toBe("Treffpunkt 06:30");
    expect(r.msg.bearbeitetAm, "la bulle doit pouvoir DIRE qu'elle a changé").toBeTruthy();
    const fil = await chatRepository.nachrichten(FADEN);
    expect(fil.map((m) => m.text)).toEqual(["Treffpunkt 06:30"]);
  });

  it("LA TRACE : le FAIT va au journal, jamais le texte", async () => {
    const { msg } = await schickeAlsMich("Treffpunkt 05:30");
    await chatRepository.nachrichtBearbeiten(FADEN, msg.id,
      { text: "Treffpunkt 06:30", michId: MICH });
    const [e] = await eintraege("nachricht_bearbeitet");
    expect(e, "corriger un message ne laisse aucune trace").toBeTruthy();
    expect(e.akteur).toBe("Dorian Hellmann");
    expect(e.ref).toBe(FADEN);
    // vorher/nachher = le NOMBRE de signes. Le Verlauf est lisible par la
    // Disposition entière : le contenu d'un fil n'y entre pas.
    expect(e.vorher).toBe("16");
    expect(e.nachher).toBe("16");
    const brut = JSON.stringify(e);
    expect(brut, "le texte du message ne doit JAMAIS entrer au journal")
      .not.toContain("Treffpunkt");
    expect(e.details.nachrichtId).toBe(msg.id);
    expect(e.details.fensterMin).toBe(30);
  });

  it("LE REFUS : la parole d'autrui ne se corrige pas", async () => {
    const { msg } = await chatRepository.senden(FADEN,
      { text: "Ich bringe die Absperrung mit", vonId: "kadir", vonName: "Kadir" });
    const r = await chatRepository.nachrichtBearbeiten(FADEN, msg.id,
      { text: "Ich bringe nichts mit", michId: MICH });
    expect(r.verboten).toBe("nichtMeins");
    const fil = await chatRepository.nachrichten(FADEN);
    expect(fil[0].text, "rien n'a bougé").toBe("Ich bringe die Absperrung mit");
    expect((await eintraege("nachricht_bearbeitet")).length, "un refus n'écrit pas").toBe(0);
  });

  it("LE REFUS : passé trente minutes, la promesse est tenue — et elle s'arrête", async () => {
    const { msg } = await schickeAlsMich("Treffpunkt 05:30", 45);
    const r = await chatRepository.nachrichtBearbeiten(FADEN, msg.id,
      { text: "zu spät", michId: MICH });
    expect(r.verboten).toBe("fensterAbgelaufen");
  });

  it("LE REFUS : un fil ARCHIVÉ ne se réécrit pas, et la vue empruntée non plus", async () => {
    const { msg } = await chatRepository.senden(ALTER_FADEN,
      { text: "alte Ansage", vonId: MICH, vonName: "Dorian Hellmann" });
    // Le fil est fermé : `senden` l'a refusé, donc rien à corriger — c'est
    // déjà la preuve que la garde vaut pour les deux portes.
    expect(msg, "un fil archivé n'accepte aucun envoi").toBeUndefined();
    // Et sur un fil ouvert, la vue empruntée reste refusée.
    const a = await schickeAlsMich("meins");
    const r = await chatRepository.nachrichtBearbeiten(FADEN, a.msg.id,
      { text: "fremde Hand", michId: MICH, nurLesen: true });
    expect(r.verboten).toBe("nurLesen");
  });

  it("UNE CORRECTION VIDE n'est pas une correction : elle est refusée", async () => {
    const { msg } = await schickeAlsMich("Treffpunkt 05:30");
    const r = await chatRepository.nachrichtBearbeiten(FADEN, msg.id, { text: "   ", michId: MICH });
    expect(r.leer).toBe(true);
    expect((await chatRepository.nachrichten(FADEN))[0].text).toBe("Treffpunkt 05:30");
  });
});

describe("CHAT · R6 — zurücknehmen : la bulle reste, vidée, et le DIT", () => {
  it("le retrait marque la bulle au lieu de l'effacer", async () => {
    const { msg } = await schickeAlsMich("Falsche Ansage");
    const r = await chatRepository.nachrichtZuruecknehmen(FADEN, msg.id,
      { michId: MICH, grund: "Falscher Faden" });
    expect(r.msg.zurueckgezogen).toBe(true);
    expect(r.msg.text).toBe("");
    const fil = await chatRepository.nachrichten(FADEN);
    expect(fil.length, "la ligne RESTE — sinon le doute retombe sur qui l'a lue").toBe(1);
    expect(fil[0].zurueckgezogen).toBe(true);
  });

  it("LA TRACE porte le MOTIF, comme la règle du 04.09 l'exige", async () => {
    const { msg } = await schickeAlsMich("Falsche Ansage");
    await chatRepository.nachrichtZuruecknehmen(FADEN, msg.id,
      { michId: MICH, grund: "Falscher Faden" });
    const [e] = await eintraege("nachricht_zurueckgenommen");
    expect(e).toBeTruthy();
    expect(e.grund).toBe("Falscher Faden");
    expect(e.akteur).toBe("Dorian Hellmann");
    expect(e.nachher).toBe("0");
  });

  it("une bulle déjà retirée ne se re-corrige pas", async () => {
    const { msg } = await schickeAlsMich("Falsche Ansage");
    await chatRepository.nachrichtZuruecknehmen(FADEN, msg.id, { michId: MICH, grund: "Falscher Faden" });
    const r = await chatRepository.nachrichtBearbeiten(FADEN, msg.id,
      { text: "doch nicht", michId: MICH });
    expect(r.verboten).toBe("zurueckgezogen");
  });
});

describe("CHAT · R6 — la quittance de lecture se retire (audit l.266)", () => {
  it("le fil redevient non-lu pour CE lecteur, et pour lui seul", async () => {
    await chatRepository.senden(FADEN, { text: "Ansage", vonId: "kadir", vonName: "Kadir" });
    await chatRepository.alsGelesen(FADEN, MICH);
    await chatRepository.alsGelesen(FADEN, "ayse");
    expect((await chatRepository.bilanz(FADEN, MICH)).ungelesen).toBe(0);

    const r = await chatRepository.lesungZuruecknehmen(FADEN, MICH);
    expect(r.entfernt).toBe(1);
    expect((await chatRepository.bilanz(FADEN, MICH)).ungelesen,
      "le badge doit repartir pour celui qui retire sa quittance").toBe(1);
    expect((await chatRepository.bilanz(FADEN, "ayse")).ungelesen,
      "la quittance d'un autre lecteur ne bouge pas").toBe(0);
  });

  it("LA TRACE : le RETRAIT d'une lecture est une décision, il se dit — une ligne, pas une par message", async () => {
    await chatRepository.senden(FADEN, { text: "a", vonId: "kadir", vonName: "Kadir" });
    await chatRepository.senden(FADEN, { text: "b", vonId: "kadir", vonName: "Kadir" });
    await chatRepository.alsGelesen(FADEN, MICH);
    await chatRepository.lesungZuruecknehmen(FADEN, MICH);
    const lignes = await eintraege("lesung_zurueckgenommen");
    expect(lignes.length, "UNE ligne pour le fil, jamais une par message").toBe(1);
    expect(lignes[0].details.nachrichten).toBe(2);
    expect(lignes[0].details.leserId).toBe(MICH);
  });

  it("rien à retirer ⇒ rien à écrire : un journal de non-événements est illisible", async () => {
    await chatRepository.senden(FADEN, { text: "a", vonId: "kadir", vonName: "Kadir" });
    const r = await chatRepository.lesungZuruecknehmen(FADEN, MICH);
    expect(r.entfernt).toBe(0);
    expect((await eintraege("lesung_zurueckgenommen")).length).toBe(0);
  });
});
