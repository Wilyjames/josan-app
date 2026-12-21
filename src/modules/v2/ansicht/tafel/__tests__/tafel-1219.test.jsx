// ============================================================
//  V2 · ÉCRAN DU TABLEAU DE BORD (compte 2, C2-ECRAN-TAFEL, lot 24, 19.12.2026) — concept 6.4 et concept 6.2, à l'écran.
//  ① concept 6.4 : les huit indicateurs dans l'ordre, numérateur ET dénominateur écrits, « Basis Plan », Dokumentdeckung avec
//    les autres pourcentages, source non lue → « nicht gelesen » (jamais 0), rien → tout « nicht gelesen ».
//  ② concept 6.2 : chaque pourcentage qualifié (nature, fraîcheur, porte ou non une décision) ; sources : aktuell / nicht
//    gelesen / keine Berechtigung / veraltet ; seuils posés 5 et 60 Min.
//  ③ clé AUS = hôte identique : tafelDazu rend l'élément LUI-MÊME pour toute valeur ≠ « an » et si une seule des deux clés
//    est « an » ; V2LageKopf : deux lignes existantes complétées, aucune ligne ajoutée, HTML clé AUS = HTML sans le relais.
//  ④ clé AN : le rendu (8 indicateurs, prozente, achsen, quellen, Kopie).
//  ⑤ gardes : pas de <select>, pas de px hors 1px, « Std. » jamais « h », pas de paie, pas d'écriture, aucun nom.
//  Données INVENTÉES (copie 17.2 : A, B, X).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h, isValidElement } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_TAFEL, tafelAn } from "../schalter.js";
import { V2_CHIFFRES } from "../../../modell/chiffresSchalter.js";
import { tafelDazu } from "../tafelHost.jsx";
import { tafelEingabe, tafelBild, quellenStand, STANDARD_UNBEKANNT } from "../tafelWelt.js";
import { TafelAnsicht } from "../V2Tafel.jsx";
import { KENNZAHLEN_64 } from "../../../modell/tafel64.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { V2LageKopf } from "../../V2LageKopf.jsx";
import { V2_ECRAN_LAGE } from "../../schalter.js";
import { v2TerrainLeitungDazu } from "../../terrain/V2TerrainLeitung.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "28a0c7dca9";   // reprise/c2-ecran-tafel-1219 au départ (pose-1217-l + c2-chiffres)
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} });

describe("① concept 6.4 — tableau de bord et dénominateurs", () => {
  it("les huit indicateurs, dans l'ordre du concept ; numérateur et dénominateur écrits ; « Basis Plan »", () => {
    const b = tafelBild(KOPIE());
    expect(b.zeilen.map((z) => z.key)).toEqual(KENNZAHLEN_64.map((k) => k.key));
    const bedarf = b.zeilen.find((z) => z.key === "bedarf");
    // copie 17.2 : deux Einsätze de 22 à 6 Uhr (8 Std. chacun) ; B a un trou (1 × SA) → 8 von 16 Std.
    expect(bedarf.satz).toBe("8 Std. von 16 Std. · 50 % · Basis Plan");
    const ber = b.zeilen.find((z) => z.key === "bereitschaft");
    expect([ber.zaehler, ber.nenner, ber.teilteams, ber.quelleUnbekannt]).toEqual(["0 Std.", "16 Std.", "8 Std.", "16 Std."]);
    expect(b.zeilen.find((z) => z.key === "dokumente").satz).toBe("0 Einheiten von 2 Einheiten · 0 %");
  });
  it("la Dokumentdeckung est TOUJOURS avec les autres pourcentages", () => {
    const b = tafelBild(KOPIE());
    expect(b.prozente.map((z) => z.key)).toEqual(["bedarf", "bestaetigung", "bereitschaft", "nachweis", "dokumente"]);
    expect(tafelBild({}).prozente.map((z) => z.key)).toContain("dokumente");
  });
  it("une source que la Lage ne lit pas → « nicht gelesen », jamais 0 ; rien du tout → les huit « nicht gelesen »", () => {
    const b = tafelBild(KOPIE());
    for (const k of ["bestaetigung", "nachweis", "verlust", "reserve", "kosten"]) {
      const z = b.zeilen.find((x) => x.key === k);
      expect(z.zustand, k).toBe("nicht_gelesen");
      expect(z.satz, k).toBe("nicht gelesen · nicht gemessen");
    }
    const leer = tafelBild({});
    expect(leer.zeilen.every((z) => z.zustand === "nicht_gelesen")).toBe(true);
    expect(leer.stand).toBe("nicht gelesen");
    expect(JSON.stringify(leer.zeilen)).not.toMatch(/\b0 (%|Std\.)/);
  });
  it("entrée : seuls les Einsätze datés comptent en heures ; une équipe incomplète n'est pas « zugeteilt »", () => {
    expect(tafelEingabe([])).toEqual({});
    const e = tafelEingabe([{ zustand: "bereit", quellen: { Wochenplan: "gelesen" }, segment: { von: 0, bis: 600 } }, { zustand: "nicht_moeglich", fehlend: ["1 × SA"], quellen: { Wochenplan: "gelesen" }, segment: { von: 0, bis: 120 } }, { zustand: "bereit", quellen: {}, segment: null }]);
    expect(e.bedarf).toEqual({ zugeteiltZulaessig: 10, festBestellt: 12, quelleUnabhaengig: false });
    expect(e.dienste).toEqual([{ stunden: 10, alleBedingungenGeprueft: true, teilteam: false, quelleUnbekannt: false }, { stunden: 2, alleBedingungenGeprueft: false, teilteam: true, quelleUnbekannt: false }]);
    expect(e.dokumente.length).toBe(3);
    expect(e.schichten).toBeUndefined();
    expect(e.kosten).toBeUndefined();
  });
});

