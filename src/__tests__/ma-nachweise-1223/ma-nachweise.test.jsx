// ============================================================
//  MA-2 · MEINE NACHWEISE (23.12.2026) — ce que voit le Mitarbeiter sur ses preuves. DONNÉES INVENTÉES.
//   ① Stunden : la saisie qui vient d'être faite est « wird geprüft », pas « Ist fehlt » ; refusée = « abgelehnt » ;
//   ② Stunden : la nuit de 22:00 ne « läuft » pas le matin ; les heures déclarées vont avec leur total ;
//   ③ Josan : une pièce encore valable n'est pas « abgelaufen », et ne se dit qu'une fois ;
//   ④ aucun appel de bureau (Bautagebuch, Verbandbuch) depuis une session Mitarbeiter ;
//   ⑤ LN : photo acceptée ; la liste acceptée ne fait plus 92 lignes ; « nach der Schicht » pendant le travail ;
//   ⑥ Nachweis : photo ou PDF, rien d'autre ; ⑦ le Sakra retrouve le Bautagebuch.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { spiegelFuer } from "../../modules/zeitbefund/spiegel.js";
import { wirdGeprueft, zeile, TagBlatt } from "../../modules/maDesign2/stunden/Stunden.jsx";
import * as gemeldet from "../../modules/maDesign2/stunden/gemeldet.js";
import * as vorbei from "../../modules/maDesign2/plan/vorbei.js";
import * as nachweisStand from "../../modules/ma-profil/nachweisStand.js";
import { beifahrerMitarbeiter, BEIFAHRER_TEXT } from "../../lib/smart/beifahrerMitarbeiter.js";
import { ABLAUF_STAND } from "../../lib/vorschauAblauf.js";
import { _refusVorabSetzen, vorabRuf, REGEL } from "../../lib/refusVorab1218.js";
import SakraLnSuivi from "../../modules/ln/components/SakraLnSuivi.jsx";

afterEach(() => { _refusVorabSetzen(null); });
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");
const quelle = (f) => fs.readFileSync(f, "utf8");
const tag = (iso) => new Date(`${iso}T00:00:00`);
const E = { id: "w_0_1_0", name: "Kira Schablone", maId: "x1", weekTag: "w", block: 0, tag: 1, pi: 0, von: "07:00", bis: "15:00", net: 450, baustelle: "Musterstadt Gbf", funktion: "100 SI", date: tag("2026-12-22"), wirk: { zaehlt: true } };
const reihe = (ist) => { const b = befundKarte({ ist: ist ? { [E.id]: { name: E.name, maId: E.maId, ...ist } } : {} });
  return zeile({ ...E, sp: { ...spiegelFuer(E, b), pruef: wirdGeprueft(b, E), gemeldet: gemeldet.gemeldeteZeit(b, E), abgelehnt: gemeldet.istAbgelehnt ? gemeldet.istAbgelehnt(b.istFuer(E)) : undefined, ablehnGrund: gemeldet.ablehnGrund ? gemeldet.ablehnGrund(b.istFuer(E)) : "" } }, "2026-12-23"); };

describe("① Stunden dit la même chose que le Plan", () => {
  it("la saisie du moment (« offen », sans `meldung`) attend l'Einsatzleitung ; elle ne manque plus", () => {
    const r = reihe({ von: "07:00", bis: "17:30", st: "offen" });
    expect([r.src, r.istFehlt, r.ist]).toEqual(["pruef", false, "07:00 – 17:30"]);
  });
  it("sans saisie elle manque ; libérée elle est « Ist »", () => {
    expect([reihe(null).src, reihe(null).istFehlt]).toEqual(["plan", true]);
    expect(reihe({ von: "07:00", bis: "15:00", st: "ok" }).src).toBe("ist");
  });
  it("refusée : « abgelehnt », et la feuille dit quoi faire", () => {
    const r = reihe({ von: "07:00", bis: "17:30", st: "abgelehnt", meldung: { von: "07:00", bis: "17:30" } });
    expect([r.src, r.istFehlt]).toEqual(["abgelehnt", true]);
    const t = text(<TagBlatt r={r} zu={false} onClose={() => {}} onPlan={() => {}} />);
    expect(t).toContain("Deine Ist-Zeit wurde abgelehnt. Bitte trag sie neu ein");
    expect(t).toContain("Zeiten erfassen");
  });
  it("refusée avec un motif : le motif du bureau se lit", () => {
    const t = text(<TagBlatt r={reihe({ von: "07:00", bis: "17:30", st: "abgelehnt", motiv: "Ende laut Sakra 15:00" })} zu={false} onClose={() => {}} onPlan={() => {}} />);
    expect(t).toContain("Grund: Ende laut Sakra 15:00"); expect(gemeldet.ablehnGrund({ st: "ok", motiv: "alt" })).toBe("");
  });
});

describe("② les heures et les mots vont ensemble", () => {
  const plan = (von, bis, jetzt) => zeile({ ...E, von, bis, date: tag("2026-12-23"), geplant: true, sp: {} }, "2026-12-23", new Date(jetzt));
  it("22:00 : « heute » le matin, « läuft heute » le soir et après minuit", () => {
    expect(plan("22:00", "06:00", "2026-12-23T11:00:00").nochNicht).toBe(true);
    expect(plan("22:00", "06:00", "2026-12-23T22:30:00").nochNicht).toBe(false);
    expect(plan("22:00", "06:00", "2026-12-24T01:00:00").nochNicht).toBe(false);
    expect(quelle("src/modules/maDesign2/stunden/Stunden.jsx")).toContain('r.nochNicht ? "heute" : "läuft heute"');
  });
  it("07:00–17:30 déclaré : le total de CES heures, et la phrase « bis zur Prüfung zählt der Plan »", () => {
    const t = text(<TagBlatt r={reihe({ von: "07:00", bis: "17:30", st: "offen" })} zu={false} onClose={() => {}} onPlan={() => {}} />);
    expect(t).toMatch(/Plan\|7:30 h/); expect(t).toMatch(/Ist \(wird geprüft\)\|9:30 h\|07:00 – 17:30/);   // 10:30 h moins 60 min de Pause (ab 10 Std.)
    expect(t).toContain("Bis zur Prüfung zählt der Plan.");
  });
});

