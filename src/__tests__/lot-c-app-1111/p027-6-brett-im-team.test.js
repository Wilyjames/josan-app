// P027-6 — depuis le 09.11 le Schwarzes Brett n'était plus joignable : il n'était monté que dans un écran
// que le menu n'ouvre plus. Attendu : Team (KommTeam) le monte lui-même et reçoit de la coque un objet
// `brettProps` avec EXACTEMENT les props de l'ancien montage (une seule source des droits, aucun droit élargi).
import { describe, it, expect } from "vitest";
import { APP, zeile, klammerAb, jsxAusfuehren } from "./_app.js";
import { darfSchreiben, DROLE_LABEL, DROLE_ORDER } from "../../lib/roles.js";

const SD = { schreibrechte: null, mitarbeiter: [{ id: "m1", funktion: "SAKRA" }, { id: "m2", funktion: "SIPO" }] };
const PROFILE = [{ email: "leitung@beispiel.invalid", name: "Test Leitung" }];
const welt = (drole) => ({ drole, data: { stammdaten: SD }, verlaufAkteur: () => ({ name: "Test Leitung", email: "leitung@beispiel.invalid" }),
  dispoLeser: (wer, opt) => ({ id: "d:" + wer.email, frueher: ["d:Test"], opt }), DROLE_LABEL, DROLE_ORDER, darfSchreiben, isSakraFn: (f) => f === "SAKRA" });

async function neu(drole) {
  const z = zeile("brettProps={{");
  return jsxAusfuehren(`(${klammerAb(z, z.indexOf("brettProps={{") + "brettProps=".length).slice(1, -1)})`, { ...welt(drole), props: { dispoProfiles: PROFILE, toast: "TOAST" } });
}
async function alt(drole) {   // l'ancien montage (MsgsView) : les mêmes lignes, lues comme des props
  const ab = APP.findIndex((l) => l.includes("<SchwarzesBrett leser={"));
  const text = APP.slice(ab, ab + 20).join("\n");
  const a = text.indexOf("<SchwarzesBrett ");
  let i = a; for (; i < text.length; i++) { if (text[i] === "{") i += klammerAb(text, i).length - 1; else if (text[i] === "/" && text[i + 1] === ">") break; }
  const el = await jsxAusfuehren(text.slice(a, i + 2), { ...welt(drole), SchwarzesBrett: "SB", dispoProfiles: PROFILE, toast: "TOAST", brettRechte: SD.schreibrechte });
  return el.props;
}
const form = (p) => JSON.parse(JSON.stringify({ ...p, empfaengerQuellen: { ...p.empfaengerQuellen, istSakra: [p.empfaengerQuellen.istSakra({ funktion: "SAKRA" }), p.empfaengerQuellen.istSakra({ funktion: "SIPO" })] } }));

describe("LOT C · P027-6 — Team reçoit le Schwarzes Brett avec ses droits d'origine", () => {
  for (const drole of ["einsatzleiter", "qm", "verwaltung"]) {
    it(`${drole} : brettProps = les props de l'ancien montage, à l'identique`, async () => {
      const n = await neu(drole), a = await alt(drole);
      expect(Object.keys(n).sort()).toEqual(Object.keys(a).sort());
      expect(form(n)).toEqual(form(a));
      expect(n.darfVerwalten).toBe(darfSchreiben("anschlaege", drole, null));
      expect(n.leser).toMatchObject({ istDispo: true, drole, name: "Test Leitung" });
    });
  }
  it("TeamChat le reçoit", () => { expect(zeile("brettProps={{")).toContain("go={go} data={data} glockeWer={glockeWer}"); });
});
