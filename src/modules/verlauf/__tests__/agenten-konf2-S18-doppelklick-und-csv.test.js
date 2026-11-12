// ============================================================
//  05.09.2026 (KONF2) · S18 — LES DEUX LIGNES ROUGES DE LA CONFIRMATION.
//
//  `docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S18.confirm.json`
//  rend S18 ROUGE sur DEUX promesses de `18.fix.json`, et sur elles seules :
//
//   · repariert[2] — « un double clic n'écrit qu'UNE seule ligne ».
//     NON REJOUÉ à l'écran (le bouton de la ligne visée était hors de la
//     fenêtre rendue du journal). Aucune preuve, ni pour ni contre.
//   · repariert[3] — « le CSV sort dans l'ordre CHRONOLOGIQUE ».
//     La COLONNE « Richtigstellung » a bien été lue dans l'en-tête du fichier
//     réellement téléchargé ; l'ORDRE, lui, n'a jamais été recompté.
//
//  Ce banc rejoue les deux À LA PORTE, et il les rejoue de la seule façon
//  qui prouve quelque chose :
//
//   ① le double clic n'est PAS « deux appels l'un après l'autre » (c'est ce
//      que tenait le banc ③ du 05.09, et c'est pour cela qu'il était vert
//      alors que le défaut vivait toujours). Un double clic réel, c'est
//      DEUX APPELS CONCURRENTS, partis dans le même battement, avant que le
//      premier n'ait écrit quoi que ce soit. `korrLaeuft` est un état React :
//      deux `.click()` dans le même tick lisent la MÊME fermeture, donc la
//      même valeur `false`, et passent tous les deux. La garde de la porte
//      lisait alors un journal où RIEN n'était encore écrit.
//
//   ② l'ordre du CSV se recompte sur le FICHIER, pas sur la ligne de code
//      qui trie. Et il se recompte au point exact où il casse : deux entrées
//      écrites dans la MÊME milliseconde — la ligne fausse et sa correction,
//      qui est précisément le cas que la cellule décrit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { istKorrektur, mitKorrekturen } from "../../../lib/konsequenzen.js";
import { verlaufRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { VERLAUF_CSV_KOPF, chronologisch, verlaufCsvText } from "../csv.js";

const MASTER = { name: "le propriétaire", rolle: "master" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(MASTER);
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _resetDemo(); });

/** La ligne fausse — même sol que le banc du 05.09, préfixe P-KETTE. */
async function dieFalscheZeile() {
  return logEreignis({
    domaene: "durchfuehrung", aktion: "ist_akzeptiert",
    akteur: "Kevin Braun", rolle: "einsatzleiter",
    grund: "Verspaetung Bauzug",
    vorher: "13:00–23:40", nachher: "akzeptiert",
    ref: { datum: "2026-09-10", baustelle: "P-KETTE-KONF2-S18" },
  });
}

const korrekturen = (log, id) => (log || []).filter((e) => istKorrektur(e).korrigiert === id);

