// REV-LN 1111 · P032-1 (parcours 032, mineur) — téléphone : « 🗓 Manuell zuordnen », « Zeitraum auf alle
// Baustellen », « Nach A-Nummer » ouvraient leur panneau SOUS les boutons, hors de la zone défilante de la
// carte (.sec-b) : le tap semblait sans effet. Le panneau ouvert est amené à l'écran (`block: "nearest"` :
// rien ne bouge s'il y est déjà).
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { panelZeigen, PANEL_ATTR } from "../../modules/ln/panelZeigen.js";

const hier = dirname(fileURLToPath(import.meta.url));
const VUE = readFileSync(join(hier, "../../modules/ln/components/LnManagementView.jsx"), "utf8");
afterEach(() => vi.useRealTimers());

const doc = (els) => ({ querySelectorAll: (sel) => (sel === `.ln-panel[${PANEL_ATTR}]` ? els : []) });
const el = (key) => ({ key, vu: [], getAttribute(a) { return a === PANEL_ATTR ? this.key : null; }, scrollIntoView(o) { this.vu.push(o); } });

describe("P032-1 — le panneau ouvert vient à l'écran", () => {
  it("le panneau de CETTE box est amené à l'écran, après le rendu, sans déplacer ce qui est déjà visible", () => {
    vi.useFakeTimers();
    const a = el("KW46|0"), b = el("KW46|1");
    panelZeigen("KW46|1", doc([a, b]));
    expect(b.vu, "rien avant que React ait rendu le panneau").toHaveLength(0);
    vi.advanceTimersByTime(100);
    expect(b.vu).toEqual([{ block: "nearest", behavior: "smooth" }]);
    expect(a.vu).toHaveLength(0);
  });
  it("une clef avec des caractères de sélecteur (« | », guillemets) ne casse rien ; sans document, rien", () => {
    vi.useFakeTimers();
    const a = el('09.11-15.11.26|0"]');
    panelZeigen('09.11-15.11.26|0"]', doc([a])); panelZeigen("x", null); panelZeigen("", doc([a]));
    vi.advanceTimersByTime(100);
    expect(a.vu).toHaveLength(1);
  });
  it("les trois gestes l'appellent, et les trois panneaux portent la clef de leur box", () => {
    for (const start of ["zeitraumManuellStart", "alleStart", "anrStart"]) {
      const m = VUE.match(new RegExp(`const ${start} = \\(box\\) => \\{[\\s\\S]*?\\n  \\};|const ${start} = \\(box\\) => \\{[^\\n]*\\};`));
      expect(m, start).toBeTruthy();
      expect(m[0], `${start} amène son panneau à l'écran`).toContain("panelZeigen(box.key)");
    }
    for (const titre of ["LN nach A-Nummer zuordnen", "Leistungszeitraum einstellen → auf alle Baustellen der Periode", "Leistungszeitraum anpassen"]) {
      const i = VUE.indexOf(`{tt("${titre}")}`);
      expect(i, titre).toBeGreaterThan(0);
      const avant = VUE.slice(VUE.lastIndexOf('<div className="ln-panel"', i), i);
      expect(avant, `le panneau « ${titre} » porte ${PANEL_ATTR}`).toContain(`${PANEL_ATTR}={box.key}`);
    }
  });
});
