// ============================================================
//  M10-C3 (04.12.2026) — OFFENBACH · l'écran « LN-Versand (E-Mail) », onglet Verlauf : ce que la trace MONTRE (vert).
//  Le vrai composant, rendu avec des données inventées de la forme de lnMailLaden(). Ce qui manque à l'écran :
//  offenbach-mail-1204-defauts-schirm.test.jsx (rouge).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// L'onglet « Verlauf » n'est pas l'onglet d'entrée et ses données arrivent par un effet (jamais joué au rendu serveur) :
// les trois premiers useState de LnVersandSchirm (reiter, scope, d) reçoivent ici leur valeur — le composant rendu est le VRAI.
const Z = vi.hoisted(() => ({ n: 0, plan: {} }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { Z.n += 1; const v = Z.plan[Z.n]; return R.useState(v !== undefined ? v : init); } };
});
import LnVersandSchirm from "../LnVersandSchirm.jsx";

const PF = { id: "offenbach-g011513010", titel: "BS FFM Mühlberg", pnr: "G011513010", ln_modus: "infrago_buero", ln_buchstabe: "F" };
const zeile = (id, mehr) => ({ id, projekt_key: PF.id, periode_schluessel: "2026-W51", periode_von: "2026-12-14", periode_bis: "2026-12-20", art: "termin",
  grund: null, absender: "z1@example.com", empfaenger_anzahl: 3, status: "gesendet", fehler: null, angelegt_am: "2026-12-21T07:03:00Z",
  gesendet_am: "2026-12-21T07:03:05Z", versuche: 1, message_id: `m${id}`, internet_message_id: `<banc-${id}@example.com>`, conversation_id: `conv-${id}`, ...mehr });
/** La forme de lnMailLaden() (données inventées) : un envoi du Termin, un renvoi motivé, un échec. */
const DATEN = { absender: [{ id: 1, adresse: "z1@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], einstellungen: [],
  versand: [zeile(9, { status: "fehler", fehler: "403:ErrorAccessDenied", gesendet_am: null, absender: "z2@example.com" }),
    zeile(8, { art: "erneut", grund: "Kunde bittet um erneute Zusendung" }), zeile(7, {})],
  versandLn: [7, 8, 9].flatMap((v) => [{ versand_id: v, dok_id: "lnf1", version: 1, nummer: "F-2026-0001" }, { versand_id: v, dok_id: "lnf2", version: 1, nummer: "F-2026-0002" }]),
  eingang: [], verlauf: [{ id: 1, tabelle: "einstellungen", schluessel: PF.id, am: "2026-12-10T09:00:00Z" }], verpasst: [] };
const verlauf = (scope = PF.id, drole = "chefin") => { Z.n = 0; Z.plan = { 1: "verlauf", 2: scope, 3: DATEN };
  return renderToStaticMarkup(<LnVersandSchirm projekte={[PF]} drole={drole} akteur="buero-erfunden" />); };
const zeilen = (html) => html.split('data-anker="ln-versand.verlauf"').slice(1).map((x) => x.split("</div></div>")[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
beforeEach(() => { Z.n = 0; Z.plan = {}; });

describe("Verlauf : chaque envoi laisse une ligne lisible", () => {
  it("envoi du Termin : projet, période, date (Berlin), sorte, nombre de LN, destinataires COMPTÉS, numéros, état", () => {
    const z = zeilen(verlauf());
    expect(z.length).toBe(3);
    expect(z[2]).toContain("BS FFM Mühlberg · 14.12.2026 – 20.12.2026");
    expect(z[2]).toContain("21.12.26, 08:03 · Termin · 2 LN · 3 Empfänger · F-2026-0001, F-2026-0002");
    expect(z[2]).toContain("versendet");
  });
  it("renvoi : « Erneut » + son motif ; échec : « Fehler » + le code court de Microsoft, daté de la tentative", () => {
    const z = zeilen(verlauf());
    expect(z[1]).toContain("Erneut · 2 LN · 3 Empfänger · Kunde bittet um erneute Zusendung · F-2026-0001, F-2026-0002");
    expect(z[0]).toContain("Fehler 403:ErrorAccessDenied");
    expect(z[0]).toContain("21.12.26, 08:03");
  });
  it("gestes du projet : « Jetzt versenden (nur freigegebene) » et « Erneut senden » bloqué sans motif ; portée Standard : aucun geste d'envoi", () => {
    const p = verlauf();
    expect(p).toContain("Jetzt versenden (nur freigegebene)");
    expect(p).toMatch(/<button[^>]*disabled[^>]*title="Bitte einen Grund angeben \(mindestens 3 Zeichen\)\."[^>]*>Erneut senden<\/button>/);
    expect(p).toContain("Änderungen der Einstellungen");
    const s = verlauf("*");
    expect(s).not.toContain("Jetzt versenden");
    expect(zeilen(s).length).toBe(3);
  });
  it("aucune adresse de destinataire dans le Verlauf (elles ne sont pas au journal)", () => {
    expect(verlauf()).not.toMatch(/bauueberwachung|kopie@|archiv@/);
  });
});
