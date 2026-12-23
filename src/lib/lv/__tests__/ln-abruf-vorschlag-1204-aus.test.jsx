// ============================================================
//  M40-D1 (05.12, lot D1 « Abruf proposé à la Freigabe d'un LN », clé projekte:ln_abruf_vorschlag_1204) — AUS À L'OCTET.
//  Rendu SSR du VRAI panneau LvLosePanel (écran d'hier : Tracker T51 ; vues du Nachtrag-Modell) pour un projet Offenbach,
//  sans et avec LN, sous la carte des clés de PROD du 04.12. Empreintes md5 prises sur la BASE a7d700c21f (m10/c-integration-1204)
//  AVANT tout changement du lot. Le lot ne touche aucun écran : la clé AN doit rendre les mêmes octets. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import crypto from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import LvLosePanel from "../../../modules/projekte/components/LvLosePanel.jsx";
import { NACHTRAG_MODELL_SCHALTER, modellStand } from "../../../modules/projekte/nachtragModell.js";
import { bueroProjekt, bueroProjektMitLn, leereDaten } from "../../../modules/projekte/__tests__/fixtures/offenbach-tracker-1204.js";

const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const D1 = "projekte:ln_abruf_vorschlag_1204";
const PROD = { "projekte:nachtrag_tracker": "an" };
// 23.12.2026 (C2-BAUSTELLE-GANZ) : ein LV ohne Rechnung sagt es, statt « alles bezahlt · OK » (rechnungOhneLv.js) ; die Zeile von vorher, zurückgesetzt.
const vorRechnung1223 = (h) => h.replace(/<li class="trk-hb trk-hb-info"( data-testid="[^"]*-hb-rechnung">)((?:(?!<\/li>).)*)<\/li>/g, (z, a, b) => !b.includes(">noch keine<") ? z : `<li class="trk-hb trk-hb-ok"${a}${b
  .replace("trk-st-info", "trk-st-ok").replace(">noch keine<", ">OK<").replace("Im LV ist noch keine Rechnung eingetragen", "Alle gestellten Rechnungen sind von der Auftraggeber AG (erfunden) bezahlt")}</li>`);
const rendre = (projekt) => {
  queryClient.setQueryData(["projekte", "lv-rechnungen"], leereDaten());
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag darfLeitung /></QueryClientProvider>);
};
const SZENEN = {
  heute: () => rendre(bueroProjekt()),
  heuteMitLn: () => rendre(bueroProjektMitLn()),
  modell: () => rendre({ ...bueroProjekt(), nachtragModell: true }),
  modellMitLn: () => rendre({ ...bueroProjektMitLn(), nachtragModell: true }),
  stand: () => JSON.stringify(modellStand(bueroProjektMitLn(), { ...leereDaten(), nachtraege: [] }, { heute: "2027-03-15" })),
};
// empreintes de la BASE a7d700c21f (prises avant tout changement, UTC et Europe/Berlin : identiques)
const BASIS = {
  heute: { heute: { md5: "53073f66ad752356493980d7e9dd8a85", laenge: 17629 }, heuteMitLn: { md5: "81978aaa7e8d80190d8df123896fb34d", laenge: 18806 },
    modell: { md5: "53073f66ad752356493980d7e9dd8a85", laenge: 17629 }, modellMitLn: { md5: "81978aaa7e8d80190d8df123896fb34d", laenge: 18806 },
    stand: { md5: "967be000ef1b50efe9654f99c35050a7", laenge: 37175 } },
  modell: { heute: { md5: "eb0dd972ad06a25ff5ea2e82c77d20fe", laenge: 17831 }, heuteMitLn: { md5: "ea3a28095696fa09a5e68298997074e6", laenge: 19008 },
    modell: { md5: "90a7eee058728eaf5be49c42e9cc70b4", laenge: 17429 }, modellMitLn: { md5: "89d01de6fa3d6786c17ef2d27a6c08c4", laenge: 18611 },
    stand: { md5: "967be000ef1b50efe9654f99c35050a7", laenge: 37175 } },
};

let karte = {};
beforeEach(() => { queryClient.clear(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("lot D1 · AUS = hier à l'octet (et AN : aucun écran ne change)", () => {
  for (const modellAn of [false, true]) for (const d1 of ["aus", "an"]) {
    it(`Nachtrag-Modell ${modellAn ? "AN" : "AUS"}, clé D1 ${d1}`, () => {
      karte = { ...PROD, ...(modellAn ? { [NACHTRAG_MODELL_SCHALTER]: "an" } : {}), ...(d1 === "an" ? { [D1]: "an" } : {}) };
      _readFromFuerBank(karte);
      const ist = Object.fromEntries(Object.entries(SZENEN).map(([n, f]) => { const h = vorRechnung1223(f()); return [n, { md5: md5(h), laenge: h.length }]; }));
      if (process.env.D1_BASIS_DRUCKEN) console.log(`BASIS ${modellAn ? "modell" : "heute"} ${JSON.stringify(ist)}`);
      expect(ist).toEqual(BASIS[modellAn ? "modell" : "heute"]);
    });
  }
});
