// ============================================================
//  PLANSPIEL · 20.12 — HOTFIX (ordre n°68/71, K-REVUE-7) : l'intérieur Ablauf (planspiel:ablauf_innen_1218, AN en prod) montrait
//  « Bildschirm : src/modules/…jsx:231 », un chemin de code. Clé fix:planspiel_ablauf_ohne_pfad_1220 :
//  AUS = l'octet d'avant (modèle et HTML identiques) ; AN = ni « src/ », ni « .jsx », ni « .js », ni « :<chiffres> » dans le texte rendu.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import K from "../../ablaeufeKatalog1217.gen.json";
import InnenAnsicht from "../ansicht/InnenAnsicht.jsx";
import { lesenInnenAblauf, ablaufInnenId } from "../ablauf.js";
import { ABLAUF_OHNE_PFAD_SCHALTER, ablaufOhnePfadAn } from "../_innen.js";
import { quellen, HEUTE } from "../ansicht/__tests__/_zentrale-demo.js";
import { lesenListe } from "../../liste.js";
import { ausDerStadt, ABLAUF_OHNE_PFAD_SCHALTER as STADT_SCHALTER } from "../../../liste/stadt.js";

const ALLE = Object.assign([], { includes: () => true });
const PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung"];
const html = (innen) => renderToStaticMarkup(h(InnenAnsicht, { innen }));
const text = (s) => s.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ");   // texte visible : sans les feuilles de style
const PFAD = /src\/|\.jsx|\.js\b|[A-Za-z_)]:\d+/;   // « fichier:ligne » ; une heure (« 16:00 ») n'est pas un numéro de ligne
const mitKarte = (q, an) => ({ ...q, karte: { ...(q.karte || {}), ...(an === undefined ? {} : { [ABLAUF_OHNE_PFAD_SCHALTER]: an }) } });
const ablaufIds = () => [...new Set((K.ablaeufe || []).map((a) => ablaufInnenId(a.id)).filter(Boolean))];

