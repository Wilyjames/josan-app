// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · LA FREIGABE DU LOHN, PAR SALARIÉ.
//
//  CE QUI ÉTAIT MESURÉ (liste A, « argent », S24/S40) : « `lohnRepository`
//  n'expose aucune `freigeben()` ; `freigegebenVon` / `freigabeTs` ne sont
//  écrits que par la graine de démo. Porte neuve complète : qui libère, ce que
//  la Freigabe verrouille, qui la voit, comment elle se reprend. »
//
//  Ce banc joue la porte sur le magasin en mémoire (MEM/DEMO), puis REND
//  l'écran du Lohn-Monat. Il vérifie aussi la décision C5 : les quatre boutons
//  d'export lisent le domaine `lohn_export`, et le tableau des Abzüge le
//  domaine `lohn_abzuege`.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import {
  lohnRepository, LOHN_FREIGABE_KEY, LOHN_FREIGABE_QK,
  freigabeSchluessel, istFreigegeben,
} from "../repository.js";
import { lohnSchreibRollen, darfLohn } from "../rechte.js";
import { bueroRepository } from "../buero.js";
import { LOHN_KONFIG_DEF } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";
import LohnBereich from "../components/LohnBereich.jsx";

globalThis.__glockenFreigabe = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenFreigabe.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-08";
const MA = "ma-lili";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenFreigabe.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

const frei = (extra = {}) => lohnRepository.freigeben({
  monat: MONAT, mitarbeiterId: MA, name: "Lili Muster",
  akteur: "Irina", drole: "lohn", ...extra });

describe("la porte — freigeben", () => {
  it("la paie d'un homme s'arrête sur un mois : qui a libéré, et quand", async () => {
    const r = await frei();
    expect(r.status).toBe("freigegeben");
    expect(r.freigegebenVon).toBe("Irina");
    expect(r.freigabeTs, "l'heure est écrite").toBeTruthy();
    const alle = await sGet(LOHN_FREIGABE_KEY, {});
    expect(alle[freigabeSchluessel(MONAT, MA)].status).toBe("freigegeben");
  });

  it("UN HOMME, UN MOIS : la clé ne mélange ni deux hommes ni deux mois", async () => {
    await frei();
    await lohnRepository.freigeben({ monat: "2026-07", mitarbeiterId: MA,
      akteur: "Irina", drole: "lohn" });
    const alle = await lohnRepository.freigaben();
    expect(Object.keys(alle)).toHaveLength(2);
    expect(istFreigegeben(alle, MONAT, MA)).toBe(true);
    expect(istFreigegeben(alle, MONAT, "ma-marek"), "le voisin n'est pas libéré").toBe(false);
  });

  it("libérer DEUX FOIS le même mois est refusé — on ne réécrit pas une date", async () => {
    await frei();
    await expect(frei()).rejects.toThrow(/bereits/i);
  });

  it("un rôle SANS droit est refusé, et le refus NOMME la liste effective", async () => {
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
    // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins —
    // il ecrit desormais les cinq domaines de la paie (roles.js l.1142, 1250,
    // 1436-1438). Les autres temoins ne bougent pas, et la clause garde son
    // sens. Clause re-visee 1:1.
    for (const drole of ["einsatzleiter", "verwaltung", "kraftstoff", "mitarbeiter"]) {
      await expect(frei({ drole }), `« ${drole} » ne libère pas un salaire`).rejects.toThrow(/Nur/);
    }
    expect(Object.keys(await lohnRepository.freigaben()), "un refus n'écrit rien").toHaveLength(0);
  });

  it("un appelant SANS profil est refusé — la garde est obligatoire", async () => {
    await expect(frei({ drole: null })).rejects.toThrow(/Rolle/);
  });

  it("MOIS CLOS : la porte refuse et NOMME la sortie — rouvrir le mois d'abord", async () => {
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Wilfrid", rolle: "master", erzwungen: true,
      schnappschuss: { lohn: { mitarbeiter: 1, netMin: 0, brutto: null, auszahlung: null } },
    });
    await expect(frei()).rejects.toThrow(/geschlossen/);
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur",
      akteur: "Wilfrid", rolle: "master" });
    expect((await frei()).status).toBe("freigegeben");
  });

  it("la ligne de Verlauf porte akteur, avant et après (n°158)", async () => {
    await frei();
    const zeile = (await verlaufListe()).find((e) => e.aktion === "lohn_freigegeben");
    expect(zeile, "la décision sort du module").toBeTruthy();
    expect(zeile.akteur, "un akteur est une PERSONNE").toBe("Irina");
    expect(zeile.vorher).toBe("offen");
    expect(zeile.nachher).toBe("freigegeben");
    expect(zeile.ref).toBe(freigabeSchluessel(MONAT, MA));
  });

  it("la cloche part au MITARBEITER — c'est son salaire", async () => {
    await frei();
    const g = globalThis.__glockenFreigabe.filter((n) => n.typ === "lohn_freigabe");
    expect(g).toHaveLength(1);
    expect(g[0].an).toBe("ma:" + MA);
    expect(g[0].id, "`id` déterministe").toBe(`lohn-freigabe:${freigabeSchluessel(MONAT, MA)}`);
    expect(g[0].text).toContain(MONAT);
  });
});

