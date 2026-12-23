// ============================================================
//  M8.planung · nuit 21.11.2026 · n°197 — MESURE (banc seul, aucun changement d'app) : QUI LIT ENCORE state:conf (v1),
//  et la réponse GARDÉE (Kollision veraltet), qui ne projette pas en v1 (hooks.js:114–115 n'est pas atteint), change-t-elle
//  ce qu'un lecteur décide ?
//  Lecteurs relevés (base 621393fd8e) : bestaetigung (kv.list → setBestaetigungsTor, wochenStatus/statusFuer, kv.antwort
//  materialisiereLegacy, UnbestaetigtBoard projiziere), lohn (lohnMonatQuelle → statusMapAlle → wochenStatus), kraftstoff
//  (hooks.js:337, repository.js:427 → wochenStatus), ketten (repository.js:1146, conf2 d'abord), legacy/App.jsx:6578
//  (compte « confd » du Wochenboard, v1 SEUL mais seulement sans bestVon).
//  Ce banc fige : (1) tout décideur passe par statusFuer (LWW symétrique par Schicht) ou lit conf2 d'abord ; (2) la
//  réponse gardée, sans projection v1, est lue juste (refus gardé sous un ancien marquage vert ; semaine verte sans
//  marquage) ; (3) la seule branche v1-seule (confd) est morte : son seul appelant passe bestVon.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { statusFuer } from "../../modules/bestaetigung/logic.js";

const SRC = path.resolve(__dirname, "../../..");
const lies = (f) => fs.readFileSync(path.join(SRC, f), "utf8");
const E = { block: 0, tag: 3, pi: 1, name: "Erika Muster", baustelle: "ERFUNDEN-NORD", uhrzeit: "07:00-15:00" };
const MONDAY = "2026-12-07";
const ALT_GRUEN = "2026-12-08T10:00:00.000Z|app";               // marquage v1 « semaine verte », d'avant la réponse gardée
const GEHALTEN = (st) => ({ st, ts: "2026-12-09T05:12:00.000Z", quelle: "app", ...(st === "abgelehnt" ? { grund: "krank" } : {}) });

describe("n°197 · MESURE — lecteurs de state:conf (v1) face à la réponse gardée", () => {
  it("refus GARDÉ sous un ancien marquage v1 vert (la projection qui l'aurait retiré n'a pas eu lieu) : statusFuer lit « abgelehnt »", () => {
    expect(statusFuer(E, MONDAY, ALT_GRUEN, GEHALTEN("abgelehnt"), true).st).toBe("abgelehnt");
  });
  it("réponse GARDÉE qui rend la semaine verte, SANS marquage v1 : statusFuer lit « bestaetigt »", () => {
    expect(statusFuer(E, MONDAY, undefined, GEHALTEN("bestaetigt"), true).st).toBe("bestaetigt");
  });
  it("LIMITE (générale, pas propre à la réponse gardée) : un marquage v1 posé APRÈS le refus le supplante (LWW, Wortlaut 18.07)", () => {
    expect(statusFuer(E, MONDAY, "2026-12-09T06:00:00.000Z|whatsapp", GEHALTEN("abgelehnt"), true).st).toBe("bestaetigt");
  });
  it("les décideurs passent par wochenStatus/statusFuer, ou lisent conf2 d'abord (ketten)", () => {
    expect(lies("src/modules/lohn/logic.js")).toMatch(/import \{ wochenStatus/);
    expect(lies("src/modules/kraftstoff/repository.js")).toContain("const stand = wochenStatus(lage.week, conf, conf2).get(id);");
    const k = lies("src/lib/ketten/repository.js");
    const i = k.indexOf("if (e2 && e2.schichten && e2.schichten[sk]) return txt(e2.schichten[sk].st)"); const j = k.indexOf("if (conf && wochenEintrag(conf, txt(ktx.weekTag), name, mid)) return \"bestaetigt\";");   // n°452 (homonym-lesen recalé) : la v1 se lit par wochenEintrag (AUS : conf[wKey], à l'octet), toujours APRÈS conf2
    expect([i > -1, j > i]).toEqual([true, true]);
  });
  it("legacy/App.jsx : le compte « confd » v1-seul n'est atteint que sans bestVon — le seul <WochenboardGrid> le passe", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain("confd:bestVon?team.filter(t=>t.nm&&t.farbe===\"gruen\").length");
    const appels = app.split("<WochenboardGrid ").slice(1);
    expect(appels).toHaveLength(1);
    expect(appels[0].slice(0, 400)).toContain("bestVon={(bi,d,pi)=>abgesagt.zelle(bi,d,pi)?\"rot\":best.farbeVonId(");
  });
});
