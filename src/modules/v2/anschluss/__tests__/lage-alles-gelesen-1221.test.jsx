// C2-WOCHE (PRÊT 3, 21.12.2026) — la Lage sur une scène INVENTÉE où toutes les sources sont lisibles, clés AN :
//   fix:v2_wochenplan_selbst_1221 (Wochenplan + Vertretungsplan + porte de confirmation), fix:v2_lage_freigabe_1221 (maillon 6),
//   fix:v2_fahrer_echt_1219 (Führerscheine), et les écrans déjà en prod (Lage voll, Fünf Fragen, Bestätigung ungelesen).
// ① les 15 sources « gelesen » ; ② plus rien de la capture du Chef : Wochenplan, Offene Schichten heute, Wartende Anträge,
//    Bestätigung, Freigabe, Fünf Fragen 1-3 et 5 ; ③ ce qui reste « nicht gelesen » est une LISTE FERMÉE, nommée (données
//    que l'app n'a pas : Art des Auftrags, Optionen hors Dossier, Zuständig) ; ④ la clé Freigabe AUS : la ligne d'hier.
// UTC et Berlin. Aucune base : tout en mémoire.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStand, appStandMelden, appStandTeilMelden, _appStandLeeren } from "../appStand.js";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../werkzeugTor.js";
import { echtLesen, _laufLeeren } from "../echt.js";
import { v2LageFuerLeser } from "../lageTor.js";
import { aktuellerLeser } from "../sicht.js";
import { V2LageVoll } from "../../ansicht/lage/V2LageVoll.jsx";
import { kette7 } from "../../ansicht/lage/modell.js";
import { folgeText } from "../../ansicht/lagekopf/modell.js";
import { offeneSchichtenHeute, wartendeAntraege } from "../../ansicht/heuteBuero/zaehlen.js";
import { V2_LAGE_FREIGABE, lageFreigabeAn } from "../../ansicht/lage/freigabe1221.js";
import { echtStand } from "./_echtWelt.js";
import { FUHRPARK, HAEUSER, MATERIAL, PLAN_BUERO, WERKZEUGE } from "./_domaenenAlleSzenen.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const HEUTE = "2026-12-16";
const KLEIN = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", "fix:v2_bestaetigt_ungelesen_1219": "an", "concept:v2_fuenf_fragen_1220": "an",
  "fix:v2_fahrer_echt_1219": "an", "fix:v2_wochenplan_selbst_1221": "an", [V2_LAGE_FREIGABE]: "an" };
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-16T10:00:00Z")); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); _appStandLeeren(); _appTorLeeren(); _werkzeugeLeeren(); _laufLeeren(); rechteLeeren(); });

function szene(karte = KLEIN) {
  schalterLeserSetzen(() => karte);
  v2WerkzeugeSetzen({ ...WERKZEUGE, fuehrerscheinStatus: () => ({ status: "gueltig" }) });
  appTorSetzen({ bestaetigungsTorGeladen: true });   // la porte de confirmation chargée (v2BestaetigungLaden)
  alsProfil("einsatzleiter");
  const S = echtStand({ antraege: [{ maId: "e01", von: "2026-12-21", bis: "2026-12-22", status: "eingereicht", typ: "urlaub" }] });
  appStandMelden(S, { an: () => true });
  appStandTeilMelden({ fuhrpark: FUHRPARK(), unterkuenfte: HAEUSER(), material: MATERIAL, vertretungsplan: PLAN_BUERO, katalog: [], schulungen: [], maDokumente: [], dokumentTypen: [], fuehrerscheine: {} }, { an: () => true });
  // le résultat de l'hôte (leitstandRechnen) : les sept maillons mesurés, une Schicht passée par toutes les étapes
  const lage = { kette: { glieder: [1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, gemessen: true, wirksam: 40 })) },
    einsaetze: [{ sid: "s1", iso: "2026-12-14", stunden: 8, baustelle: "Nord", geplant: true, stufen: { 2: true, 3: true, 4: true, 5: true, 6: true, 7: true } }] };
  const text = r(h(V2LageVoll, { lage, heute: HEUTE })).replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  return { lage, text };
}
const ng = (t) => t.match(/.{0,60}nicht (gelesen|gemessen)/g) || [];
// ce qui reste « nicht gelesen » : des données que l'app ne tient pas (ou que la Lage ne calcule pas) — nommées, jamais inventées
const RESTE = [/Art des Auftrags \(fest, Rahmen, angefragt, Hypothese\) nicht gelesen$/, /Was ändert jede Option\? nicht gelesen$/, /Zuständig · Vertretung nicht gelesen$/, /Lohn wird nicht gelesen$/];

