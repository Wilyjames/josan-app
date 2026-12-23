// C2-EINSTELLEN W10 (23.12.2026) — responsable absent → LN-Management. Règle pure, écran, clé éteinte. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { absenderWaehlen, versandVorbereiten } from "../../../../../supabase/functions/ln-mail/kern.js";
import { heuteSetzen, absenderMitErsatz, ersatzSatz } from "../lnMailErsatz.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const Z = vi.hoisted(() => ({ n: 0, plan: {} }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { Z.n += 1; const v = Z.plan[Z.n]; return R.useState(v !== undefined ? v : init); } };
});
import LnVersandSchirm from "../LnVersandSchirm.jsx";

const A = (adresse, o = {}) => ({ adresse, testmail_ok: true, abwesend: false, aktiv: true, ...o });
const LISTE = [A("z@example.com"), A("v@example.com"), A("lnb2@example.com"), A("lnb1@example.com")];
const HEUTE = (weg) => LISTE.map((a) => ({ adresse: a.adresse, weg_heute: weg.includes(a.adresse[0]) || weg.includes(a.adresse.split("@")[0]), ln_management: a.adresse.startsWith("lnb") }));
const EINST = { zustaendig: "Z@example.com", vertretung: "v@example.com" };
const wahl = (weg, { liste = LISTE, einst = EINST, ich = null } = {}) => absenderMitErsatz(absenderWaehlen, heuteSetzen(liste, HEUTE(weg)), einst, ich);

describe("W10 · la règle", () => {
  it("zuständig, puis Vertretung, puis LN-Management (toujours la même adresse)", () => {
    expect(wahl([])).toEqual({ ok: true, adresse: "z@example.com", grund: "zustaendig" });
    expect(wahl(["z"])).toEqual({ ok: true, adresse: "v@example.com", grund: "vertretung" });
    expect(wahl(["z", "v"])).toEqual({ ok: true, adresse: "lnb1@example.com", grund: "ln_management" });
    expect(wahl(["z", "v", "lnb1"])).toEqual({ ok: true, adresse: "lnb2@example.com", grund: "ln_management" });
    expect(wahl(["z", "v", "lnb1", "lnb2"])).toEqual({ ok: false, grund: "kein_absender" });
    expect(wahl(["z"], { einst: { zustaendig: "z@example.com" } }).grund).toBe("ln_management");
  });
  it("la case « abwesend » cochée à la main compte aussi", () => {
    const liste = LISTE.map((a) => (/^[zv]@/.test(a.adresse) ? { ...a, abwesend: true } : a));
    expect(wahl([], { liste }).grund).toBe("ln_management");
  });
  it("un défaut de réglage reste visible : personne de choisi, ou Testmail raté sans absence", () => {
    expect(wahl([], { einst: {} })).toEqual({ ok: false, grund: "kein_absender" });
    expect(wahl([], { liste: LISTE.map((a) => (/^[zv]@/.test(a.adresse) ? { ...a, testmail_ok: false } : a)) })).toEqual({ ok: false, grund: "kein_absender" });
  });
  it("jamais une adresse du LN-Management inactive ou sans Testmail", () => {
    const ohne = (o) => LISTE.map((a) => (a.adresse.startsWith("lnb") ? { ...a, ...o } : a));
    expect(wahl(["z", "v"], { liste: ohne({ testmail_ok: false }) }).ok).toBe(false);
    expect(wahl(["z", "v"], { liste: ohne({ aktiv: false }) }).ok).toBe(false);
  });
  it("envoi à la main : la personne connectée envoie elle-même, même en congé ; sa case cochée l'écarte comme hier", () => {
    expect(wahl(["z"], { ich: "z@example.com" })).toEqual({ ok: true, adresse: "z@example.com", grund: "ich" });
    const liste = LISTE.map((a) => (a.adresse === "z@example.com" ? { ...a, abwesend: true } : a));
    expect(wahl([], { liste, ich: "z@example.com" }).grund).toBe("vertretung");
  });
  it("clé éteinte (le serveur ne rend rien) : la même liste, le même choix qu'hier, dans tous les cas", () => {
    for (const heute of [null, undefined, []]) expect(heuteSetzen(LISTE, heute)).toBe(LISTE);
    for (const ich of [null, "z@example.com", "x@example.com"]) for (const o of [{}, { abwesend: true }, { testmail_ok: false }, { aktiv: false }]) {
      const liste = [{ ...LISTE[0], ...o }, ...LISTE.slice(1)];
      for (const einst of [EINST, {}, { zustaendig: "z@example.com" }]) expect(absenderMitErsatz(absenderWaehlen, liste, einst, ich)).toEqual(absenderWaehlen(liste, einst, ich));
    }
  });
  it("l'envoi préparé porte l'adresse et la raison", () => {
    const v = versandVorbereiten({ projekt: { key: "p", name: "P", einstellungen: { ...EINST, empfaenger: { an: ["k@example.com"] } } }, global: {}, absender: heuteSetzen(LISTE, HEUTE(["z", "v"])),
      lns: [{ id: "l", version: 1, freigegeben: true }], periode: { schluessel: "2026-W51", zeitraum: "z", kw: 51 } });
    expect(v.auftrag).toMatchObject({ absender: "lnb1@example.com", absender_grund: "ln_management" });
  });
});

const zeig = (weg, { darf = "chefin", daten = null } = {}) => {
  const absender = daten || heuteSetzen(LISTE.map((a, id) => ({ id, ...a, testmail_status: "ok" })), HEUTE(weg));
  Z.n = 0; Z.plan = { 1: "absender", 2: "p", 3: { absender, einstellungen: [{ projekt_key: "*", ...EINST }], versand: [], versandLn: [], eingang: [], verlauf: [], verpasst: [] } };
  return renderToStaticMarkup(<LnVersandSchirm projekte={[{ id: "p", titel: "Beispiel", ln_modus: "infrago_buero" }]} drole={darf} akteur="erfunden" />);
};
describe("W10 · l'écran", () => {
  afterEach(() => _readFromFuerBank(null));
  it("dit qui envoie aujourd'hui, avec le Standard quand le projet n'a rien choisi", () => {
    _readFromFuerBank({ "ln:mail_ersatz_lnb_1223": "an", "ln:mail_regeln_1204": "an" });
    expect(zeig(["z", "v"])).toContain("Es sendet das LN-Management: lnb1@example.com");
    expect(zeig(["z"])).toContain("Es sendet die Vertretung: v@example.com");
    expect(zeig(["z", "v", "lnb1", "lnb2"])).toContain("Heute geht nichts raus");
    const da = zeig([]);
    expect(da).not.toContain("ln-versand.ersatz"); expect(da).toContain("sendet das LN-Management.");
  });
  it("clé éteinte : pas un mot de plus", () => {
    _readFromFuerBank({ "ln:mail_regeln_1204": "an" });
    const html = zeig([], { daten: LISTE.map((a, id) => ({ id, ...a, testmail_status: "ok" })) });
    expect(html).not.toMatch(/heute abwesend|ln-versand\.ersatz|genehmigte Urlaub|LN-Management</);
    expect(ersatzSatz(LISTE.map((a) => ({ ...a, abwesend: true })), EINST)).toBe(null);
  });
});
