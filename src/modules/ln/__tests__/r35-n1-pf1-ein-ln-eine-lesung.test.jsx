// ============================================================
//  R35 · 28.10.2026 — N1 + PF1 (Staging, Écran-Tester).
//
//  N1 : le LN-Management dépose lui-même un LN APRÈS la pièce papier du MA ;
//  la box disait encore « Quelle: 👷 Mitarbeiter » et ne liait aucun fichier.
//  Elle dit maintenant la source de la remise la plus récente, liste toutes
//  les remises (la plus récente d'abord) avec leur PDF, et « Vorschlag
//  akzeptieren » nomme le fichier qu'il accepte.
//  PF1 : le Postfach disait « zu prüfen » d'un LN que la tafel disait
//  « akzeptiert ». Il lit désormais LA fonction de la tafel ; ce banc compare
//  les deux affichages pour le même LN.
//  Fixtures inventées ; tout en mémoire.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { lnBaustellenboxen, boxKey } from "../management.js";
import { lnEinreichungen, lnTafelStaende } from "../lnTafelStand.js";
import { postfachRechnen } from "../postfachLage.js";
import { KONTROLLE_KLASSISCH, KONTROLLE_OFFEN } from "../postfach.js";
import LnEinreichungen from "../components/LnEinreichungen.jsx";
import { lmvQuelle } from "./_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21).toISOString();
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche() {
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "P-Baustelle N1";
    b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "P-Kunde", anr: "A-N1" };
  }
  b.pers = [mkPers()];
  for (const d of [0, 1]) b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "P-Mia Muster", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
// la pièce papier du MA (lundi), puis le dépôt du LN-Management (mardi), plus récent
const MA = { st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mia Muster", fileId: "f-ma", fname: "LN_papier_MA.pdf", ts: "2026-09-23T08:00:00.000Z" };
const LNB = { st: "hochgeladen", quelle: "ln_manager", wer: "P-LN-Management", fileId: "f-lnb", fname: "LN_LNB_upload.pdf", ts: "2026-09-24T09:00:00.000Z" };
const ln = (extra = {}) => ({ [lnKey(TAG, 0, 1)]: MA, [lnKey(TAG, 0, 0)]: LNB, ...extra });

describe("R35 N1 — la box dit la remise la plus récente, et la montre", () => {
  it("après le dépôt du LN-Management : Quelle = ln_manager, toutes les remises, la plus récente d'abord", () => {
    const box = lnBaustellenboxen(woche(), ln())[0];
    expect(box.lnStatus).toBe("eingereicht");
    expect(box.quelle, "plus la pièce du MA d'avant").toBe("ln_manager");
    const e = lnEinreichungen(box, ln());
    expect(e.map((x) => [x.quelle, x.fileId])).toEqual([["ln_manager", "f-lnb"], ["mitarbeiter", "f-ma"]]);
  });

  it("le même ordre, quel que soit le jour où chaque pièce est rangée", () => {
    const vertauscht = { [lnKey(TAG, 0, 0)]: MA, [lnKey(TAG, 0, 1)]: LNB };
    const box = lnBaustellenboxen(woche(), vertauscht)[0];
    expect(box.quelle).toBe("ln_manager");
    expect(lnEinreichungen(box, vertauscht)[0].fileId).toBe("f-lnb");
  });

  it("l'écran : chaque remise avec sa source, son PDF à ouvrir ; la première est celle qu'on accepte", () => {
    const box = lnBaustellenboxen(woche(), ln())[0];
    const html = renderToStaticMarkup(createElement(LnEinreichungen, { box, lnState: ln(), onOeffnen: () => {} }));
    expect((html.match(/data-anker="lnb-box-einreichung"/g) || []).length).toBe(2);
    expect(html.indexOf("LN_LNB_upload.pdf")).toBeLessThan(html.indexOf("LN_papier_MA.pdf"));
    expect((html.match(/data-anker="lnb-box-einreichung-oeffnen"/g) || []).length).toBe(2);
    expect(html).toContain("Diesen LN akzeptiert");
    const src = lmvQuelle();
    expect(src).toMatch(/<LnEinreichungen box=\{box\} lnState=\{lnState\} onOeffnen=\{\(id, name\) => \(dz \? dz\.lesen\(id, name\) : ansicht\.oeffnen\(id, name\)\)\} \/>/);
    expect(src).toMatch(/data-anker="lnb-box-akzeptieren" data-id=\{box\.key\} title=\{\(\(e\) => \(e \? `\$\{tt\("Akzeptiert diesen LN"\)\}: \$\{e\.fname/);
  });
});

describe("R35 PF1 — la tafel et le Postfach disent la même chose du même LN", () => {
  const postfachDossier = (lnState) => {
    const r = postfachRechnen({ dokumente: [], lnState, weeks: [woche()] });
    return r.lesung.dossiers.filter((d) => d.baustelleKey === `${TAG}|0`);
  };
  const tafel = (lnState) => lnTafelStaende([woche()], lnState).get(`${TAG}|0`).lnStatus;

  it("remis, pas encore accepté : la tafel « eingereicht », le Postfach « zu prüfen »", () => {
    expect(tafel(ln())).toBe("eingereicht");
    const ds = postfachDossier(ln());
    expect(ds.length).toBeGreaterThan(0);
    for (const d of ds) expect(d.kontrolle.stand).toBe(KONTROLLE_OFFEN);
  });

  it("Vorschlag akzeptiert : la tafel « akzeptiert », le Postfach AUSSI — avec qui a accepté", () => {
    const akz = ln({ [boxKey(TAG, 0)]: { typ: "vorschlag", bestaetigt: true, akteur: "P-LN-Management", ts: "2026-09-25T10:00:00.000Z", von: "2026-09-21", bis: "2026-09-22" } });
    expect(lnBaustellenboxen(woche(), akz)[0].lnStatus).toBe("akzeptiert");
    expect(tafel(akz)).toBe("akzeptiert");
    const ds = postfachDossier(akz);
    expect(ds.length).toBeGreaterThan(0);
    for (const d of ds) {
      expect(d.kontrolle.stand, "plus « zu prüfen » d'un LN accepté").toBe(KONTROLLE_KLASSISCH);
      expect(d.kontrolle.von).toBe("P-LN-Management");
      expect(d.klassischText).toBe("Auf der LN-Tafel akzeptiert");
      expect(d.lageTeile.map((x) => x.code)).not.toContain("kontrolle_offen");
    }
  });
});
