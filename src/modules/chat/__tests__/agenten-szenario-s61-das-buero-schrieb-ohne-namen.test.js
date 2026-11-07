// ============================================================
//  SZENARIEN-100 · S61 « Der Schichtfaden, der niemanden vergisst »
//  — LE BUREAU ÉCRIVAIT SANS NOM ET SANS YEUX.
//
//  CE QUE LE MESUREUR A RENDU (04.09, 00 h 18) : ROUGE `ecran_manquant`, « la
//  Dispo n'a AUCUN écran pour écrire sur le fil de la Schicht ». L'écran
//  EXISTE pourtant en source depuis la ronde ABC du même jour
//  (`DispoChatFaeden`, monté dans KOMMUNIKATION › Mitteilungen) : le `dist`
//  joué était plus vieux que `src`, et le rebuild avait échoué sur une erreur
//  de syntaxe transitoire d'un autre correcteur. Le rouge « écran manquant »
//  est donc un FAUX ROUGE, et ce banc ne le rejoue pas.
//
//  CE QUE LA RELECTURE DE L'ÉCRAN A TROUVÉ, ET QUI EST VRAI. L'écran était
//  monté avec `me={null}` (App.jsx). Trois torts, tous lisibles à l'écran, et
//  tous dans le tableau d'impact de S61 :
//
//   ① LA SIGNATURE. `DispoFaden#senden` envoie `vonName: michName || drole` :
//      sans `me`, `michName` est vide et c'est LE SLUG DU RÔLE qui signe —
//      la bulle de Nina disait « einsatzleiter » alors que l'écran promet, en
//      bas, « dein Name steht an der Nachricht », et la CLOCHE du chantier
//      disait « einsatzleiter: Treffpunkt 05:30 ». L'homme apprenait qu'une
//      CHAISE lui avait parlé, pas qui.
//      CE QUI TENAIT DÉJÀ, ET QU'ON NE REJOUE PAS : le Verlauf. `akteurPerson`
//      (n°159, verlauf.js) reconnaît les mots de rôle et rend la main à
//      l'acteur de session — la colonne « qui » n'a jamais porté le rôle. Ce
//      banc-là est vert ; on le cite au lieu de le réécrire.
//
//   ② LE BADGE. `chatBilanz(store, null)` compte TOUT comme non lu (logic.js :
//      `if (!michId || !gel.includes(michId)) ungelesen++`) : la pastille
//      rouge « N neu » restait sur chaque fil pour toujours, y compris sur les
//      messages que le bureau venait d'écrire lui-même.
//
//   ③ LA CLOCHE DU BUREAU NE SE SOLDAIT JAMAIS. `chatRepository.alsGelesen`
//      accepte un `kanal` depuis le 04.09 (20 h 05) — « pour qu'un autre
//      lecteur que le Mitarbeiter (un profil Dispo, `dispo:<rolle>`) solde le
//      sien » — et AUCUN écran ne le lui passait. L'einsatzleiter lisait le
//      fil, répondait dedans, et « Neue Nachricht: <Baustelle> » restait
//      ouverte : l'avis affirmait un travail déjà fait.
//
//  Les portes sont jouées sur le magasin en mémoire (MEM), le journal est relu
//  par `verlaufListe`, la cloche par `notificationsRepository.list`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { dispoIch, dispoKanal, chatBilanz, wochenFaeden } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";

const p2 = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
function baueWoche(montag, namen) {
  const tage = [0, 1];
  const days = [];
  for (let d = 0; d < 7; d++) days.push(tage.includes(d) ? { uhrzeit: "06:00-14:00", kunde: "Kunde A" } : {});
  return {
    tag: wochenTag(montag), monday: montag,
    blocks: [{
      titles: ["P-KETTE-4102 Offenbach Süd"], addr: "P-KETTE-4102 Offenbach Süd", days,
      pers: namen.map((name) => ({
        perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, funktion: "Monteur" } : {})),
      })),
    }],
  };
}
const inTagen = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const WOCHE = baueWoche(inTagen(2), ["P-KETTE-Kadir", "P-KETTE-Tomasz"]);

const NINA = "nina.brandt@josan-test.invalid";
const PROFILE = { [NINA]: { name: "Nina Brandt", drole: "einsatzleiter" } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Nina", rolle: "einsatzleiter" });
});

const nachrichten = async (konvId) => ((await sGet(CHAT_KONV_KEY(konvId), { messages: [] })).messages || []);
const gesendete = async () => (await verlaufListe("chat")).filter((e) => e.aktion === "nachricht_gesendet");

