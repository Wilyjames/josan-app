// 09.11.2026 · FIX-TEAM — AUDIT DE PARITÉ G1 (A 00:35Z) : dans le fil Dispo, modifier / supprimer SON message pendant 30 min
// (ancien MaChat, App.jsx 407c22c317 l.21437-21440 : frisch < 30 min ; OK → { …x, text, edit } ; 🗑 après frage → retiré).
//  ① règles pures (darfAendern, bearbeiten, loeschen) ; ② la vue : ✎ / 🗑 seulement sous SES messages frais, jamais en Nur-Ansicht ;
//  ③ l'en-tête du fil porte l'émoticône Disposition de la table partagée (plus « DI »).
//  Sonde réelle : src/modules/maTeamB1/werkzeug/dispo-aendern.cjs (milan) → envoi, ✎ « … geändert (bearbeitet) », 🗑 + « OK, löschen » → retiré.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { darfAendern, bearbeiten, loeschen, ZU_ALT } from "../dispoFaden.js";
import DispoFaden from "../DispoFaden.jsx";
import { ABTEILUNG_IKONEN } from "../../../lib/abteilungIkonen.js";

const J = new Date("2026-11-09T09:00:00Z");
const frisch = { id: "a", maId: "m1", from: "ma", text: "Hallo", ts: "2026-11-09T08:45:00Z" };
const alt = { id: "b", maId: "m1", from: "ma", text: "Alt", ts: "2026-11-09T08:29:00Z" };
const dispo = { id: "c", maId: "m1", from: "dispo", text: "Antwort", ts: "2026-11-09T08:50:00Z" };

describe("Team · fil Dispo : modifier / supprimer 30 min (G1)", () => {
  it("① 30 minutes, ses messages seulement ; le texte modifié porte « edit »", () => {
    expect(darfAendern(frisch, J)).toBe(true);
    expect(darfAendern(alt, J)).toBe(false);
    expect(darfAendern(dispo, J)).toBe(false);
    const r = bearbeiten([frisch, dispo], "a", "  Neu  ", J);
    expect(r.ok).toBe(true); expect(r.msgs[0]).toEqual({ ...frisch, text: "Neu", edit: J.toISOString() }); expect(r.msgs[1]).toBe(dispo);
    expect(bearbeiten([alt], "b", "x", J)).toMatchObject({ ok: false, grund: ZU_ALT });
    expect(bearbeiten([frisch], "a", "   ", J).ok).toBe(false);
    expect(loeschen([frisch, dispo], "a", J)).toEqual({ ok: true, msgs: [dispo] });
    expect(loeschen([alt], "b", J)).toMatchObject({ ok: false, grund: ZU_ALT });
  });
  it("② ✎ / 🗑 sous ses messages frais seulement ; rien en Nur-Ansicht", () => {
    const jetzt = new Date(); const ts = (min) => new Date(jetzt - min * 60000).toISOString();
    const msgs = [{ ...frisch, ts: ts(5) }, { ...alt, ts: ts(40) }, { ...dispo, ts: ts(3) }];
    const h = renderToStaticMarkup(<DispoFaden me={{ id: "m1" }} msgs={msgs} setMsgs={() => {}} />);
    expect((h.match(/data-a="w-dispo-ed"/g) || []).length).toBe(1);
    expect(h).toMatch(/data-a="w-dispo-ed" data-v="a"/);
    expect(h).toMatch(/data-a="w-dispo-del" data-v="a"/);
    expect(h).toContain("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.");
    expect(renderToStaticMarkup(<DispoFaden me={{ id: "m1" }} msgs={msgs} setMsgs={() => {}} nurLesen />)).not.toContain("w-dispo-ed");
  });
  it("③ émoticône Disposition dans l'en-tête, plus « DI »", () => {
    const h = renderToStaticMarkup(<DispoFaden me={{ id: "m1" }} msgs={[]} />);
    expect(h).toContain(`data-ikone="Kalender" style="--c:${ABTEILUNG_IKONEN.disposition.farbe}"`);
    expect(h).not.toContain(">DI<");
  });
});
