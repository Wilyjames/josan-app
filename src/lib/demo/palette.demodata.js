// ============================================================
//  08.11.2026 · MA-DESIGN (jeton A 05:21Z) — LES DOCUMENTS DU MONDE « PALETTE ».
//
//  DEV seulement, monde palette seulement (?dev=ma&welt=palette, `data.paletteWelt`) ; partout ailleurs
//  l'étape rend « kein Palette-Monde » sans rien lire ni écrire (contre-preuve : banc palette-demodata).
//  Jouée AVANT « dokumente » : elle pose les trois documents de heute-*.png, et le semis général, qui ne sème
//  que dans une ablage vide, n'y ajoute rien.
//   · Leistungsnachweis BS-021 (KW 45, Mo–Di), libéré à la signature comme le semis général (lnwVorbereiten
//     → entwurfAnlegen → freigeben) ;
//   · Checkliste BS-014 (KW 46), par l'Akte consolidée (aktenRepository.konsolidieren → checklisteEntwurf) ;
//   · Baustellenkontrolle BS-014, lundi 09.11 (kontrolleVorbereiten, comme kontrolle.demodata.js).
//  PAR LES PORTES DE L'ÉCRAN, aucune signature posée, rien du Kontrolleur inventé.
// ============================================================
import { aktenRepository } from "../../modules/projekte/repository.js";
import { dokumentAblage } from "../dokument/ablage.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, gruppenKaesten } from "../checkliste.js";
import { lnwVorbereiten } from "../lnw.js";
import { kundeEntscheidung } from "../kunden.js";
import { dokumentEmpfaenger } from "../dokument/teilen.js";
import { isoDay } from "../dates.js";
import { kontrolleVorbereiten, UMFANG_SCHICHT, KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import { weekEinsaetze } from "../woche.js";
import { qmFreigabeRepository, freigabeVon } from "../../modules/projekte/qmFreigabe.js";

const AKTEUR = "Demo";
// Les semaines du monde palette se prennent PAR LEUR DATE (KW 45 = 02.11., KW 46 = 09.11.) : une autre fenêtre
// (Plan) sème KW 40–47, et w0/w1 de la démo seraient alors KW 40/41.
const wocheAb = (l, iso) => ((l.data && Array.isArray(l.data.weeks)) ? l.data.weeks : [])
  .find((w) => w && w.monday && new Date(w.monday).toDateString() === new Date(`${iso}T12:00:00`).toDateString()) || null;
const gruppeVon = (weeks, bs) => checklisteGrappen({ weeks }).find((g) => String(g.baustelle || "").startsWith(bs)) || null;

async function ln021(l, sd) {
  const weeks = [wocheAb(l, "2026-11-02")].filter(Boolean);
  const gruppe = gruppeVon(weeks, "BS-021");
  if (!gruppe) return "kein LN: BS-021 fehlt in KW 45";
  const k = kundeEntscheidung(sd, gruppe.kunde || "");
  if (!k || !k.kunde) return "kein LN: Kunde nicht geregelt";
  const bund = postfachDerGruppe(weeks, gruppe);
  const kaesten = gruppenKaesten(weeks, gruppe);
  if (!bund || !kaesten.length) return "kein LN: kein Kasten";
  const einsaetze = (bund.einsaetze || []).map((e) => ({ ...e, datum: e && e.datum instanceof Date ? isoDay(e.datum) : String((e && e.datum) || "") }));
  const empfaenger = dokumentEmpfaenger(einsaetze, sd);
  const r = lnwVorbereiten({ kunde: k.kunde, einsaetze, baustelleKey: kaesten[0].kasten.key, kopf: { auftraggeber: gruppe.kunde || "", baustelle: gruppe.baustelle || "" } });
  const v = r && Array.isArray(r.vorbereitungen) ? r.vorbereitungen[0] : null;
  if (!v || !v.entwurf) return `kein LN: ${(r && r.refus && r.refus.code) || "nicht vorbereitet"}`;
  const a = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: AKTEUR, kennung: `palette-lnw-${kaesten[0].kasten.key}` });
  if (!a || a.refus || !a.dokument) return `LN nicht angelegt: ${(a && a.refus && a.refus.code) || "?"}`;
  const f = await dokumentAblage.freigeben(a.dokument.id, { von: AKTEUR, grund: "Demo: vom LN-Manager zur Unterschrift freigegeben",
    gabarit: v.gabarit, einsaetze, empfaenger, profile: null });
  return f && f.refus ? `LN BS-021 angelegt, Freigabe verweigert: ${f.refus.code}` : "LN BS-021 freigegeben";
}

async function checkliste014(l) {
  const weeks = [wocheAb(l, "2026-11-09")].filter(Boolean);
  const gruppe = gruppeVon(weeks, "BS-014");
  if (!gruppe) return "keine Checkliste: BS-014 fehlt in KW 46";
  const bund = postfachDerGruppe(weeks, gruppe);
  if (!bund || (bund.anrs || []).length !== 1) return "keine Checkliste: A-Nr. nicht eindeutig";
  const k = await aktenRepository.konsolidieren({ gruppe, kunde: gruppe.kunde || "" }, { drole: "master", akteur: AKTEUR, grund: "Demo" });
  if (!k || !k.eintrag) return "keine Checkliste: Akte nicht konsolidiert";
  const e = checklisteEntwurf(bund, { akte: k.eintrag.nummer });
  const r = await dokumentAblage.entwurfAnlegen({ vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, baustelle: e.baustelle,
    zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen, von: AKTEUR, kennung: `palette-checkliste-${k.eintrag.nummer}-${e.anr}` });
  return r && r.refus ? `Checkliste BS-014: ${r.refus.code || "refus"}` : "Checkliste BS-014";
}

async function kontrolle014(l, sd) {
  const week = wocheAb(l, "2026-11-09");
  const bi = week && Array.isArray(week.blocks) ? week.blocks.findIndex((b) => String((b.titles || [])[0] || "").startsWith("BS-014")) : -1;
  if (bi < 0) return "keine Kontrolle: BS-014 fehlt in KW 46";
  const tag = weekEinsaetze(week).find((e) => e.block === bi && e.tag === 0 && /^1(50|75)\b/.test(String(e.funktion || "")));
  if (!tag) return "keine Kontrolle: keine Sicherungsaufsicht am Montag";
  const freigabe = freigabeVon(await qmFreigabeRepository.liste(), KONTROLLE_VORLAGE_ID);
  const v = kontrolleVorbereiten({ week, bi, tage: [0], umfang: UMFANG_SCHICHT, sd, akte: null, vorbereitetVon: AKTEUR, qualifikationen: null, freigabe });
  if (!v || v.refus || !v.entwurf) return `keine Kontrolle: ${(v && v.refus && v.refus.code) || "?"}`;
  const r = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: AKTEUR, kennung: `palette-kontrolle-${week.tag}-${bi}-0` });
  return !r || r.refus || !r.dokument ? `Kontrolle nicht angelegt: ${(r && r.refus && r.refus.code) || "?"}` : `Kontrolle BS-014${freigabe ? "" : " (ohne QM-Freigabe)"}`;
}

export async function seede(l) {
  if (!import.meta.env.DEV || !(l && l.data && l.data.paletteWelt)) return "kein Palette-Monde";
  const da = await dokumentAblage.liste();
  if (da == null) return "Dokumentenablage nicht gelesen: nichts gesät";
  if (da.length) return `${da.length} Dokument(e) schon vorhanden: nichts gesät`;
  const sd = l.data.stammdaten || null;
  return [await ln021(l, sd), await checkliste014(l), await kontrolle014(l, sd)].join(" · ");
}
