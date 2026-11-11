// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « abschluss » (mod-abschluss-1111)
//
//  Cinq fautes de comportement, chacune jouée ici (rouge avant, vert après) :
//   F1 · le point de restauration ne se disait pas sur le mois ROUVERT ;
//   F2 · sa date sortait dans la langue et le fuseau du navigateur ;
//   F3 · un mois entouré d'espaces posait un verrou que personne ne lit ;
//   F4 · un journal en panne APRÈS le verrou faisait échouer le geste :
//        mois fermé, ni cloche ni livres, et l'écran disait « erreur » ;
//   F5 · le motif de réouverture tapé pour un mois suivait sur un autre ;
//   F6 · une photo sans `lohn` blanchissait l'écran.
//  Monde de banc inventé : aucun nom ni chiffre réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const journal = vi.hoisted(() => ({ panne: false }));
vi.mock("../../../lib/verlauf.js", async (echt) => {
  const m = await echt();
  return { ...m, logEreignis: (...a) => (journal.panne
    ? Promise.reject(new Error("Verlauf nicht erreichbar")) : m.logEreignis(...a)) };
});

import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";
import { feldFuerMonat } from "../dialogTexte.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

const MONAT = "2026-09";
const FOTO = { lohn: { mitarbeiter: 3, netMin: 600, brutto: 1234.5, auszahlung: 1100 }, offenBeimSchliessen: 0 };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
  journal.panne = false;
});

const rendre = (ab, drole = "master") => {
  queryClient.setQueryData(["abschluss", MONAT], ab);
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MonatsAbschluss monat={MONAT} monatLabel="September 2026" pruefung={null} lohnRes={null}
        drole={drole} toast={null} goto={null} nurZustand />
    </QueryClientProvider>,
  );
};
const filet = (html) => (html.match(/data-anker="lohn-abschluss-oeffnen-sicherung"[^>]*>([^<]*)/) || [])[1] || null;

describe("F1/F2 · le point de restauration se dit là où il sert, à l'heure de Berlin", () => {
  // 22:30 UTC le 03.10 = 00:30 le 04.10 à Berlin (heure d'été).
  const VOM = "2026-10-03T22:30:00.000Z";

  it("F1 — sur le mois ROUVERT (juste après la réouverture) la ligne paraît", () => {
    const html = rendre({ monat: MONAT, status: "offen", schnappschuss: FOTO,
      sicherungVorOeffnenVom: VOM, wiedergeoeffnetGrund: "Abzug korrigieren", verlauf: [] });
    expect(filet(html), "le filet ne se dit pas sur le mois rouvert").toBeTruthy();
    expect(html).toContain("System-Health");
  });

  it("F1 — sur le mois refermé elle reste, et une seule fois", () => {
    const html = rendre({ monat: MONAT, status: "geschlossen", schnappschuss: FOTO,
      sicherungVorOeffnenVom: VOM, verlauf: [] });
    expect(html.split('data-anker="lohn-abschluss-oeffnen-sicherung"').length - 1).toBe(1);
  });

  it("F1 — un mois ouvert qui n'a jamais été rouvert ne promet aucun filet", () => {
    expect(filet(rendre({ monat: MONAT, status: "offen", verlauf: [] }))).toBeNull();
    expect(filet(rendre(null))).toBeNull();
  });

  it("F2 — la date est le jour et l'heure de BERLIN, en écriture allemande", () => {
    const html = rendre({ monat: MONAT, status: "geschlossen", schnappschuss: FOTO,
      sicherungVorOeffnenVom: VOM, verlauf: [] });
    expect(filet(html)).toContain("04.10.2026, 00:30");
    expect(filet(html)).not.toMatch(/AM|PM|10\/[34]\/2026/);
  });
});

describe("F3 · un mois entouré d'espaces est le même mois", () => {
  it("fermer « ␠2026-08␠ » pose le verrou sous « 2026-08 », pas sous une clé invisible", async () => {
    await abschlussRepository.schliessen({ monat: " 2026-08 ", rolle: "master", akteur: "GF", schnappschuss: FOTO });
    expect(Object.keys(await sGet(ABSCHLUSS_KEY, {}))).toEqual(["2026-08"]);
    expect(await abschlussRepository.istGeschlossen("2026-08")).toBe(true);
    expect((await abschlussRepository.fuerMonat("2026-08")).monat).toBe("2026-08");
  });

  it("la question « est-il fermé ? » et la réouverture le trouvent aussi avec des espaces", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO });
    expect(await abschlussRepository.istGeschlossen(" 2026-08\n")).toBe(true);
    const r = await abschlussRepository.oeffnen({ monat: " 2026-08 ", grund: "Korrektur", rolle: "master", akteur: "GF" });
    expect(r.status).toBe("offen");
    expect(Object.keys(await sGet(ABSCHLUSS_KEY, {}))).toEqual(["2026-08"]);
  });

  it("un second appel avec espaces ne ferme pas « une deuxième fois »", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF" });
    await expect(abschlussRepository.schliessen({ monat: "2026-08 ", rolle: "master", akteur: "GF" }))
      .rejects.toThrow("Monat ist bereits geschlossen");
  });

  it("les refus d'avant tiennent : mois absent, mois impossible", async () => {
    await expect(abschlussRepository.schliessen({ monat: "   ", rolle: "master" })).rejects.toThrow("Monat fehlt (JJJJ-MM)");
    await expect(abschlussRepository.schliessen({ monat: null, rolle: "master" })).rejects.toThrow("Monat fehlt (JJJJ-MM)");
    await expect(abschlussRepository.schliessen({ monat: "2026-13", rolle: "master" })).rejects.toThrow("Monat fehlt (JJJJ-MM)");
    expect(await abschlussRepository.fuerMonat(null)).toBeNull();
  });
});

