// ============================================================
//  n°440 — LE MITARBEITER ÉCRIT À UNE ABTEILUNG, ET ELLE LUI RÉPOND.
//
//  ORDRES DE LE PROPRIÉTAIRE (12.09.2026), dans l'ordre où ils sont tombés :
//   ① « le chat des Mitarbeiter doit pouvoir être modernisé et écrire à toutes
//     les Abteilungen, et il doit avoir un écran de réception au niveau de la
//     Disposition » ;
//   ② « attention, ce n'est pas tous les profils que les Mitarbeiter doivent
//     pouvoir écrire ; statistique, Teamleiter, Projektmanager n'ont par
//     exemple pas de lien direct avec les Mitarbeiter » ;
//   ③ « bref, ce n'est que les Abteilungen ayant un lien direct avec les
//     Mitarbeiter qui doivent pouvoir contacter les profils et vice versa » ;
//   ④ « un système d'archivage d'ancienne conversation doit également être mis
//     sur pied ».
//
//  CE QUI EXISTAIT : un homme n'écrivait que sur le fil de SON chantier. Sa
//  question de paie, son problème de logement, son reçu de carburant se
//  posaient donc devant toute l'équipe, et sonnaient chez les profils du plan,
//  pas chez celui qui peut répondre.
//
//  CE QUE CE BANC GARDE : la liste des adresses (ni plus, ni moins), le fil
//  stable des deux côtés, la cloche qui va à qui répond et à personne d'autre,
//  le droit d'écrire qui suit le LIEN et non la matrice du plan, et l'archive
//  qui classe sans perdre — et qui se rouvre d'elle-même quand l'homme
//  réécrit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import {
  CHAT_ABTEILUNGEN, CHAT_ALLES_LESER, abteilungKonvId, istAbteilungFaden, istBaustellenFaden,
  abteilungAusKonvId, chatAbteilungenFuer, abteilungEmpfaenger, darfAbteilungChat,
} from "../logic.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";

const OHNE_LINK = ["statistiker", "teamleiter", "projektmanager"];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("n°440 ① — les adresses : celles qui ont un lien direct avec les hommes", () => {
  it("les dix adresses existent, chacune avec au moins un profil qui répond", () => {
    expect(CHAT_ABTEILUNGEN.length).toBeGreaterThanOrEqual(8);
    for (const a of CHAT_ABTEILUNGEN) {
      expect(a.id && a.label && a.ikone, a.id).toBeTruthy();
      expect(a.rollen.length, `${a.id} n'a personne pour répondre`).toBeGreaterThan(0);
    }
    expect(new Set(CHAT_ABTEILUNGEN.map((a) => a.id)).size).toBe(CHAT_ABTEILUNGEN.length);
  });

  it("② statistique, Teamleiter et Projektmanager ne reçoivent AUCUN courrier", () => {
    const rollen = CHAT_ABTEILUNGEN.flatMap((a) => a.rollen);
    for (const r of OHNE_LINK) {
      expect(rollen, `${r} n'a pas de lien direct avec les hommes`).not.toContain(r);
      expect(chatAbteilungenFuer(r), `${r} n'a pas de boîte`).toEqual([]);
      expect(darfAbteilungChat(r, "lohn"), `${r} n'écrit sur aucun fil d'homme`).toBe(false);
    }
  });

  it("③ le lien vaut dans les DEUX sens : qui reçoit peut écrire, et lui seul", () => {
    for (const a of CHAT_ABTEILUNGEN) {
      for (const r of a.rollen) expect(darfAbteilungChat(r, a.id), `${r} → ${a.id}`).toBe(true);
      // un profil d'une AUTRE Abteilung n'écrit pas sur ce fil
      const fremd = CHAT_ABTEILUNGEN.find((x) => x.id !== a.id && !x.rollen.some((r) => a.rollen.includes(r)));
      if (fremd) for (const r of fremd.rollen) {
        if (CHAT_ALLES_LESER.includes(r)) continue;
        expect(darfAbteilungChat(r, a.id), `${r} n'a rien à faire sur ${a.id}`).toBe(false);
      }
    }
    // La direction et l'Administrator lisent tout : ils portent tous les droits.
    for (const r of CHAT_ALLES_LESER) expect(chatAbteilungenFuer(r).length).toBe(CHAT_ABTEILUNGEN.length);
  });
});

