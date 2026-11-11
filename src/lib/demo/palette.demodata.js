// ============================================================
//  08.11.2026 · MA-DESIGN (jeton A 05:21Z) — LES DOCUMENTS DU MONDE « PALETTE ».
//
//  DEV seulement, monde palette seulement (?dev=ma&welt=palette, `data.paletteWelt`) ; partout ailleurs
//  l'étape rend « kein Palette-Monde » sans rien lire ni écrire (contre-preuve : banc palette-demodata).
//  Jouée AVANT « dokumente » : elle pose les trois documents de heute-*.png, et le semis général, qui ne sème
//  que dans une ablage vide, n'y ajoute rien.
//   · Leistungsnachweis BS-021 (KW 45, Mo–Di), libéré à la signature comme le semis général (lnwVorbereiten
//     → entwurfAnlegen → freigeben) ; FIX-HEUTE ⑤ (DÉCIDÉ A) : au modèle FWD (5 zones = 2 du bloc + 3 lignes de
//     Mitarbeiter, MA-14 et MA-17 posés sur une COPIE de la semaine), en Version 2 (versionAnlegen → freigeben), les
//     lignes de MA-14 et MA-17 signées par la porte. « Entwurf » n'est pas un refus : le zustand d'un LN libéré reste
//     « Entwurf », la libération est une décision (entscheidungen « freigabe », freigabeStand) — le LN du gabarit InfraGO aussi ;
//   · Checkliste BS-014 (KW 46), par l'Akte consolidée (aktenRepository.konsolidieren → checklisteEntwurf) ;
//   · Baustellenkontrolle BS-014, lundi 09.11 (kontrolleVorbereiten, comme kontrolle.demodata.js), Vorlage libérée par la QM ;
//   · Leistungsnachweis BS-014 (KW 46, Mo–Di), au brouillon : il attend « bis Uhrzeit Di., 10.11. ».
//  PAR LES PORTES : les signatures des AUTRES personnes de l'image (Einsatzleitung et Lager sur la Checkliste, le
//  Kontrolleur après son passage de 09:00) passent par dokumentAblage.unterschreiben ; celle de MA-13, jamais.
// ============================================================
import { aktenRepository } from "../../modules/projekte/repository.js";
import { dokumentAblage } from "../dokument/ablage.js";
import { zuErgaenzenEintrag } from "../dokument/objekt.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, gruppenKaesten } from "../checkliste.js";
import { lnwVorbereiten } from "../lnw.js";
import { zeilenZonen } from "../dokument/unterschrift.js";
import { gabaritFuerDokument } from "../dokument/gabarite.js";
import { kundeEntscheidung, LNW_FWD, LNW_INFRAGO } from "../kunden.js";
import { dokumentEmpfaenger } from "../dokument/teilen.js";
import { isoDay } from "../dates.js";
import { sGet, sSet } from "../storage.js";
import { VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { kontrolleVorbereiten, UMFANG_SCHICHT, KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import { weekEinsaetze } from "../woche.js";
import { qmFreigabeRepository, freigabeVon, QM_VORLAGEN } from "../../modules/projekte/qmFreigabe.js";
import { andereUnterschreiben, version2Freigeben } from "./paletteUnterschriften.demoData.js";
import { paletteSaatFertig } from "../../modules/ma-design/paletteSaat.js";
import { verlaufAkteur } from "../verlauf.js";
import { SAAT_AKTEUR } from "./saatSitzung.js";

const AKTEUR = "Demo";
// l-revue-c 11.11 (V-25, PROTOCOLE §7) : le monde de démo ne porte aucun nom d'entreprise réel. Le client de la
// palette est inventé ; sa fiche de démo (ci-dessous, ce monde seulement) dit le gabarit que le nom donnait.
export const PALETTE_KUNDE = "Auftraggeber A";
const PALETTE_KUNDE_FICHE = Object.freeze({ name: PALETTE_KUNDE, lnwTyp: LNW_INFRAGO });
export const mitPaletteKunde = (sd) => ({ ...(sd || {}), kundenStammdaten: [...(Array.isArray(sd && sd.kundenStammdaten) ? sd.kundenStammdaten : []), PALETTE_KUNDE_FICHE] });
// Les signatures des AUTRES personnes : paletteUnterschriften.demoData.js (par la porte, voir son en-tête).
// Les semaines du monde palette se prennent PAR LEUR DATE (KW 45 = 02.11., KW 46 = 09.11.) : une autre fenêtre
// (Plan) sème KW 40–47, et w0/w1 de la démo seraient alors KW 40/41.
// Le monde palette est figé (KW 45 = Mo. 02.11.2026, KW 46 = Mo. 09.11.2026) : ses lundis, en nombres (Wortlaut 484).
const KW45 = new Date(2026, 10, 2, 12), KW46 = new Date(2026, 10, 9, 12);
const wocheAb = (l, montag) => ((l.data && Array.isArray(l.data.weeks)) ? l.data.weeks : [])
  .find((w) => w && w.monday && new Date(w.monday).toDateString() === montag.toDateString()) || null;
const gruppeVon = (weeks, bs) => checklisteGrappen({ weeks }).find((g) => String(g.baustelle || "").startsWith(bs)) || null;

// La semaine telle que le LN la lit, avec les Mitarbeiter `dazu` ([tag, funktion, name]) posés sur la Baustelle `bs` —
// une COPIE : le plan du monde n'est pas touché.
export function mitDazu(week, bs, dazu) {
  if (!week || !dazu.length) return week;
  const w = JSON.parse(JSON.stringify(week));
  const b = (w.blocks || []).find((x) => (x.titles || []).some((t) => String(t || "").startsWith(bs)));
  if (!b) return w;
  for (const [tag, funktion, name] of dazu) {
    const vorlage = (b.pers || []).find((r) => r && r.perDay && r.perDay[tag]);
    if (!vorlage) continue;
    const row = JSON.parse(JSON.stringify(vorlage));
    row.perDay = row.perDay.map((x, i) => (i === tag ? { ...x, funktion, gemeldet: name, abgerechnet: "", auto: "" } : null));
    b.pers.push(row);
  }
  return w;
}

// Un Leistungsnachweis de la palette : la Baustelle `bs` dans la semaine du `iso`, libéré à la signature.
async function lnPalette(l, sd, montag, bs, offen = null, { typ = null, dazu = [], version2 = false, signiert = [] } = {}) {
  const weeks = [mitDazu(wocheAb(l, montag), bs, dazu)].filter(Boolean);
  const gruppe = gruppeVon(weeks, bs);
  if (!gruppe) return `kein LN: ${bs} fehlt`;
  // Monde palette : la semaine peut venir d'une autre fenêtre (Plan, 2b) qui nomme le client « Auftraggeber A » — un
  // nom que les stammdaten de la démo ne règlent pas. Le client de la palette (fragment Heute, A-2291) a sa fiche de
  // démo (PALETTE_KUNDE_FICHE) : repli sur lui, dans ce monde seulement ; la règle (kundeEntscheidung) ne change pas.
  let k = kundeEntscheidung(sd, gruppe.kunde || "");
  if (!k || !k.kunde) k = kundeEntscheidung(mitPaletteKunde(sd), PALETTE_KUNDE);
  if (!k || !k.kunde) return "kein LN: Kunde nicht geregelt";
  const bund = postfachDerGruppe(weeks, gruppe);
  const kaesten = gruppenKaesten(weeks, gruppe);
  if (!bund || !kaesten.length) return "kein LN: kein Kasten";
  const einsaetze = (bund.einsaetze || []).map((e) => ({ ...e, datum: e && e.datum instanceof Date ? isoDay(e.datum) : String((e && e.datum) || "") }));
  const empfaenger = dokumentEmpfaenger(einsaetze, sd);
  const kunde = typ ? { ...k.kunde, lnwTyp: typ } : k.kunde;
  const r = lnwVorbereiten({ kunde, einsaetze, baustelleKey: kaesten[0].kasten.key, kopf: { auftraggeber: gruppe.kunde || "", baustelle: gruppe.baustelle || "" } });
  const v = r && Array.isArray(r.vorbereitungen) ? r.vorbereitungen[0] : null;
  if (!v || !v.entwurf) return `kein LN ${bs}: ${(r && r.refus && r.refus.code) || "nicht vorbereitet"}`;
  const zuErgaenzen = [...((v.entwurf && v.entwurf.zuErgaenzen) || []), ...(offen ? [offen] : [])];
  const a = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, zuErgaenzen, von: AKTEUR, kennung: `palette-lnw-${kaesten[0].kasten.key}` });
  if (!a || a.refus || !a.dokument) return `LN ${bs} nicht angelegt: ${(a && a.refus && a.refus.code) || "?"}`;
  // Une indication obligatoire ouverte : le LN reste au brouillon (une version libérée se signe malgré elle —
  // darfZoneUnterschreiben), et la ligne dit « Deine Unterschrift folgt, sobald … » comme heute-*.png.
  if (offen) return `LN ${bs} angelegt, wartet: ${offen.label}`;
  const f = await dokumentAblage.freigeben(a.dokument.id, { von: AKTEUR, grund: "Demo: vom LN-Manager zur Unterschrift freigegeben",
    gabarit: v.gabarit, einsaetze, empfaenger, profile: null });
  if (f && f.refus) return `LN ${bs} angelegt, Freigabe verweigert: ${f.refus.code}`;
  if (!version2) return `LN ${bs} freigegeben`;
  const v2 = await version2Freigeben(a.dokument.id, { von: AKTEUR, grund: "Demo: Stunden nach Rückfrage des Auftraggebers korrigiert",
    freigabeGrund: "Demo: Version 2 zur Unterschrift freigegeben", gabarit: v.gabarit, einsaetze, empfaenger });
  if (v2.refus) return `LN ${bs} v1 freigegeben, Version 2: ${v2.refus}`;
  // Les lignes des collègues (zones « zeile:<table>:<n> », une par Mitarbeiter, Wortlaut 510), trouvées par leur nom.
  const zonen = zeilenZonen(gabaritFuerDokument(v2.dokument), v2.dokument);
  const paare = signiert.map(([name, maId]) => { const z = zonen.find((x) => x.zeile && x.zeile.name === name); return z ? [z.id, { name, maId }] : null; }).filter(Boolean);
  const u = paare.length ? await andereUnterschreiben(v2.dokument.id, paare) : "";
  return `LN ${bs} Version 2 freigegeben${u ? ` (${u})` : ""}`;
}

