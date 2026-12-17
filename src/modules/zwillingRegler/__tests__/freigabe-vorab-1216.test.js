// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, B1) — clé zwilling:freigabe_vorab_1216 (src/modules/zwillingRegler/freigabe1216.js).
//   ① AUS : chaque porte appelle comme hier, même sans profil du bureau ; rien n'est retenu
//   ② AN : un compte sans profil du bureau (ou une session Mitarbeiter) n'appelle plus les portes du jumeau ;
//      « Nicht freigegeben » au lieu d'une erreur ; la mesure d'un profil qui n'est pas à moi n'est pas demandée
//   ③ AN : un refus 42501 n'est demandé qu'une fois par session ; session inconnue : on appelle (le serveur juge)
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _freigabeLeserSetzen, _freigabeZuruecksetzen, freigabeTor, messungDarf, zwillingBuero, bueroSitzung, NICHT_FREIGEGEBEN } from "../freigabe1216.js";
import { meineAblaeufeLesen, verteilungLesen } from "../laden.js";
import { reglerPorten, refusText } from "../etape7/stand.js";
import { messungPorten } from "../messung/laden.js";
import { zustandLesen } from "../../zwillingZustand/laden.js";

const CLE = "zwilling:freigabe_vorab_1216";
const schalter = (an) => { const k = an ? { [CLE]: "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
const akteur = (a) => _freigabeLeserSetzen(() => a);
const MA = { name: "MA (erfunden)", rolle: "mitarbeiter", drole: "mitarbeiter", droles: [], maId: "ma-1" };   // C2b : la forme que pose App.jsx (session MA)
const CHEFIN_MIT_FICHE = { name: "Leitung (erfunden)", rolle: "chefin", drole: "chefin", droles: [], maId: "ma-9" };   // C2b : compte de bureau qui a une fiche (verlauf:akteur_ma_id)
const OHNE = { name: "Konto (erfunden)", drole: "kein_profil", droles: [] };
const LOHN_NEBEN = { name: "Konto (erfunden)", drole: "sakra", droles: ["material"] };
const refus = () => { const e = new Error("Nur für das Büro"); e.code = "42501"; return e; };

afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); _freigabeLeserSetzen(null); _freigabeZuruecksetzen(); });

describe("① clé AUS", () => {
  it("les portes appellent comme hier, à chaque fois", async () => {
    schalter(false); akteur(OHNE);
    const rpc = vi.fn(async () => { throw refus(); });
    await meineAblaeufeLesen({ rpc, an: () => true });
    await meineAblaeufeLesen({ rpc, an: () => true });
    await reglerPorten(rpc).lesen();
    await reglerPorten(rpc).autonomieLesen();
    await messungPorten(rpc).lesen("projektmanager");
    expect(rpc).toHaveBeenCalledTimes(5);
    expect(await freigabeTor("x", {}, () => false, async () => "hier")).toBe("hier");
    expect(refusText({ code: "42501" })).toBe("Dafür fehlt dir das Recht — die Leitung stellt das ein.");
  });
});

describe("② clé AN", () => {
  it("les règles : bureau du Zwilling, session du bureau, mesure", () => {
    schalter(true);
    akteur(null); expect(zwillingBuero()).toBeNull(); expect(bueroSitzung()).toBeNull();
    akteur(MA); expect(zwillingBuero()).toBe(false); expect(bueroSitzung()).toBe(false);
    akteur(OHNE); expect(zwillingBuero()).toBe(false); expect(bueroSitzung()).toBe(true);
    akteur(LOHN_NEBEN); expect(zwillingBuero()).toBe(true);
    akteur(CHEFIN_MIT_FICHE); expect(zwillingBuero()).toBe(true); expect(bueroSitzung()).toBe(true);   // C2b : la fiche ne fait pas d'un compte de bureau un Mitarbeiter
    expect(messungDarf("chefin", null)).toBe(true);
    akteur(LOHN_NEBEN);
    expect(messungDarf("material", null)).toBe(true);
    expect(messungDarf("projektmanager", null)).toBe(false);
    expect(messungDarf("material", ["chefin"])).toBe(false);   // la liste du serveur passe avant
    expect(messungDarf("chefin", ["chefin"])).toBe(true);
  });
  it("sans profil du bureau : aucune porte du jumeau appelée, « Nicht freigegeben »", async () => {
    schalter(true); akteur(OHNE);
    const rpc = vi.fn(async () => ({}));
    expect(await meineAblaeufeLesen({ rpc, an: () => true })).toMatchObject({ fehler: true, nichtFreigegeben: true });
    const l = await reglerPorten(rpc).lesen();
    expect(l).toMatchObject({ fehler: true, code: "FREIGABE" });
    expect(refusText(l)).toBe(NICHT_FREIGEGEBEN);
    expect((await reglerPorten(rpc).autonomieLesen()).nichtFreigegeben).toBe(true);
    expect(await verteilungLesen({ rpc, an: () => true })).toBeNull();
    expect(await zustandLesen({ rpc, an: () => true })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("la mesure d'un profil qui n'est pas à moi n'est pas demandée ; la mienne l'est", async () => {
    schalter(true); akteur(LOHN_NEBEN);
    const rpc = vi.fn(async () => ({ profil: "material", quellen: {} }));
    expect((await messungPorten(rpc).lesen("projektmanager")).nichtFreigegeben).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
    expect(await messungPorten(rpc).lesen("material")).toMatchObject({ profil: "material" });
    expect(rpc).toHaveBeenCalledWith("zwilling_messung_lesen", { p_profil: "material" });
  });
});

describe("③ clé AN : le filet", () => {
  it("session inconnue : on appelle ; un 42501 n'est demandé qu'une fois", async () => {
    schalter(true); akteur(null);
    const rpc = vi.fn(async () => { throw refus(); });
    expect((await reglerPorten(rpc).lesen()).code).toBe("42501");
    expect((await reglerPorten(rpc).lesen()).code).toBe("FREIGABE");
    expect(await zustandLesen({ rpc, an: () => true })).toBeNull();
    expect(await zustandLesen({ rpc, an: () => true })).toBeNull();
    expect(rpc).toHaveBeenCalledTimes(2);   // une fois regler_lesen, une fois fakten_lesen
  });
});

describe("④ l'écran « Mein digitaler Zwilling »", () => {
  it("une réponse « nicht freigegeben » : le hinweis, pas l'erreur", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { createElement } = await import("react");
    const { default: MeinZwilling, MZ_NICHT_GELESEN } = await import("../../tagesbericht/components/MeinZwilling.jsx");
    const html = renderToStaticMarkup(createElement(MeinZwilling, { start: { fehler: NICHT_FREIGEGEBEN, code: "FREIGABE", nichtFreigegeben: true }, lesen: async () => null }));
    expect(html).toContain("mein-zwilling.nicht-freigegeben");
    expect(html).toContain(NICHT_FREIGEGEBEN);
    expect(html).not.toContain(MZ_NICHT_GELESEN);
    const alt = renderToStaticMarkup(createElement(MeinZwilling, { start: { fehler: "Keine Berechtigung", code: "42501" }, lesen: async () => null }));
    expect(alt).toContain(MZ_NICHT_GELESEN);   // un vrai refus reste dit comme hier
  });
});