describe("n°440 ② — le fil, et la cloche qui va au bon endroit", () => {
  it("l'id du fil est stable, et ce n'est PAS un fil de chantier", () => {
    const id = abteilungKonvId("lohn", "Dorian Hellmann");
    expect(abteilungKonvId("lohn", "Dorian Hellmann"), "les deux bouts calculent le même").toBe(id);
    expect(istAbteilungFaden(id)).toBe(true);
    expect(istBaustellenFaden(id), "il ne sonne pas chez les profils du plan").toBe(false);
    const t = abteilungAusKonvId(id);
    expect(t.abteilungId).toBe("lohn");
    expect(abteilungAusKonvId("s_07-09_b0_t4"), "un fil de chantier n'en est pas un").toBeNull();
  });

  it("la cloche va à l'Abteilung visée, jamais à une autre ni à la direction", () => {
    const konv = abteilungKonvId("kraftstoff", "Dorian Hellmann");
    const an = abteilungEmpfaenger(konv);
    expect(an).toEqual(["kraftstoff"]);
    for (const r of [...OHNE_LINK, "lohn", "material", "chefin", "master"]) expect(an).not.toContain(r);
    // L'émetteur ne se sonne pas lui-même.
    expect(abteilungEmpfaenger(konv, "kraftstoff")).toEqual([]);
  });
});

