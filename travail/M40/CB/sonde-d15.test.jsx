// Sonde D15 (M40-CB, hors dépôt) : mêmes rendus que ln-versand-spur-1204-aus et ln-versand-text-1204-aus, HTML complet écrit
// dans $SONDE_AUS (JSON) pour chaque forme d'AUS. Jouée sur la prod nue 36f731e830 et sur la tête, puis comparée à l'octet.
import fs from "node:fs";
import { it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
const Z = vi.hoisted(() => ({ n: 0, plan: {} }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { Z.n += 1; const v = Z.plan[Z.n]; return R.useState(v !== undefined ? v : init); } };
});
import LnVersandSchirm from "../LnVersandSchirm.jsx";
const PF = { id: "erfunden-e990000010", titel: "BS TEST Probe", pnr: "E990000010", ln_modus: "infrago_buero", ln_buchstabe: "X" };
const zeile = (id, mehr) => ({ id, projekt_key: PF.id, periode_schluessel: "2026-W51", periode_von: "2026-12-14", periode_bis: "2026-12-20", art: "termin",
  grund: null, absender: "z1@example.com", empfaenger_anzahl: 3, status: "gesendet", fehler: null, angelegt_am: "2026-12-21T07:03:00Z",
  gesendet_am: "2026-12-21T07:03:05Z", versuche: 1, internet_message_id: `<probe-${id}@example.com>`, ...mehr });
const SPUR = { absender: [{ id: 1, adresse: "z1@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], einstellungen: [],
  versand: [zeile(9, { status: "fehler", fehler: "403:ErrorAccessDenied", gesendet_am: null, absender: "z2@example.com", internet_message_id: null }),
    zeile(8, { art: "erneut", grund: "Kunde bittet um erneute Zusendung" }), zeile(7, {})],
  versandLn: [7, 8, 9].map((v) => ({ versand_id: v, dok_id: "lnx1", version: 1, nummer: "X-2026-0001" })),
  eingang: [], verlauf: [], verpasst: [] };
const TEXT = { absender: [{ id: 1, adresse: "z1@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], einstellungen: [],
  versand: [], versandLn: [], eingang: [], verlauf: [], verpasst: [] };
const rendu = (daten, scope, drole) => { Z.n = 0; Z.plan = { 1: "verlauf", 2: scope, 3: daten };
  return renderToStaticMarkup(<LnVersandSchirm projekte={[PF]} drole={drole} akteur="buero-erfunden" />); };
it("sonde", () => {
  const out = {};
  for (const [bank, daten, cle] of [["spur", SPUR, "ln:versand_spur_1204"], ["text", TEXT, "ln:versand_text_1204"]])
    for (const wert of [undefined, "aus", "true", ""]) {
      _readFromFuerBank(wert === undefined ? {} : { [cle]: wert });
      for (const [sc, r] of [[PF.id, "chefin"], [PF.id, "lnb"], ["*", "chefin"]]) out[`${bank}|${wert === undefined ? "absente" : JSON.stringify(wert)}|${sc}|${r}`] = rendu(daten, sc, r);
    }
  _readFromFuerBank(null);
  fs.writeFileSync(process.env.SONDE_AUS, JSON.stringify(out, null, 1));
});