describe("② concept 6.2 — deux axes de qualification, à l'écran", () => {
  it("un pourcentage mesuré et lu à l'instant porte une décision ; un « nicht gelesen » non, avec motif", () => {
    const a = tafelBild(KOPIE()).achsen;
    const bedarf = a.find((x) => x.key === "bedarf");
    expect([bedarf.art, bedarf.frische, bedarf.traegt, bedarf.text]).toEqual(["gemessen", "frisch", true, "50 % · aktuell"]);
    const best = a.find((x) => x.key === "bestaetigung");
    expect([best.art, best.traegt, best.text]).toEqual(["nicht_gemessen", false, "— (Quelle nicht gelesen)"]);
    expect(tafelBild(KOPIE()).tragfaehig.traegt).toBe(false);
  });
  it("sans date de lecture (« Stand » absent) → ne porte AUCUNE décision", () => {
    const a = tafelBild({ ...KOPIE(), stand: null }).achsen;
    expect(a.every((x) => x.traegt === false)).toBe(true);
  });
  it("sources : aktuell / nicht gelesen / keine Berechtigung / veraltet ; la pire lecture d'une source l'emporte", () => {
    const q = quellenStand([{ quellen: { Wochenplan: "gelesen", Betten: "nicht gelesen" } }, { quellen: { Wochenplan: "gelesen" } }], { Abwesenheiten: "nicht erlaubt", Fahrzeuge: "veraltet", Wochenplan: "widerspruch" });
    expect(q).toEqual([
      { k: "Abwesenheiten", frische: "nicht erlaubt", text: "keine Berechtigung" },
      { k: "Betten", frische: "nicht gelesen", text: "nicht gelesen" },
      { k: "Fahrzeuge", frische: "veraltet", text: "veraltet" },
      { k: "Wochenplan", frische: "widerspruch", text: "widersprüchlich" },
    ]);
  });
  it("seuils posés (5 et 60 Min.), zuständig et prochaine vérification jamais vides", () => {
    expect(tafelBild(KOPIE()).schwellen).toEqual({ frischMin: 5, veraltetMin: 60 });
    expect(STANDARD_UNBEKANNT.verantwortlich).toBe("Disposition");
    expect(STANDARD_UNBEKANNT.naechstePruefung).toContain("5 Min.");
  });
});

