// C2-ROLLEN16 · 23.12.2026 — ein Schritt öffnet nur einen Bildschirm, den dieses Profil im Menü hat; sonst steht da, wer ihn erledigt. Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server"; import { createElement as h } from "react";
import { zielMitAnker } from "../../koordination/sichten.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { ENTSCHEIDUNG_REGELN, zielFuer } from "../../../lib/entscheidungen.js";
import { werErledigt } from "../../../lib/werErledigt.js";
import { bandSiebenSaetze } from "../bandSieben.js";
import RegelkreisPremium from "../../zwillingRegler/premium/RegelkreisPremium.jsx";
import ProfilRegelkreis from "../../zwillingRegler/etape4/ProfilRegelkreis.jsx";
import { setRechteKatalog, setRechteZeilen } from "../../../lib/rechteSpeicher.js";

beforeEach(() => { setRechteKatalog(null); setRechteZeilen(null); });
afterEach(() => { setRechteZeilen(null); });
const zu = ENTSCHEIDUNG_REGELN.find((r) => r.besitzer && r.besitzer !== "material" && !ansichtenVon("material").includes(zielFuer(r.regel, "material")));

describe("das Ziel eines Schritts", () => {
  it("vom Katalog in die Lage gelegt: bleibt in der Lage, statt den geschlossenen Bildschirm zu nennen", () => {
    expect(zu).toBeTruthy();
    expect(zielMitAnker({ regel: zu.regel, ziel: "lage" }, "material")).toEqual({ view: "lage", anker: null });
    expect(zielMitAnker({ regel: zu.regel, ziel: zu.ziel }, zu.besitzer).view).toBe(zielFuer(zu.regel, zu.besitzer));
  });
  it("kein Ziel im Menü des Verantwortlichen: der Satz nennt trotzdem einen Namen", () => {
    expect(werErledigt(zu.regel)).toMatch(/^Zuständig: .+/); expect(werErledigt("gibt_es_nicht")).toBe("Nicht in deinem Menü");
  });
});

describe("Mein Regelkreis", () => {
  const k = (view) => ({ gelesen: true, stumm: [], aufgaben: [{ id: "a", regel: zu.regel, text: "Probe", rang: 1, aktion: { view } }] });
  const geschlossen = zielFuer(zu.regel, "material");
  it("geschlossener Bildschirm oder die Lage selbst: kein Klick; offener Bildschirm: Klick", () => {
    const bild = (view) => renderToStaticMarkup(h(ProfilRegelkreis, { drole: "material", kompass: k(view), onGehZu: () => {} }));
    expect(bild(geschlossen)).toMatch(/data-geste="regelkreis-aktion"[^>]*disabled/); expect(bild("lage")).toMatch(/data-geste="regelkreis-aktion"[^>]*disabled/);
    expect(bild("material")).not.toMatch(/data-geste="regelkreis-aktion"[^>]*disabled/);
  });
  it("Premium: statt des Knopfes steht, wer zuständig ist", () => {
    const r = { rolle: "Probe", glieder: [], ziele: [], gelesen: true, faelle: 1, stunden: null, aktionen: [{ id: "a", regel: zu.regel, text: "Probe", anzahl: 1, stunden: null, aktion: { view: geschlossen } }] };
    const ohne = renderToStaticMarkup(h(RegelkreisPremium, { r, drole: "material", geh: () => undefined })), mit = renderToStaticMarkup(h(RegelkreisPremium, { r, drole: "material", geh: () => () => {} }));
    expect(ohne).not.toContain("Jetzt öffnen"); expect(ohne).toContain("Zuständig: "); expect(mit).toContain("Jetzt öffnen"); expect(mit).not.toContain("Zuständig: ");
  });
});

describe("die Zeile oben", () => {
  it("führt nie zu einem Bildschirm, der nicht im Menü ist", () => {
    for (const p of ["material", "lnb", "verwaltung", "teamleiter", "einsatzleiter"]) {
      const erlaubt = ansichtenVon(p), w = { problemSchichten: [{ sid: "s1" }], kraftstoffOffen: 3, belegeFehlen: 2, bestaetigungOffen: 1, todosUeberfaellig: 2 };
      for (const v of ["quartal", "postfach", "plan"]) for (const s of bandSiebenSaetze(p, v, w, { jetzt: "2026-12-23T08:00:00.000Z", erlaubt }).saetze) if (s.aktion.view) expect(erlaubt, `${p}/${v}`).toContain(s.aktion.view);
    }
  });
});
