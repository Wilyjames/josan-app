// ============================================================
//  17.11.2026 · PROJEKTIERUNG · BANC « LES PLANS QUI VONT ENSEMBLE »
//
//  Le plan « Auf- und Abbau Feste Absperrung » cite en 1.7 le plan des
//  travaux qu'il sert. Tout est inventé (numéros XX9-26-0000n).
//    ① la lecture élargie relève 1.7 et les plans cités ; sans elle, rien ;
//    ② la ligne d'index ne gagne le champ que s'il y a un renvoi ;
//    ③ le lien se lit dans les deux sens ;
//    ④ la liste et le rapport de lecture le montrent.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell, planNummernIn, weitereAngabenLesen } from "../siplaModell.js";
import { kopfAngaben } from "../dossier.js";
import { planBezuege, planBezug } from "../planBezug.js";
import { lesebericht } from "../lesebericht.js";
import DossierListe from "../components/DossierListe.jsx";
import { schulfall, z } from "./siplaFixture.js";

const ZEILEN_17 = (text) => [
  z("1.7 Weitere Angaben (z. B. bei Maschinen: Sicherung der Ausgänge zum Nachbargleis werden gemäß § 4 (8) Nr. 2 DGUV Vorschrift 78 verriegelt,"),
  z("Sicherheitsabstand von Maschinen und Geräten, Auf- und Abrüsten von Maschinen):"),
  ...(text ? [z(text)] : []),
  z("1.8 Einsatz von Absperrposten - Festlegung des ausführenden Unternehmens -"),
];
/** Le cas d'école, avec une section 1.7 ajoutée à la fin de l'Abschnitt 1. */
const mit17 = (text) => { const seiten = schulfall(); seiten[0] = { ...seiten[0], zeilen: [...seiten[0].zeilen, ...ZEILEN_17(text)] }; return seiten; };
const lies = (seiten, erweitert = true) => siplaModell(seiten, { mitLesung: true, ...(erweitert ? { erweitert: true } : {}) });

describe("① la lecture de 1.7", () => {
  it("le texte sous le libellé, sans le libellé ; rien d'écrit : rien", () => {
    expect(weitereAngabenLesen(ZEILEN_17("XX9-26-00002"))).toBe("XX9-26-00002");
    expect(weitereAngabenLesen(ZEILEN_17("Maschinen werden verriegelt, siehe xx9-26-00002 und XX9-26-00003."))).toBe("Maschinen werden verriegelt, siehe xx9-26-00002 und XX9-26-00003.");
    expect(weitereAngabenLesen(ZEILEN_17(""))).toBeNull();
    expect(weitereAngabenLesen([z("1.2 Art der Arbeiten")])).toBeNull();
    expect(planNummernIn("siehe xx9-26-00002, XX9-26-00002 und XX9-26-00003; nicht 123-26-00001 oder XX9-26-000045")).toEqual(["XX9-26-00002", "XX9-26-00003"]);
    expect(planNummernIn(null)).toEqual([]);
  });

  it("le plan cité entre dans le modèle et dans la lecture ; son propre numéro ne compte pas", () => {
    const m = lies(mit17("XX9-26-00002"));
    expect(m.abschnitte1[0].weitereAngaben).toBe("XX9-26-00002");
    expect(m.kopf.bezugPlaene).toEqual(["XX9-26-00002"]);
    expect(m.lesung.felder["kopf.bezugPlaene"]).toMatchObject({ seite: 1, sicherheit: "sicher" });
    const selbst = lies(mit17("Siehe XX9-26-00001."));
    expect(selbst.abschnitte1[0].weitereAngaben).toBe("Siehe XX9-26-00001.");
    expect(selbst.kopf.bezugPlaene).toBeUndefined();
    expect(lies(mit17("")).kopf.bezugPlaene).toBeUndefined();
  });

  it("sans la lecture élargie, le modèle ne gagne aucun champ", () => {
    const m = lies(mit17("XX9-26-00002"), false);
    expect(m.kopf.bezugPlaene).toBeUndefined();
    expect(m.abschnitte1[0].weitereAngaben).toBeUndefined();
    expect(m.lesung.felder["kopf.bezugPlaene"]).toBeUndefined();
  });
});