async function checkliste014(l) {
  const weeks = [wocheAb(l, KW46)].filter(Boolean);
  const gruppe = gruppeVon(weeks, "BS-014");
  if (!gruppe) return "keine Checkliste: BS-014 fehlt in KW 46";
  const bund = postfachDerGruppe(weeks, gruppe);
  if (!bund || (bund.anrs || []).length !== 1) return "keine Checkliste: A-Nr. nicht eindeutig";
  const k = await aktenRepository.konsolidieren({ gruppe, kunde: gruppe.kunde || "" }, { drole: "master", akteur: AKTEUR, grund: "Demo" });
  if (!k || !k.eintrag) return "keine Checkliste: Akte nicht konsolidiert";
  const e = checklisteEntwurf(bund, { akte: k.eintrag.nummer });
  const r = await dokumentAblage.entwurfAnlegen({ vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, baustelle: e.baustelle,
    zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen, von: AKTEUR, kennung: `palette-checkliste-${k.eintrag.nummer}-${e.anr}` });
  if (!r || r.refus || !r.dokument) return `Checkliste BS-014: ${(r && r.refus && r.refus.code) || "refus"}`;
  // heute-*.png « Version 1 · 2/3 unterschrieben · 1 zu unterschreiben » : l'Einsatzleitung et le Lager ont signé,
  // la SA (MA-13) reste.
  const u = await andereUnterschreiben(r.dokument.id, [["einsatzleitung", { name: "MA-2", maId: "ma-2", drole: "einsatzleiter" }],
    ["lagerist", { name: "Lager", drole: "material" }]]);
  return `Checkliste BS-014 (${u})`;
}

