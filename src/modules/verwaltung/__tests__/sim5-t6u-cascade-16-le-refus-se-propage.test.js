// ============================================================
//  SIM5 — T6-U · CASCADE ⑯ : LE REFUS DU MOIS CLOS SE PROPAGE.
//
//  Le train 5 a posé la porte ⑯ (commit 3d57a5021) : `unterkunftRepository.
//  mitarbeiterEntfernt` demande ses mois comme `freigeben`. Et il a NOMMÉ ce
//  qu'il ne touchait pas (fix/MONATSSPERRE-ETENDUES.md, porte ⑯) : la cascade
//  de verwaltung (repository.js l.1216-1223) appelle cette porte en
//  best-effort (`try … catch → console.warn`) — un refus y est avalé.
//
//  MESURÉ AVANT D'ÉCRIRE CE BANC (le chemin entier, pas la seule ligne) :
//    · l'UNIQUE appelant de la cascade est l'écran des Stammdaten, `del`
//      (src/legacy/App.jsx l.18618) — VerwaltungBereich.jsx ne l'appelle pas ;
//    · `del` RETIRE D'ABORD l'homme (`mitarbeiterSchreiben`, l.18687), vide le
//      plan, écrit le Verlauf, PUIS lance la cascade sans l'attendre (l.18756,
//      `.catch → console.warn`) : un refus n'atteignait jamais l'écran ;
//    · dans la cascade, la branche Unterkunft vient APRÈS les Dokumente, les
//      Nachweise, les Freigaben, les Anträge, le Fuhrpark et la
//      Fahrgemeinschaft — tous écrits avant elle. Refuser là, c'était laisser
//      tout cela à moitié fait.
//
//  DÉCISION DE PROPRIETAIRE, 23.10.2026 (« décide selon ton vorschlag », tranchée
//  par la coordination, campagne SIM5 lot T6-U, volet B) : le retrait d'un
//  Mitarbeiter dont un séjour touche un mois clos est REFUSÉ avec son motif
//  (le mois nommé), comme les portes ⑬⑭⑮ — « tout ou rien », « un refus
//  exige son motif ».
//
//  CE QUI EST EN PLACE (remplacements 1:1, aucun fichier cité ne gagne une
//  ligne) :
//    · la porte ⑯ sait RÉPONDRE SANS ÉCRIRE (`{ nurPruefen: true }`, 4e
//      argument) — même calcul, même verrou, même mot (« Auszug ») ;
//    · la cascade la demande sur la ligne de son motif (l.1098), AVANT toute
//      écriture : un refus du mois clos (`monatGeschlossen`) remonte, une
//      panne technique reste best-effort comme avant ; et `{ nurPruefen }`
//      (5e argument, transmis par la façade l.3442) rend sans rien écrire ;
//    · l'écran demande la cascade DANS le `try` qui précède le retrait de
//      l'homme : le refus suit le chemin des autres refus d'écriture
//      (`toast(…, "err"); return;`), et RIEN n'est fait.
//
//  QUEL MOIS CLOS LA CASCADE TOUCHE-T-ELLE ? MESURÉ, PAS SUPPOSÉ. La cascade
//  ne passe aucun Stichtag : le séjour se ferme AUJOURD'HUI (unterkunft/
//  repository.js l.831), et la sortie n'emporte que les nuits d'aujourd'hui à
//  maintenant — le mois COURANT. Un mois passé clos garde ses nuits et ne
//  refuse rien (clause ⑤) ; c'est le mois courant clos — la maison le permet,
//  « on ferme le mois où l'on est » (abschluss/repository.js l.86) — qui
//  refuse. Les mois du banc se lisent donc par rapport à aujourd'hui
//  (`heuteIso`, Berlin), jamais écrits en dur.
//
//  LES CLAUSES
//    ① un séjour ouvert depuis deux mois, le mois COURANT clos : la cascade
//      est REFUSÉE, et le refus nomme ce mois et le geste.
//    ② TOUT OU RIEN : rien de la cascade ne s'écrit — ni document archivé, ni
//      Nachweis, ni séjour fermé, ni ligne de Verlauf, ni cloche (le magasin
//      entier est identique avant et après).
//    ③ la question SANS écriture (`nurPruefen`) refuse de même, avec le même
//      motif mot pour mot.
//    ④ L'AUTRE BORD : la question sur des mois ouverts rend, et n'écrit rien.
//    ⑤ L'AUTRE BORD (anti-sur-appel) : le MOIS PASSÉ clos, le courant ouvert —
//      la sortie d'aujourd'hui n'emporte aucune nuit du mois passé : la
//      cascade passe, le lit se libère à la date, les documents sont archivés.
//    ⑥ L'AUTRE BORD : un homme sans séjour, le mois courant clos — la cascade
//      passe.
//    ⑦ L'AUTRE BORD : L'ORDRE DES REFUS — sans motif, c'est le motif qui est
//      nommé, pas le mois.
//    ⑧ L'ÉCRAN : `del` demande la cascade dans le `try` du retrait, AVANT
//      `mitarbeiterSchreiben` — son refus passe par le même `catch` que les
//      autres refus d'écriture, et rien ne suit ce `return`.
//    ⑨ LES FICHIERS CITÉS NE BOUGENT PAS : App.jsx 22 593, verwaltung/
//      repository.js 3 900, unterkunft/repository.js 2 271 lignes ; la ligne
//      du motif (l.1098) garde son texte en tête.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { unterkunftRepository as U } from "../../unterkunft/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { heuteIso } from "../../../lib/dates.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const AKTEUR = "SIM5-T6U-Kaskade-16";
const monatPlus = (m, n) => {
  const [j, mm] = m.split("-").map(Number);
  const d = new Date(Date.UTC(j, mm - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};
const JETZT = heuteIso().slice(0, 7);          // le mois courant (Berlin)
const VORHER = monatPlus(JETZT, -1);           // le mois passé
const SEIT = `${monatPlus(JETZT, -2)}-01`;     // un séjour ouvert depuis deux mois
const MA = "ma-t6u-16";
const QUALIS_KEY = "state:qualis";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Verwaltung" });
});