describe("ce que la Freigabe VERROUILLE", () => {
  it("libéré, le mois de cet homme ne se réécrit plus « en passant »", async () => {
    expect(await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: MA }),
      "avant la Freigabe, rien ne s'oppose à une écriture").toBeNull();
    await frei();
    const sperre = await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: MA });
    expect(sperre, "le verrou parle, et il nomme la sortie").toBeTruthy();
    expect(sperre).toMatch(/zurücknehmen/);
  });

  it("le verrou ne déborde ni sur le voisin ni sur le mois d'à côté", async () => {
    await frei();
    expect(await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: "ma-marek" })).toBeNull();
    expect(await lohnRepository.freigabeSperre({ monat: "2026-07", mitarbeiterId: MA })).toBeNull();
  });

  it("LA PORTE DES HEURES LE POSE : une heure de bureau ne s'ajoute plus après la Freigabe", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-08-12",
      stunden: 4, notiz: "Ablage", akteur: "Irina" });
    expect(e.stunden, "avant la Freigabe, la saisie passe").toBe(4);
    await frei();
    await expect(bueroRepository.eintragen({ maId: MA, datum: "2026-08-13",
      stunden: 3, akteur: "Irina" }), "après la Freigabe, elle refuse et nomme la sortie")
      .rejects.toThrow(/zurücknehmen/);
    // Et le verrou ne déborde pas : le voisin et le mois d'à côté écrivent.
    const v = await bueroRepository.eintragen({ maId: "ma-marek", datum: "2026-08-13",
      stunden: 3, akteur: "Irina" });
    expect(v.stunden).toBe(3);
  });

  it("corriger une heure DÉJÀ libérée est refusé par le même verrou", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-08-12",
      stunden: 4, akteur: "Irina" });
    await frei();
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 6,
      grund: "Tippfehler", akteur: "Irina", rolle: "lohn" })).rejects.toThrow(/zurücknehmen/);
    // La reprise motivée rouvre la porte — c'est exactement ce qu'elle sert.
    await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Stunde fehlte", akteur: "Irina", drole: "lohn" });
    const k = await bueroRepository.bearbeiten({ id: e.id, stunden: 6,
      grund: "Tippfehler", akteur: "Irina", rolle: "lohn" });
    expect(k.stunden).toBe(6);
  });

  it("une Freigabe REPRISE lève le verrou — c'est à cela qu'elle sert", async () => {
    await frei();
    await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Eine Schicht fehlte", akteur: "Irina", drole: "lohn" });
    expect(await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: MA })).toBeNull();
  });
});