async function kontrolle014(l, sd) {
  const week = wocheAb(l, KW46);
  const bi = week && Array.isArray(week.blocks) ? week.blocks.findIndex((b) => String((b.titles || [])[0] || "").startsWith("BS-014")) : -1;
  if (bi < 0) return "keine Kontrolle: BS-014 fehlt in KW 46";
  const tag = weekEinsaetze(week).find((e) => e.block === bi && e.tag === 0 && /^1(50|75)\b/.test(String(e.funktion || "")));
  if (!tag) return "keine Kontrolle: keine Sicherungsaufsicht am Montag";
  // La Kontroll-Vorlage libérée par la QM, comme l'image (« Pflichtangaben : Feststellungen des Kontrolleurs », pas
  // « QM-Freigabe der Vorlage ») : le même geste que le semis « qualitaet », joué ici d'abord, s'il manque.
  let freigabe = freigabeVon(await qmFreigabeRepository.liste(), KONTROLLE_VORLAGE_ID);
  if (!freigabe && QM_VORLAGEN[KONTROLLE_VORLAGE_ID]) {
    await qmFreigabeRepository.freigabeErteilen({ vorlage: KONTROLLE_VORLAGE_ID, version: QM_VORLAGEN[KONTROLLE_VORLAGE_ID].version, von: "QM", drole: "qm" });
    freigabe = freigabeVon(await qmFreigabeRepository.liste(), KONTROLLE_VORLAGE_ID);
  }
  const v = kontrolleVorbereiten({ week, bi, tage: [0], umfang: UMFANG_SCHICHT, sd, akte: null, vorbereitetVon: AKTEUR, qualifikationen: null, freigabe });
  if (!v || v.refus || !v.entwurf) return `keine Kontrolle: ${(v && v.refus && v.refus.code) || "?"}`;
  // L'image (heute-vor.png) : la signature de la SA attend « Feststellungen des Kontrolleurs » — l'indication obligatoire
  // que seul le Kontrolleur donne sur place. Posée ici, dans le monde palette seulement.
  // Le monde dit ce qui s'est passé JUSQU'À MAINTENANT (comme le check-in de 06:52) : le Kontrolleur passe le lundi à
  // 09:00 ; après, ses Feststellungen sont là et la Kontrolle se signe (heute-waehrend/nach.png « 1 zu unterschreiben »).
  const kontrolleurDa = Date.now() >= new Date(2026, 10, 9, 9, 0).getTime();
  const zuErgaenzen = [...(v.entwurf.zuErgaenzen || []),
    ...(kontrolleurDa ? [] : [zuErgaenzenEintrag({ feld: "feststellungen", label: "Feststellungen des Kontrolleurs", pflicht: true })])];
  const r = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, zuErgaenzen, von: AKTEUR, kennung: `palette-kontrolle-${week.tag}-${bi}-0` });
  if (!r || r.refus || !r.dokument) return `Kontrolle nicht angelegt: ${(r && r.refus && r.refus.code) || "?"}`;
  // heute-waehrend/nach.png « 1/2 unterschrieben » : passé 09:00, le Kontrolleur a signé ses Feststellungen.
  const u = kontrolleurDa ? await andereUnterschreiben(r.dokument.id, [["kontrolleur", { name: "Kontrolleur QM", drole: "qm" }]]) : "";
  return `Kontrolle BS-014${freigabe ? "" : " (ohne QM-Freigabe)"}${u ? ` (${u})` : ""}`;
}

