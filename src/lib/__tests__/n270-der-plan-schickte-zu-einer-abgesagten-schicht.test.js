// ============================================================
//  19.08 · DÉFAUT n°270 — LE MESSAGE ENVOYAIT QUELQU'UN SUR UN CHANTIER ANNULÉ.
//
//  Mesuré en production (KW 34, Do 20.08, P-TEST17-STORNO), la MÊME journée
//  dans deux états, à deux clics l'un de l'autre :
//
//      Wochenplan .......... « AUSFALL · BEZAHLT » écrit sur la case
//      message WhatsApp .... « 🏗 P-TEST17-STORNO — 100 SI
//                              🕒 Arbeitszeit: 07:00-15:00
//                              👥 Team: T4-MA-STORNO
//                              🧰 Material: P-N270-Warnkegel ×3 (LKW 7) »
//
//  Caractère pour caractère le texte d'une journée normale. C'est le document
//  que le salarié lit sur son téléphone pour savoir où il travaille : il part,
//  avec son matériel, sur une Schicht qui n'a pas lieu.
//
//  L'écran filtrait pourtant BIEN sur le statut — la même journée passée en
//  « Storniert » disparaissait complètement (mesuré : 2 destinataires → 1,
//  15:00 h → 7:30 h). Il filtrait avec la MAUVAISE règle : `wirk.zaehlt`,
//  celle contre laquelle `niemandVorOrt` prévient noir sur blanc dans
//  woche.js — elle rend TRUE pour « Ausfallschicht bezahlt ».
//
//  Famille (ii) : la valeur EXISTE et voyage sur l'Einsatz (`status`, `wirk`),
//  neuf modules la lisent sous le nom `niemandVorOrt` — le seul document remis
//  au salarié ne la lisait pas.
//
//  DEUXIÈME OCCURRENCE DE LA MÊME FAMILLE, corrigée dans le même commit :
//  `buildICS`, l'autre document qui dit « sois là ». Il naissait de
//  `nextShifts` → `geplanteSchicht` → `wirk.zaehlt` : le téléphone posait un
//  rendez-vous complet et TROIS rappels, dont « Schicht MORGEN — PSA
//  bereitlegen », pour une Schicht annulée.
//
//  LE JOUR N'EST PAS SUPPRIMÉ, IL EST NOMMÉ — un Ausfall bezahlt est PAYÉ.
//  L'effacer ferait mentir le message face au bulletin de paie. C'est déjà le
//  choix du plan PDF (`printEinsatzplan` imprime `D.status`) et de la carte
//  in-app du Mitarbeiter (puce `wchip` portant `wirk.label`).
// ============================================================
import { describe, it, expect } from "vitest";
import { planNachricht, planNachrichtenAlle, planEmpfaenger, findetStatt } from "../planNachricht.js";
// Les VRAIS modules voisins — étage KETTE. `weekEinsaetze` est l'amont qui
// fabrique l'Einsatz et pose son statut ; `buildICS` est l'aval qui produit
// l'autre document remis au salarié.
import { emptyBlock, weekEinsaetze, buildICS, niemandVorOrt, nextShifts } from "../woche.js";
import { statusWirkung } from "../lohn.js";

const MO = 0, DI = 1;
const SD = { mitarbeiter: [{ id: "m1", name: "Ali Arbeiter", tel: "49111" },
  { id: "m2", name: "Sam Sakra", tel: "49222" }] };