describe("n°440 ③ — l'écran de réception de la Disposition", () => {
  it("le courrier d'un homme paraît dans la boîte de SON Abteilung, et pas ailleurs", async () => {
    const konv = abteilungKonvId("lohn", "Dorian Hellmann");
    await chatRepository.senden(konv, { text: "Meine Abrechnung stimmt nicht", vonName: "Dorian Hellmann", vonId: "ma-dorian" });

    const beiLohn = await chatRepository.abteilungPosteingang({ drole: "lohn", michId: "d:lohn" });
    expect(beiLohn.length, "la Lohnbuchhaltung voit la question").toBe(1);
    expect(beiLohn[0].wer, "et elle sait QUI a écrit").toBe("Dorian Hellmann");
    expect(beiLohn[0].abteilungId).toBe("lohn");
    expect(beiLohn[0].ungelesen).toBe(1);
    expect(beiLohn[0].vomBuero, "l'homme attend une réponse").toBe(false);

    expect(await chatRepository.abteilungPosteingang({ drole: "kraftstoff", michId: "d:kraftstoff" }),
      "le Kraftstoff n'a rien à lire là-dedans").toEqual([]);
    for (const r of OHNE_LINK)
      expect(await chatRepository.abteilungPosteingang({ drole: r, michId: "d:" + r }), r).toEqual([]);
    const beiChefin = await chatRepository.abteilungPosteingang({ drole: "chefin", michId: "d:chefin" });
    expect(beiChefin.length, "la direction lit tout").toBe(1);
  });

  it("l'homme retrouve ses dix adresses, la sienne portant sa réponse", async () => {
    const konv = abteilungKonvId("unterkunft", "Dorian Hellmann");
    await chatRepository.senden(konv, { text: "Die Heizung ist aus", vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    const meine = await chatRepository.meineAbteilungsFaeden({ name: "Dorian Hellmann", michId: "ma-dorian" });
    expect(meine.length, "toutes les adresses sont offertes, même vides").toBe(CHAT_ABTEILUNGEN.length);
    const uk = meine.find((f) => f.abteilungId === "unterkunft");
    expect(uk.anzahl).toBe(1);
    expect(uk.letzterText).toContain("Heizung");
    expect(meine.filter((f) => f.anzahl === 0).length, "les autres restent ouvertes et vides").toBe(CHAT_ABTEILUNGEN.length - 1);
  });
});

describe("n°440 ④ — l'archive : classer sans perdre", () => {
  it("un fil archivé sort de la boîte, se relit, et revient si l'homme réécrit", async () => {
    const konv = abteilungKonvId("material", "Dorian Hellmann");
    await chatRepository.senden(konv, { text: "Handschuhe kaputt", vonName: "Dorian Hellmann", vonId: "ma-dorian" });

    const r = await chatRepository.archivieren(konv, { akteur: "Silke Braun", drole: "material", grund: "erledigt" });
    expect(r.archiviertAm).toBeTruthy();
    const nach = await chatRepository.abteilungPosteingang({ drole: "material", michId: "d:material" });
    expect(nach[0].archiviert, "il est classé").toBe(true);
    // …et RIEN n'est perdu : les messages sont tous là.
    const store = await sGet(CHAT_KONV_KEY(konv), null);
    expect(store.messages.length, "une conversation archivée n'est pas effacée").toBe(1);
    expect(store.archiviertVon).toBe("Silke Braun");

    // L'homme réécrit : le fil rouvre de lui-même.
    await chatRepository.senden(konv, { text: "Und die neuen sind zu klein", vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    const nach2 = await chatRepository.abteilungPosteingang({ drole: "material", michId: "d:material" });
    expect(nach2[0].archiviert, "sa question ne tombe pas dans un fil que personne ne regarde").toBe(false);
    expect(nach2[0].anzahl).toBe(2);
  });

  it("le bureau peut aussi rouvrir lui-même, et archiver deux fois ne fait rien de plus", async () => {
    const konv = abteilungKonvId("fuhrpark", "Dorian Hellmann");
    await chatRepository.senden(konv, { text: "Bremse quietscht", vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    const a1 = await chatRepository.archivieren(konv, { akteur: "Kai", drole: "fuhrpark" });
    const a2 = await chatRepository.archivieren(konv, { akteur: "Kai", drole: "fuhrpark" });
    expect(a2.schon, "archiver deux fois n'écrase pas la date").toBe(true);
    expect(a2.archiviertAm).toBe(a1.archiviertAm);
    await chatRepository.reaktivieren(konv, { akteur: "Kai", drole: "fuhrpark" });
    const nach = await chatRepository.abteilungPosteingang({ drole: "fuhrpark", michId: "d:fuhrpark" });
    expect(nach[0].archiviert).toBe(false);
    // Le journal garde les deux actes : un classement change ce qu'un écran
    // montre, il se rend des comptes.
    const { EVENTLOG_KEY } = await import("../../../lib/verlauf.js");
    const verlauf = await sGet(EVENTLOG_KEY, []);
    const aktionen = (Array.isArray(verlauf) ? verlauf : []).map((e) => e && e.aktion);
    expect(aktionen).toContain("faden_archiviert");
    expect(aktionen).toContain("faden_wieder_geoeffnet");
  });

  // ------------------------------------------------------------
  //  SIM5 · ABW-CHAT-203-01 — « QUELQU'UN », PAS « L'HOMME ».
  //
  //  Wortlaut n°203 : « une conversation ancienne s'archive et se retrouve ;
  //  elle se rouvre d'elle-même quand QUELQU'UN y réécrit ». Le mot de
  //  le propriétaire ne distingue pas les deux bouts, et l'ordre ③ du même jour les
  //  met expressément sur le même pied (« et vice versa »).
  //
  //  Le test d'au-dessus garde l'homme. Celui-ci garde LE BUREAU : la
  //  réponse d'une Abteilung dans un fil qu'elle avait classé doit le
  //  ramener dans sa boîte, sinon l'homme reçoit une réponse dans une
  //  conversation que l'écran du bureau ne montre plus (`DispoPosteingang`
  //  filtre sur `archiviert`), alors que la cloche, elle, est partie.
  // ------------------------------------------------------------
  it("il rouvre AUSSI quand le bureau y réécrit — la clause dit « quelqu'un »", async () => {
    const konv = abteilungKonvId("lohn", "Dorian Hellmann");
    await chatRepository.senden(konv, { text: "Meine Abrechnung stimmt nicht", vonName: "Dorian Hellmann", vonId: "ma-dorian" });
    await chatRepository.archivieren(konv, { akteur: "Pia Lorenz", drole: "lohn", grund: "erledigt" });
    const vor = await chatRepository.abteilungPosteingang({ drole: "lohn", michId: "d:lohn" });
    expect(vor[0].archiviert, "le bureau a bien classé l'affaire").toBe(true);

    const r = await chatRepository.dispoSenden(konv,
      { text: "Wir haben nachgerechnet, es kommt nach", vonName: "Pia Lorenz" },
      { drole: "lohn", empfaenger: [{ id: "ma-dorian", name: "Dorian Hellmann" }] });
    expect(r && r.verboten, "le droit du lien direct suffit").toBeFalsy();

    const nach = await chatRepository.abteilungPosteingang({ drole: "lohn", michId: "d:lohn" });
    expect(nach[0].archiviert, "sa réponse ne tombe pas dans un fil que personne ne regarde").toBe(false);
    expect(nach[0].anzahl, "les deux messages sont là").toBe(2);
  });
});
