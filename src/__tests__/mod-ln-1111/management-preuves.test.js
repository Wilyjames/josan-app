// ============================================================
//  MOD-LN 1111 · 3 à 10 — LE LN-MANAGEMENT (management.js, managementRepository.js,
//  speicherFreigabe.js). Huit fautes mesurées, chacune rouge avant sa correction :
//   F1 accepter/refuser la carte d'un jour COUVERT par la période dupliquait le Nachweis ;
//   F2 « neu zuordnen » écrasait sans trace le Nachweis du jour cible ;
//   F3 le dépôt de remplacement remettait le compte des refus à zéro (S-085) ;
//   F4 une décision prise sur un écran périmé écrasait la correction du Sakra ;
//   F5 « Datei löschen » sur un LN à plusieurs PDF verrouillait la carte ;
//   F6 la libération de mémoire détruisait le 2ᵉ PDF d'un autre LN ;
//   F7 deux clics sur le retrait d'un Tankbeleg = deux lignes au Verlauf ;
//   F8 l'e-mail de l'Ansprechpartner était coupé au tiret du domaine.
//  DONNÉES INVENTÉES : « Mainz », « Anna Weber », « Ben ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnManagementListe, mgmtBilanz, entscheidungGesperrt, parseAnsprechpartner } from "../../modules/ln/management.js";
import { lnFreigabeDateien } from "../../modules/ln/speicherFreigabe.js";
import { emptyBlock } from "../../lib/woche.js";

import { readFileSync } from "node:fs";
const HOOK = readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");
const TAG = "19.10-25.10.26";
const K = (d) => `${TAG}|0|${d}`;
function woche(haken = false) {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Mainz"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-1", status: "Erfolgreich", ln: haken ? "X" : "" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "150 SA", gemeldet: d < 5 ? "Anna Weber" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: "2026-10-19", blocks: [b] };
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" }); });

it("F1 · accepter la carte d'un jour COUVERT par la période accepte le Nachweis", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", zeitraum: { von: "2026-10-19", bis: "2026-10-23" }, baustelle: "Mainz" });
  const mi = lnManagementListe(woche(), await lnRepository.list()).find((e) => e.d === 2);   // la carte du mercredi, couverte par le rec du lundi
  expect(mi.gedecktVon, "la carte nomme le Nachweis qui la couvre").toBe(K(0));
  expect(HOOK, "le hook juge le Nachweis couvrant").toContain("lnManagementRepository.akzeptieren({ key: e.gedecktVon || e.key, rec: e.rec,");
  const r = await lnManagementRepository.akzeptieren({ key: mi.gedecktVon || mi.key, rec: mi.rec, akteur: "LNB" }); // le geste du hook
  const liste = lnManagementListe(woche(true), r.ln);                                       // le hook a coché Mo–Fr
  expect(Object.keys(r.ln).filter((k) => r.ln[k].fileId === "f1"), "un seul rec pour un seul fichier").toHaveLength(1);
  expect(liste.map((e) => e.lnStatus)).toEqual(Array(5).fill("akzeptiert"));
  expect(mgmtBilanz(liste).zuPruefen).toBe(0);
});

it("F2 · neuZuordnen n'efface pas le Nachweis accepté du jour cible", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "fA", fname: "A.pdf", wer: "Anna Weber" });
  await lnRepository.einreichen({ key: K(1), fileId: "fB", fname: "B.pdf", wer: "Ben" });
  let ln = await lnRepository.list();
  await lnManagementRepository.akzeptieren({ key: K(1), rec: ln[K(1)], akteur: "LNB" });
  ln = await lnRepository.list();
  let fehler = null;
  try { await lnManagementRepository.neuZuordnen({ vonKey: K(0), zielKey: K(1), rec: ln[K(0)], akteur: "LNB" }); } catch (e) { fehler = e; }
  const nach = await lnRepository.list();
  expect(fehler || JSON.stringify(nach).includes("fB"), "refus, ou fB gardé (corbeille / ersetzt)").toBeTruthy();
});

it("F3 · lnHochladen garde le compte des refus (S-085)", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Anna Weber" });
  let ln = await lnRepository.list();
  await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "unleserlich", akteur: "LNB" });
  await lnManagementRepository.lnHochladen({ key: K(0), fileId: "f2", fname: "neu.pdf", akteur: "LNB" });
  ln = await lnRepository.list();
  const r = await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "unvollstaendig", akteur: "LNB" });
  expect([r.anzahl, r.eskalation]).toEqual([2, true]);
});

it("F4 · akzeptieren n'écrase pas la correction déposée entre-temps", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "alt.pdf", wer: "Anna Weber" });
  const schirm = (await lnRepository.list())[K(0)];                       // ce que l'écran du Prüfer montre
  await lnRepository.einreichen({ key: K(0), fileId: "f2", fname: "korrigiert.pdf", wer: "Anna Weber" });
  let fehler = null;
  try { await lnManagementRepository.akzeptieren({ key: K(0), rec: schirm, akteur: "LNB" }); } catch (e) { fehler = e; }
  const nach = (await lnRepository.list())[K(0)];
  expect(fehler ? "refus" : nach.fileId, "refus, ou le fichier courant").not.toBe("f1");
});