for (const tz of ["UTC", "Europe/Berlin"]) {
  describe(`scène complète, clés AN (${tz})`, () => {
    beforeEach(() => { process.env.TZ = tz; });
    it("① les 15 sources gelesen", () => {
      szene();
      const q = echtLesen(appStand(), { heute: HEUTE }).a.quellen;
      expect(Object.keys(q).length).toBe(15);
      expect(Object.entries(q).filter(([, v]) => v !== "gelesen")).toEqual([]);
    });
    it("② plus rien de la capture : Wochenplan, Bestätigung, Freigabe, Quellen, Fünf Fragen 1-3 et 5", () => {
      const { text, lage } = szene();
      for (const s of ["Wochenplan: nicht gelesen", "Bestätigung nicht gemessen", "Freigabe nicht gelesen", "kein Lohn im Zwilling", "nicht gelesen ·", "1 · Was müssen wir sicherstellen? nicht gelesen",
        "2 · Was können wir zusammen halten? nicht gelesen", "3 · Was kann den Plan noch scheitern lassen? nicht gelesen", "5 · Was ist wirklich passiert? nicht gelesen"]) expect(text, s).not.toContain(s);
      expect(text).toContain("6 · Freigegeben 40 Std.");
      expect(text).toContain("40 von 40 Std. bestätigt");
      expect(text).toContain("Quellen Wochenplan: gelesen");
      expect(folgeText(kette7(lage.kette))).toBe("Ausführung 40 Std. · Nachweise 40 Std. von 40 Std. · Freigabe 40 Std.");
    });
    it("② Offene Schichten heute, Wartende Anträge : des nombres (relais), pas « nicht gelesen »", () => {
      szene();
      const L = aktuellerLeser();
      expect(offeneSchichtenHeute(v2LageFuerLeser(appStand(), { heute: HEUTE, leser: L }), HEUTE)).toEqual(expect.any(Number));
      expect(wartendeAntraege(appStand(), L)).toBe(1);
    });
    it("③ ce qui reste « nicht gelesen » : la liste fermée, rien d'autre", () => {
      const { text } = szene();
      const rest = ng(text).filter((x) => !RESTE.some((re) => re.test(x)));
      expect(rest).toEqual([]);
    });
  });
}

describe("④ fix:v2_lage_freigabe_1221 AUS : la ligne d'hier, à l'octet", () => {
  const K = { glieder: [1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, gemessen: true, wirksam: 40 })) };
  it("clé absente / « aus » / « AN » / lecteur qui lève : maillon 6 « nicht gelesen · kein Lohn im Zwilling »", () => {
    for (const k of [{}, { [V2_LAGE_FREIGABE]: "aus" }, { [V2_LAGE_FREIGABE]: "AN" }, { [V2_LAGE_FREIGABE]: "an" }]) {
      schalterLeserSetzen(() => k);
      expect(lageFreigabeAn()).toBe(false);   // sans concept:v2_echte_daten_1217 : AUS
      expect(kette7(K).find((g) => g.nr === 6)).toEqual({ nr: 6, label: kette7(K).find((g) => g.nr === 6).label, wert: "nicht gelesen", zusatz: "kein Lohn im Zwilling", gemessen: false });
    }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(lageFreigabeAn()).toBe(false);
  });
  it("AUS : la Lage garde « Freigabe nicht gelesen » ; AN : « Freigabe 40 Std. » ; non mesuré par l'hôte → « nicht gemessen », jamais 0", () => {
    const { text } = szene({ ...KLEIN, [V2_LAGE_FREIGABE]: "aus" });
    expect(text).toContain("6 · Freigegeben nicht gelesen kein Lohn im Zwilling");
    schalterLeserSetzen(() => KLEIN);
    const g6 = kette7({ glieder: [{ nr: 6, gemessen: false }] }).find((g) => g.nr === 6);
    expect(g6).toMatchObject({ wert: "nicht gemessen", gemessen: false });
  });
});