describe("la porte — freigabeZuruecknehmen", () => {
  it("rien n'est effacé : la reprise NOMME son auteur, son heure, son motif — et qui avait libéré", async () => {
    await frei();
    const z = await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Eine Schicht fehlte", akteur: "Wilfrid", drole: "master" });
    expect(z.status).toBe("zurückgenommen");
    expect(z.freigabeZurueckVon).toBe("Wilfrid");
    expect(z.freigabeZurueckGrund).toBe("Eine Schicht fehlte");
    expect(z.freigabeZurueckTs).toBeTruthy();
    expect(z.freigegebenVon, "qui avait libéré reste au dossier").toBe("Irina");
    expect(z.freigabeTs).toBeTruthy();
  });

  it("SANS MOTIF, la porte refuse — et rien n'a bougé", async () => {
    await frei();
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "   ", akteur: "Irina", drole: "lohn" })).rejects.toThrow(/Grund/);
    const alle = await lohnRepository.freigaben();
    expect(alle[freigabeSchluessel(MONAT, MA)].status).toBe("freigegeben");
  });

  it("un rôle SANS droit est refusé", async () => {
    await frei();
    for (const drole of ["einsatzleiter", "verwaltung", "lnb", "mitarbeiter"]) {
      await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
        grund: "Weil ich will", akteur: "Wer", drole })).rejects.toThrow(/Nur/);
    }
  });

  it("MOIS CLOS : la reprise refuse aussi — la photo du mois ne se rouvre pas par la bande", async () => {
    await frei();
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Wilfrid", rolle: "master", erzwungen: true,
      schnappschuss: { lohn: { mitarbeiter: 1, netMin: 0, brutto: null, auszahlung: null } },
    });
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Korrektur", akteur: "Irina", drole: "lohn" })).rejects.toThrow(/geschlossen/);
  });

  it("une Freigabe qui n'existe pas ne se reprend pas — on ne fabrique pas une décision", async () => {
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Grund", akteur: "Irina", drole: "lohn" })).rejects.toThrow(/nicht freigegeben/);
  });

  it("la ligne de Verlauf porte le MOTIF (n°158), et la cloche le porte au Mitarbeiter", async () => {
    await frei();
    await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Beleg fehlte doch", akteur: "Irina", drole: "lohn" });
    const zeile = (await verlaufListe()).find((e) => e.aktion === "lohn_freigabe_zurueckgenommen");
    expect(zeile.akteur).toBe("Irina");
    expect(zeile.vorher).toBe("freigegeben");
    expect(zeile.nachher).toBe("zurückgenommen");
    expect(zeile.grund).toBe("Beleg fehlte doch");
    const g = globalThis.__glockenFreigabe.filter((n) => String(n.id || "")
      .startsWith("lohn-freigabe-zurueck:"));
    expect(g).toHaveLength(1);
    expect(g[0].an).toBe("ma:" + MA);
    expect(g[0].text).toContain("Beleg fehlte doch");
  });

  it("reprise puis nouvelle Freigabe : l'histoire de la ligne reste lisible", async () => {
    await frei();
    await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Eine Schicht fehlte", akteur: "Irina", drole: "lohn" });
    const r = await frei({ akteur: "Irina" });
    expect(r.status).toBe("freigegeben");
    expect(r.freigabeZurueckGrund, "la reprise passée reste au dossier").toBe("Eine Schicht fehlte");
  });
});

// ============================================================
//  DÉCISION C5 — les deux domaines de droit de la paie.
// ============================================================
describe("les domaines lohn_abzuege / lohn_export (décision C5)", () => {
  it("standard [master, chefin, lohn] — même quand la matrice ne connaît pas encore le domaine", () => {
    for (const b of ["lohn", "lohn_abzuege", "lohn_export"]) {
      expect(lohnSchreibRollen(b, null), b).toContain("master");
      expect(darfLohn(b, "lohn", null), b).toBe(true);
      expect(darfLohn(b, "einsatzleiter", null), b).toBe(false);
    }
  });

  it("une surcharge de la Geschäftsführung est lue, et l'Administrator n'en sort jamais", () => {
    expect(lohnSchreibRollen("lohn_export", { lohn_export: ["statistiker"] }))
      .toEqual(["master", "statistiker"]);
  });
});

