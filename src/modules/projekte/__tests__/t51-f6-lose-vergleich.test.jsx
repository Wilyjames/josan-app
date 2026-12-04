// T51 · F6 (audit de ba-13) — TrackerLoseVergleich : « Lose im Vergleich » et un bloc par Los (KPI, graphique, Handlungsbedarf).
// Jeu FICTIF commun (fixtures/t51-vier-lose.js, docs/T51-BANCS.md §0, §3–§4, §9) ; heute = 31.12.2026. Rendu statique, aucun navigateur.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TrackerLoseVergleich from "../components/TrackerLoseVergleich.jsx";
import { trackerStand } from "../trackerDaten.js";
import { alarmZentrale, handlungsbedarf } from "../alarmZentrale.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

const HEUTE = "2026-12-31";
const welt = () => {
  const projekt = vierLose(); const daten = { reg: [], zuordnung: {}, nachtraege: register() };
  return { projekt, stand: trackerStand(projekt, daten, { heute: HEUTE }), bloecke: alarmZentrale(projekt, { ...daten, heute: HEUTE }) };
};
const rendre = (props) => renderToStaticMarkup(<TrackerLoseVergleich {...props} />);
const zaehle = (html, s) => html.split(s).length - 1;
/** Le HTML d'une ligne <tr data-testid="…">…</tr>. */
const zeile = (html, testid) => { const m = new RegExp(`<tr[^>]*data-testid="${testid}"[^>]*>(.*?)</tr>`).exec(html); return m ? m[1] : ""; };
const zellen = (tr) => [...tr.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

describe("① Lose im Vergleich (§9.9 AF27…AU36)", () => {
  const { projekt, stand, bloecke } = welt(); const html = rendre({ projekt, stand, bloecke });
  it("une ligne par Los : Budget, Bezahlt, Rest, % Rest, Alarme (valeurs de T51-BANCS)", () => {
    expect(zellen(zeile(html, "trk-vergleich-los_010")).slice(1)).toEqual(["138.000,00 €", "91.169,75 €", "46.830,25 €", "33,9 %", "2"]);
    expect(zellen(zeile(html, "trk-vergleich-los_011")).slice(1, 4)).toEqual(["148.000,00 €", "95.500,00 €", "52.500,00 €"]);
    expect(zellen(zeile(html, "trk-vergleich-los_012")).slice(1)).toEqual(["138.000,00 €", "0,00 €", "138.000,00 €", "100,0 %", "0"]);
    expect(zellen(zeile(html, "trk-vergleich-los_013")).slice(3)).toEqual(["34.499,16 €", "25,0 %", "2"]);
  });
  it("la ligne Gesamt = les sommes (mêmes chiffres que les KPI du Cockpit, B-COCK)", () => {
    expect(zellen(zeile(html, "trk-vergleich-gesamt"))).toEqual(["Gesamt", "562.000,00 €", "290.170,59 €", "271.829,41 €", "48,4 %", "4"]);
  });
  it("couleurs §7 : % Rest ≤ Alarm en rouge (013, juste sous 25 %) ; Alarme > 0 rouge, = 0 vert", () => {
    expect(zeile(html, "trk-vergleich-los_013")).toMatch(/class="r tnum trk-rot" data-testid="trk-vergleich-anteil"/);
    expect(zeile(html, "trk-vergleich-los_010")).not.toMatch(/trk-rot" data-testid="trk-vergleich-anteil"/);
    expect(zeile(html, "trk-vergleich-los_010")).toMatch(/trk-rot" data-testid="trk-vergleich-alarme"/);
    expect(zeile(html, "trk-vergleich-los_012")).toMatch(/trk-gruen" data-testid="trk-vergleich-alarme"/);
  });
});

describe("② un bloc par Los : titre, 6 KPI, graphique (§9.9 B39…AO44, AY/BC/BG)", () => {
  const { projekt, stand, bloecke } = welt(); const html = rendre({ projekt, stand, bloecke });
  it("4 blocs, dans l'ordre des Lose, titre en majuscules et la ligne « nur von der <Firma> bezahlte Rechnungen »", () => {
    const ids = [...html.matchAll(/<section[^>]*data-testid="trk-losblock-([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(["los_010", "los_011", "los_012", "los_013"]);
    expect(html, "04.12 (M11, M3 a) : le titre du Los porte le point de couleur, plus le « ■ » ni les majuscules").toMatch(/<h3 class="trk-titel trk-los-titel"><span class="trk-punkt"/);
    expect(zaehle(html, "nur von der &lt;Firma&gt; bezahlte Rechnungen werden abgezogen")).toBe(4);
  });
  it("les 6 KPI du Los 010, avec leurs sous-lignes (H44, X44, AO44)", () => {
    for (const k of ["budget", "bezahlt", "rest", "anteil", "re-offen", "alarm"]) expect(html).toContain(`data-testid="trk-losblock-los_010-${k}"`);
    expect(html).toContain("2 bezahlte LN");
    expect(html).toContain("Status: Achtung");
    expect(html).toMatch(/NT-Vorschlag netto [\d.]+,\d\d €/);   // règle n91 : euro(), jamais « x € » composé
    expect(html).toContain("Bezahlt von &lt;Firma&gt;");
  });
  it("le graphique de chaque Los : 12 mois (E9), barres seulement les mois payés, table de secours", () => {
    expect(zaehle(html, "-grafik-tabelle")).toBe(4);
    const g010 = /data-testid="trk-losblock-los_010-grafik".*?<svg viewBox[^>]*role="img".*?<\/svg>/s.exec(html)[0].replace(/^.*<svg viewBox/s, "<svg viewBox");
    expect(zaehle(g010, "<rect ")).toBe(2);   // avril (15.04) et juin (20.06) : les deux paiements du Los 010
    const tab = /data-testid="trk-losblock-los_010-grafik-tabelle".*?<\/table>/s.exec(html)[0];
    expect(zaehle(tab, "<tr>") - 1).toBe(12);
    expect(tab).toContain("46.800,00 €"); expect(tab).toContain("44.369,75 €"); expect(tab).toContain("34.500,00 €");
  });
});

describe("③ Handlungsbedarf (§4.4) : celui d'alarmZentrale.handlungsbedarf, à l'identique", () => {
  const { projekt, stand, bloecke } = welt(); const html = rendre({ projekt, stand, bloecke });
  it("pour chaque Los : les lignes et badges de handlungsbedarf(bloc), puis la 1re facture « RE offen »", () => {
    for (const b of bloecke) {
      const hb = handlungsbedarf(b);
      const teil = new RegExp(`data-testid="trk-losblock-${b.id}-hb".*?</ul>`, "s").exec(html)[0];
      for (const z of [...hb.positionen, hb.rechnung]) { expect(teil).toContain(escape(z.zeile1)); expect(teil).toContain(escape(z.badge)); expect(teil).toContain(escape(z.zeile2)); }
      expect(zaehle(teil, "<li ")).toBe(hb.positionen.length + 1);
    }
  });
  it("teinte des badges : NT beantragen / nachfassen rouge, einplanen ocre, Zahlung prüfen bleu, OK vert — le mot toujours écrit", () => {
    const kl = [...html.matchAll(/<span class="trk-st trk-st-(\w+)" data-testid="[^"]*-badge">([^<]+)</g)].map((m) => [m[1], m[2]]);
    expect(kl.length).toBeGreaterThan(4);
    for (const [k, w] of kl) {
      if (/beantragen|nachfassen/.test(w)) expect(k).toBe("alarm");
      else if (/einplanen/.test(w)) expect(k).toBe("achtung");
      else if (/Zahlung/.test(w)) expect(k).toBe("info");
      else expect(k).toBe("ok");
    }
    expect(kl.some(([k]) => k === "alarm")).toBe(true);
  });
  it("sans blocs d'Alarm-Zentrale : le reste peint, le Handlungsbedarf dit qu'il n'a rien", () => {
    const h = rendre({ projekt, stand });
    expect(zaehle(h, "-hb-leer")).toBe(4);
    expect(h).toContain('data-testid="trk-vergleich-gesamt"');
  });
});

describe("④ bords", () => {
  it("sans stand (aucun LV) : un indice, pas de tableau ; aucun poison", () => {
    for (const props of [{}, { stand: null }, { stand: { lose: [] } }]) {
      const h = rendre(props);
      expect(h).toContain('data-testid="trk-vergleich-leer"'); expect(h).not.toContain("<table");
    }
  });
  it("aucun poison dans le rendu complet ; aucun bouton, aucun champ (lecture seule)", () => {
    const { projekt, stand, bloecke } = welt(); const h = rendre({ projekt, stand, bloecke });
    for (const p of ["undefined", "NaN", "[object Object]", "Invalid Date", "Infinity"]) expect(h).not.toContain(p);
    expect(h, "aucun euro en double").not.toMatch(/€\s*€/);
    // 04.12 (M11, accord M3) : le seul bouton admis replie un Los au téléphone (trk-los-zeigen) — il n'écrit RIEN ; aucun champ
    expect(h.replace(/<button type="button" class="btn-ghost sm trk-los-zeigen no-print"[^>]*>.*?<\/button>/g, "")).not.toMatch(/<button|<input|<select|<textarea/);
  });
  it("un projet sans Projektbeginn : le graphique le dit, le tableau peint", () => {
    const projekt = vierLose(); projekt.tracker = { ...(projekt.tracker || {}), beginn: "" }; projekt.zeitraum = {};
    const stand = trackerStand(projekt, { reg: [], zuordnung: {}, nachtraege: register() }, { heute: HEUTE });
    const h = rendre({ projekt, stand });
    if (!stand.monate.length) expect(zaehle(h, "-grafik-leer")).toBe(4);
    expect(h).toContain('data-testid="trk-vergleich-tabelle"');
  });
});
