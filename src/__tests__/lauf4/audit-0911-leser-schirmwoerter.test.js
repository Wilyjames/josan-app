// ============================================================
//  A tlca (09.11.2026, audit fonctions) : les FAIL de RELECTURE hors monde.
//  TRANCHÉ : erreurs du lecteur du banc, pas de l'app.
//   · fuel (41) : la file « N offen » du Leitstand ne tient que les Anfragen
//     eingereicht (LeitstandAnfragen.jsx:655-656, :761) ; « ✓ Freigegeben: X € »
//     n'est écrit que quand le montant est libéré (KraftstoffNavigationsListe.jsx:93).
//     Le lecteur ne comparait que le code brut → `zustand.woerter`, les mots de
//     l'ÉCRAN pour CE statut, et eux seuls.
//   · ma-tab:heute + ancre mitarbeiter-kraftstoff-* : la carte Kraftstoff du MA
//     (l'ancre dit la vue, comme lohnauto), plus la présence.
//   · plan d'un profil ≠ mitarbeiter (77) : le Wochenplan de la Disposition
//     n'est pas rendu au banc ; le confronter à la pièce du MA était faux.
//   · statzuord (20) : la FILE de l'écran (kostenZuordnungListe sur la lecture
//     de useStatistik, exportée : statistikDatenLaden), plus les seules décisions.
//  Mutant : zustandGleich sans `woerter` → ① ③ ROUGES.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { leserVon, zustandGleich, lesenPruefen } from "../../../scripts/v10/lauf4/banc/leser.mjs";
import { sSet, setGlobalDemo } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";

const MA = "mWo";
const ctx = { akteur: { maId: MA }, geste: { eingabe: { maId: MA } }, tag: "2026-11-26" };
const lies = async (schirm, zustand, extra = {}) => {
  const l = { profil: "kraftstoff", schirm, zustand, ...extra };
  const r = await leserVon(schirm)(l, ctx);
  return r.gefunden && zustandGleich(zustand, r.zustand) ? r : null;
};

describe("A tlca · le lecteur parle la langue de l'écran", () => {
  beforeAll(async () => {
    setGlobalDemo(false);
    await sSet(FUELREQ_KEY, { anfragen: [
      { id: "kf-e", maId: MA, maName: "Témoin Wort", status: "eingereicht", nr: 1, betragVorschlag: 300, createdAt: "2026-11-26T06:00:00Z" },
    ] });
  });
  it("① fuel : « offen » = eingereicht (la file du Leitstand), pas « freigegeben »", async () => {
    expect(await lies("fuel", "offen")).not.toBeNull();
    expect(await lies("fuel", "eingereicht")).not.toBeNull();
    expect(await lies("fuel", "freigegeben")).toBeNull();
  });
  it("② après annehmen : « freigegeben » oui, « offen » non — à l'écran Heute du MA aussi (son ancre Kraftstoff)", async () => {
    await sSet(FUELREQ_KEY, { anfragen: [
      { id: "kf-e", maId: MA, maName: "Témoin Wort", status: "angenommen", nr: 1, betragVorschlag: 300, betragFreigegeben: 280, createdAt: "2026-11-26T06:00:00Z" },
    ] });
    expect(await lies("fuel", "freigegeben")).not.toBeNull();
    expect(await lies("fuel", "offen")).toBeNull();
    const heute = await leserVon("ma-tab:heute")({ profil: "mitarbeiter", schirm: "ma-tab:heute", anker: "mitarbeiter-kraftstoff-anfrage", zustand: "freigegeben" }, ctx);
    expect(heute.gefunden, heute.motif || "").toBe(true);
    expect(zustandGleich("freigegeben", heute.zustand)).toBe(true);
    expect(heute.felder).toMatchObject({ art: "Anfrage", status: "angenommen" });
  });
  it("③ zustandGleich : un mot de l'écran compte, un autre non", () => {
    expect(zustandGleich("offen", { code: "eingereicht", label: "eingereicht", woerter: ["offen"] })).toBe(true);
    expect(zustandGleich("offen", { code: "eingereicht", label: "eingereicht" })).toBe(false);
    expect(zustandGleich("abgelehnt", { code: "eingereicht", label: "eingereicht", woerter: ["offen"] })).toBe(false);
  });
  it("④ « plan » d'un profil de la Disposition : non rendu (pas la pièce du MA)", async () => {
    const r = await lesenPruefen({ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.besetzung" }, ctx);
    expect(r.balisage).toMatchObject({ gerendert: false });
    expect(r.balisage.motif).toMatch(/Wochenplan de la Disposition/);
  });
  it("⑤ statzuord lit la lecture de l'écran : useStatistik passe par statistikDatenLaden", () => {
    const h = readFileSync(new URL("../../modules/statistik/hooks.js", import.meta.url), "utf8");
    expect(h).toMatch(/export async function statistikDatenLaden\(\)/);
    expect(h).toMatch(/queryFn: statistikDatenLaden \}\)/);
    const lsr = readFileSync(new URL("../../../scripts/v10/lauf4/banc/leser.mjs", import.meta.url), "utf8");
    expect(lsr).toMatch(/kostenZuordnungListe\(\{ kostenPositionen: unterkunftBelegungenAufloesen\(st\.alleKosten, einsaetze\)/);
  });
});
