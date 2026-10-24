// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · « FÜR LOHN FREIGEGEBEN » SE REPREND.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, §2, ligne 89) :
//  « Lohn-Klärung "für Lohn freigegeben" — lohn/klaerung.js:255 — débloque la
//  clôture du mois (abschluss/logic.js:322-323) — écran de reprise AUJOURD'HUI :
//  AUCUN : fragen refuse (:201), geklaert refuse (:238), KlaerungTab.jsx:148
//  masque tout — verdict IRRÉVERSIBLE — porte à écrire :
//  freigabeZuruecknehmen(id, grund, akteur) ». Rang 1 des priorités de l'audit
//  (« l'argent qu'on prend à un homme, sans recours »), point 4.
//
//  CE BANC JOUE LA PORTE sur le magasin en mémoire, puis REND l'écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { lohnKlaerungRepository, LOHN_KLAERUNG_QK, offeneFaelleImMonat } from "../klaerung.js";
import KlaerungTab from "../components/KlaerungTab.jsx";

// Le magasin DEMO des notifications rend une graine et n'enregistre pas les
// émissions : pour LIRE la cloche, on capture l'émission — même patron que
// `antraege/__tests__/abzug-kappung.test.js`.
globalThis.__glocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glocken.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-08";

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glocken.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

/** Un cas mené jusqu'au dernier mot du circuit. */
async function bisFreigegeben() {
  const f = await lohnKlaerungRepository.anlegen({
    name: "Lili Muster", monat: MONAT, schicht: "Speyer Bf · 2026-08-10",
    grund: "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen",
  }, "Lohnbüro");
  await lohnKlaerungRepository.geklaert(f.id, "Ausfall bezahlt laut Einsatzleitung", "Lohnbüro");
  return lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
}