describe("③ Josan : « abgelaufen » seulement si c'est vrai aujourd'hui", () => {
  const d = (bis) => ({ stueck: { name: "SiPo-Schein (Übung)", stand: ABLAUF_STAND.ABGELAUFEN, gueltigBis: bis, befristet: true } });
  const texte = (dossiers) => beifahrerMitarbeiter({ data: { antraege: [] }, person: { name: "Kira" }, welt: null, vorschau: { dossiers, horizont: { von: "2026-12-23" } }, max: 99 }).map((s) => s.text).filter((t) => /Unterlagen/.test(t));
  it("valable jusqu'au 01.01. : läuft bald ab, une seule fois pour deux sources", () => expect(texte([d("2027-01-01"), d("2027-01-01")])).toEqual([BEIFAHRER_TEXT.VORSCHAU_BALD]));
  it("fini le 18.12. : abgelaufen", () => expect(texte([d("2026-12-18")])).toEqual([BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN]));
});

describe("④ une session Mitarbeiter ne demande rien du bureau", () => {
  const q = (drole) => ({ an: () => true, geladen: () => false, rollen: () => null, karte: () => ({ "doku:bautagebuch": "an", "ma:arbeitsunfall": "an" }), akteur: () => ({ drole, name: "x" }) });
  it.each(["BAUTAGEBUCH", "VERBANDBUCH", "LEITUNG"])("%s : aucun appel", async (r) => {
    _refusVorabSetzen(q("mitarbeiter")); const ruf = vi.fn(async () => []);
    await expect(vorabRuf("x_" + r, REGEL[r], ruf)).rejects.toMatchObject({ code: "42501" });
    expect(ruf).not.toHaveBeenCalled();
  });
  it("un compte de bureau dont les droits ne sont pas encore lus demande, comme hier", async () => {
    _refusVorabSetzen(q("einsatzleiter")); const ruf = vi.fn(async () => []);
    await vorabRuf("y", REGEL.BAUTAGEBUCH, ruf); expect(ruf).toHaveBeenCalledTimes(1);
  });
});

describe("⑤ Leistungsnachweis", () => {
  const PLAN = quelle("src/modules/maDesign2/plan/Plan.jsx");
  it("la fenêtre du Plan offre la photo quand ln:foto_pdf est allumée", () => expect(PLAN).toContain("accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT} hidden"));
  it("92 acceptés : dix lignes et un bouton qui dit le nombre (le toucher : app montée) ; dix ou moins : pas de bouton", () => {
    const mit = (n) => renderToStaticMarkup(<SakraLnSuivi eintraege={Array.from({ length: n }, (_, i) => ({ key: "k" + i, status: "akzeptiert", baustelle: "B" + i, dd: tag("2026-12-01"), dateien: [] }))} zeitraumVon={() => ({})} setZr={() => {}} />);
    const n = (h) => h.split('data-anker="ln-suivi.zeile"').length - 1;
    expect(n(mit(92))).toBe(10); expect(mit(92)).toMatch(/ln-suivi\.erledigt-alle[^>]*>Alle zeigen \(92\)|Alle zeigen<!-- --> \(<!-- -->92/);
    expect(n(mit(10))).toBe(10); expect(mit(10)).not.toContain("erledigt-alle");
  });
  it("le LN ne « fehlt » qu'après la fin de la Schicht", () => {
    const week = { monday: "2026-12-21T00:00:00" }, e = { tag: 2, von: "07:00", bis: "15:00", wirk: { zaehlt: true } };
    expect(vorbei.schichtZuEnde(e, week, new Date("2026-12-23T11:00:00"))).toBe(false);
    expect(vorbei.schichtZuEnde(e, week, new Date("2026-12-23T15:30:00"))).toBe(true);
  });
});

describe("⑥ ⑦", () => {
  it("un Nachweis est une photo ou un PDF", () => {
    const f = nachweisStand.nachweisDateiErlaubt;
    expect([{ type: "image/heic" }, { type: "application/pdf" }, { type: "", name: "Scan.PDF" }].map(f)).toEqual([true, true, true]);
    expect([{ type: "text/plain", name: "x.pdf" }, { type: "", name: "x.txt" }, null].map(f)).toEqual([false, false, false]);
  });
  it("le Sakra a le Bautagebuch sur sa Schicht", () => expect(quelle("src/modules/maDesign2/plan/Plan.jsx")).toMatch(/binSakra && geplant \? <BautagebuchKnopf/));
});

describe("⑨ « Meine Dokumente » : ein vergangener Tag heißt « abgelaufen am »", () => {
  it("der letzte Tag gilt noch, der Tag danach nicht mehr, ohne Datum nichts", () => {
    const j = new Date("2026-12-23T10:00:00Z"), f = nachweisStand.dokumentAbgelaufen;
    expect([f("2026-12-22", j), f("2026-12-23", j), f("2027-01-01", j), f("", j), f(null, j)]).toEqual([true, false, false, false, false]);
  });
});
