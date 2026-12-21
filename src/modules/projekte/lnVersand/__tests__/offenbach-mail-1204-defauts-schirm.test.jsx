// ============================================================
//  M10-C3 (04.12.2026) — OFFENBACH · écran « LN-Versand (E-Mail) » : CE QUI MANQUE À L'ÉCRAN. BANCS ROUGES ATTENDUS.
//  Un `it` = un défaut de /home/user/rapports/C/DEFAUTS.md (D-C3-8, D-C3-9) ; vert quand C5 a corrigé.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// L'onglet « Verlauf » n'est pas l'onglet d'entrée et ses données arrivent par un effet (jamais joué au rendu serveur) :
// les trois premiers useState de LnVersandSchirm (reiter, scope, d) reçoivent ici leur valeur — le composant rendu est le VRAI.
const Z = vi.hoisted(() => ({ n: 0, plan: {} }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { Z.n += 1; const v = Z.plan[Z.n]; return R.useState(v !== undefined ? v : init); } };
});
import LnVersandSchirm from "../LnVersandSchirm.jsx";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";   // M40-W2 (06.12, mission 5) : D-C3-8 corrigé par M10-C5 sous ln:versand_spur_1204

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

describe("D-C3-8 · le Verlauf ne montre ni l'adresse expéditrice ni le message-id d'un envoi", () => {
  // M40-W2 (06.12, mission 5 de M3) : corrigé par M10-C5 sous la clé CLIENT ln:versand_spur_1204 (fiche docs/schalter/ln-versand-spur-1204.md ;
  // AUS = hier : banc ln-versand-spur-1204-aus) ; les deux cas posent la clé, assertions inchangées.
  beforeEach(() => _readFromFuerBank({ "ln:versand_spur_1204": "an" }));
  afterEach(() => _readFromFuerBank(null));
  it("spec compl. 4 « chaque envoi note l'adresse expéditrice » : la ligne d'un envoi dit de quelle boîte il est parti", () => {
    const z = zeilen(verlauf());
    expect(z[2]).toContain("z1@example.com");          // aujourd'hui : absente (la colonne est lue, jamais rendue)
    expect(z[0]).toContain("z2@example.com");
  });
  it("spec OF-2 « Trace : … (date, destinataires comptés, message-id) » : le message-id est lu et montré", () => {
    const daten = fs.readFileSync("src/modules/projekte/lnVersand/lnVersandDaten.js", "utf8");
    const gelesen = /from\("ln_mail_versand"\)\.select\("[^"]*(internet_message_id|message_id)/.test(daten);
    expect({ gelesen, gezeigt: zeilen(verlauf())[2].includes("banc-7@example.com") }).toEqual({ gelesen: true, gezeigt: true });   // aujourd'hui : false / false
  });
});

describe("D-C3-9 · « ajuster le texte de CET envoi » : aucun chemin à l'écran", () => {
  it("spec compl. 1 : le LN-Manager peut ajuster le texte de cet envoi sans changer le standard — l'appel « senden » de l'écran porte ce texte", () => {
    const quelle = fs.readFileSync("src/modules/projekte/lnVersand/LnVersandSchirm.jsx", "utf8");
    const sendeAufrufe = quelle.split("\n").filter((l) => /lnMailAufruf\(/.test(l) && !/"vorschau"|"testmail"/.test(l));
    expect(sendeAufrufe.length).toBeGreaterThan(0);
    expect(sendeAufrufe.some((l) => /\btext\b/.test(l))).toBe(true);   // aujourd'hui : { projekt_key, grund } seulement (le serveur, lui, accepte « text »)
  });
});