// ------------------------------------------------------------
//  ① LE DOUBLE CLIC RÉEL — DEUX APPELS CONCURRENTS.
// ------------------------------------------------------------
describe("KONF2 · S18 ① le double clic, tel que la main le fait", () => {
  it("DEUX clics partis ensemble n'écrivent QU'UNE ligne de correction", async () => {
    const orig = await dieFalscheZeile();
    const arg = { original: orig, grund: "KONF2 — Akteur falsch",
      richtig: "akteur=P-KETTE-KONF2-S18-NADINE" };

    // Le geste de la main : les deux appels partent AVANT que le premier
    // n'ait rendu la main. Aucun `await` entre eux — c'est là toute la
    // différence avec le banc du 05.09, vert sur un geste qui n'existe pas.
    const [a, b] = await Promise.all([
      verlaufRepository.richtigstellen(arg),
      verlaufRepository.richtigstellen(arg),
    ]);

    expect(a.ok, a.fehler || "").toBe(true);
    expect(b.ok, b.fehler || "").toBe(true);

    const log = await verlaufListe();
    expect(korrekturen(log, orig.id),
      "un double clic a écrit DEUX lignes de correction — le bord (4) de S18")
      .toHaveLength(1);

    // Les deux clics rendent LA MÊME ligne, et le second le dit.
    expect(a.eintrag.id).toBe(b.eintrag.id);
    expect([a.doppelt, b.doppelt].filter(Boolean),
      "aucun des deux clics ne se sait second").toHaveLength(1);

    // Et l'écran ne montre qu'UNE marque sur la ligne d'origine.
    const marque = mitKorrekturen(log).find((e) => e.id === orig.id);
    expect(marque.ueberholt).toBe(true);
    expect(marque.korrigiertDurch).toHaveLength(1);
  });

  it("TROIS clics (la main qui insiste) n'écrivent toujours qu'UNE ligne", async () => {
    const orig = await dieFalscheZeile();
    const arg = { original: orig, grund: "KONF2 — dreimal", richtig: "akteur=Nadine Roth" };
    const r = await Promise.all([
      verlaufRepository.richtigstellen(arg),
      verlaufRepository.richtigstellen(arg),
      verlaufRepository.richtigstellen(arg),
    ]);
    expect(r.every((x) => x.ok)).toBe(true);
    const log = await verlaufListe();
    expect(korrekturen(log, orig.id)).toHaveLength(1);
    expect(new Set(r.map((x) => x.eintrag.id)).size).toBe(1);
  });

  it("la cloche ne sonne pas trois fois non plus — une correction, deux boîtes", async () => {
    const orig = await dieFalscheZeile();          // rolle: einsatzleiter
    const arg = { original: orig, grund: "KONF2 — Glocken", richtig: "akteur=Nadine Roth" };
    const r = await Promise.all([
      verlaufRepository.richtigstellen(arg),
      verlaufRepository.richtigstellen(arg),
    ]);
    expect(r.reduce((s, x) => s + (x.glocken || 0), 0)).toBe(2);
    const beiNadine = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.typ === "verlauf_richtiggestellt");
    expect(beiNadine).toHaveLength(1);
  });

  it("DEUX corrections VRAIMENT différentes, parties ensemble, s'écrivent toutes les deux", async () => {
    const orig = await dieFalscheZeile();
    const [a, b] = await Promise.all([
      verlaufRepository.richtigstellen({ original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" }),
      verlaufRepository.richtigstellen({ original: orig, grund: "Uhrzeit falsch", richtig: "13:00–23:45" }),
    ]);
    expect(a.ok && b.ok).toBe(true);
    expect(a.doppelt || b.doppelt, "la garde a mangé une correction réelle").toBeFalsy();
    const log = await verlaufListe();
    expect(korrekturen(log, orig.id)).toHaveLength(2);
  });

  it("le clic qui revient PLUS TARD est toujours refusé (banc ③ du 05.09, non désarmé)", async () => {
    const orig = await dieFalscheZeile();
    const arg = { original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" };
    const a = await verlaufRepository.richtigstellen(arg);
    const b = await verlaufRepository.richtigstellen(arg);
    expect(a.doppelt).toBe(false);
    expect(b.doppelt).toBe(true);
    expect(b.eintrag.id).toBe(a.eintrag.id);
    const log = await verlaufListe();
    expect(korrekturen(log, orig.id)).toHaveLength(1);
  });

  it("un refus reste un refus, même parti en double (la porte de rôle passe avant la garde)", async () => {
    const orig = await dieFalscheZeile();
    setVerlaufAkteur({ name: "Irina Petrova", rolle: "lohn" });
    const arg = { original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" };
    const [a, b] = await Promise.all([
      verlaufRepository.richtigstellen(arg),
      verlaufRepository.richtigstellen(arg),
    ]);
    expect(a.ok).toBe(false);
    expect(b.ok).toBe(false);
    expect(a.fehler).toMatch(/nicht erlaubt/);
    expect(b.fehler).toMatch(/nicht erlaubt/);
    const log = await verlaufListe();
    expect(log.filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ② L'ORDRE DU CSV — RECOMPTÉ SUR LE FICHIER.
// ------------------------------------------------------------
const neuf = (ts, rest = {}) => ({ id: "id-" + ts + "-" + (rest.aktion || "x"), ts,
  domaene: "durchfuehrung", akteur: "Kevin Braun", rolle: "einsatzleiter", ...rest });

/** Les neuf premières colonnes, comme l'écran les rend — sans la dixième,
 *  qui est justement ce que `verlaufCsvText` ajoute. */
const spaltenWieBildschirm = (e) => [e.ts, e.domaene, e.aktion, e.akteur, e.rolle,
  e.vorher || "", e.nachher || "", e.grund || "", (e.ref && e.ref.baustelle) || ""];

const zeilen = (txt) => txt.split("\n");
const zelle = (zeile, i) => zeile.split(";")[i].replace(/^"|"$/g, "").replace(/""/g, '"');

describe("KONF2 · S18 ② le CSV du Verlauf sort dans l'ordre du temps", () => {
  it("l'en-tête porte les DIX colonnes, la dixième nommée « Richtigstellung »", () => {
    const txt = verlaufCsvText([], spaltenWieBildschirm);
    expect(VERLAUF_CSV_KOPF).toHaveLength(10);
    expect(VERLAUF_CSV_KOPF[9]).toBe("Richtigstellung");
    expect(zeilen(txt)).toHaveLength(1);
    expect(zeilen(txt)[0]).toBe(VERLAUF_CSV_KOPF.map((k) => '"' + k + '"').join(";"));
  });

  it("la LIGNE FAUSSE sort AVANT sa correction, alors que l'écran la montre après", () => {
    const falsch = neuf("2026-09-10T13:00:00.000Z", { aktion: "ist_akzeptiert", nachher: "akzeptiert" });
    const korr = neuf("2026-09-10T18:42:00.000Z", { aktion: "eintrag_richtiggestellt",
      vorher: "akzeptiert", nachher: "akteur=Nadine Roth",
      details: { art: "korrektur", korrigiert: falsch.id } });
    // l'écran rend le PLUS RÉCENT D'ABORD — c'est l'entrée du CSV.
    const bildschirm = mitKorrekturen([korr, falsch]);
    const txt = verlaufCsvText(bildschirm, spaltenWieBildschirm);
    const z = zeilen(txt);
    expect(z).toHaveLength(3);
    const iFalsch = z.findIndex((l) => zelle(l, 2) === "ist_akzeptiert");
    const iKorr = z.findIndex((l) => zelle(l, 2) === "eintrag_richtiggestellt");
    expect(iFalsch, "la ligne fausse est absente du fichier").toBeGreaterThan(0);
    expect(iFalsch, "la correction sort AVANT la ligne qu'elle corrige").toBeLessThan(iKorr);
  });

  it("MÊME MILLISECONDE : la ligne fausse sort quand même avant sa correction", () => {
    // Le cas réel, et le seul que le tri de chaînes ne tenait pas : deux
    // écritures sérialisées sur la même clé peuvent porter le MÊME `ts`
    // (`new Date().toISOString()` à la milliseconde). Un tri stable garde
    // alors l'ordre d'entrée — donc l'ordre ÉCRAN, le plus récent d'abord.
    const t = "2026-09-10T18:42:00.000Z";
    const falsch = neuf(t, { aktion: "ist_akzeptiert", nachher: "akzeptiert" });
    const korr = neuf(t, { aktion: "eintrag_richtiggestellt", vorher: "akzeptiert",
      nachher: "akteur=Nadine Roth", details: { art: "korrektur", korrigiert: falsch.id } });
    const z = zeilen(verlaufCsvText(mitKorrekturen([korr, falsch]), spaltenWieBildschirm));
    const iFalsch = z.findIndex((l) => zelle(l, 2) === "ist_akzeptiert");
    const iKorr = z.findIndex((l) => zelle(l, 2) === "eintrag_richtiggestellt");
    expect(iFalsch).toBeLessThan(iKorr);
  });

  it("la colonne marque les DEUX sens, et rien d'autre", () => {
    const falsch = neuf("2026-09-10T13:00:00.000Z", { aktion: "ist_akzeptiert", nachher: "akzeptiert" });
    const korr = neuf("2026-09-10T18:42:00.000Z", { aktion: "eintrag_richtiggestellt",
      details: { art: "korrektur", korrigiert: falsch.id } });
    const ruhig = neuf("2026-09-10T09:00:00.000Z", { aktion: "schicht_bestaetigt" });
    const z = zeilen(verlaufCsvText(mitKorrekturen([korr, falsch, ruhig]), spaltenWieBildschirm));
    const marke = (aktion) => zelle(z.find((l) => zelle(l, 2) === aktion), 9);
    expect(marke("ist_akzeptiert"), "la ligne démentie ne le dit pas").toBeTruthy();
    expect(marke("eintrag_richtiggestellt"), "la ligne qui dément ne le dit pas").toBeTruthy();
    expect(marke("ist_akzeptiert")).not.toBe(marke("eintrag_richtiggestellt"));
    expect(marke("schicht_bestaetigt"), "une ligne intacte est marquée").toBe("");
  });

  it("chaque ligne porte DIX cellules — même quand un texte contient « ; » ou un guillemet", () => {
    const e = neuf("2026-09-10T13:00:00.000Z", { aktion: "ist_akzeptiert",
      grund: 'Bauzug; "verspaetet"' });
    const z = zeilen(verlaufCsvText([e], spaltenWieBildschirm));
    expect(z).toHaveLength(2);
    // le point-virgule est DANS le champ échappé, il ne coupe pas la ligne
    expect(z[1].split('";"')).toHaveLength(10);
    expect(z[1]).toContain('""verspaetet""');
  });

  it("L'ORDRE AFFICHÉ NE BOUGE PAS D'UNE LIGNE — le tri se fait sur une copie", () => {
    const a = neuf("2026-09-10T18:00:00.000Z", { aktion: "spaet" });
    const b = neuf("2026-09-10T09:00:00.000Z", { aktion: "frueh" });
    const bildschirm = [a, b];                       // le plus récent d'abord
    const kopie = [...bildschirm];
    const sortiert = chronologisch(bildschirm);
    expect(bildschirm).toEqual(kopie);               // rien n'a bougé à l'écran
    expect(bildschirm[0]).toBe(a);
    expect(sortiert).not.toBe(bildschirm);
    expect(sortiert.map((x) => x.aktion)).toEqual(["frueh", "spaet"]);
  });

  it("une entrée sans horodatage lisible ne se glisse pas au milieu du temps", () => {
    const a = neuf("2026-09-10T18:00:00.000Z", { aktion: "spaet" });
    const b = neuf("2026-09-10T09:00:00.000Z", { aktion: "frueh" });
    const kaputt = { id: "x", ts: null, aktion: "ohne_zeit" };
    const s = chronologisch([a, kaputt, b]);
    expect(s.map((x) => x.aktion)).toEqual(["frueh", "spaet", "ohne_zeit"]);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE L'ÉCRAN APPELLE VRAIMENT.
//     Une porte juste que l'écran n'appelle pas ne corrige rien : c'est
//     exactement ce que S18 a coûté (`nachher: null` en dur dans la vue).
// ------------------------------------------------------------
const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");

describe("KONF2 · S18 ③ l'écran passe bien par ces deux gardes", () => {
  it("`csvExport` n'a plus son propre tri : il appelle `verlaufCsvText`", () => {
    expect(VUE).toMatch(/import \{[^}]*verlaufCsvText[^}]*\} from "\.\.\/csv\.js"/);
    expect(VUE).toContain("verlaufCsvText(gefiltert,");
    const corps = VUE.slice(VUE.indexOf("const csvExport"), VUE.indexOf("if (laedt)"));
    expect(corps, "l'écran retient une seconde version du tri").not.toMatch(/localeCompare/);
    expect(corps).not.toContain('"Richtigstellung"');
  });

  it("le bouton se ferme dans le MÊME battement — une ref, pas un état React", () => {
    expect(VUE).toMatch(/import \{[^}]*useRef[^}]*\} from "react"/);
    const corps = VUE.slice(VUE.indexOf("const korrigieren"), VUE.indexOf("// Les domaines viennent"));
    expect(corps, "la garde du double clic lit un état React (asynchrone)")
      .toMatch(/if \(korrLaeuftRef\.current\) return;/);
    expect(corps).toMatch(/korrLaeuftRef\.current = true;/);
    expect(corps).toMatch(/korrLaeuftRef\.current = false;/);
  });
});
