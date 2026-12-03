// OF-2 (M12, 03.12) — clé ln:mail_ms_1203 : AUS = les listes d'hier (mêmes références), le catalogue des droits d'hier ;
// AN + droit = un Bereich de plus. État d'envoi d'un LN (pur).
import { describe, it, expect, afterEach } from "vitest";
import { lnVersandEinstieg, LN_VERSAND_BEREICH } from "../lnVersandEinstieg.js";
import { lnMailSetzen } from "../lnVersandDaten.js";
import { lnVersandStatus } from "../lnVersandStatus.js";
import { PJ_BEREICHE, PJ_REITER_LABEL } from "../../pjBereiche.js";
import { rechteKatalog } from "../../../../lib/rechteKatalog.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

afterEach(() => { lnMailSetzen(null); schalterLeserSetzen(null); });

describe("AUS = hier", () => {
  it("les Bereiche et les libellés reçus sont rendus tels quels (même référence), pour tous", () => {
    lnMailSetzen(false);
    for (const d of ["master", "chefin", "lnb", "einsatzleiter"]) {
      const r = lnVersandEinstieg(PJ_BEREICHE, PJ_REITER_LABEL, d);
      expect(r.sichtbar).toBe(false);
      expect(r.bereiche).toBe(PJ_BEREICHE);
      expect(r.reiter).toBe(PJ_REITER_LABEL);
    }
  });
  it("le catalogue des droits ne montre pas sonder.ln_mail_senden sous AUS", () => {
    lnMailSetzen(false);
    expect(rechteKatalog().some((r) => r.recht === "sonder.ln_mail_senden")).toBe(false);
  });
  it("AN : lnb, chefin, master voient le Bereich ; einsatzleiter non", () => {
    lnMailSetzen(true);
    schalterLeserSetzen(() => ({ "ln:mail_ms_1203": "an" }));   // la carte read_from (le catalogue des droits la lit)
    const an = (d) => lnVersandEinstieg(PJ_BEREICHE, PJ_REITER_LABEL, d);
    expect(["lnb", "chefin", "master", "einsatzleiter"].filter((d) => an(d).sichtbar)).toEqual(["lnb", "chefin", "master"]);
    expect(an("lnb").bereiche.at(-1)).toBe(LN_VERSAND_BEREICH);
    expect(an("lnb").reiter.lnversand).toBe("LN-Versand (E-Mail)");
    expect(PJ_BEREICHE.length).toBe(3);
  });
});

describe("badge : état d'envoi", () => {
  it("après Freigabe, envoyé, erreur, complet", () => {
    expect(lnVersandStatus({ freigegeben: false }).art).toBe("offen");
    expect(lnVersandStatus({ freigegeben: true }).art).toBe("geplant");
    expect(lnVersandStatus({ version: 2, versand: [{ version: 1, ln_mail_versand: { status: "gesendet" } }], freigegeben: true }).art).toBe("geplant");
    expect(lnVersandStatus({ version: 1, versand: [{ version: 1, ln_mail_versand: { status: "gesendet" } }] }).text).toBe("versendet · wartet auf Unterschrift Bauüberwacher");
    expect(lnVersandStatus({ versand: [{ version: 1, ln_mail_versand: { status: "fehler" } }] }).art).toBe("fehler");
    expect(lnVersandStatus({ eingang: [{ status: "bestaetigt" }] }).art).toBe("vollstaendig");
  });
});
