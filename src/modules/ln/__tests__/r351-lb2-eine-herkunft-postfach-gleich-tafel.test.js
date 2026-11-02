// ============================================================
//  R3.5.1 · L-B2 (28.10.2026, retest LN sur le staging) — UNE SEULE
//  SOURCE POUR LA PROVENANCE : LE POSTFACH DIT CE QUE DIT LA TAFEL.
//
//  Mesuré : la même remise faite dans l'app par le Mitarbeiter (m01, PDF,
//  01.10.26) se lisait « Quelle: 👷 Mitarbeiter » sur la tafel et
//  « PAPIER · KLASSISCHER ABLAUF » dans le Postfach. Deux dérivations :
//  la tafel lit `rec.quelle` (`quelleMeta`), le Postfach déduisait
//  « Papier » de la seule présence d'un fichier (postfach.js, `hatPapier`).
//
//  Attendu (décision du coordinateur, PR #20, même famille que N1/PF1) :
//  une fonction, lue des deux côtés. Le filtre « Träger » et ses compteurs
//  ne bougent pas : seul le mot affiché change de source.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { lnBaustellenboxen } from "../management.js";
import { lnEinreichungen, quelleText } from "../lnTafelStand.js";
import { postfachRechnen } from "../postfachLage.js";

const TAG = "28.09-04.10.26";
const MONTAG = new Date(2026, 8, 28).toISOString();
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche() {
  const b = emptyBlock();
  b.titles[3] = "P-Baustelle LB2";
  b.days[3] = { ...b.days[3], uhrzeit: "13:00-19:00", kunde: "P-Kunde", anr: "A-LB2" };
  b.pers = [mkPers()];
  b.pers[0].perDay[3] = { funktion: "150 SA", gemeldet: "P-Jonas Weber", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
// la remise de l'app, telle que `upLn` l'écrit (App.jsx) : quelle « mitarbeiter », un PDF
const APP_UPLOAD = { st: "hochgeladen", fileId: "f-m01", fname: "RETEST35-LN.pdf", wer: "P-Jonas Weber", quelle: "mitarbeiter",
  baustelle: "P-Baustelle LB2", von: "2026-10-01", bis: "2026-10-01", tage: [3], ts: "2026-10-28T10:57:00.000Z" };

const SRC = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

describe("R3.5.1 · L-B2 — la provenance d'une remise : une fonction, deux écrans", () => {
  it("la remise de l'app se lit « Quelle: 👷 Mitarbeiter » sur la tafel ET dans le Postfach", () => {
    const lnState = { [lnKey(TAG, 0, 3)]: APP_UPLOAD };
    const w = woche();
    const box = lnBaustellenboxen(w, lnState)[0];
    const tafel = quelleText(lnEinreichungen(box, lnState)[0].quelle);
    expect(tafel).toBe("Quelle: 👷 Mitarbeiter");

    const { lesung } = postfachRechnen({ dokumente: [], lnState, weeks: [w] });
    const d = lesung.dossiers.find((x) => x.herkunft === "klassisch");
    expect(d, "le dossier classique de la remise").toBeTruthy();
    expect(d.herkunftText).toBe(tafel);
    expect(d.herkunftText).not.toMatch(/Papier/i);
  });

  it("un rec ancien sans `quelle` se lit Sakra des deux côtés (la rétrocompatibilité de `quelleVon`)", () => {
    const alt = { ...APP_UPLOAD }; delete alt.quelle;
    const lnState = { [lnKey(TAG, 0, 3)]: alt };
    const w = woche();
    const box = lnBaustellenboxen(w, lnState)[0];
    const { lesung } = postfachRechnen({ dokumente: [], lnState, weeks: [w] });
    const d = lesung.dossiers.find((x) => x.herkunft === "klassisch");
    expect(d.herkunftText).toBe(quelleText(lnEinreichungen(box, lnState)[0].quelle));
    expect(d.herkunftText).toBe("Quelle: 🦺 Sakra");
  });

  it("les deux écrans affichent la même fonction (aucune seconde dérivation)", () => {
    const einr = SRC("src/modules/ln/components/LnEinreichungen.jsx");
    const pf = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(einr).toContain("quelleText(e.quelle)");
    expect(pf).toMatch(/d\.herkunftText \? tt\(d\.herkunftText\)/);
  });
});