const mkPers = (funktion, name) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  [MO, DI].forEach((d) => { perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** Une semaine réelle : deux jours identiques (Mo + Di) sur le même chantier.
 *  Seul le STATUT du lundi change d'un cas à l'autre — une seule variable. */
function mkWoche(statusMontag) {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, 50667 Köln";
  [MO, DI].forEach((d) => {
    b.titles[d] = "P-BAU-270";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-270",
      tp: "Parkplatz Nord", ap: "Herr Bauleiter", kritisch: "JA" };
  });
  b.days[MO].status = statusMontag;
  b.pers = [mkPers("100 SI", "Ali Arbeiter"), mkPers("150 SA", "Sam Sakra")];
  b.mat = [{ tag: MO, name: "P-N270-Warnkegel", menge: 3, standort: "LKW 7" },
    { tag: DI, name: "P-N270-Absperrband", menge: 1, standort: "Lager" }];
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}

/** Le message tel que l'écran le construit : `weekEinsaetze` en amont. */
const nachricht = (statusMontag, name = "Ali Arbeiter") => {
  const week = mkWoche(statusMontag);
  return planNachricht(name, week, weekEinsaetze(week), 0, {}, SD);
};

/** Le bloc d'UN jour dans le message, découpé sur la ligne de titre. */
const tagesBlock = (msg, kopf) => {
  const teile = msg.split("\n\n").filter((t) => t.startsWith(kopf));
  return teile.length ? teile[0] : "";
};

const KEIN_EINSATZ = ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Ausfallschicht", "Storniert"];

describe("n°270 · UNIT — le message ne donne plus de consigne pour un jour annulé", () => {
  it("① la règle : `findetStatt` délègue au seul juge de l'application", () => {
    // Wortlaut/convention : `niemandVorOrt` est la question « quelqu'un va-t-il
    // sur le chantier ? ». Elle vaut pour TOUS les Ausfall, y compris BEZAHLT.
    expect(findetStatt({ status: "" }), "journée normale").toBe(true);
    expect(findetStatt({ status: "Erfolgreich" })).toBe(true);
    expect(findetStatt({ status: "Problem" }), "un problème n'annule pas la venue").toBe(true);
    KEIN_EINSATZ.forEach((st) => {
      expect(findetStatt({ status: st }), `« ${st} » : personne sur place`).toBe(false);
    });
  });

  it("② LE DÉFAUT : plus AUCUNE consigne sur un jour « Ausfallschicht bezahlt »", () => {
    const bloc = tagesBlock(nachricht("Ausfallschicht bezahlt"), "*Montag, 17.08.*");
    expect(bloc, "le jour doit rester dans le message").not.toBe("");
    // Chacune de ces lignes envoyait quelqu'un quelque part. Mesurées à l'écran
    // le 19.08 sur P-TEST17-STORNO, toutes présentes.
    expect(bloc, "🕒 l'horaire de travail").not.toContain("Arbeitszeit:");
    expect(bloc, "🧰 le matériel à emporter").not.toContain("Material:");
    expect(bloc, "📍 le point de rendez-vous").not.toContain("Treffpunkt:");
    expect(bloc, "➡️ l'itinéraire").not.toContain("Route:");
    expect(bloc, "🗺 l'adresse du chantier").not.toContain("Adresse:");
    expect(bloc, "👤 l'interlocuteur sur place").not.toContain("Ansprechpartner:");
    expect(bloc, "👥 l'équipe à rejoindre").not.toContain("Team:");
    expect(bloc, "⭐ le Sakra de la Schicht").not.toContain("Sakra");
    expect(bloc, "⚠️ l'appel à la vigilance").not.toContain("KRITISCHER");
  });

  it("③ …mais le jour est NOMMÉ, pas effacé : il est payé", () => {
    const bloc = tagesBlock(nachricht("Ausfallschicht bezahlt"), "*Montag, 17.08.*");
    expect(bloc).toContain("Fällt aus");
    expect(bloc, "le statut exact, comme sur le PDF et la carte in-app").toContain("Ausfall · bezahlt");
    expect(bloc, "quel chantier tombe").toContain("P-BAU-270");
    expect(bloc, "l'instruction qui remplace toutes les autres").toContain("Bitte nicht anreisen.");
  });

  it("④ l'aperçu de la semaine cesse de compter le jour annulé", () => {
    // Mesuré en production : 2 Einsätze · 15:00 h alors qu'une seule journée
    // avait lieu. Les deux nombres annonçaient du travail à faire.
    expect(nachricht("").split("\n").find((l) => l.startsWith("*Deine Woche im Überblick:*")))
      .toBe("*Deine Woche im Überblick:* 2 Einsätze · 15:00 h netto");
    expect(nachricht("Ausfallschicht bezahlt").split("\n").find((l) => l.startsWith("*Deine Woche im Überblick:*")))
      .toBe("*Deine Woche im Überblick:* 1 Einsatz · 7:30 h netto · 1× Ausfall"); // R34 : singulier
  });

  it("⑤ le VOISIN reste intact : le jour qui a lieu garde toutes ses consignes", () => {
    // Le contre-poison : un correctif qui viderait le message tout entier
    // passerait ② et ③. Le mardi, lui, ne bouge pas d'un caractère.
    const avant = tagesBlock(nachricht(""), "*Dienstag, 18.08.*");
    const apres = tagesBlock(nachricht("Ausfallschicht bezahlt"), "*Dienstag, 18.08.*");
    expect(apres).toBe(avant);
    expect(apres).toContain("🕒 Arbeitszeit: 07:00-15:00");
    expect(apres).toContain("🧰 Material: P-N270-Absperrband ×1 (Lager)");
    expect(apres).toContain("📍 Treffpunkt: Parkplatz Nord");
    expect(apres).toContain("⚠️ KRITISCHER EINSATZ");
  });

  it("⑥ les quatre statuts « personne sur place » sont traités pareil", () => {
    KEIN_EINSATZ.forEach((st) => {
      const bloc = tagesBlock(nachricht(st), "*Montag, 17.08.*");
      expect(bloc, `« ${st} » : pas de matériel à emporter`).not.toContain("Material:");
      expect(bloc, `« ${st} » : le jour reste nommé`).toContain("Fällt aus");
    });
  });
});

describe("n°270 · KETTE — l'amont pose le fait, l'aval le respecte", () => {
  it("⑦ AMONT · `weekEinsaetze` porte le statut, et l'ANCIENNE règle le laissait passer", () => {
    // Le message n'est pas nourri d'un Einsatz fabriqué : il vient du module
    // voisin réel. C'est LUI qui décide de `status` et de `wirk`.
    const week = mkWoche("Ausfallschicht bezahlt");
    const eins = weekEinsaetze(week);
    const montag = eins.find((e) => e.tag === MO && e.name === "Ali Arbeiter");
    expect(montag, "l'amont livre bien l'Einsatz du lundi").toBeTruthy();
    expect(montag.status).toBe("Ausfallschicht bezahlt");
    expect(montag.wirk.label).toBe("Ausfall · bezahlt");
    // Les deux règles se contredisent — et l'écran consultait la mauvaise.
    expect(statusWirkung(montag.status).zaehlt, "l'ancienne règle : « ça compte »").toBe(true);
    expect(niemandVorOrt(montag.status), "la bonne : « personne n'y va »").toBe(true);
  });

  it("⑧ AVAL · le TXT « Alle Texte kopieren » porte l'annulation aux DEUX collègues", () => {
    const week = mkWoche("Ausfallschicht bezahlt");
    const eins = weekEinsaetze(week);
    expect(planEmpfaenger(eins)).toEqual(["Ali Arbeiter", "Sam Sakra"]);
    const txt = planNachrichtenAlle(week, eins, 0, {}, SD);
    expect(txt.match(/Fällt aus/g) || [], "un avis d'annulation par destinataire").toHaveLength(2);
    expect(txt, "et plus aucune consigne de matériel pour le lundi")
      .not.toContain("P-N270-Warnkegel");
    expect(txt, "le mardi garde le sien").toContain("P-N270-Absperrband");
  });

  it("⑨ AVAL · le calendrier (.ics) ne pose plus de rendez-vous ni de rappels", () => {
    // 2e occurrence de la famille. `buildICS` est un module voisin réel : il
    // relit le même fait par `nextShifts`.
    const data = { weeks: [mkWoche("Ausfallschicht bezahlt")], stammdaten: SD };
    const geplant = nextShifts(data, "Ali Arbeiter", new Date(2026, 7, 1));
    expect(geplant, "l'amont propose toujours les deux jours").toHaveLength(2);

    const ics = buildICS("Ali Arbeiter", data, {});
    // revue 11.11 (P001-4) : le fichier annule aussi les UID de POSITION des imports d'avant (« Alter Eintrag ») — ils sont à part, et tous CANCELLED
    const alle = ics.split("BEGIN:VEVENT").slice(1);
    const alte = alle.filter((ev) => ev.includes("SUMMARY:Alter Eintrag (ersetzt)"));
    expect(alte.every((ev) => ev.includes("STATUS:CANCELLED") && !ev.includes("BEGIN:VALARM"))).toBe(true);
    const events = alle.filter((ev) => !alte.includes(ev));
    expect(events).toHaveLength(2);
    const [lundi, mardi] = events;

    expect(lundi, "la norme iCalendar a son mot pour ça").toContain("STATUS:CANCELLED");
    expect(lundi).toContain("SUMMARY:ENTFÄLLT: P-BAU-270");
    expect(lundi, "aucun rappel — surtout pas « PSA bereitlegen »").not.toContain("BEGIN:VALARM");
    expect(lundi, "ni point de rendez-vous").not.toContain("LOCATION:");

    // Le voisin intact : la journée qui a lieu garde son rendez-vous complet.
    expect(mardi).not.toContain("STATUS:CANCELLED");
    expect(mardi).toContain("SUMMARY:Schicht P-BAU-270 (100 SI)");
    expect(mardi.match(/BEGIN:VALARM/g) || [], "ses trois rappels").toHaveLength(3);
    expect(mardi).toContain("LOCATION:Parkplatz Nord");
  });

  it("⑩ une semaine ENTIÈREMENT annulée reste adressée : elle est payée", () => {
    // Le salarié doit apprendre l'annulation. Le faire disparaître de la liste
    // des destinataires serait le même défaut, à l'envers.
    const week = mkWoche("Ausfallschicht bezahlt");
    week.blocks[0].days[DI].status = "Ausfallschicht bezahlt";
    const eins = weekEinsaetze(week);
    expect(planEmpfaenger(eins)).toContain("Ali Arbeiter");
    const msg = planNachricht("Ali Arbeiter", week, eins, 0, {}, SD);
    expect(msg).toContain("*Deine Woche im Überblick:* 0 Einsätze · 0:00 h netto · 2× Ausfall");
    expect(msg.match(/Fällt aus/g) || []).toHaveLength(2);
    expect(msg, "aucune consigne nulle part").not.toContain("Arbeitszeit:");
  });
});
