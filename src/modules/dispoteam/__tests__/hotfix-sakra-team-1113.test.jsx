// 13.11.2026 · HOTFIX (propriétaire : « le Sakra-Kanal doit aller également sur Team ») — le fil « Sakra-Kanal » dans
// le Team du BUREAU (KommTeam), visible pour les rôles du domaine « sakra », ouvert dans le sous-écran du Team MA.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const ruf = vi.hoisted(() => ({ mich: null }));
vi.mock("../../ln/hooks.js", () => ({
  useSakraKanal: (_d, mich) => {
    ruf.mich = mich;
    return { laedt: false, mitglieder: [], gepinnt: [], bilanz: { ungelesen: 0 }, michId: mich && mich.drole ? "drole:" + mich.drole : (mich && mich.id) || null,
      nachrichten: [{ id: "k1", text: "LN bis Freitag hochladen.", vonName: "LN-Management", vonRolle: "lnb", vonId: "drole:lnb", ts: "2026-11-13T08:00:00.000Z", an: null },
        { id: "k2", text: "Ist erledigt.", vonName: "Chefin", vonRolle: "chefin", vonId: "drole:chefin", ts: "2026-11-13T09:00:00.000Z", an: null }],
      senden: async () => ({}), alsGelesen: async () => {} };
  },
}));

import { FIX, chatZeilen } from "../komm/kommAnsicht.js";
import { sakraImTeam, sakraMichBuero } from "../komm/sakraFaden.jsx";
import MaTeamUnterSchirm from "../../maTeamB2/MaTeamUnterSchirm.jsx";

const QUELLE = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const JETZT = Date.parse("2026-11-13T10:00:00Z");

describe("hotfix-sakra-team : le fil dans la liste du Team bureau", () => {
  it("chatZeilen rend une ligne « Sakra-Kanal » épinglée, côté Mitarbeiter, avec le dernier message et les non-lus", () => {
    const sakra = { michId: "drole:teamleiter", ungelesen: 2, nachrichten: [{ id: "a", text: "Hallo Sakras", vonName: "Lena Probe", vonId: "drole:lnb", ts: "2026-11-13T09:00:00.000Z" }] };
    const z = chatZeilen({ ich: {}, jetzt: JETZT, sakra }).find((x) => x.id === FIX.sakra);
    expect(z).toMatchObject({ titel: "Sakra-Kanal", seite: "ma", pin: true, u: 2, pv: "Hallo Sakras", wer: "Lena: ", mein: false });
  });
  it("sans `sakra` (rôle hors domaine, viewAs) : aucune ligne", () => {
    expect(chatZeilen({ ich: {}, jetzt: JETZT }).some((x) => x.id === FIX.sakra)).toBe(false);
  });
  it("les rôles : ceux du domaine « sakra » (réglables), jamais en viewAs", () => {
    for (const r of ["master", "chefin", "teamleiter", "einsatzleiter", "lnb"]) expect(sakraImTeam({ drole: r })).toBe(true);
    for (const r of ["lohn", "kraftstoff", "fuhrpark", ""]) expect(sakraImTeam({ drole: r })).toBe(false);
    expect(sakraImTeam({ drole: "chefin", nurLesen: true })).toBe(false);
    expect(sakraImTeam({ drole: "lohn", schreibRechte: { sakra: ["lohn"] } })).toBe(true);
    expect(sakraImTeam({ drole: "chefin", schreibRechte: { sakra: ["lnb"] } })).toBe(false);
  });
  it("KommTeam monte la source de la ligne et ouvre le fil dans MaTeamUnterSchirm art=\"sakra\" avec l'identité bureau", () => {
    expect(QUELLE).toMatch(/sakraHier && <SakraZeilenQuelle ich=\{ich\} onStand=\{setSakraStand\} \/>/);
    expect(QUELLE).toMatch(/cur === FIX\.sakra && sakraHier \? <section[^>]*data-anker="team\.sakra"><Suspense fallback=\{null\}><MaTeamUnterSchirmFaul art="sakra" buero=\{sakraMichBuero\(ich\)\}/);
    expect(QUELLE).toMatch(/if \(id === FIX\.sakra\) \{ if \(!sakraHier\) return;/);
  });
});

describe("hotfix-sakra-team : le sous-écran avec l'identité du bureau", () => {
  it("le hook reçoit { name, drole } (comme LN-Management) ; mes messages sont « Du »", () => {
    const h = renderToStaticMarkup(<MaTeamUnterSchirm art="sakra" buero={sakraMichBuero({ name: "Chefin", drole: "chefin", email: "x@y" })} jetzt="2026-11-13T10:00:00Z" onZurueck={() => {}} />);
    expect(ruf.mich).toEqual({ name: "Chefin", drole: "chefin" });
    expect(h).toContain("Sakra-Kanal");
    expect(h).toContain("LN bis Freitag hochladen.");
    expect(h).toContain(`<div class="mx-bm me mx-me" data-mid="k2">`);
  });
  it("viewAs : le motif, pas le canal", () => {
    ruf.mich = null;
    const h = renderToStaticMarkup(<MaTeamUnterSchirm art="sakra" nurLesen buero={{ name: "Chefin", drole: "chefin" }} onZurueck={() => {}} />);
    expect(ruf.mich).toBe(null);
    expect(h).toContain("Sakra-Kanal");
  });
  it("le MA Sakra reste comme avant : { name, id, istSakra }", () => {
    renderToStaticMarkup(<MaTeamUnterSchirm art="sakra" me={{ name: "MA-13", id: "ma-13" }} jetzt="2026-11-13T10:00:00Z" onZurueck={() => {}} />);
    expect(ruf.mich).toEqual({ name: "MA-13", id: "ma-13", istSakra: true });
  });
});
