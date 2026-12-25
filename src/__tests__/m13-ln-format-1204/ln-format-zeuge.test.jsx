// ============================================================
//  M13 · 04.12.2026 · FORMAT LN — TÉMOIN DE COMPORTEMENT (condition 4 de la décision M3 du 04.12).
//  Le format LN de M13 ne change que la présentation. Ce banc le prouve sur le rendu serveur réel de LnManagementView
//  (le scaffold de ln-struktur-c, données inventées) : pour chaque scène — LN-STRUKTUR AUS ; AN sur Fehlend, sur Zu prüfen
//  (une carte de jour ouverte) et sur RE setzen (une carte ouverte) ; deux rôles — il relève DANS L'ORDRE :
//   · les cartes (data-such-key),
//   · les ancres (data-anker, avec data-id / data-key),
//   · les boutons (libellé sans emoji ni icône, désactivé ou non, title).
//  La référence (fixtures/zeuge-5a569445de.json) a été relevée par CE MÊME code sur la base 5a569445de (m3/train14-1204),
//  avant le format : M13_ZEUGE_SCHREIBEN=<fichier> l'écrit au lieu de comparer. Mêmes cartes, mêmes boutons, mêmes ancres,
//  même ordre, AUS comme AN : sinon rouge.
//  La seule normalisation : les emoji et les <svg> sont retirés des libellés (c'est exactement ce que le format change).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import process from "node:process";
import { MEM } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { emptyBlock } from "../../lib/woche.js";
import { lnKey } from "../../modules/ln/logic.js";
import { lnStrukturSetzen } from "../../modules/ln/lnStruktur.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";

const TAG = "09.11-15.11";
const MONTAG = new Date("2026-11-09T00:00:00.000Z").toISOString();
function woche() {
  const mk = (t, ap) => {
    const b = emptyBlock(); b.addr = "Adresse-" + t;
    for (let d = 0; d < 5; d++) { b.titles[d] = "Baustelle-" + t; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde-" + t, anr: "A-000" + t, ap }; }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA-1" : "", abgerechnet: "", auto: "" })) }];
    return b;
  };
  const w = { tag: TAG, monday: MONTAG, blocks: [mk("1", "AP-1, 0170 0000000"), mk("2", "")] };
  w.blocks[1].days[3].ln = "X";
  return w;
}
const LN = {
  [lnKey(TAG, 0, 1)]: { st: "hochgeladen", quelle: "sakra", fileId: "f-1", fname: "ln-1.pdf" },
  [lnKey(TAG, 1, 2)]: { st: "hochgeladen", quelle: "mitarbeiter", fileId: "f-2", fname: "ln-2.pdf" },
  [lnKey(TAG, 0, 4)]: { st: "abgelehnt", quelle: "sakra", fileId: "f-3", fname: "ln-3.pdf", motiv: "unleserlich" },
};
const rendre = (extra = {}) => {
  const w = woche();
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, { data: { weeks: [w], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA-1" }] } },
      week: w, wi: 0, lnState: LN, setLnState: () => {}, updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole: "lnb", ...extra })));
};