describe("la porte — freigabeZuruecknehmen", () => {
  it("le cas redevient « geklärt » et retient de nouveau la clôture du mois", async () => {
    const frei = await bisFreigegeben();
    expect(frei.status).toBe("für Lohn freigegeben");
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT),
      "libéré, le cas ne retient plus le mois").toHaveLength(0);

    const zurueck = await lohnKlaerungRepository.freigabeZuruecknehmen(
      frei.id, "Freigabe auf den falschen Fall gesetzt", "Irina", "lohn");
    expect(zurueck.status, "le cas retombe sur « geklärt », pas plus bas").toBe("geklärt");
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT),
      "repris, il retient de nouveau la clôture du mois entier").toHaveLength(1);
  });

  it("rien n'est effacé : la reprise NOMME son auteur, son heure et son motif", async () => {
    const frei = await bisFreigegeben();
    const z = await lohnKlaerungRepository.freigabeZuruecknehmen(
      frei.id, "Zweite Schicht war nicht geprüft", "Irina", "lohn");
    expect(z.freigabeZurueckVon).toBe("Irina");
    expect(z.freigabeZurueckGrund).toBe("Zweite Schicht war nicht geprüft");
    expect(z.freigabeZurueckTs, "l'heure de la reprise est écrite").toBeTruthy();
    expect(z.freigegebenVon, "qui avait libéré reste au dossier").toBe("Lohnbüro");
  });

  it("SANS MOTIF, la porte refuse — comme la réouverture d'un mois", async () => {
    const frei = await bisFreigegeben();
    await expect(lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "   ", "Irina", "lohn"))
      .rejects.toThrow();
    const l = await lohnKlaerungRepository.liste();
    expect(l[0].status, "un refus n'écrit rien").toBe("für Lohn freigegeben");
  });

  it("un rôle SANS droit sur le domaine « abschluss » est refusé, et le refus le dit", async () => {
    const frei = await bisFreigegeben();
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
    // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins.
    // Les autres ne bougent pas, et la clause garde son sens. Re-visee 1:1.
    for (const drole of ["einsatzleiter", "verwaltung", "kraftstoff", "mitarbeiter"]) {
      await expect(
        lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "Weil ich will", "Wer", drole),
        `« ${drole} » ne reprend pas une Freigabe de paie`,
      ).rejects.toThrow(/Lohnbuchhaltung|Geschäftsführung|Administrator|Nur/);
    }
    const l = await lohnKlaerungRepository.liste();
    expect(l[0].status).toBe("für Lohn freigegeben");
  });

  it("un appelant SANS profil est refusé — la garde est obligatoire (Q26/Q29)", async () => {
    const frei = await bisFreigegeben();
    await expect(lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "Skript", "Skript"))
      .rejects.toThrow(/Rolle/);
  });

  it("MOIS CLOS : la porte refuse et NOMME la sortie — rouvrir le mois d'abord", async () => {
    const frei = await bisFreigegeben();
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Wilfrid", rolle: "master", erzwungen: true,
      schnappschuss: { lohn: { mitarbeiter: 1, netMin: 0, brutto: null, auszahlung: null } },
    });
    await expect(lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "Korrektur", "Irina", "lohn"))
      .rejects.toThrow(/geschlossen/);

    // Et la sortie fonctionne : on rouvre le mois, la reprise passe.
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur einer Freigabe",
      akteur: "Wilfrid", rolle: "master" });
    const z = await lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "Korrektur", "Irina", "lohn");
    expect(z.status).toBe("geklärt");
  });

  it("la ligne de Verlauf porte akteur, avant, après ET le motif (n°158)", async () => {
    const frei = await bisFreigegeben();
    await lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "Beleg fehlte doch", "Irina", "lohn");
    const zeile = (await verlaufListe()).find((e) => e.aktion === "lohnklaerung_freigabe_zurueckgenommen");
    expect(zeile, "la décision sort du module").toBeTruthy();
    expect(zeile.akteur, "un akteur est une PERSONNE, jamais un rôle").toBe("Irina");
    expect(zeile.vorher).toBe("für Lohn freigegeben");
    expect(zeile.nachher).toBe("geklärt");
    expect(zeile.grund).toBe("Beleg fehlte doch");
  });

  it("la cloche part au bureau de paie, avec un `id` déterministe", async () => {
    const frei = await bisFreigegeben();
    await lohnKlaerungRepository.freigabeZuruecknehmen(frei.id, "Beleg fehlte doch", "Irina", "lohn");
    const g = globalThis.__glocken.filter((n) => n.typ === "lohn_klaerung"
      && String(n.id || "").startsWith("lohnklaerung-freigabe-zurueck:"));
    expect(g.length, "une reprise sonne une cloche").toBe(1);
    expect(g[0].an, "elle va là où le fait se traite").toBe("dispo:lohn");
    expect(g[0].id, "`id` déterministe — deux reprises du même cas ne sonnent pas deux fois")
      .toBe(`lohnklaerung-freigabe-zurueck:${frei.id}`);
    expect(g[0].titel).toContain("Lili Muster");
    expect(g[0].text, "le motif voyage avec la cloche").toBe("Beleg fehlte doch");
    expect(g[0].ziel, "elle mène là où le fait se traite").toEqual({ view: "lohn" });
  });

  it("un cas qui N'EST PAS libéré ne se reprend pas — on ne fabrique pas une décision", async () => {
    const f = await lohnKlaerungRepository.anlegen(
      { name: "Marek", monat: MONAT, grund: "unklar" }, "Lohnbüro");
    await expect(lohnKlaerungRepository.freigabeZuruecknehmen(f.id, "Grund", "Irina", "lohn"))
      .rejects.toThrow();
  });
});

// ============================================================
//  L'ÉCRAN — le bouton est là pour le rôle habilité, absent pour les autres.
// ============================================================
const SD = { mitarbeiter: [{ id: "ma-1", name: "Lili Muster" }] };

const rendre = (drole, faelle) => {
  queryClient.setQueryData(LOHN_KLAERUNG_QK, faelle);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    // `suche` nomme quelqu'un : la liste montre TOUT ce qui le concerne,
    // y compris les cas déjà libérés (voir KlaerungTab#faelle).
    createElement(KlaerungTab, { einsaetze: [], sd: SD, toast: null, suche: "Lili", drole })));
};

