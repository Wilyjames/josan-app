// mod-mateam 3 — le fil Disposition.
//  ① « Gestern » : le séparateur de jour comptait « maintenant − 24 h ». La nuit du passage à l'heure d'été (jour de 23 h),
//     entre 00:00 et 01:00, « − 24 h » tombe l'AVANT-veille : le message d'hier portait sa date, celui d'avant-hier « Gestern ».
//  ② « OK » (modifier) et « Löschen » lisaient leur verdict DANS l'updater de setMsgs. React ne l'exécute pas toujours
//     tout de suite (file non vide, StrictMode) : le verdict restait vide, le champ de modification ne se refermait pas
//     et un refus « Älter als 30 Minuten » ne s'affichait pas. Le verdict se lit maintenant sur les messages affichés.
globalThis.process.env.TZ = "Europe/Berlin";   // le banc compte en heure de Berlin, quelle que soit la machine
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DispoFaden from "../../modules/maTeamB1/DispoFaden.jsx";
import { aendernGeste, bearbeiten, loeschen, ZU_ALT } from "../../modules/maTeamB1/dispoFaden.js";

afterEach(() => { vi.useRealTimers(); });

describe("mod-mateam 3 · fil Disposition", () => {
  it("① lundi 30.03.2026 00:30 (après le passage à l'heure d'été) : le message de dimanche est « Gestern », celui de samedi porte sa date", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-29T22:30:00Z"));   // = lundi 30.03. 00:30 à Berlin (CEST)
    const msgs = [
      { id: "sa", maId: "m1", from: "dispo", text: "Samstag", ts: "2026-03-28T22:40:00Z" },   // samedi 28.03. 23:40 (CET)
      { id: "so", maId: "m1", from: "dispo", text: "Sonntag", ts: "2026-03-29T10:00:00Z" },   // dimanche 29.03. 12:00 (CEST)
    ];
    const h = renderToStaticMarkup(<DispoFaden me={{ id: "m1" }} msgs={msgs} quittiert={false} />);
    const trenner = [...h.matchAll(/data-anker="ma-team-b1.dispo-tag">([^<]*)</g)].map((m) => m[1]);
    expect(trenner).toEqual(["Sa., 28.03.", "Gestern"]);
  });

  // un setMsgs comme React quand sa file n'est pas vide : l'updater attend le prochain rendu
  const spaeter = () => { const f = []; const set = (u) => { f.push(u); }; set.lauf = (p) => f.reduce((x, u) => u(x), p); return set; };
  const J = new Date("2026-11-09T09:00:00Z");
  const frisch = { id: "a", maId: "m1", from: "ma", text: "Hallo", ts: "2026-11-09T08:45:00Z" };
  const alt = { id: "b", maId: "m1", from: "ma", text: "Alt", ts: "2026-11-09T08:29:00Z" };

  it("② le verdict est là tout de suite, même si l'updater attend ; l'écriture se fait sur l'état du moment", () => {
    const set = spaeter();
    const r = aendernGeste([frisch], set, (p) => bearbeiten(p, "a", "Neu", J));
    expect(r.ok).toBe(true);
    // entre-temps la Dispo a répondu : l'updater part de l'état du moment, rien n'est écrasé
    const dispo = { id: "c", maId: "m1", from: "dispo", text: "Antwort", ts: "2026-11-09T08:59:00Z" };
    expect(set.lauf([frisch, dispo]).map((m) => m.text)).toEqual(["Neu", "Antwort"]);
  });
  it("② un refus (plus de 30 min) se dit tout de suite et n'écrit rien", () => {
    const set = spaeter();
    expect(aendernGeste([alt], set, (p) => bearbeiten(p, "b", "x", J))).toMatchObject({ ok: false, grund: ZU_ALT });
    expect(aendernGeste([alt], set, (p) => loeschen(p, "b", J))).toMatchObject({ ok: false, grund: ZU_ALT });
    expect(set.lauf([alt])).toEqual([alt]);
    expect(aendernGeste([frisch], set, (p) => loeschen(p, "a", J)).ok).toBe(true);
    expect(set.lauf([frisch, alt])).toEqual([alt]);
  });
});
