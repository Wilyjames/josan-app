// ============================================================
//  BUGS-947 / L11 — LES SIX HIGH SONT UN SEUL DEFAUT.
//
//  S142-1, S142-2 (TeamleiterBereich l.517), S143-4 (koordination/logic.js
//  l.193-197 et 302-303), S194-1 (TodoEcke l.592), S194-6 (todo/logic.js
//  ZUM_TAG + selbstTodo) : les six disent la meme chose.
//
//  Une echeance nait toujours d'un champ DATE (`DatumFeld`, « 2026-10-12 ») et
//  dort en ISO. Les trois portes d'ecriture de la maison la posent donc sur
//  MINUIT UTC — `new Date(f.deadline).toISOString()` cote Teamleiter,
//  `ZUM_TAG` (« +T00:00:00Z ») cote selbstTodo et fristAusEreignis,
//  `new Date(orgDeadline).toISOString()` cote TodoEcke. Minuit UTC vaut 02:00
//  a Berlin en heure d'ete, 01:00 en hiver. `istUeberfaellig` comparait cet
//  horodatage a l'instant present : une tache due LE 12.10 etait « ueberfaellig »
//  des 02:01 le 12.10, le matin meme de son echeance. Faux pour tout le monde,
//  tous les jours, sur tous les compteurs qui lisent cette fonction.
//
//  CE BANC NE DOIT PAS DEPENDRE DU FUSEAU DE LA MACHINE, et c'est le coeur de
//  l'affaire. Une correction qui n'est juste que parce que le fuseau ambiant
//  vaut Berlin n'est pas une correction : elle cache le symptome. Le code
//  corrige NOMME « Europe/Berlin » (`berlinTag`, Intl, lib/dates.js l.197) ;
//  ce banc le mesure donc avec la meme autorite explicite et rend le MEME
//  verdict sous TZ=Europe/Berlin et sous TZ=UTC. Aucun `getHours()`, aucun
//  `process.env.TZ` : rien qui lise l'horloge du conteneur.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  istUeberfaellig, fristVorbei, massgeblicheFrist, meinArbeitstag,
} from "../../../modules/koordination/logic.js";
import { selbstTodo, deadlineTag } from "../../../modules/todo/logic.js";
import { aufgabenFiltern } from "../../../modules/todo/aufgabe.js";

// L'HEURE DE BERLIN, NOMMEE — jamais celle de la machine. Meme technique que
// `berlinTag` : Intl, parce que l'heure d'ete se deplace et qu'un decalage
// ecrit a la main se trompe deux fois par an.
const BERLIN_STUNDE = (iso) => Number(
  new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hour12: false })
    .format(new Date(iso)));

// Ce que les trois portes de la maison ecrivent reellement pour « le 12.10 ».
const WIE_DIE_TUER_SCHREIBT = (tag) => new Date(tag).toISOString();

// 12.10.2026 est en heure d'ETE a Berlin (le changement est le 25.10) : minuit
// UTC y vaut 02:00. On fige l'ecart qu'on mesure, pour que le banc parle de ce
// defaut-ci et pas du calendrier allemand.
const MINUIT_UTC = "2026-10-12T00:00:00.000Z";