// La clôture archive la Dokumentation du mois EN DIFFÉRÉ (mesuré : une ligne
// `dokumentation_monat_archiviert` qui tombait pendant la cascade, sans rien
// lui devoir). On l'attend, pour que le magasin comparé ne bouge que par elle.
const archiviert = (monat) => (MEM["state:eventlog"] || [])
  .some((e) => e && e.aktion === "dokumentation_monat_archiviert" && String(e.ref).endsWith(monat));

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
  for (let i = 0; i < 150 && !archiviert(monat); i++) await new Promise((r) => setTimeout(r, 20));
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

/** Le décor : une maison, un séjour de l'homme, un document, un Nachweis. */
async function decor(von) {
  const u = await U.anlegen({ name: "Lindenweg", adresse: "Lindenwegstr. 1", plaetze: 6,
    kostenMonat: 900 }, AKTEUR);
  if (von) await U.belegen(u.id, { maId: MA, name: "Max", von, bis: "" }, AKTEUR);
  const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T6U-TYP", kategorie: "schein" });
  await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA, typId: t.id,
    ausgestelltAm: "2026-01-10", ablaufAm: "2027-12-31" });
  await sSet(QUALIS_KEY, [{ id: "q-t6u-1", maId: MA, name: "Max", typ: "SCC", bis: "2027-06-30" }]);
  return u;
}

const offeneSejours = async () => (await U.liste())
  .flatMap((u) => u.belegungen || []).filter((b) => b.maId === MA && !b.bis).length;

const entfernen = (opts) => (opts
  ? verwaltungRepository.mitarbeiterEntfernt(MA, AKTEUR, "Max", "Austritt", opts)
  : verwaltungRepository.mitarbeiterEntfernt(MA, AKTEUR, "Max", "Austritt"));

const magasin = () => JSON.stringify(Object.keys(MEM).sort().map((k) => [k, MEM[k]]));