describe("F4 · le journal en panne après le verrou ne laisse pas un geste à moitié fait", () => {
  // Même écoute que le banc de la décision 10 : on lit ce que la porte ENVOIE.
  const gesendet = [];
  let echt = null;
  beforeEach(() => {
    gesendet.length = 0;
    echt = notificationsRepository.sende;
    notificationsRepository.sende = async (n) => { gesendet.push(n); return echt.call(notificationsRepository, n); };
  });
  afterEach(() => { notificationsRepository.sende = echt; });
  const glocken = async () => gesendet.filter((n) => String(n.id || "").startsWith("lohn-monat-geschlossen:2026-08"));

  it("fermer : le mois est clos, le geste RÉUSSIT, la cloche part, les livres sont demandés", async () => {
    journal.panne = true;
    const r = await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO });
    expect(r.status).toBe("geschlossen");
    expect(r.dokumentationen, "les livres du mois n'ont pas été demandés").toBeTruthy();
    expect(await abschlussRepository.istGeschlossen("2026-08")).toBe(true);
    const g = await glocken();
    expect(g.map((n) => n.an).sort()).toEqual(["dispo:chefin", "dispo:lohn"]);
    expect(g.every((n) => n.typ === "lohn_monat_geschlossen")).toBe(true);
    // la trace n'est pas perdue : elle est dans l'enregistrement du mois
    expect(r.verlauf.map((v) => v.aktion)).toEqual(["geschlossen"]);
  });

  it("rouvrir : le mois est rouvert, le geste RÉUSSIT, la cloche annonce la réouverture", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO });
    journal.panne = true;
    const r = await abschlussRepository.oeffnen({ monat: "2026-08", grund: "Abzug korrigieren", rolle: "master", akteur: "GF" });
    expect(r.status).toBe("offen");
    const g = (await glocken()).slice(2);   // les deux premières sont celles de la clôture
    expect(g.length).toBe(2);
    expect(g.every((n) => n.typ === "lohn_monat_wieder_geoeffnet"), "la cloche affirme encore un verrou levé").toBe(true);
    expect(r.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet"]);
  });

  it("sans panne, la trace part toujours au Verlauf (rien n'est assoupli)", async () => {
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF" });
    const spur = (await verlaufListe("lohn")).filter((e) => e.aktion === "lohn_monat_geschlossen");
    expect(spur.length).toBe(1);
    expect(spur[0].ref).toBe("2026-08");
  });
});

describe("F5 · un état saisi appartient au mois pour lequel il a été saisi", () => {
  it("le motif tapé pour septembre ne vaut pas pour août", () => {
    const satz = { monat: "2026-09", wert: "Steuerklasse korrigieren" };
    expect(feldFuerMonat(satz, "2026-09", "")).toBe("Steuerklasse korrigieren");
    expect(feldFuerMonat(satz, "2026-08", "")).toBe("");
  });
  it("le formulaire ouvert sur septembre est fermé sur août, et rien n'est ouvert au départ", () => {
    expect(feldFuerMonat({ monat: "2026-09", wert: true }, "2026-08", false)).toBe(false);
    expect(feldFuerMonat(null, "2026-09", false)).toBe(false);
    expect(feldFuerMonat(undefined, "2026-09", "")).toBe("");
  });
  it("au premier rendu le panneau ne montre aucun formulaire de réouverture, seulement sa porte", () => {
    const html = rendre({ monat: MONAT, status: "geschlossen", schnappschuss: FOTO, verlauf: [] });
    expect(html).toContain('data-anker="lohn-abschluss-oeffnen"');
    expect(html).not.toContain('data-anker="lohn-abschluss-oeffnen-grund"');
  });
});

describe("F6 · une photo abîmée ne blanchit pas l'écran", () => {
  it("photo sans `lohn` : le mois clos se rend, avec sa porte de réouverture", () => {
    let html = null;
    expect(() => { html = rendre({ monat: MONAT, status: "geschlossen", geschlossenVon: "Lohnbuchhaltung",
      schnappschuss: { monat: MONAT, erstelltAm: "2026-10-01T06:00:00.000Z" }, verlauf: [] }); }).not.toThrow();
    expect(html).toContain("Monat geschlossen");
    expect(html).toContain('data-anker="lohn-abschluss-oeffnen"');
  });
  it("photo entière : les chiffres figés paraissent comme avant", () => {
    const html = rendre({ monat: MONAT, status: "geschlossen", schnappschuss: FOTO, verlauf: [] });
    expect(html).toContain("1.234,50");
    expect(html).toContain("10:00");
  });
});