describe("③ clé AUS = hôte identique", () => {
  const AUS = [undefined, "aus", "AN", "true", "", "ein"];
  it("tafelDazu rend l'élément LUI-MÊME pour toute valeur ≠ « an », et si une seule des deux clés est « an »", () => {
    const el = h("p", null, "x");
    for (const w of AUS) {
      karte({ [V2_ECRAN_TAFEL]: w, [V2_CHIFFRES]: w });
      expect(tafelAn(), String(w)).toBe(false);
      expect(tafelDazu(el)).toBe(el);
    }
    karte({ [V2_ECRAN_TAFEL]: "an" }); expect(tafelDazu(el)).toBe(el);
    karte({ [V2_CHIFFRES]: "an" }); expect(tafelDazu(el)).toBe(el);
    karte({ [V2_ECRAN_TAFEL]: "an", [V2_CHIFFRES]: "an" });
    expect(tafelAn()).toBe(true);
    const an = tafelDazu(el);
    expect(an).not.toBe(el);
    expect(isValidElement(an)).toBe(true);
  });
  it("V2LageKopf : HTML clé AUS = HTML de l'hôte sans le relais", () => {
    const p = { daten: null, faelle: [], heute: "2026-12-14" };
    for (const w of AUS) {
      karte({ [V2_ECRAN_LAGE]: "an", [V2_ECRAN_TAFEL]: w, [V2_CHIFFRES]: w });
      const html = r(h(V2LageKopf, p));
      expect(html).toContain('data-anker="v2.lage.kopf"');
      expect(html).not.toContain("v2.lage.tafel");
    }
    karte({ [V2_ECRAN_TAFEL]: "an", [V2_CHIFFRES]: "an" });
    expect(r(h(V2LageKopf, p))).toBe("");   // Lage AUS : rien, même tableau AN
  });
  it("V2LageKopf.jsx : seules deux lignes existantes complétées (import, retour), aucune ligne ajoutée", () => {
    const P = "src/modules/v2/ansicht/V2LageKopf.jsx";
    // C2-INTEGRATION : audit-04-05 (abadfc75f1, ArbeitsstandMarke) puis C2-MONTAGES (F33, 7c62bc90a8 : porte par profil, stammDazu)
    // complètent d'AUTRES lignes existantes du même hôte. On prouve donc, sans dépendre de leur ordre de fusion :
    //  · aucune ligne ajoutée à l'hôte depuis la base (tous lots confondus) ;
    //  · en retirant EXACTEMENT les deux morceaux de la tafel, seules ses deux lignes changent (import, retour).
    const neu = lies(P).split("\n");
    expect(neu.length).toBe(basis(P).split("\n").length);
    const IMP = ' import { tafelDazu } from "./tafel/tafelHost.jsx";   /* C2-ECRAN-TAFEL : concept:v2_ecran_tafel_1219 + concept:v2_chiffres_1219 AN → le tableau 6.4/6.2 sous la Lage ; AUS : l\'élément tel quel, rien chargé */';
    const ohne = neu.map((l) => (l.endsWith(IMP) ? l.slice(0, -IMP.length) : l).replace("tafelDazu(v2TerrainLeitungDazu(", "v2TerrainLeitungDazu(").replace('ort: "lage" }))', 'ort: "lage" })'));
    const anders = neu.map((l, i) => (l === ohne[i] ? null : i)).filter((i) => i != null);
    expect(anders.length).toBe(2);
    expect(neu[anders[0]]).toBe(`${ohne[anders[0]]}${IMP}`);
    expect(neu[anders[1]]).toBe(ohne[anders[1]].replace("v2TerrainLeitungDazu(", "tafelDazu(v2TerrainLeitungDazu(").replace('ort: "lage" })', 'ort: "lage" }))'));
    expect(neu.join("\n").split("tafelDazu").length - 1).toBe(2);   // l'import et l'unique appel
    expect(ohne.join("\n")).not.toMatch(/tafel/i);   // C2-BANCS-UNIQUES (I90, garde de C2-CODIERT-GETESTET) : sans nos deux morceaux, aucune trace du tableau
    expect(typeof v2TerrainLeitungDazu).toBe("function");
  });
});

describe("④ clé AN — rendu", () => {
  it("les huit indicateurs, les pourcentages, les deux axes, les sources, la Kopie", () => {
    const html = r(h(TafelAnsicht, { bild: tafelBild(KOPIE()) }));
    expect(html).toContain('data-anker="v2.lage.tafel"');
    expect((html.match(/data-v2t-kz=/g) || []).length).toBe(8);
    expect((html.match(/data-v2t-prozent=/g) || []).length).toBe(5);
    expect(html).toContain('data-v2t-prozent="dokumente"');
    expect((html.match(/data-v2t-achse=/g) || []).length).toBe(5);
    for (const t of ["neu · V2", "alle Daten erfunden", "8 Std. von 16 Std. · 50 % · Basis Plan", "nicht gelesen", "trägt eine Entscheidung", "trägt keine Entscheidung", "Wochenplan: aktuell", "Betten: nicht gelesen", "aktuell bis", "veraltet ab"]) expect(html, t).toContain(t);
    expect(html).not.toMatch(/<select/);
  });
});

describe("⑤ gardes", () => {
  const D = "src/modules/v2/ansicht/tafel";
  const dateien = fs.readdirSync(path.join(WURZEL, D)).filter((f) => /\.(jsx?|mjs)$/.test(f)).map((f) => `${D}/${f}`);
  it("aucune écriture, aucun envoi ; pas de paie ni supabase ; pas de <select>, pas de px hors 1px, pas de « h »", () => {
    expect(dateien.length).toBe(5);
    for (const p of dateien) {
      const s = lies(p);
      expect(s, p).not.toMatch(/\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\(|notif\w*\()/);
      expect(s, p).not.toMatch(/supabase|lohn\.js|\/lohn|lohnsaetze|AbwesenheitenView|vertretungQuelle|woche\.js/i);
      expect(s, p).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), p).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, p).not.toMatch(/\d\s?h\b["'` <]/);
    }
  });
  it("le rendu ne montre ni nom de Mitarbeiter, ni ville, ni montant, ni motif d'absence", () => {
    const html = r(h(TafelAnsicht, { bild: tafelBild(KOPIE()) }));
    expect(html).not.toMatch(/Mitarbeiter X|€|krank|Urlaub|Lohn/);
  });
  it("fiche de la clé : Profil, Empfehlung: an, Lohn/Projekte manuell", () => {
    const f = lies("docs/schalter/concept-v2-ecran-tafel-1219.md");
    for (const t of ["**Profil** :", "Empfehlung: an", "Lohn/Projekte : manuell", V2_ECRAN_TAFEL]) expect(f, t).toContain(t);
  });
});