const BILD = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{FE0F}]/gu;
const ohneTags = (x) => x.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").replace(BILD, "").replace(/\s+/g, " ").trim();
const attr = (a, n) => { const m = a.match(new RegExp(` ${n}="([^"]*)"`)); return m ? m[1] : ""; };
/** Le relevé d'un rendu : cartes, ancres, boutons — dans l'ordre du document. */
function releve(h) {
  return {
    karten: [...h.matchAll(/data-such-key="([^"]+)"/g)].map((m) => m[1]),
    anker: [...h.matchAll(/<[a-z]+([^>]*?) data-anker="([^"]+)"([^>]*)>/g)].map(([, v, a, n]) => `${a}${attr(v + n, "data-id") ? "#" + attr(v + n, "data-id") : ""}${attr(v + n, "data-key") ? "#" + attr(v + n, "data-key") : ""}`),
    knoepfe: [...h.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map(([, a, inn]) => `${ohneTags(inn)} | ${/ disabled=""/.test(a) ? "aus" : "an"} | ${attr(a, "title")}`),
  };
}

/** 25.12.2026 : les boutons revenus, et les entrées dont l'infobulle nomme leurs onglets : [aujourd'hui, avant] ; null = neuf. */
const KNOEPFE_1225 = [
  ["Zu prüfenEingegangene Leistungsnachweise annehmen oder ablehnen. | an | Zu prüfen · Nach Tag", "Zu prüfenEingegangene Leistungsnachweise annehmen oder ablehnen. | an | Zu prüfen"],
  ["Ausgabe · RückgabeAusgabe, Eingang, Bearbeitung und Zuordnung, Woche für Woche. | an | Ausgabe · Rückgabe", null],
  ["FehlendBaustellen, für die noch ein Leistungsnachweis fehlt. | an | Fehlend · Ohne LN (Zeitraum)", "FehlendBaustellen, für die noch ein Leistungsnachweis fehlt. | an | Fehlend"],
  ["WochePräsenz und Vorbereitung. | an | Präsenz · LNW-Vorbereitung", "WochePräsenz, Vorbereitung, Ausgabe ↔ Rückgabe. | an | Präsenz · LNW-Vorbereitung · Ausgabe · Rückgabe"],
  ["Zu prüfen | an | ", null], ["Nach Tag | an | ", null],
];
const SZENEN = [];
for (const drole of ["lnb", "einsatzleiter"]) {
  SZENEN.push([`AUS · ${drole}`, false, { drole }]);
  SZENEN.push([`AN · Fehlend · ${drole}`, true, { drole, lnZiel: { key: "", unteransicht: "fehlend", t: 9 } }]);
  SZENEN.push([`AN · Zu prüfen · Karte offen · ${drole}`, true, { drole, lnZiel: { key: lnKey(TAG, 0, 1), unteransicht: "pruefen", t: 9 } }]);
  SZENEN.push([`AN · RE setzen · Karte offen · ${drole}`, true, { drole, lnZiel: { key: lnKey(TAG, 1, 3), unteransicht: "re", t: 9 } }]);
}

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnStrukturSetzen(null));

describe("M13 · format LN — même comportement qu'avant le format (AUS et AN)", () => {
  const jetzt = {};
  for (const [name, an, extra] of SZENEN) {
    it(name, () => {
      lnStrukturSetzen(an);
      jetzt[name] = releve(rendre(extra));
      expect(jetzt[name].karten.length + jetzt[name].knoepfe.length, "la scène rend des cartes et des boutons").toBeGreaterThan(0);
      if (process.env.M13_ZEUGE_SCHREIBEN) return;
      const basis = JSON.parse(readFileSync("src/__tests__/m13-ln-format-1204/fixtures/zeuge-5a569445de.json", "utf8"))[name];
      expect(basis, "scène relevée sur la base").toBeTruthy();
      expect(jetzt[name].karten, "cartes").toEqual(basis.karten);
      // 25.12.2026 (ordre du Chef : « tout doit être remis comme c'était avant ») : « Ausgabe · Rückgabe » de nouveau une entrée, « Womit anfangen » de
      //  nouveau en haut (hier replié dans « Zu prüfen »), « Nach Tag » / « Ohne LN (Zeitraum) » de nouveau des onglets — retirés UN à UN, le reste à l'identique
      const nun = { anker: [...jetzt[name].anker], knoepfe: [...jetzt[name].knoepfe] };
      const raus = (art, x, statt = null) => { const i = nun[art].indexOf(x); expect(i, `${art} : ${x}`).toBeGreaterThanOrEqual(0); nun[art].splice(i, 1, ...(statt ? [statt] : [])); };
      if (an) { raus("anker", "ln.bereich-ausgabe"); raus("anker", "ln.womit-anfangen"); for (const [x, statt] of KNOEPFE_1225) raus("knoepfe", x, statt); }
      expect(nun.anker, "ancres").toEqual(an ? basis.anker.filter((x) => x !== "ln.struktur.pruefhilfe") : basis.anker);
      // 24.12.2026 (ordre du Chef) : « Akzeptieren » / « Ablehnen » ne sont plus fermés par « zuerst öffnen »
      const soll = basis.knoepfe.map((k) => k.replace(/^((?:Akzeptieren|Ablehnen|✓ Akzeptieren|✕ Ablehnen)) \| aus \| zuerst öffnen$/, "$1 | an | "));
      expect(nun.knoepfe, "boutons").toEqual(/einsatzleiter/.test(name) ? soll.filter((k) => !k.startsWith("LN anfordern |")) : soll);   // C2-ROLLEN16 (23.12) : la porte refuse « LN anfordern » à l'Einsatzleiter — le bouton ne lui est plus offert
    });
  }
  it("(écriture de la référence, seulement sur demande)", () => {
    if (process.env.M13_ZEUGE_SCHREIBEN) writeFileSync(process.env.M13_ZEUGE_SCHREIBEN, JSON.stringify(jetzt, null, 1));
    expect(Object.keys(jetzt)).toHaveLength(SZENEN.length);
  });
});