describe("BUGS-947 L11 · une echeance est un JOUR, pas un instant", () => {
  it("les trois portes posent bien l'echeance du 12.10 sur minuit UTC", () => {
    // Si cette ligne tombe, le defaut a change de forme et le reste du banc
    // ne mesure plus rien : c'est elle qui ancre les cinq suivantes.
    expect(WIE_DIE_TUER_SCHREIBT("2026-10-12")).toBe(MINUIT_UTC);
    expect(BERLIN_STUNDE(MINUIT_UTC), "02:00 a Berlin, heure d'ete").toBe(2);
  });

  it("S143-4 — a 02:01 le jour de son echeance, la tache N'EST PAS en retard", () => {
    const t = { id: "a", status: "offen", deadline: MINUIT_UTC };
    // 02:01 heure de Berlin le 12.10 = 00:01 UTC.
    expect(istUeberfaellig(t, new Date("2026-10-12T00:01:00.000Z"))).toBe(false);
    // ni a midi, ni le soir : la journee de l'echeance lui appartient.
    expect(istUeberfaellig(t, new Date("2026-10-12T10:00:00.000Z"))).toBe(false);
    expect(istUeberfaellig(t, new Date("2026-10-12T21:59:00.000Z"))).toBe(false);
  });

  it("S143-4 — elle l'est au premier instant du LENDEMAIN a Berlin", () => {
    const t = { id: "a", status: "offen", deadline: MINUIT_UTC };
    // 00:00:01 heure de Berlin le 13.10 = 22:00:01 UTC le 12.10.
    expect(istUeberfaellig(t, new Date("2026-10-12T22:00:01.000Z"))).toBe(true);
  });

  it("S142-1 / S142-2 — ce que le formulaire du Teamleiter ecrit se lit juste", () => {
    // `AufgabeFormular.save` : deadline: new Date(f.deadline).toISOString()
    const t = { id: "a", status: "zugewiesen", quelle: "zugewiesen",
      deadline: WIE_DIE_TUER_SCHREIBT("2026-10-12") };
    expect(istUeberfaellig(t, new Date("2026-10-12T07:00:00.000Z"))).toBe(false);
    expect(istUeberfaellig(t, new Date("2026-10-13T07:00:00.000Z"))).toBe(true);
  });

  it("S194-6 — ce que selbstTodo (ZUM_TAG) ecrit se lit juste", () => {
    const t = { ...selbstTodo({ titel: "Selbst", deadline: "2026-10-12" },
      { rolle: "lohn", id: "k1" }), id: "s1", status: "offen" };
    expect(t.deadline, "ZUM_TAG pose bien minuit UTC").toBe(MINUIT_UTC);
    expect(istUeberfaellig(t, new Date("2026-10-12T00:30:00.000Z"))).toBe(false);
    expect(istUeberfaellig(t, new Date("2026-10-12T22:30:00.000Z"))).toBe(true);
  });

  it("S194-1 — la Frist OPPOSABLE (organisationDeadline acceptee) se lit juste aussi", () => {
    // TodoEcke l.592 : organisationDeadline: new Date(orgDeadline).toISOString()
    const t = { id: "a", status: "in_arbeit", quelle: "zugewiesen",
      deadline: WIE_DIE_TUER_SCHREIBT("2026-10-20"),
      organisationStatus: "akzeptiert",
      organisationDeadline: WIE_DIE_TUER_SCHREIBT("2026-10-12") };
    expect(massgeblicheFrist(t)).toBe(MINUIT_UTC);
    expect(istUeberfaellig(t, new Date("2026-10-12T00:05:00.000Z"))).toBe(false);
    expect(istUeberfaellig(t, new Date("2026-10-12T22:05:00.000Z"))).toBe(true);
  });

  it("S193-2 — le filtre « ueberfaellig » du panneau lit le MEME juge", () => {
    const t = { id: "a", status: "offen", deadline: MINUIT_UTC };
    const le12 = { now: new Date("2026-10-12T00:10:00.000Z") };
    const le13 = { now: new Date("2026-10-12T22:10:00.000Z") };
    expect(aufgabenFiltern([t], { ueberfaellig: true }, le12)).toEqual([]);
    expect(aufgabenFiltern([t], { ueberfaellig: true }, le13)).toHaveLength(1);
  });

  it("une echeance qui porte une HEURE VRAIE garde son instant", () => {
    // Ce que le banc `agenten-r20-kalender-und-vorschlaege` tient depuis
    // toujours, et qu'on ne casse pas : un jour nu est une journee, un
    // horodatage est un instant. Les deux lectures cohabitent.
    const t = { id: "a", status: "offen", deadline: "2026-06-15T10:00:00.000Z" };
    expect(istUeberfaellig(t, new Date("2026-06-15T10:00:00.000Z"))).toBe(false);
    expect(istUeberfaellig(t, new Date("2026-06-15T10:00:01.000Z"))).toBe(true);
  });

  it("un jour ecrit en clair (10 caracteres) s'ancre lui aussi a la fin du jour", () => {
    expect(fristVorbei("2026-10-12", new Date("2026-10-12T00:01:00.000Z"))).toBe(false);
    expect(fristVorbei("2026-10-12", new Date("2026-10-12T22:01:00.000Z"))).toBe(true);
  });

  it("une echeance absente ou illisible n'est jamais une echeance manquee", () => {
    expect(fristVorbei(null, new Date())).toBe(false);
    expect(fristVorbei("", new Date())).toBe(false);
    expect(fristVorbei("pas-une-date", new Date())).toBe(false);
    expect(istUeberfaellig({ status: "offen", deadline: "31.02.2026" }, new Date())).toBe(false);
  });

  it("une tache fermee n'est pas en retard, meme passee la date", () => {
    for (const status of ["erledigt", "geprueft", "storniert"])
      expect(istUeberfaellig({ status, deadline: MINUIT_UTC },
        new Date("2026-11-01T12:00:00.000Z")), status).toBe(false);
  });

  it("la journee de travail et la grille rangent la tache sur le MEME jour que le retard", () => {
    // La coherence que le defaut cassait : la grille (`deadlineTag`, le jour
    // local) la posait au 12.10 pendant que la pastille la disait deja en
    // retard. Le 12.10 a 08:00 Berlin elle est « heute », pas « ueberfaellig ».
    const t = { id: "a", status: "offen", deadline: MINUIT_UTC };
    expect(deadlineTag(t)).toBe("2026-10-12");
    const plan = meinArbeitstag([t], new Date("2026-10-12T06:00:00.000Z"));
    expect(plan.ueberfaellig).toEqual([]);
    expect(plan.heute.map((x) => x.id)).toEqual(["a"]);
  });
});
