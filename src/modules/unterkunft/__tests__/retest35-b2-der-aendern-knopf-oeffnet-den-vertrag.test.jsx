// ============================================================
//  RETEST 3.5 · B2, par le BOUTON — n'emploie que ce qui existait avant le
//  correctif (la carte `UnterkunftHaeuser` et son bouton « Ändern ») : sans
//  lui, l'assertion est rouge (700), pas l'import. Sans navigateur ni jsdom :
//  le rendu serveur dessine la carte ; on garde le `onClick` du bouton (le
//  runtime JSX est enveloppé) et ce qu'il confie à `setAendern` (useState
//  enveloppé). Staging 28.10 : ECRAN-TEST Haus 2, fiche 700, bail vivant 650.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const { fang, huelle } = vi.hoisted(() => {
  const fang = { klicks: [], gesetzt: [] };
  const huelle = (echt) => (typ, props, ...rest) => {
    if (props && props["data-anker"] === "unterkunft.haeuser.karte.aendern") fang.klicks.push(props.onClick);
    return echt(typ, props, ...rest);
  };
  return { fang, huelle };
});
vi.mock("react/jsx-dev-runtime", async (orig) => { const e = await orig(); return { ...e, jsxDEV: huelle(e.jsxDEV) }; });
vi.mock("react/jsx-runtime", async (orig) => { const e = await orig(); return { ...e, jsx: huelle(e.jsx), jsxs: huelle(e.jsxs) }; });
vi.mock("react", async (orig) => {
  const e = await orig();
  const useState = (init) => { const [w] = e.useState(init); return [w, (v) => { fang.gesetzt.push(v); }]; };
  return { ...e, default: { ...e.default, useState }, useState };
});

import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";

const HAUS = { id: "u2", name: "ECRAN-TEST Haus 2", adresse: "Seckenheimer Str. 12", plaetze: 2, status: "Aktiv",
  kostenMonat: 700, vertragsBeginn: "2026-11-01", vertragsEnde: "2026-11-30", belegungen: [], zahlungen: [] };
const VERTRAG = { id: "v2", unterkunftId: "u2", betrag: 650, von: "2026-11-01", bis: "2026-11-30", status: "Aktiv" };

describe("RETEST 3.5 · B2 — « Ändern » ouvre le bail, pas la fiche", () => {
  it("le bouton de la carte met 650 / von / bis du bail dans le formulaire verrouillé", () => {
    fang.klicks.length = 0; fang.gesetzt.length = 0;
    renderToStaticMarkup(<UnterkunftHaeuser unterkuenfte={[HAUS]} vertraege={[VERTRAG]} drole="unterkunft"
      akteur="banc" toast={() => {}} />);
    expect(fang.klicks).toHaveLength(1);
    fang.klicks[0]();
    const form = fang.gesetzt.find((v) => v && typeof v === "object" && v.id === "u2" && "kostenMonat" in v);
    expect(form, "setAendern n'a pas reçu le formulaire").toBeTruthy();
    expect(+form.kostenMonat).toBe(650);
    expect(form.vertragsBeginn).toBe("2026-11-01");
    expect(form.vertragsEnde).toBe("2026-11-30");
  });
});