// ------------------------------------------------------------
//  ① L'IDENTITÉ DE L'ACCÈS DISPO — un NOM, jamais un libellé de rôle.
// ------------------------------------------------------------
describe("S61 ① — le bureau a un nom", () => {
  it("dispoIch rend la clé de l'accès et le nom du profil", () => {
    expect(dispoIch(NINA, PROFILE)).toEqual({ id: "d:" + NINA, name: "Nina Brandt" });
  });

  it("l'e-mail se lit sans égard à la casse — c'est le même accès", () => {
    expect(dispoIch("Nina.Brandt@Josan-Test.INVALID", PROFILE).name).toBe("Nina Brandt");
  });

  it("SANS profil, le repli est le nom tiré de l'e-mail — jamais le libellé de rôle, jamais l'e-mail", () => {
    // Wortlaut 19.07 (roles.js) : « JAMAIS le libellé de rôle ». 06.11.2026,
    // Inhaber : « qu'on ne voie plus les e-mails » → nameAusEmail.
    const ich = dispoIch(NINA, {});
    expect(ich.name).toBe("Nina Brandt");
    expect(ich.name).not.toMatch(/einsatzleit|@/i);
    expect(dispoIch(NINA, null).name).toBe("Nina Brandt");
  });

  it("SANS e-mail, aucune identité n'est devinée", () => {
    expect(dispoIch(null, PROFILE)).toBe(null);
    expect(dispoIch("   ", PROFILE)).toBe(null);
  });

  it("l'id ne peut pas se confondre avec celui d'un Mitarbeiter", () => {
    expect(dispoIch(NINA, PROFILE).id.startsWith("d:")).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② LA SIGNATURE — le tort, mesuré, puis le remède.
// ------------------------------------------------------------
describe("S61 ② — qui a écrit sur le fil", () => {
  const konvId = () => wochenFaeden(WOCHE)[0].id;

  const glocke = async () => (await notificationsRepository.list({ art: "ma", id: "kadir" }))
    .filter((n) => n.typ === "chat_nachricht");

  it("LE TORT : signé du rôle, la bulle ET la cloche nomment une CHAISE", async () => {
    // C'est exactement ce que produisait `vonName: michName || drole` sans `me`.
    const id = konvId();
    await chatRepository.dispoSenden(id,
      { text: "Treffpunkt 05:30 Parkplatz Kaiserlei.", vonId: null, vonName: "einsatzleiter",
        baustelle: "P-KETTE-4102 Offenbach Süd" },
      { drole: "einsatzleiter", empfaenger: [{ id: "kadir" }] });
    const [m] = await nachrichten(id);
    expect(m.vonName, "le tort tel qu'il se lisait dans la bulle").toBe("einsatzleiter");
    expect((await glocke())[0].text, "…et dans la cloche de Kadir")
      .toBe("einsatzleiter: Treffpunkt 05:30 Parkplatz Kaiserlei.");
    // …le journal, lui, tenait déjà : n°159 refuse un mot de rôle comme
    // personne et rend la main à l'acteur de session.
    const [e] = await gesendete();
    expect(e.akteur, "n°159 — banc voisin, vert, cité et non rejoué").toBe("Nina");
    expect(e.rolle).toBe("einsatzleiter");
  });

  it("LE REMÈDE : signé de l'identité, la bulle et la cloche nomment la personne", async () => {
    const id = konvId();
    const ich = dispoIch(NINA, PROFILE);
    await chatRepository.dispoSenden(id,
      { text: "Treffpunkt 05:30 Parkplatz Kaiserlei.", vonId: ich.id, vonName: ich.name,
        baustelle: "P-KETTE-4102 Offenbach Süd" },
      { drole: "einsatzleiter", empfaenger: [{ id: "kadir" }] });
    const [m] = await nachrichten(id);
    expect(m.vonName, "la bulle porte le nom promis par l'écran").toBe("Nina Brandt");
    expect(m.vonId).toBe("d:" + NINA);
    expect(m.vonRolle, "…et le titre auquel elle parle reste dit").toBe("einsatzleiter");
    expect((await glocke())[0].text)
      .toBe("Nina Brandt: Treffpunkt 05:30 Parkplatz Kaiserlei.");
    const [e] = await gesendete();
    expect(e.akteur).toBe("Nina Brandt");
    expect(e.rolle).toBe("einsatzleiter");
  });

  it("L'ÉCRAN NE SE MONTE PLUS SANS IDENTITÉ (App.jsx)", () => {
    const quelle = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const bloc = quelle.slice(quelle.indexOf("<DispoChatFaeden"),
      quelle.indexOf("<DispoChatFaeden") + 700);
    expect(bloc, "c'était la ligne exacte du tort").not.toContain("me={null}");
    expect(bloc).toContain("me={dispoIch(");
  });
});

// ------------------------------------------------------------
//  ③ LE BADGE — une pastille rouge perpétuelle n'est pas un badge.
// ------------------------------------------------------------
describe("S61 ③ — la pastille « neu » du fil, côté bureau", () => {
  const store = (msgs) => ({ messages: msgs });
  const ICH = "d:" + NINA;
  const FIL = store([
    { id: "m1", ts: "2026-09-06T20:52:00.000Z", vonId: ICH, text: "Treffpunkt 05:30", gelesenVon: [] },
    { id: "m2", ts: "2026-09-07T05:04:00.000Z", vonId: "kadir", text: "Tamam", gelesenVon: [] },
  ]);

  it("LE TORT : sans lecteur, TOUT compte comme non lu — même ses propres mots", () => {
    expect(chatBilanz(FIL, null).ungelesen).toBe(2);
  });

  it("LE REMÈDE : avec l'identité, ses propres messages ne lui sonnent pas", () => {
    expect(chatBilanz(FIL, ICH).ungelesen).toBe(1);
  });

  it("…et la lecture solde la pastille pour de bon", async () => {
    const konvId = "b_kette_b0";
    await chatRepository.senden(konvId, { text: "Zufahrt ist zu.", vonId: "kadir", vonName: "P-KETTE-Kadir" });
    expect((await chatRepository.bilanz(konvId, ICH)).ungelesen).toBe(1);
    await chatRepository.alsGelesen(konvId, ICH, { kanal: dispoKanal("einsatzleiter") });
    expect((await chatRepository.bilanz(konvId, ICH)).ungelesen).toBe(0);
  });
});

// ------------------------------------------------------------
//  ④ LA CLOCHE DU BUREAU SE SOLDE QUAND IL OUVRE LE FIL.
// ------------------------------------------------------------
describe("S61 ④ — « Neue Nachricht » ne survit pas à la lecture", () => {
  it("dispoKanal est LE MOT des deux bouts — celui que la cloche porte", () => {
    expect(dispoKanal("einsatzleiter")).toBe("dispo:einsatzleiter");
    expect(dispoKanal(null), "sans rôle, aucun canal deviné").toBe(null);
  });

  it("le chantier écrit → la cloche du bureau sonne → il ouvre → elle se tait", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    const ich = dispoIch(NINA, PROFILE);
    // Le chantier parle : la cloche part aux profils qui peuvent répondre.
    await chatRepository.senden(konvId,
      { text: "Die Zufahrt ist gesperrt — was machen wir?", vonId: "kadir",
        vonName: "P-KETTE-Kadir", baustelle: "P-KETTE-4102 Offenbach Süd" });
    const boite = () => notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" })
      .then((l) => l.filter((n) => n.typ === "chat_nachricht"));
    expect(await boite()).toHaveLength(1);
    expect((await boite())[0].ziel).toEqual({ view: "msgs", konvId });

    // Nina ouvre le fil : l'écran solde SA cloche, par son canal à elle.
    await chatRepository.alsGelesen(konvId, ich.id, { kanal: dispoKanal("einsatzleiter") });
    expect(await boite(), "l'avis n'affirme plus un travail déjà fait").toHaveLength(0);
  });

  it("elle ne solde QUE la sienne — la Teamleitung garde la sienne", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    await chatRepository.senden(konvId,
      { text: "Die Zufahrt ist gesperrt.", vonId: "kadir", vonName: "P-KETTE-Kadir",
        baustelle: "P-KETTE-4102 Offenbach Süd" });
    await chatRepository.alsGelesen(konvId, "d:" + NINA, { kanal: dispoKanal("einsatzleiter") });
    const teamleitung = (await notificationsRepository.list({ art: "dispo", drole: "teamleiter" }))
      .filter((n) => n.typ === "chat_nachricht");
    expect(teamleitung).toHaveLength(1);
  });

  it("L'ÉCRAN POUSSE VRAIMENT CETTE PORTE, avec un canal (DispoChatFaeden)", () => {
    const quelle = readFileSync(
      new URL("../components/DispoChatFaeden.jsx", import.meta.url), "utf8");
    expect(quelle).toContain("chatRepository.alsGelesen(faden.id, michId, { kanal })");
    expect(quelle).toContain("dispoKanal(drole)");
    // …et jamais en vue empruntée : personne ne signe une lecture à la place
    // d'un autre (n°303, Wortlaut 162).
    const bloc = quelle.slice(quelle.indexOf("const anzahl = konv.list.length"),
      quelle.indexOf("const senden = async"));
    expect(bloc).toContain("if (nurLesen");
  });
});
