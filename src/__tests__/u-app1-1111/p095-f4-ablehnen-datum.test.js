// (copie de origin/a/parcours-095-1111 @d18faebec0, seul l import du harnais renommé ; vert après P095-F4) la boîte « Antrag ablehnen? » montre la date brute « 2026-11-20 » alors que tout l'écran écrit « 20.11.2026 » — à verdir par la correction dans src/legacy/App.jsx (antragAblehnen, l. 13362 : `berlinDatum(a.von)` / `berlinDatum(a.bis)`)
// ============================================================
//  PARCOURS 095 · Administrator (master) · /antr → « Ablehnen ».
//  JOUÉ À L'ÉCRAN : « Dorian … · 2026-11-20 » dans la boîte, « 11.11.2026 ·
//  20.11.2026 → 20.11.2026 » sur la carte juste derrière. La personne qui
//  refuse vérifie la période sur un format que l'app n'emploie nulle part.
//  Ce banc EXÉCUTE `antragAblehnen` tel qu'il est livré.
// ============================================================
import { describe, it, expect } from "vitest";
import { ausschnitt, auswerten } from "./p095-quelle.js";
import { ohneGrundOk } from "../../modules/antraege/ohneGrund.js"; import { satzVorAblehnen } from "../../modules/zwillingFolgen/bleibtImPlan1225.js";

const code = ausschnitt("async(a)=>{\n    if(!a)return;\n    const r=await frage({titel:tt(\"Antrag ablehnen?\")", "await setStatus(a.id,\"abgelehnt\",r.text);\n  }");

describe("parcours 095 · F6 — la boîte de refus parle la date de l'écran", () => {
  it("période d'une semaine : jours au format allemand", async () => {
    const fragen = [];
    const ablehnen = auswerten(code, { tt: (s) => s, frage: async (o) => { fragen.push(o); return { ok: false, text: "" }; }, setStatus: () => {}, ohneGrundOk, satzVorAblehnen, data: null });
    await ablehnen({ typ: "urlaub", id: "u-1", name: "Erfunden, Eins", von: "2026-11-16", bis: "2026-11-20" });
    expect(fragen).toHaveLength(1);
    expect(fragen[0].eingabe).toMatchObject({ pflicht: false, label: "Grund" });   // A1 25.12 (COORD) : pour un Urlaub le motif est facultatif
    expect(fragen[0].text).toContain("16.11.2026");  // ROUGE : « 2026-11-16 → 2026-11-20 »
    expect(fragen[0].text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
});