const FREI_FALL = {
  id: "f-schirm", name: "Lili Muster", monat: MONAT, schicht: "Speyer Bf · 2026-08-10",
  grund: "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen",
  status: "für Lohn freigegeben", frage: null, antwort: null,
  entscheidung: "Ausfall bezahlt", geklaertVon: "Lohnbüro", geklaertTs: "2026-09-01T09:00:00.000Z",
  freigegebenVon: "Lohnbüro", freigabeTs: "2026-09-01T09:05:00.000Z",
  von: "Lohnbüro", createdAt: "2026-08-31T08:00:00.000Z",
};

describe("l'écran de la reprise", () => {
  for (const drole of ["master", "chefin", "lohn"]) {
    it(`« ${drole} » voit « ↩ Entscheidung zurücknehmen » sur un cas libéré`, () => {
      const html = rendre(drole, [FREI_FALL]);
      expect(html, "le cas libéré est bien rendu").toContain("Lili Muster");
      expect(html).toContain("Entscheidung zurücknehmen");
    });
  }

  // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
  // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins.
  // Les autres ne bougent pas, et la clause garde son sens. Re-visee 1:1.
  for (const drole of ["einsatzleiter", "verwaltung", "statistiker", "lnb"]) {
    it(`« ${drole} » LIT le cas et n'a aucune porte pour le reprendre`, () => {
      const html = rendre(drole, [FREI_FALL]);
      expect(html, "il voit toujours ce qui a été décidé").toContain("Lili Muster");
      expect(html, "un rôle sans droit ne voit pas la porte").not.toContain("zurücknehmen");
    });
  }

  it("un cas ENCORE OUVERT n'offre pas la reprise — il n'y a rien à reprendre", () => {
    const html = rendre("lohn", [{ ...FREI_FALL, status: "Klärung erforderlich",
      freigegebenVon: null, freigabeTs: null }]);
    expect(html).toContain("Fall anlegen");
    expect(html).not.toContain("zurücknehmen");
  });

  // ------------------------------------------------------------
  // 06.09.2026 — CE BANC SE RESSERRE, IL NE SE DÉSARME PAS.
  //
  // Il citait le LIBELLÉ du bouton (« geklärt »), pas sa règle. L'ordre de
  // Wilfrid du 06.09 (03 h 20) — « l'onglet Klärung dans Lohn doit être mieux
  // designé — les textes, etc. » — a retiré de cet écran le doublon que ce
  // libellé faisait : le jeton de statut dit DÉJÀ « geklärt », et le bouton
  // qui ouvrait la saisie répétait le même mot suivi de trois points de
  // suspension. Le geste porte maintenant le verbe de ce qu'il fait.
  //
  // CE QUE CE BANC A TOUJOURS DÉFENDU, et défend encore : sur un cas dont la
  // QUESTION EST PARTIE, le Lohn peut trancher sans attendre une réponse qui
  // ne vient pas. On l'exige par la porte — le bouton de la décision est
  // rendu — ET on interdit en plus le retour du doublon que l'ordre a retiré.
  // ------------------------------------------------------------
  it("la décision se prend AUSSI sur « Frage gesendet » — sans attendre la réponse", () => {
    const html = rendre("lohn", [{ ...FREI_FALL, status: "Frage gesendet",
      frage: "War Lili vor Ort?", freigegebenVon: null, freigabeTs: null }]);
    expect(html, "la question reste affichée").toContain("War Lili vor Ort?");
    expect(html, "le Lohn peut trancher sans attendre une réponse qui ne vient pas")
      .toContain("Entscheidung festhalten");
    expect(html, "le mot du statut ne revient pas sur un bouton (ordre du 06.09)")
      .not.toContain("geklärt …");
  });

  it("la reprise reste LISIBLE sur la carte une fois le cas re-libéré", () => {
    const html = rendre("lohn", [{ ...FREI_FALL,
      freigabeZurueckVon: "Irina", freigabeZurueckGrund: "Beleg fehlte doch",
      freigabeZurueckTs: "2026-09-02T07:00:00.000Z" }]);
    expect(html).toContain("Beleg fehlte doch");
    expect(html).toContain("Irina");
  });
});
