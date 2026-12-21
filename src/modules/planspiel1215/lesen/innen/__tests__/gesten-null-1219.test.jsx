// ============================================================
//  PLANSPIEL-2 · 19.12 — GESTEN (P-48, décision COORD) : « 0 Gesten » écrit en dur (ablauf.js, zwilling.js) n'est pas une lecture.
//  Clé fix:planspiel_gesten_null_1219 : AUS = l'octet d'hier (gesten: [], HTML identique) ; AN = aucun « 0 Gesten » sur 5 profils.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import K from "../../ablaeufeKatalog1217.gen.json";
import InnenAnsicht from "../ansicht/InnenAnsicht.jsx";
import { lesenInnenAblauf, ablaufInnenId } from "../ablauf.js";
import { lesenInnenZwilling, FAMILIEN } from "../zwilling.js";
import { GESTEN_NULL_SCHALTER, gestenNullAn } from "../_innen.js";
import { quellen, HEUTE } from "../ansicht/__tests__/_zentrale-demo.js";

const ALLE = Object.assign([], { includes: () => true });
const PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung"];
const NULL_GESTEN = /<b>0<\/b><span>Gesten<\/span>/;
const html = (innen) => renderToStaticMarkup(h(InnenAnsicht, { innen }));
const mitKarte = (q, an) => ({ ...q, karte: { ...(q.karte || {}), ...(an === undefined ? {} : { [GESTEN_NULL_SCHALTER]: an }) } });
const ablaufIds = () => [...new Set((K.ablaeufe || []).map((a) => ablaufInnenId(a.id)).filter(Boolean))];

describe("fix:planspiel_gesten_null_1219", () => {
  it("la clé : seulement « an » dans quellen.karte ; absente, « aus », illisible → AUS", () => {
    expect(GESTEN_NULL_SCHALTER).toBe("fix:planspiel_gesten_null_1219");
    expect(gestenNullAn({ karte: { [GESTEN_NULL_SCHALTER]: "an" } })).toBe(true);
    for (const q of [{}, null, { karte: null }, { karte: { [GESTEN_NULL_SCHALTER]: "aus" } }, { karte: { [GESTEN_NULL_SCHALTER]: true } }]) expect(gestenNullAn(q)).toBe(false);
  });

  it("AUS = hier, à l'octet : gesten [] et le même HTML qu'avec une carte sans la clé (Abläufe et Zwilling, 5 profils)", () => {
    const q0 = quellen();
    let n = 0;
    for (const p of PROFILE) for (const id of ablaufIds()) {
      const a = lesenInnenAblauf(mitKarte(q0), { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      const b = lesenInnenAblauf(mitKarte(q0, "aus"), { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      if (a.verweigert) { expect(b).toEqual(a); continue; }
      expect(a.gesten).toEqual([]); expect(html(b)).toBe(html(a)); n += 1;
    }
    for (const f of Object.keys(FAMILIEN)) {
      const a = lesenInnenZwilling({ profilNamen: {} }, { profil: "chefin", heute: HEUTE, rechte: ["lage"], ziel: f });
      expect(a.gesten).toEqual([]);
      expect(html(lesenInnenZwilling({ profilNamen: {}, karte: { [GESTEN_NULL_SCHALTER]: "aus" } }, { profil: "chefin", heute: HEUTE, rechte: ["lage"], ziel: f }))).toBe(html(a));
    }
    expect(n).toBeGreaterThan(100);
  }, 600000);

  it("AN : aucun « 0 Gesten » sur 5 profils — un Ablauf montre ses gestes (lien « nicht gelesen »), sinon « nicht gelesen » ; Zwilling « nicht gelesen »", () => {
    const q = mitKarte(quellen(), "an");
    let n = 0, mitListe = 0;
    for (const p of PROFILE) for (const id of ablaufIds()) {
      const r = lesenInnenAblauf(q, { profil: p, heute: HEUTE, rechte: ALLE, ziel: id });
      if (r.verweigert || r.unbekannt) continue;
      n += 1;
      const s = html(r);
      expect(s, `${p} ${id}`).not.toMatch(NULL_GESTEN);
      if (Array.isArray(r.gesten)) { mitListe += 1; expect(r.gesten.length, id).toBeGreaterThan(0); const ids = r.gesten.map((g) => g.gesteId); expect(new Set(ids).size).toBe(ids.length); for (const g of r.gesten) { expect(g.link).toBe("nicht gelesen"); expect(g.gesteId).not.toMatch(/lohn|gehalt|abzug|abwesenheit/i); } }
      else expect(r.gesten, id).toBe("nicht gelesen");
    }
    for (const p of PROFILE) for (const f of Object.keys(FAMILIEN)) {
      const r = lesenInnenZwilling({ profilNamen: {}, karte: { [GESTEN_NULL_SCHALTER]: "an" } }, { profil: p, heute: HEUTE, rechte: ["lage"], ziel: f });
      if (r.verweigert) continue;
      expect(r.gesten).toBe("nicht gelesen");
      expect(html(r), `${p} ${f}`).not.toMatch(NULL_GESTEN);
    }
    expect(n).toBeGreaterThan(500);
    expect(mitListe).toBeGreaterThan(100);
  }, 600000);
});