describe("fix:planspiel_ablauf_ohne_pfad_1220", () => {
  it("la clé : seulement « an » dans quellen.karte ; absente, « aus », illisible → AUS", () => {
    expect(ABLAUF_OHNE_PFAD_SCHALTER).toBe("fix:planspiel_ablauf_ohne_pfad_1220");
    expect(ablaufOhnePfadAn({ karte: { [ABLAUF_OHNE_PFAD_SCHALTER]: "an" } })).toBe(true);
    for (const q of [{}, null, { karte: null }, { karte: { [ABLAUF_OHNE_PFAD_SCHALTER]: "aus" } }, { karte: { [ABLAUF_OHNE_PFAD_SCHALTER]: true } }]) expect(ablaufOhnePfadAn(q)).toBe(false);
  });

  it("AUS = hier, à l'octet : même modèle et même HTML qu'avec une carte sans la clé (5 profils) — et l'ancien chemin y est bien (contre-épreuve)", () => {
    const q0 = quellen();
    let n = 0, mitPfad = 0;
    for (const p of PROFILE) for (const id of ablaufIds()) {
      const a = lesenInnenAblauf(mitKarte(q0), { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      const b = lesenInnenAblauf(mitKarte(q0, "aus"), { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      expect(b).toEqual(a);
      if (a.verweigert || a.unbekannt) continue;
      const ha = html(a);
      expect(html(b)).toBe(ha);
      n += 1;
      if (/src\/[^ <]*\.jsx?:\d+/.test(text(ha))) mitPfad += 1;
    }
    expect(n).toBeGreaterThan(500);
    expect(mitPfad).toBeGreaterThan(0);   // sans cela, le banc AN ne prouverait rien
  }, 600000);

  it("AN : le texte rendu ne contient ni « src/ », ni « .jsx », ni « .js », ni « :<chiffres> » ; aucune valeur « ecran » dans le modèle (la ligne « Bildschirm » disparaît) ; le reste des valeurs est inchangé", () => {
    const q0 = quellen();
    let n = 0;
    for (const p of PROFILE) for (const id of ablaufIds()) {
      const r = lesenInnenAblauf(mitKarte(q0, "an"), { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      if (r.verweigert || r.unbekannt) continue;
      n += 1;
      const s = text(html(r));
      expect(s, `${p} ${id}`).not.toMatch(PFAD);
      for (const o of r.objekte) expect(Object.prototype.hasOwnProperty.call(o.werte, "ecran"), id).toBe(false);
      // les autres valeurs d'un pas sont celles d'avant
      const alt = lesenInnenAblauf(mitKarte(q0), { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      const ohneEcran = (res) => res.objekte.map((o) => { const { ecran, ...w } = o.werte; return { ...o, werte: w, ...(o.art === "ablauf" && PFAD.test(alt.titel) ? { titel: "" } : {}) }; });
      expect(ohneEcran(r)).toEqual(ohneEcran(alt));
    }
    expect(n).toBeGreaterThan(500);
  }, 600000);

  it("le seul titre d'Ablauf du catalogue qui porte un nom de fichier : AN prend le titre de son pas (texte du catalogue), AUS garde le titre d'avant", () => {
    const id = "D1.dispoteam.showroomUebernahme";
    const q0 = quellen();
    const aus = lesenInnenAblauf(mitKarte(q0), { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel: id });
    const an = lesenInnenAblauf(mitKarte(q0, "an"), { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel: id });
    expect(aus.titel).toMatch(/\.jsx/);
    expect(an.titel).toBe("Nachrichten aus dem Showroom übernehmen");
    expect((K.ablaeufe || []).filter((a) => PFAD.test(a.name || "")).map((a) => a.id)).toEqual([id]);
  });

  // ---- la liste des Abläufe (lesen/liste.js) : le même titre que dans l'intérieur (ablaufTitelVon) ----
  const eintraege = () => [
    { art: "ablauf", id: "D1.dispoteam.showroomUebernahme", name: "Nachrichten aus App.jsx übernehmen", schritte: [{ nr: 1, titel: "Nachrichten aus dem Showroom übernehmen" }] },
    { art: "ablauf", id: "D5.tagesbericht.autoErinnerung", name: "Tagesbericht nicht ausgefüllt — Erinnerung 16:00 und 08:30", schritte: [{ nr: 1, titel: "Erinnern" }] },
    { art: "ablauf", id: "x.nur.dateiname", name: "Aus src/legacy/App.jsx:12", schritte: [{ nr: 1, titel: "Schritt in App.jsx" }] },
  ];
  const liste = (extra) => lesenListe({ ablaeufe: { eintraege: eintraege() }, ...extra }, { profil: "chefin", heute: HEUTE });
  const titel = (r) => r.zeilen.filter((z) => z.art === "ablauf").map((z) => z.titel).sort();

  it("liste : AUS = hier, à l'octet (avec et sans la clé) ; AN : le même titre que dans l'intérieur, aucun nom de fichier", () => {
    const a = liste({});
    expect(JSON.stringify(liste({ ablaufOhnePfadAn: false }))).toBe(JSON.stringify(a));
    expect(titel(a)).toEqual(["Nachrichten aus App.jsx übernehmen", "Tagesbericht nicht ausgefüllt — Erinnerung 16:00 und 08:30", "Aus src/legacy/App.jsx:12"].sort());   // contre-épreuve
    const an = liste({ ablaufOhnePfadAn: true });
    expect(titel(an)).toEqual(["Nachrichten aus dem Showroom übernehmen", "Tagesbericht nicht ausgefüllt — Erinnerung 16:00 und 08:30", "Ablauf"].sort());
    expect(titel(an).join(" ")).not.toMatch(PFAD);
    // le titre de la liste = celui de l'intérieur
    const innen = lesenInnenAblauf(mitKarte(quellen(), "an"), { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel: "D1.dispoteam.showroomUebernahme" });
    expect(titel(an)).toContain(innen.titel);
    // tout le reste des lignes est inchangé
    const ohneTitel = (r) => r.zeilen.map(({ titel: _t, ...z }) => z).sort((x, y) => String(x.id).localeCompare(String(y.id)));
    expect(ohneTitel(an)).toEqual(ohneTitel(a));
  });

  it("liste : l'hôte (liste/stadt.js) n'ajoute la clé aux sources que si elle est « an » ; AUS = la même entrée qu'avant", () => {
    expect(STADT_SCHALTER).toBe(ABLAUF_OHNE_PFAD_SCHALTER);
    const w = { PL_APP: {}, PL: {}, PL_SEITE: null };
    const aus = ausDerStadt(w, () => false).quellen, an = ausDerStadt(w, (k) => k === ABLAUF_OHNE_PFAD_SCHALTER).quellen;
    expect(Object.prototype.hasOwnProperty.call(aus, "ablaufOhnePfadAn")).toBe(false);
    expect(an.ablaufOhnePfadAn).toBe(true);
    const { ablaufOhnePfadAn: _x, ...rest } = an;
    expect(Object.keys(rest).sort()).toEqual(Object.keys(aus).sort());
  });
});
