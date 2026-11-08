// ============================================================
//  EXT-03 · 28.10.2026 — LE QUALITÄTSBUCH DIT CE QUE L'ÉCRAN DIT.
//
//  « PDF-/Export-Ausgaben des QM prüfen (Inhalt = Bildschirm). » Le livre de
//  l'Abteilung Qualität (dokumentation/buecher/qualitaet.js) est ce qui part
//  en PDF depuis le Datencenter ; l'écran est le registre (NkRegister.jsx).
//  MESURÉ, pour UN dossier, les deux côte à côte :
//    · « Stand » : l'écran « Korrektur gemeldet », le livre la clé nue
//      `korrektur_gemeldet` ;
//    · « Schwere » : l'écran « Hoch », le livre `hoch` ;
//    · les étapes manquantes : l'écran « Korrektur noch nicht gemeldet » /
//      « Noch nicht geschlossen », le livre deux autres phrases ;
//    · la Sofortmaßnahme, la Wirksamkeit (« Bestätigt » / « Nicht wirksam » /
//      « Nicht geprüft ») et les MESURES (art, texte, responsable, délai,
//      état) : à l'écran, absentes du livre — un auditeur recevait un dossier
//      sans ses mesures.
//  Ici les deux sont rendus depuis le MÊME dossier et comparés mot à mot ;
//  une mesure retirée reste hors des deux.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NK_QK, nkStatus, nkFehlendeSchritte } from "../../lib/audit/nichtkonformitaeten.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
import { qualitaetsbuch } from "../../modules/dokumentation/buecher/qualitaet.js";
import NkRegister from "../../modules/audit/components/NkRegister.jsx";

const SPANNE = periodeSpanne({ art: "monat", datum: "2026-10-01" });
const NK = {
  id: "NK-EXT03-1", titel: "GSM-R-Gerät fehlte", beschreibung: "Drei vorgesehen, zwei vorhanden.",
  herkunft: { art: "kontrolle", ref: "KON-1" }, ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" },
  erfasstAm: "2026-10-05T08:00:00.000Z", erfasstVon: "Quentin Prüfer",
  bewertung: { schwere: "hoch", wesentlich: true, am: "2026-10-05T09:00:00.000Z" },
  sofortmassnahme: { text: "Ersatzgerät gestellt", am: "2026-10-05T09:10:00.000Z" },
  massnahmen: [
    { id: "m1", art: "korrektur", text: "Gerät nachbestellen", verantwortlich: "Lager", frist: "2026-10-12", gemeldetAm: "2026-10-10T08:00:00.000Z" },
    { id: "m2", art: "vorbeugung", text: "Checkliste ergänzen", verantwortlich: "Einsatzleitung", frist: "2026-10-20" },
    { id: "m3", art: "korrektur", text: "zurückgezogen", verantwortlich: "X", frist: "2026-10-09", zurueckgezogenAm: "2026-10-06T08:00:00.000Z" },
  ],
};

const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
function anker(html, a) {
  const aus = [];
  const re = new RegExp(`<(\\w+)[^>]*data-anker="${a.replace(/\./g, "\\.")}"[^>]*>`, "g");
  let m;
  while ((m = re.exec(html))) {
    const tagName = m[1];
    let tiefe = 1, i = re.lastIndex;
    const auf = new RegExp(`<${tagName}[\\s>]|</${tagName}>`, "g");
    auf.lastIndex = i;
    let n;
    while (tiefe && (n = auf.exec(html))) { tiefe += n[0].startsWith("</") ? -1 : 1; i = auf.lastIndex; }
    aus.push(text(html.slice(re.lastIndex, i - (`</${tagName}>`).length)));
  }
  return aus;
}
function schirm() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(NK_QK, [{ ...NK, status: nkStatus(NK), fehlendeSchritte: nkFehlendeSchritte(NK) }]);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(NkRegister, { drole: "qm" })));
}
function dossierImBuch() {
  const { buch } = qualitaetsbuch({ freigaben: {}, nichtkonformitaeten: [NK], vorlagen: [], verlauf: [] }, { spanne: SPANNE });
  const o = buch.objekte.find((x) => x.art === "nichtkonformitaet" && x.id === NK.id);
  const posten = {};
  const tabellen = {};
  for (const b of o.bloecke || []) {
    if (b.typ !== "tabelle") continue;
    if (JSON.stringify(b.kopf) === JSON.stringify(["Posten", "Wert"])) for (const [k, v] of b.zeilen) posten[k] = v;
    else tabellen[b.titel] = b;
  }
  return { o, posten, tabellen };
}

describe("EXT-03 · le dossier d'écart : livre = écran", () => {
  const html = schirm();
  const { o, posten, tabellen } = dossierImBuch();

  it("prémisse : l'écran porte le dossier et ses ancres", () => {
    expect(anker(html, "nk.status")).toEqual(["Korrektur gemeldet"]);
    expect(anker(html, "nk.massnahme")).toHaveLength(2);
  });

  it("Stand et Schwere : le mot de l'écran, pas la clé", () => {
    expect(posten.Stand).toBe(anker(html, "nk.status")[0]);
    expect(o.untertitel).toBe(anker(html, "nk.status")[0]);
    expect(posten.Schwere).toBe(anker(html, "nk.schwere")[0]);
  });

  it("Sofortmaßnahme et Wirksamkeit : présentes, et dites comme à l'écran", () => {
    expect(posten["Sofortmaßnahme"]).toBe(anker(html, "nk.sofort")[0]);
    expect(posten.Wirksamkeit).toBe(anker(html, "nk.wirksamkeit")[0]);
  });

  it("les étapes manquantes : les mêmes phrases", () => {
    const amSchirm = anker(html, "nk.fehlt.korrektur").concat(anker(html, "nk.fehlt.wirksamkeit"), anker(html, "nk.fehlt.abschluss"));
    const imBuch = tabellen["Noch fehlende Schritte"].zeilen.map((z) => z[0]);
    expect(imBuch).toEqual(nkFehlendeSchritte(NK).map((f) => anker(html, `nk.fehlt.${f}`)[0]));
    for (const s of amSchirm) expect(imBuch).toContain(s);
  });

  it("les mesures : une ligne par mesure de l'écran, mêmes cellules ; la mesure retirée hors des deux", () => {
    const t = tabellen["Maßnahmen"];
    expect(t, "le livre porte la table des mesures").toBeTruthy();
    expect(t.kopf).toEqual(["Art", "Maßnahme", "Verantwortlich", "Frist", "Stand"]);
    const amSchirm = [...html.matchAll(/data-anker="nk\.massnahme" data-massnahme="([^"]+)"/g)].map((m) => m[1]);
    expect(amSchirm).toEqual(["m1", "m2"]);
    const zeilen = amSchirm.map((id) => {
      const i = html.indexOf(`data-massnahme="${id}"`);
      const li = html.slice(i, html.indexOf("</li>", i));
      return [...li.matchAll(/<span class="nk-m-(?:art|t|v|f|s[^"]*)"[^>]*>([^<]*)<\/span>/g)].map((m) => text(m[1]));
    });
    expect(t.zeilen.map((z) => z.map((c) => (c === "—" ? "" : c)))).toEqual(zeilen);
    expect(JSON.stringify(t.zeilen)).not.toContain("zurückgezogen");
  });
});
