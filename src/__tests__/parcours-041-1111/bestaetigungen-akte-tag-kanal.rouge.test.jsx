// ROUGE VOULU : Personal › Bestätigungen (Verwaltung) — la colonne « Tag » montre la SEMAINE (« 09.11-15.11.26 »), pas le jour de la Schicht ; le canal « manuell »/« tausch » se lit « 📱 App » ; le canal d'une Rückmeldung s'affiche brut (« telefon ») — à verdir par la correction dans src/modules/verwaltung/components/BestaetigungenTab.jsx (l.129, l.135, l.158) et src/modules/verwaltung/bestaetigungenAkte.js (l.66-71)
// ============================================================
//  PARCOURS 041 (Verwaltung · Plan, Einsätze, Schichten), 11.11.2026.
//  Joué dans l'app construite (monde de banc + une confirmation « in Vertretung »
//  inventée) : Personal › Bestätigungen › « Dorian Hellmann » →
//    TAG « 09.11-15.11.26 » · Karlsruhe Gbf · bestätigt · 💬 WhatsApp · 🖊 … in Vertretung
//  Le dossier sert à trancher une Schicht contestée « six mois plus tard »
//  (en-tête de BestaetigungenTab.jsx) : avec la semaine seule, on ne sait pas
//  QUEL jour a été confirmé en Vertretung (la clé de Schicht `b0:t0:p0` le sait).
//  ① Tag : attendu le jour de la Schicht (« 09.11.26 » pour t0 de la KW 46).
//  ② Kanal : `BESTAETIGUNG_QUELLEN` = app, whatsapp, telefon, manuell, tausch ;
//     l'écran ne nomme que whatsapp/telefon et dit « 📱 App » pour tout le reste —
//     une confirmation saisie à la main se lit comme donnée par le Mitarbeiter.
//  ③ Rückmeldungen : la puce montre la valeur brute « telefon » (minuscule),
//     la table au-dessus dit « ☎ Telefon » pour le même canal.
//  Monde inventé, rendu serveur.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungenTab from "../../modules/verwaltung/components/BestaetigungenTab.jsx";

const MA = [{ id: "ma-1", name: "Dorian Hellmann" }];
const WOCHE = { tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z",
  blocks: [{ addr: "Gleis 4", titles: Array(7).fill("Karlsruhe Gbf"),
    days: [{ uhrzeit: "07:00-15:00", pers: ["Dorian Hellmann"] }, { uhrzeit: "07:00-15:00", pers: ["Dorian Hellmann"] }, {}, {}, {}, {}, {}],
    pers: [["Dorian Hellmann"], ["Dorian Hellmann"]], mat: [] }] };
const eintrag = (quelle, t = 1) => ({ st: "bestaetigt", ts: "2026-11-09T07:00:00Z", quelle, stellvertretend: quelle !== "app",
  erfasst_von: "Erika Testfrau", snap: { b: "Karlsruhe Gbf" }, _t: t });
const zeige = (schichten, rueck = []) => renderToStaticMarkup(h(BestaetigungenTab, { mitarbeiter: MA, maId: "ma-1", weeks: [WOCHE],
  conf2: { "09.11-15.11.26_dorian hellmann": { ts: "2026-11-09T07:00:00Z", schichten } }, rueck }));
const zellen = (html, lbl) => [...html.matchAll(new RegExp(`data-lbl="${lbl}">(.*?)</td>`, "g"))].map((m) => m[1].replace(/<[^>]+>/g, ""));

describe("Parcours 041 · Personal › Bestätigungen (Verwaltung)", () => {
  it("① la colonne « Tag » nomme le jour de la Schicht, pas la semaine", () => {
    const tage = zellen(zeige({ "b0:t1:p0": eintrag("whatsapp") }), "Tag");
    expect(tage).toHaveLength(1);
    expect(tage[0], "Di 10.11.26 (t1 de la KW 46)").toMatch(/10\.11\./);
    expect(tage[0]).not.toBe("09.11-15.11.26");
  });
  it("② « manuell » et « tausch » ne se lisent pas « 📱 App »", () => {
    const kanal = zellen(zeige({ "b0:t0:p0": eintrag("manuell"), "b0:t1:p0": eintrag("tausch") }), "Kanal");
    expect(kanal).toHaveLength(2);
    for (const k of kanal) expect(k, "canal nommé tel qu'enregistré").not.toMatch(/App/);
  });
  it("témoin : « app » se lit « 📱 App », « telefon » « ☎ Telefon »", () => {
    const kanal = zellen(zeige({ "b0:t0:p0": eintrag("app"), "b0:t1:p0": eintrag("telefon") }), "Kanal");
    expect(kanal.sort()).toEqual(["☎ Telefon", "📱 App"].sort());
  });
  it("③ la puce d'une Rückmeldung dit « Telefon » comme la table, pas la valeur brute « telefon »", () => {
    const html = zeige({}, [{ id: "r1", tag: "09.11-15.11.26", name: "Dorian Hellmann", antwort: "bestaetigt", quelle: "telefon",
      erfasst_von: "Erika Testfrau", empfangen_am: "2026-11-09T06:55:00Z" }]);
    const chips = [...html.matchAll(/class="kf-chip grau">(.*?)<\/span>/g)].map((m) => m[1]);
    expect(chips).not.toContain("telefon");
    expect(chips.some((c) => /Telefon/.test(c))).toBe(true);
  });
});