// ============================================================
//  L'ÉCRAN — le bouton est là pour le rôle habilité, absent pour les autres.
// ============================================================
const MONTAG = "2026-08-24T00:00:00.000Z";
const SD = {
  mitarbeiter: [{ id: MA, name: "Lili Muster" }],
  loehne: { [MA]: { satz: 18 } },
};
function woche() {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Homburg";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "Lili Muster" : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: "24.08-30.08", monday: MONTAG, blocks: [b] };
}

const rendre = (drole, schreibrechte = null, freigaben = {}) => {
  // Le rendu serveur ne joue aucune requête : sans la Konfig en main, l'écran
  // rend « Lädt … » et ne prouve rien. On la pose, comme la liste des Freigaben.
  // `nurBestaetigt: false` — sans confirmation seedée, la règle standard ne
  // compterait AUCUNE heure et le tableau n'aurait aucune ligne à libérer.
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, freigaben);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, {
      data: { weeks: [woche()], stammdaten: { ...SD, ...(schreibrechte ? { schreibrechte } : {}) } },
      ist: {}, setStammdaten: () => {}, toast: () => {}, drole, goto: () => {},
    })));
};

const FREI_ZEILE = (monat) => ({
  [`${monat}|${MA}`]: { monat, mitarbeiterId: MA, name: "Lili Muster",
    status: "freigegeben", freigegebenVon: "Irina", freigabeTs: "2026-09-01T09:00:00.000Z" },
});

describe("l'écran du Lohn-Monat", () => {
  for (const drole of ["master", "chefin", "lohn"]) {
    it(`« ${drole} » voit « 💶 Lohn freigeben » sur la ligne du salarié`, () => {
      const html = rendre(drole);
      expect(html, "la ligne du salarié est rendue").toContain("Lili Muster");
      expect(html).toContain("Lohn freigeben");
    });
  }

  // « einsatzleiter » n'entre même pas dans cet onglet (Bloc 15 : il ne voit
  // que le SUIVI Büro) — les rôles ci-dessous, eux, lisent bien le Lohn-Monat.
  // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
  // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins —
  // il ecrit desormais les cinq domaines de la paie (roles.js l.1142, 1250,
  // 1436-1438). Les autres temoins ne bougent pas, et la clause garde son
  // sens. Clause re-visee 1:1.
  for (const drole of ["verwaltung", "statistiker"]) {
    it(`« ${drole} » LIT le mois et n'a aucune porte pour libérer un salaire`, () => {
      const html = rendre(drole);
      expect(html, "un rôle sans droit ne voit pas la porte").not.toContain("Lohn freigeben");
    });
  }

  it("une ligne DÉJÀ libérée montre le verrou et la porte de retour, pas un second « freigeben »", () => {
    const html = rendre("lohn", null, FREI_ZEILE(MONAT));
    expect(html, "la ligne du salarié est rendue").toContain("Lili Muster");
    expect(html, "le verrou se voit").toContain("freigegeben");
    expect(html).toContain("Freigabe zurücknehmen");
  });

  it("les quatre boutons d'export sont réservés au domaine lohn_export, et le refus se LIT", () => {
    const oui = rendre("lohn");
    expect(oui).toContain("DATEV");
    const non = rendre("verwaltung");
    expect(non, "un export de paie ne sort pas pour qui passe par là").not.toContain("DATEV");
    expect(non, "le bouton absent dit pourquoi").toContain("Export nur für die Lohnbuchhaltung");
  });

  it("la surcharge de la matrice ouvre l'export à qui la GF y met", () => {
    expect(rendre("statistiker", { lohn_export: ["lohn", "statistiker"] })).toContain("DATEV");
  });
});