it("F5 · dateiLoeschen sur un LN à plusieurs PDF ne laisse pas une carte verrouillée sans fichier", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "S1.pdf", wer: "Anna Weber", dateien: [{ fileId: "f1", fname: "S1.pdf" }, { fileId: "f2", fname: "S2.pdf" }] });
  const ln = await lnRepository.list();
  const r = await lnManagementRepository.dateiLoeschen({ key: K(0), rec: ln[K(0)], akteur: "LNB", grund: "falsche Datei" });
  const e = lnManagementListe(woche(), r.ln).find((x) => x.d === 0);
  expect(e.fileId).toBe(null);                                             // l'écran ne montre plus aucun fichier (`e.fileId &&`)
  expect(entscheidungGesperrt(e, new Set()), "rien à ouvrir, donc rien ne doit rester « à ouvrir »").toBe(false);
  expect((r.rec.dateien || []).some((d) => d.fileId === "f1"), "la pièce retirée ne reste pas listée").toBe(false);
});

it("F6 · lnFreigabeDateien voit les fichiers de `dateien`", () => {
  const st = { A: { fileId: "X" }, B: { fileId: "Y", dateien: [{ fileId: "Y" }, { fileId: "X" }] } };
  expect(lnFreigabeDateien(st, ["A"])).toEqual({ entfernen: [], behalten: ["X"] });
});

it("F7 · tankbelegDateiLoeschen : deux clics, une seule ligne au Verlauf", async () => {
  MEM["state:fuelreq"] = { belege: [{ id: "b1", dateiId: "d1" }], anfragen: [], transaktionen: [] };
  for (let i = 0; i < 2; i++) await lnManagementRepository.tankbelegDateiLoeschen({ belegId: "b1", dateiId: "d1", akteur: "LNB", grund: "doppelt" });
  expect((await verlaufListe("ln")).filter((e) => e.aktion === "datei_geloescht")).toHaveLength(1);
});

it("F8 · parseAnsprechpartner", () => {
  expect(parseAnsprechpartner("Hr. Weber weber@bau.strabag-rail.com 0170 5551212")).toMatchObject({ name: "Hr. Weber", mail: "weber@bau.strabag-rail.com" });
  expect(parseAnsprechpartner("Fr. Müller, mueller@db.de.").mail).toBe("mueller@db.de");
});

it("P1 · sakraQualitaet et boxenGleicherBaustelle : même résultat, sans relire tout state:ln à chaque semaine", async () => {
  const { sakraQualitaet, boxenGleicherBaustelle } = await import("../../modules/ln/management.js");
  const montag = (n) => new Date(2026, 0, 5 + 7 * n);
  const p = (x) => String(x).padStart(2, "0");
  const wochen = [], st = {};
  for (let n = 0; n < 40; n++) {
    const mo = montag(n), so = new Date(2026, 0, 11 + 7 * n);
    const tag = `${p(mo.getDate())}.${p(mo.getMonth() + 1)}-${p(so.getDate())}.${p(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
    const w = { ...woche(), tag, monday: `${mo.getFullYear()}-${p(mo.getMonth() + 1)}-${p(mo.getDate())}`, blocks: Array.from({ length: 20 }, () => woche().blocks[0]) };
    wochen.push(w);
    for (let bi = 0; bi < 20; bi++) { st[`${tag}|${bi}|0`] = { st: "geprueft", fileId: `f${n}-${bi}`, wer: "Anna Weber", ts: "2026-01-01T00:00:00Z" }; st[`${tag}|${bi}|1`] = { st: "abgelehnt", fileId: `g${n}-${bi}`, wer: "Anna Weber" }; }
  }
  const t0 = performance.now();
  const q = sakraQualitaet({ weeks: wochen }, st);
  const ms = performance.now() - t0;
  // Le résultat : 40 semaines × 20 Kästen × 5 jours pour la seule Sakra, 1 accepté et 1 refusé par Kasten.
  expect(q).toHaveLength(1);
  expect(q[0]).toMatchObject({ name: "Anna Weber", gesamt: 4000, akzeptiert: 800, abgelehnt: 800 });
  // Témoin d'égalité : une semaine seule, avec TOUT state:ln ou avec ses seules clés, rend la même chose.
  const nur = Object.fromEntries(Object.entries(st).filter(([k]) => k.startsWith(wochen[7].tag + "|")));
  expect(sakraQualitaet({ weeks: [wochen[7]] }, st)).toEqual(sakraQualitaet({ weeks: [wochen[7]] }, nur));
  expect(boxenGleicherBaustelle(wochen, st, null, { titel: "Mainz", anr: "A-1" }).length).toBeGreaterThan(0);
  expect(ms, `sakraQualitaet sur 1600 clés : ${Math.round(ms)} ms`).toBeLessThan(1500);
});
