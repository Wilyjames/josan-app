// ============================================================
//  hf-vws-zeile-1120 (20.11.2026) — VERTRAGLICHE WOCHENSTUNDEN : LA SAISIE DANS LA LIGNE.
//
//  Le propriétaire croyait l'écran « bloqué » : la saisie vivait seulement en
//  haut (« — Mitarbeiter wählen — », placeholder « 38 » fixe, « Übernehmen »
//  gris et muet). Attendu : chaque ligne porte h/Woche + « gültig ab » +
//  « Speichern » ; une valeur hors bornes se dit en rouge ; gesperrt → « Nur
//  lesen », aucun champ. L'ÉCRITURE NE CHANGE PAS : wochenstundenSetzen, le
//  journal « vertragsvolumen_geaendert », le même refus.
//
//  Sans DOM : le composant est APPELÉ (useState simulé, l'état posé d'avance)
//  et l'on joue le onClick ; le balisage complet par renderToStaticMarkup.
//  Rouge sur 6303709c3d (pas de saisie par ligne), vert après. Monde fictif.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const zustand = vi.hoisted(() => ({ vor: [] }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (i) => [zustand.vor.length ? zustand.vor.shift() : (typeof i === "function" ? i() : i), () => {}] };
});
const spion = vi.hoisted(() => ({ setzen: null }));
vi.mock("../../vertragsWochen.js", async (orig) => {
  const echt = await orig();
  spion.setzen = vi.fn(echt.wochenstundenSetzen);
  return { ...echt, wochenstundenSetzen: (...a) => spion.setzen(...a) };
});

// NUIT 21.11.2026 · M8.fuhrpark · n°114 vws-zeile-2 : banc AJOUTÉ par m6/hf-vws-zeile-1120@8b87b56c65, repris MOT POUR MOT ;
// seul ajout : la clé neuve lohn:vws_zeile_eingabe_1121 est armée « an » (AUS = la prod : banc témoin vws-zeile-2-aus.test.jsx).
const { _readFromFuerBank } = await import("../../../../data/backendFlag.js");
_readFromFuerBank({ "lohn:vws_zeile_eingabe_1121": "an" });
const { default: VertragsWochenstunden } = await import("../../components/VertragsWochenstunden.jsx");
const { wochenstundenSetzen } = await import("../../vertragsWochen.js");

function alle(el, test, aus = []) {
  if (!el || typeof el !== "object") return aus;
  if (Array.isArray(el)) { for (const k of el) alle(k, test, aus); return aus; }
  if (el.props && test(el)) aus.push(el);
  if (el.props) alle(el.props.children, test, aus);
  return aus;
}
const testid = (id) => (e) => e.props["data-testid"] === id;
const text = (el) => (el == null || typeof el === "boolean" ? "" : typeof el !== "object" ? String(el)
  : Array.isArray(el) ? el.map(text).join("") : text(el.props && el.props.children));

const SD = wochenstundenSetzen({ mitarbeiter: [{ id: "m1", name: "Testa Muster" }, { id: "m2", name: "Lea Erfunden" }] }, "m1", "2026-09-01", 38.8);
const zeilenVon = (baum) => alle(baum, (e) => typeof e.type === "function" && typeof e.props.onSpeichern === "function");

function schirm(props = {}) {
  zustand.vor = [];
  const setStammdaten = vi.fn(), journal = vi.fn();
  const baum = VertragsWochenstunden({ sd: SD, setStammdaten, journal, standard: 40, ...props });
  return { baum, setStammdaten, journal };
}
/** Rend la saisie de la ligne `maId` avec la frappe donnée, et rend son bouton et son message. */
function zeile(maId, stunden, ab = "2026-12-01") {
  const s = schirm();
  const z = zeilenVon(s.baum).find((e) => e.props.maId === maId);
  expect(z, `la ligne ${maId} porte une saisie`).toBeTruthy();
  zustand.vor = [stunden, ab];
  const innen = z.type(z.props);
  return { ...s, z, innen, knopf: alle(innen, testid("vws-zeile-speichern"))[0], fehler: alle(innen, testid("vws-zeile-fehler"))[0] };
}

beforeEach(() => { spion.setzen.mockClear(); });