// Le Josan-Hinweis de l'image (« Dein Führerschein-Nachweis läuft am 30.11. ab. ») : DÉCIDÉ A 06:48Z. Le dossier ne naît
// que d'une pièce obligatoire expirée au jour d'une Schicht prévue : le type « Führerschein » est exigé pour 150 SA, et
// le Führerschein de MA-13 vaut jusqu'au 30.11. (la Schicht du Di. 01.12, KW 49, est dans le fragment Heute).
async function fuehrerscheinPalette() {
  const vw = (await sGet(VERWALTUNG_KEY, null)) || {};
  const typen = Array.isArray(vw.dokumentTypen) ? [...vw.dokumentTypen] : [];
  const i = typen.findIndex((t) => t && (t.id === "dt-fs" || t.name === "Führerschein"));
  const fs = i >= 0 ? { ...typen[i] } : { id: "dt-fs", name: "Führerschein", kategorie: "schein", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] };
  fs.voraussetzungFuerFunktionen = [...new Set([...(fs.voraussetzungFuerFunktionen || []), "150 SA"])];
  if (i >= 0) typen[i] = fs; else typen.push(fs);
  const doks = Array.isArray(vw.maDokumente) ? vw.maDokumente.filter((d) => d && d.id !== "md-pal-fs-13") : [];
  const jetzt = new Date().toISOString();
  doks.push({ id: "md-pal-fs-13", mitarbeiterId: "ma-13", typId: fs.id, ausgestelltAm: isoDay(new Date(2016, 10, 30, 12)),
    ablaufAm: isoDay(new Date(2026, 10, 30, 12)), notiz: null, deletedAt: null, createdAt: jetzt,
    pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: jetzt, notiz: null } });
  await sSet(VERWALTUNG_KEY, { ...vw, dokumentTypen: typen, maDokumente: doks });
  return "Führerschein MA-13 bis 30.11.";
}