describe("SIM5 T6-U — cascade ⑯ : le refus du mois clos se propage", () => {
  it("① un séjour ouvert depuis deux mois, le mois COURANT clos : la cascade est REFUSÉE, qui le nomme", async () => {
    await decor(SEIT);
    await clore(JETZT);
    const f = await refus(() => entfernen());
    expect(f, "le refus était avalé (console.warn) et l'homme partait").toBeTruthy();
    expect(String(f && f.message)).toContain(JETZT);
    expect(String(f && f.message)).toContain("Auszug");
    expect(f && f.monatGeschlossen, "c'est bien le verrou qui parle").toBe(JETZT);
  });

  it("② TOUT OU RIEN : rien de la cascade ne s'écrit", async () => {
    await decor(SEIT);
    await clore(JETZT);
    const vorher = magasin();
    await refus(() => entfernen());
    expect(await offeneSejours(), "le séjour reste ouvert").toBe(1);
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.filter((d) => d.mitarbeiterId === MA && d.deletedAt), "aucun document archivé")
      .toHaveLength(0);
    expect((await sGet(QUALIS_KEY, [])).filter((q) => q.deletedAt), "aucun Nachweis archivé").toHaveLength(0);
    expect((await verlaufListe("verwaltung")).some((e) => e.aktion === "mitarbeiter_entfernt"),
      "aucune ligne de tête au Verlauf").toBe(false);
    expect(magasin(), "le magasin entier est inchangé").toBe(vorher);
  });

  it("③ la question SANS écriture refuse de même, mot pour mot", async () => {
    await decor(SEIT);
    await clore(JETZT);
    const echt = await refus(() => entfernen());
    const frage = await refus(() => entfernen({ nurPruefen: true }));
    expect(frage, "la question doit dire le refus").toBeTruthy();
    expect(String(frage && frage.message)).toBe(String(echt && echt.message));
  });

  it("④ L'AUTRE BORD : la question sur des mois ouverts rend, et n'écrit rien", async () => {
    await decor(SEIT);
    const vorher = magasin();
    const r = await entfernen({ nurPruefen: true });
    expect(r, "la question rend une réponse").toBeTruthy();
    expect(await offeneSejours(), "le séjour reste ouvert").toBe(1);
    expect(magasin(), "rien n'est écrit").toBe(vorher);
  });

  it("⑤ L'AUTRE BORD : le mois PASSÉ clos, le courant ouvert — la cascade passe", async () => {
    await decor(SEIT);
    await clore(VORHER);
    const r = await entfernen();
    expect(r.betten, "le lit se libère").toBe(1);
    expect(r.archiviert, "le document est archivé").toBe(1);
    expect(await offeneSejours()).toBe(0);
    const b = (await U.liste()).flatMap((u) => u.belegungen || []).find((x) => x.maId === MA);
    expect(b.bis, "à la date du jour").toBe(heuteIso());
  });

  it("⑥ L'AUTRE BORD : un homme sans séjour, le mois courant clos — la cascade passe", async () => {
    await decor(null);
    await clore(JETZT);
    const r = await entfernen();
    expect(r.archiviert).toBe(1);
    expect(r.betten).toBe(0);
  });

  it("⑦ L'AUTRE BORD : L'ORDRE DES REFUS — sans motif, c'est le motif qui est nommé", async () => {
    await decor(SEIT);
    await clore(JETZT);
    const f = await refus(() => verwaltungRepository.mitarbeiterEntfernt(MA, AKTEUR, "Max", ""));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée").toContain("Grund ist Pflicht");
  });

  it("⑧ L'ÉCRAN : `del` demande la cascade dans le try du retrait, avant mitarbeiterSchreiben", () => {
    const APP = quelle();
    const a = APP.indexOf("const del=async(i)=>{const m=sd.mitarbeiter[i];");
    expect(a, "la porte de l'écran existe").toBeGreaterThan(0);
    const del = APP.slice(a, APP.indexOf("// ---- Gestion des comptes", a));
    const frage = 'try{await verwaltungRepository.mitarbeiterEntfernt(m.id,verlaufAkteur(),(m&&m.name)||null,"Austritt",{nurPruefen:true});';
    const i = del.indexOf(frage);
    expect(i, "la question est posée dans le try du retrait").toBeGreaterThan(0);
    const schreiben = del.indexOf("await mitarbeiterSchreiben(");
    const fang = del.indexOf('}catch(e){toast(tt(schreibFehlerText(e)),"err");return;}');
    expect(i, "AVANT que l'homme ne soit retiré").toBeLessThan(schreiben);
    expect(schreiben, "dans le même try").toBeLessThan(fang);
    expect(del.slice(i, fang).split("try{").length - 1, "un seul try, le même catch").toBe(1);
  });

  it("⑨ LES FICHIERS CITÉS NE BOUGENT PAS", () => {
    const lignes = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").split("\n");
    expect(lignes("../../../legacy/App.jsx").length).toBe(22521);
    const V = lignes("../repository.js");
    // T11 (24.10.2026) : +26 lignes, et elles sont TOUTES au même endroit — la
    // neuvième branche de l'Austritt (les cloches du partant) et son pourquoi,
    // posée après Material. Les deux ancres de ce banc tiennent : celle de
    // l.1098 est AU-DESSUS de l'insertion et n'a pas bougé d'un caractère ;
    // celle de la façade a glissé de 26 lignes, exactement, et de rien d'autre. — GS-0 · D3 (25.10.2026, ef7948fa1, posé au train 19) : +19 lignes, toutes au même endroit (l.2076, `zielErreicht` de urlaubSpeichern) — la garde du double clic qui ne fermait jamais, et son pourquoi. Mesuré le 26.10 : la façade a glissé de 19 lignes encore, exactement ; l.1098 est au-dessus et ne bouge pas.
    expect(V.length).toBe(3947);
    // Train 12 (24.10 soir) : epingle recalee sur l'arbre fondu — 
    // unterkunft/repository.js porte le fil rearme du 24.10 (fonte deux
    // lignees, 2295 -> 2393), que la branche T11 n'avait pas ; mesure 2393.
    // R33 (27.10.2026, Koordinator-Entscheid c) : +27 lignes, la porte « stornieren » des contrats avant leur début
    // et ses deux gardes (beenden, planErzeugen refusent un contrat storniert) ; mesure 2420.
    // 05.11.2026 (7aed5e9b6, hotfix W6) : +2 lignes, toutes dans `_zuordnungen.beenden` (l.1277-1278) — le commentaire et la garde du rejeu « Zuordnung beenden » à la même date. Mesure 2422. Changement voulu, rien ne glisse que le compte : les ancres de ce banc sont dans verwaltung/repository.js, que ce hotfix n'a pas touché.
    // 06.11.2026 (lot unterkunft-f2, AUDIT-KOSTEN F2-2/3/4) : +45 lignes, toutes dans `_vertraege.aendern`/`beenden` (1 appel chacun) et `_zahlungenNeu` (planAbgleichen neuf, son appel dans planErzeugen, la branche « mois corrigé » de korrigieren). Mesure 2467 ; les ancres de ce banc sont dans verwaltung/repository.js, non touché.
    // Même lot, AUDIT-KOSTEN K10/K10b : +11 lignes — la cloche de l'homme dans `belegungAendern` (2), dans `tagSetzen` (4 : la liste `mitKonto`, 2 poussées, son envoi ; la 3e poussée est sur la ligne `neuOhneKonto`, modifiée) et la fabrique `meldeBelegungMa` après `melde` (5). Mesure 2478.
    // Même lot, AUDIT-KOSTEN K14 : +1 ligne — `kuenftig` dans `mitarbeiterEntfernt` (le séjour futur d'un homme retiré se retire) ; la signature citée l.839 ne bouge pas. Mesure 2479.
    // Même lot, AUDIT-KOSTEN K17 : +1 ligne — la garde « Storniert nur über Stornieren » en tête de `_vertraege.aendern`. Mesure 2480.
    // 11.11.2026 (M1.ba-06, épingle recalée sur origin/coord/train-ecrans-5 @c15b37dde7, ROUGE avant : 2507) : +27 lignes,
    // trois commits de rev-unterkunft fondus au train — 08a474a9c0 (PR-verw-c-05/06 : +28 −2), ddcb0478e3 (P049-F1 : ±1),
    // d71aae5401 (r28 train 32, monatSperrePruefen dans stornieren : +1). Changement voulu ; les ancres de ce banc
    // sont dans verwaltung/repository.js, non touché. Mesure 2507.
    // Même jour (M1.ba-06, reprise par fusion de a/rev-unterkunft-1111, jamais fondu) : +16 lignes — 6f1af09529
    // (PR-dispo-c-09/10/11 : belegen refuse le doublon, ändern contre la photo, auszieht une fois : +16 −2) et 6cbd1a2355
    // (selbstWarnung : +9 −7). Mesure 2523 (2507 + 16) ; ancres de ce banc non touchées.
    // 12.11.2026 (M1.ba-06, AUDIT 1111 Unterkunft) : +9 lignes — aup-uk-04 et aup-uk-07 (Grund Pflicht + terme
    // d'un bail/Zuordnung expiré gardé, 2 × 2 lignes dans les deux `beenden`) et aup-uk-05 (garde zuordnungDoppel dans
    // `_zuordnungen.aendern`, +5). Ancres de ce banc non touchées. Mesure 2532.
    // 13.11.2026 (R1, merge au train 38) : le 38 portait 2507 (mêmes trois commits fondus) ; les +25 de ba-06 s'y ajoutent, ligne du verrou monateSperrePruefenMit du 38 gardée. Mesure 2532.
    // ============================================================
    //  14.11.2026 · M1.ba-18 (couloir C8), sur ORDRE de M4 (…ec3r) relayé par
    //  M5 (…l9c3). ÉPINGLE RECALÉE : 2532 → 2701. ROUGE AVANT : 2701.
    //
    //  POURQUOI C'EST MOI QUI LA BOUGE : les 169 lignes viennent toutes du
    //  train 41 du couloir Unterkunft, posées sur la branche
    //  m5/t41-c8-unterkunft-1114, base gel @cad00277cf (2532). s-noms37 a
    //  retiré son recalage de C9 pour qu'un seul écrivain touche cette ligne.
    //
    //  LA PREUVE, ITEM PAR ITEM (git show <commit> --numstat sur le fichier) :
    //    UK-01 @fe80ed4f43  +72 −5  = +67 → 2598   le signalement du MA devient
    //        un CAS : un seul bloc en FIN de fichier (l.2529→2598), rien ailleurs
    //        que deux lignes de ré-export (l.2468, l.2478).
    //    UK-11 @5673765ace  +36 −2  = +34 → 2632   l'Austritt dans un mois clos :
    //        l'interrupteur et la cloche (l.56→83), la boucle par séjour dans
    //        `mitarbeiterEntfernt` (l.871→893), 1 ligne d'import (l.34).
    //    UK-06 @15f62f9ebb   ±0            → 2632   (écran seul)
    //    UK-08 @d5258e1c2b  +11 −1  = +10 → 2642   `beides()` dans
    //        `_entscheidungen` (l.2053) et la clé ajoutée à `ukQks` (l.105).
    //    UK-07 @dfab240fb9   ±0            → 2642   (écrans seuls)
    //    UK-10 @b39bda1057  +64 −6  = +58 → 2700   deux blocs et quatre lignes :
    //        `zahlungMonat()` après `monatSperrePruefen` (l.97, +24), la garde
    //        de cloche `ukProblemGlockeSchonDa` (l.2536, +32), et un appel
    //        remplacé dans chacune des trois portes de `_zahlungenNeu`
    //        (l.1814, 1918, 1959) plus la boucle `melde` (l.2581, +5 −3).
    //    UK-05 @45d5fd5735   ±0            → 2700   (la règle vit dans logic.js ;
    //        ici une seule ligne REMPLACÉE : `betragSoll` du plan)
    //    correctif UK-08 @917e34d34b ±0    → 2700   (écrans seuls)
    //  Somme : 67 + 34 + 10 + 58 = 169. 2532 + 169 = 2701 (`split("\n").length`,
    //  soit 2700 lignes au `wc -l`). AUCUN autre écrivain dans ce fichier.
    //
    //  CE QUE L'ÉPINGLE PROTÈGE EST INTACT : les deux ancres citées plus bas
    //  (V[1097], V[3487]) sont dans verwaltung/repository.js, que le train 41
    //  ne touche pas — elles n'ont pas bougé d'un caractère. Aucune assertion
    //  n'est retirée, aucune n'est affaiblie ; seul le nombre suit le fichier.
    //
    //  POUR L'ASSEMBLEUSE — LES DEUX TRAINS NE PORTENT PAS LE MÊME NOMBRE,
    //  et c'est normal : la branche du TRAIN 40 (m5/t40-uk-01-1114) ne porte
    //  qu'UK-01, donc 2532 + 67 = 2599 ; celle du 41 porte en plus UK-11,
    //  UK-08 et UK-10, donc 2532 + 169 = 2701. La fusion du 40 dans le 41 a
    //  été faite ici le 14.11.2026 et RÉSOLUE EN FAVEUR DE 2701 : le 41
    //  contient tout le 40. Si le conflit se représente plus bas dans la
    //  chaîne, c'est 2701 qu'il faut garder, pas 2599.
    // ============================================================
    expect(lignes("../../unterkunft/repository.js").length).toBe(2701);
    expect(V[1097].startsWith('    if (!clean(grund)) throw new Error("Grund ist Pflicht");'), "l.1098 garde son motif en tête")
      .toBe(true);
    expect(V[3487].startsWith("    return kv.mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName, grund"),
      "l.3488 la façade (l.3442 + les 26 lignes de la neuvième branche + les 19 de GS-0 D3)").toBe(true);
  });
});