describe("① la saisie par ligne écrit par le même chemin", () => {
  it("chaque Mitarbeiter a sa saisie (h/Woche, gültig ab, Speichern) dans sa ligne, avec data-lbl pour le téléphone", () => {
    const html = renderToStaticMarkup(<VertragsWochenstunden sd={SD} setStammdaten={() => {}} journal={() => {}} standard={40} />);
    expect((html.match(/data-testid="vws-zeile-speichern"/g) || []).length).toBe(2);
    expect((html.match(/data-lbl="Neu eintragen"/g) || []).length).toBe(2);
    expect(html).toContain(">Speichern<");
  });

  it("le placeholder de la ligne est sa valeur d'aujourd'hui (« 38,8 », « 40 »), jamais un « 38 » fixe", () => {
    const { baum } = schirm();
    const z = zeilenVon(baum);
    expect(z.map((e) => e.props.platzhalter)).toEqual(["38,8", "40"]);
    const html = renderToStaticMarkup(<VertragsWochenstunden sd={SD} setStammdaten={() => {}} journal={() => {}} standard={40} />);
    expect(html).toContain('placeholder="38,8"');
    expect(html).not.toContain('placeholder="38"');
  });

  it("« 39 » ab 01.12.2026 : wochenstundenSetzen(sd, id, gültig ab, h), Stammdaten écrits, journal « vertragsvolumen_geaendert »", () => {
    const { knopf, fehler, setStammdaten, journal } = zeile("m1", "39");
    expect(knopf.props.disabled).toBe(false);
    expect(fehler).toBeUndefined();
    knopf.props.onClick();
    expect(spion.setzen).toHaveBeenCalledTimes(1);
    expect(spion.setzen.mock.calls[0].slice(1)).toEqual(["m1", "2026-12-01", "39"]);
    expect(setStammdaten).toHaveBeenCalledTimes(1);
    expect(setStammdaten.mock.calls[0][0].vertragsWochenstunden.m1).toEqual([{ ab: "2026-09-01", stunden: 38.8 }, { ab: "2026-12-01", stunden: 39 }]);
    expect(journal.mock.calls).toEqual([["vertragsvolumen_geaendert", { mitarbeiter: "Testa Muster", einheit: "h/Woche", gueltigAb: "01.12.2026" }, "", "39"]]);
  });

  it("une ligne sans réglage (Lea Erfunden) s'écrit aussi, sans passer par la liste du haut", () => {
    const { knopf, setStammdaten, journal } = zeile("m2", "20.5", "2026-11-20");
    knopf.props.onClick();
    expect(spion.setzen.mock.calls[0].slice(1)).toEqual(["m2", "2026-11-20", "20.5"]);
    expect(setStammdaten.mock.calls[0][0].vertragsWochenstunden.m2).toEqual([{ ab: "2026-11-20", stunden: 20.5 }]);
    expect(journal).toHaveBeenCalledTimes(1);
  });
});

describe("② une valeur invalide n'écrit rien et dit pourquoi", () => {
  it.each(["200", "168.5", "0", "-5"])("« %s » : bouton inactif, message rouge « zwischen 0 und 168 », aucun appel", (stunden) => {
    const { knopf, fehler, setStammdaten, journal } = zeile("m1", stunden);
    expect(knopf.props.disabled).toBe(true);
    expect(fehler, "le message est rendu sous le champ").toBeTruthy();
    expect(text(fehler)).toBe("Stunden pro Woche zwischen 0 und 168");
    expect(fehler.props.className).toContain("rot");
    knopf.props.onClick();
    expect(spion.setzen).not.toHaveBeenCalled();
    expect(setStammdaten).not.toHaveBeenCalled();
    expect(journal).not.toHaveBeenCalled();
  });

  it("champ vide : pas de message rouge, bouton inactif avec un motif (pas muet)", () => {
    const { knopf, fehler } = zeile("m1", "");
    expect(fehler).toBeUndefined();
    expect(knopf.props.disabled).toBe(true);
    expect(knopf.props.title).toBe("Erst Stunden pro Woche eintragen");
  });

  it("témoins aux bornes : « 168 » et « 0.5 » s'écrivent", () => {
    for (const h of ["168", "0.5"]) {
      const { knopf, setStammdaten } = zeile("m1", h);
      expect(knopf.props.disabled, h).toBe(false);
      knopf.props.onClick();
      expect(setStammdaten, h).toHaveBeenCalledTimes(1);
    }
  });

  it("la saisie du haut dit en clair ce qui manque (au lieu d'un bouton gris muet)", () => {
    const { baum } = schirm();
    const hinweis = alle(baum, testid("vws-oben-fehlt"))[0];
    expect(text(hinweis)).toBe("Erst einen Mitarbeiter wählen — oder direkt in seiner Zeile unten eintragen.");
  });
});

describe("③ gesperrt : lire seulement", () => {
  it("aucun champ, aucun bouton d'écriture ; la ligne « Nur lesen » est en tête", () => {
    const { baum } = schirm({ gesperrt: true });
    expect(zeilenVon(baum)).toEqual([]);
    expect(alle(baum, testid("vws-uebernehmen"))).toEqual([]);
    const nur = alle(baum, testid("vws-nur-lesen"))[0];
    expect(text(nur)).toBe("Nur lesen — Lohnsätze ändern darf nur, wer das Recht dazu hat.");
    const html = renderToStaticMarkup(<VertragsWochenstunden sd={SD} setStammdaten={() => {}} gesperrt standard={40} />);
    expect(html).toContain("Nur lesen — Lohnsätze ändern darf nur, wer das Recht dazu hat.");
    expect(html.indexOf("vws-nur-lesen")).toBeLessThan(html.indexOf("<table"));
    expect(html).not.toMatch(/<input|<select|<button|Speichern|Neu eintragen/);
  });

  it("témoin : non gesperrt → pas de « Nur lesen »", () => {
    expect(alle(schirm().baum, testid("vws-nur-lesen"))).toEqual([]);
  });
});