export async function seede(l) {
  if (!import.meta.env.DEV || !(l && l.data && l.data.paletteWelt)) return "kein Palette-Monde";
  // A 13:44Z : « Für dich » ne dit son compte qu'une fois ces documents posés ET relus (paletteSaat.js) — le premier
  // compte est le compte final. Quoi qu'il arrive (erreur comprise), le monde se déclare prêt à la fin.
  try { return await seedeDokumente(l); } finally { nachDerSaat(); }   // sans await : la chaîne attend ce semis
}

// C (À REPRENDRE, A 15:20Z) : sur l'arbre d'intégration, les semis qui suivent celui-ci dans la chaîne Oktober (Material,
// Fahrzeug…) écrivent encore des avis APRÈS lui — la cloche les prenait pour des arrivées (bannière sur Tank au
// chargement). Le monde n'est donc prêt qu'à la fin de la CHAÎNE entière : elle tourne sous l'acteur « Demo-Saat »
// (saatSitzung.js) et le rend en sortant. Puis tout est relu, et l'on attend que plus rien ne lise. 20 s au plus.
async function nachDerSaat() {
  try {
    for (let t = 0; t < 200 && verlaufAkteur() === SAAT_AKTEUR; t++) await new Promise((r) => setTimeout(r, 100));
    const { queryClient } = await import("../../data/queryClient.js"); await queryClient.invalidateQueries();
    // Une lecture peut repartir sous une clé neuve juste après (la signature du plan de la Mappe) : on attend que
    // plus rien ne lise, deux fois de suite, 3 s au plus.
    for (let calme = 0, t = 0; calme < 2 && t < 30; t++) { await new Promise((r) => setTimeout(r, 100)); calme = queryClient.isFetching() ? 0 : calme + 1; }
  } catch { /* relecture au mieux */ }
  paletteSaatFertig();
}
async function seedeDokumente(l) {
  const fs = await fuehrerscheinPalette().catch((e) => `Führerschein: ${(e && e.message) || e}`);
  const da = await dokumentAblage.liste();
  if (da == null) return "Dokumentenablage nicht gelesen: nichts gesät";
  if (da.length) return `${fs} · ${da.length} Dokument(e) schon vorhanden: nichts gesät`;
  const sd = l.data.stammdaten || null;
  // Les quatre documents de heute-*.png : LN BS-021 (KW 45), Checkliste et Kontrolle BS-014, LN BS-014 (KW 46, Mo–Di,
  // qui attend « bis Uhrzeit Di. »).
  return [fs, await lnPalette(l, sd, KW45, "BS-021", null, { typ: LNW_FWD, dazu: [[0, "100 SI", "MA-14"], [0, "100 SI", "MA-17"]], version2: true, signiert: [["MA-14", "ma-14"], ["MA-17", "ma-17"]] }), await checkliste014(l), await kontrolle014(l, sd),
    await lnPalette(l, sd, KW46, "BS-014", zuErgaenzenEintrag({ feld: "bis_di", label: "bis Uhrzeit Di., 10.11.", pflicht: true }))].join(" · ");
}
