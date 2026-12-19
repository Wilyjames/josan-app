// ============================================================
//  I162 (compte 2, 19.12.2026) — clés hotfix:ecran_std_1219 et hotfix:ecran_abwesend_1219. DONNÉES INVENTÉES.
//   ① AUS (absente, « aus », « AN », « ja ») : chaque écran rend le texte d'aujourd'hui, les helpers rendent le MÊME objet ;
//   ② AN std : « Std. » au lieu de « h » (Kontingent, Glocke, Fahrzeugakte) ;
//   ③ AN abwesend : la vue d'équipe du Tagesbericht dit « abwesend » (somme Urlaub + Krank), jamais le motif.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ECRAN_STD_1219_SCHALTER, ECRAN_ABWESEND_1219_SCHALTER, ecranStdAn, ecranAbwesendAn, stdEinheit, abwesendListe, abwesendZaehlung } from "../../lib/hotfixEcranRegeln1219.js";
import { dauerText } from "../../modules/fuhrpark/fahrzeugAkte.js";
import { ErinnernGruppe } from "../../modules/notifications/glockeLinien.jsx";
import KontingentMarke from "../../modules/einsatzsteuerung/components/KontingentMarke.jsx";
import StatusSpiegel, { balkenTeile } from "../../modules/tagesbericht/components/StatusSpiegel.jsx";
import { STATUS } from "../../modules/tagesbericht/konstanten.js";

const STD = "hotfix:ecran_std_1219", ABW = "hotfix:ecran_abwesend_1219";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); });
const AUS = [undefined, "aus", "AN", "ja"];
const urteil = { stufe: "frei", istMin: 1800, sollMin: 2400, prozent: 0 };
const glocke = () => renderToStaticMarkup(<ErinnernGruppe a={{ label: "1 Std.", stunden: 1 }} n={{ id: "n1" }} onAktion={() => {}} grund="" />);
const zeilen = [{ profil_id: "p1", name: "Erika Muster", k: { status: { buero: 3, urlaub: 2, krank: 1, frei: 1 }, erfasst: 7, offen: 0 } }];
const spiegel = () => renderToStaticMarkup(<StatusSpiegel zeilen={zeilen} />);
const text = (h) => h.replace(/<[^>]+>/g, " ");

describe("I162 · règles d'écran hors compte 2", () => {
  it("les clés portent leur nom", () => {
    expect(ECRAN_STD_1219_SCHALTER).toBe(STD);
    expect(ECRAN_ABWESEND_1219_SCHALTER).toBe(ABW);
  });

  it("① AUS : le texte d'aujourd'hui, les mêmes objets", () => {
    karte({});
    const hier = { d: dauerText(5 * 3600000 + 12 * 60000), t: dauerText(27 * 3600000), g: glocke(), k: renderToStaticMarkup(<KontingentMarke urteil={urteil} />), s: spiegel() };
    expect(hier.d).toBe("5 h 12 min");
    expect(hier.t).toBe("1 T 3 h");
    expect(text(hier.g)).toContain("24 h");
    expect(text(hier.k)).toMatch(/ h(\s|$)/);
    expect(text(hier.s)).toContain("Urlaub");
    expect(text(hier.s)).toContain("Krank");
    for (const v of AUS) {
      karte(v === undefined ? {} : { [STD]: v, [ABW]: v });
      expect(ecranStdAn()).toBe(false); expect(ecranAbwesendAn()).toBe(false);
      expect(stdEinheit()).toBe("h");
      expect(abwesendListe(STATUS)).toBe(STATUS);
      const st = { urlaub: 1 }; expect(abwesendZaehlung(st)).toBe(st);
      expect(dauerText(5 * 3600000 + 12 * 60000)).toBe(hier.d);
      expect(glocke()).toBe(hier.g);
      expect(renderToStaticMarkup(<KontingentMarke urteil={urteil} />)).toBe(hier.k);
      expect(spiegel()).toBe(hier.s);
    }
  });

  it("② AN std : « Std. », jamais « h »", () => {
    karte({ [STD]: "an" });
    expect(dauerText(5 * 3600000 + 12 * 60000)).toBe("5 Std. 12 min");
    expect(dauerText(27 * 3600000)).toBe("1 T 3 Std.");
    expect(text(glocke())).toContain("24 Std.");
    const k = text(renderToStaticMarkup(<KontingentMarke urteil={urteil} />));
    expect(k).toContain("Std.");
    expect(k).not.toMatch(/\d h\b|\sh\s/);
    // la clé abwesend reste AUS : le Spiegel ne bouge pas
    expect(text(spiegel())).toContain("Krank");
  });

  it("③ AN abwesend : « abwesend » = Urlaub + Krank, jamais le motif", () => {
    karte({});
    const hier = spiegel();
    karte({ [ABW]: "an" });
    const h = spiegel(), t = text(h);
    expect(t).not.toMatch(/Urlaub|Krank/i);
    expect(t).toContain("abwesend");
    expect(h).toMatch(/data-status="abwesend"[^>]*>3</);
    expect(h).not.toBe(hier);
    const b = balkenTeile({ buero: 3, urlaub: 2, krank: 1 });
    expect(b.map((x) => x.key)).toEqual(["buero", "abwesend"]);
    expect(b.find((x) => x.key === "abwesend").n).toBe(3);
    expect(abwesendListe(STATUS).map((s) => s.key)).toEqual(["buero", "einsatz", "aussendienst", "bereitschaft", "schulung", "homeoffice", "abwesend", "frei", "feiertag"]);
  });
});