describe("② la ligne d'index", () => {
  it("porte les plans cités quand il y en a, et reste la ligne d'avant sinon", () => {
    const ohne = kopfAngaben({ modell: lies(mit17("")) });
    expect("bezugPlaene" in ohne).toBe(false);
    expect(kopfAngaben({ modell: lies(mit17("XX9-26-00002")) })).toEqual({ ...ohne, bezugPlaene: ["XX9-26-00002"] });
  });
});

describe("③ le lien dans les deux sens", () => {
  const zeilen = [
    { id: "d1", nummer: "XX9-26-00001" },
    { id: "d2", nummer: "XX9-26-00002", bezugPlaene: ["xx9-26-00001", "XX9-26-00009", "XX9-26-00002", "XX9-26-00001"] },
    { id: "d3", nummer: "XX9-26-00003", bezugPlaene: ["XX9-26-00001"] },
    null, { nummer: "ohne id" },
  ];
  it("le plan cité connaît ceux qui le citent ; un plan cité sans dossier reste nommé, sans lien", () => {
    const b = planBezuege(zeilen);
    expect(b.get("d2")).toEqual({ zu: [{ nummer: "XX9-26-00001", id: "d1" }, { nummer: "XX9-26-00009", id: null }], von: [] });
    expect(b.get("d1")).toEqual({ zu: [], von: [{ nummer: "XX9-26-00002", id: "d2" }, { nummer: "XX9-26-00003", id: "d3" }] });
    expect(planBezug(zeilen, "d3")).toEqual({ zu: [{ nummer: "XX9-26-00001", id: "d1" }], von: [] });
    expect(planBezug(zeilen, "inconnu")).toEqual({ zu: [], von: [] });
    expect(planBezug(null, "d1")).toEqual({ zu: [], von: [] });
  });
});

describe("④ à l'écran", () => {
  const zeile = (mehr) => ({ zustand: "entwurf", version: 1, revision: 1, geaendert: "2026-11-17T09:00:00.000Z", planer: { name: "Planerin Banc" }, pruefer: null, lesung: 1, ...mehr });
  it("la liste nomme le plan cité et les plans qui citent ; sans renvoi, la liste d'avant", () => {
    const ohne = [zeile({ id: "d1", nummer: "XX9-26-00001" }), zeile({ id: "d2", nummer: "XX9-26-00002" })];
    const mit = [ohne[0], { ...ohne[1], bezugPlaene: ["XX9-26-00001"] }];
    const html = (zeilen) => renderToStaticMarkup(createElement(DossierListe, { zeilen, aktivId: null, onOeffnen: () => {}, nurLesen: true }));
    const h = html(mit);
    expect(h).toContain("gehört zu");
    expect(h).toContain('data-anker="projektierung-liste-bezug-oeffnen-d2"');
    expect(h).toContain("zugehörig");
    expect(h).toContain('data-anker="projektierung-liste-zugehoerig-oeffnen-d1"');
    expect(html(ohne)).not.toMatch(/gehört zu|zugehörig/);
  });
  it("le rapport de lecture a sa ligne « Gehört zu Sicherungsplan (1.7) », seulement quand le plan cite", () => {
    const zeilen = (m) => lesebericht(m).abschnitte.flatMap((r) => r.zeilen);
    const z17 = zeilen(lies(mit17("XX9-26-00002"))).find((x) => x.pfad === "kopf.bezugPlaene");
    expect(z17).toMatchObject({ titel: "Gehört zu Sicherungsplan (1.7)", wert: "XX9-26-00002" });
    expect(zeilen(lies(mit17(""))).some((x) => x.pfad === "kopf.bezugPlaene")).toBe(false);
  });
});
