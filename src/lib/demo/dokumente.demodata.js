// ============================================================
//  DÉMONSTRATION · les AKTEN et les Baustellen-Checklisten (Wortlaut 345).
//
//  Ce que le visiteur doit trouver : pour les chantiers de la démo, une AKTE
//  consolidée et le brouillon de la Checkliste de chaque A-Nummer, tels que
//  l'écran les aurait engendrés. Il peut alors ouvrir le document, voir le
//  formulaire original rempli (Wortlaut 336 et 339), et le télécharger.
//
//  PAR LES PORTES : `aktenRepository.konsolidieren` tire le numéro,
//  `checklisteEntwurf` compose la fiche, `dokumentAblage.entwurfAnlegen` la
//  range. Aucune forme n'est devinée ici. AUCUNE SIGNATURE n'est posée : les
//  zones restent ouvertes, la démonstration ne signe à la place de personne.
//
//  REJOUÉ, il ne double rien : si la Dokumentenablage porte déjà un document,
//  il ne touche à rien et le dit ; et la clé d'idempotence de la porte
//  (`kennung`) retrouve une fiche déjà posée au lieu d'en créer une seconde.
// ============================================================
import { aktenRepository } from "../../modules/projekte/repository.js";
import { dokumentAblage } from "../dokument/ablage.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, gruppenKaesten } from "../checkliste.js";
// 02.10.2026 — un Leistungsnachweis LIBÉRÉ, pour que le geste du Bauüberwacher
// se montre (voir `seedeLn` plus bas).
import { lnwVorbereiten } from "../lnw.js";
import { kundeEntscheidung } from "../kunden.js";
import { dokumentEmpfaenger, EMPFANG_GRUND } from "../dokument/teilen.js";
import { isoDay } from "../dates.js";
// 07.10.2026 — la Baustellenkontrolle de la démo, par la porte de son écran.
import { kontrolleVorbereiten, UMFANG_SCHICHT } from "../kontrolle.js";
import { weekEinsaetze } from "../woche.js";

const AKTEUR = "Demo";
/** Combien de chantiers reçoivent leur fiche : assez pour montrer, pas un mur. */
const HOECHSTENS = 3;

/**
 *  07.10.2026 — L'ORDRE DES CHANTIERS SEMÉS. Les trois premières grappes du
 *  plan étaient prises telles quelles : Neustadt, Mannheim, Wiesloch. Aucune
 *  n'a de SA planifié (150, 175), et deux n'ont pas d'Auftrag tranché : la
 *  démonstration ne portait AUCUNE Checklist qu'un Mitarbeiter puisse signer
 *  sur sa feuille. Kaiserslautern, le chantier où tout est tranché (Auftrag
 *  JOSAN, Fabian Nack en 150 SA), venait septième et n'était jamais semé.
 *
 *  Une grappe dont l'Auftrag est tranché passe donc devant : elle va jusqu'à
 *  la signature. Les autres suivent, dans l'ordre du plan, et une fiche
 *  bloquée (« Eigentum der Maßnahme ») reste semée pour montrer le blocage.
 */
function reihenfolge(weeks) {
  const alle = checklisteGrappen({ weeks }).map((gruppe) => ({ gruppe, bund: postfachDerGruppe(weeks, gruppe) }));
  const getroffen = (x) => {
    const m = x.bund && x.bund.eigentum ? String(x.bund.eigentum.massnahme || "") : "";
    return m === "josan" || m === "fremd";
  };
  return [...alle.filter(getroffen), ...alle.filter((x) => !getroffen(x))];
}

export async function seede(l) {
  const da = await dokumentAblage.liste();
  if (da == null) return "Dokumentenablage nicht gelesen: nichts gesät";
  if (da.length) return `${da.length} Dokument(e) schon vorhanden: nichts gesät`;
  const weeks = [l.w0, l.w1].filter(Boolean);
  let gesaet = 0;
  const uebersprungen = [];
  for (const { gruppe, bund } of reihenfolge(weeks)) {
    if (gesaet >= HOECHSTENS) break;
    // Une Checkliste appartient à UNE A-Nummer (Wortlaut 246) : une grappe qui
    // en porte plusieurs, ou aucune, n'engendre pas de fiche ici.
    if (!bund || (bund.anrs || []).length !== 1) { uebersprungen.push(gruppe.baustelle || "?"); continue; }
    const k = await aktenRepository.konsolidieren({ gruppe, kunde: gruppe.kunde || "" },
      { drole: "master", akteur: AKTEUR, grund: "Demo" });
    if (!k || !k.eintrag) { uebersprungen.push(gruppe.baustelle || "?"); continue; }
    const e = checklisteEntwurf(bund, { akte: k.eintrag.nummer });
    const r = await dokumentAblage.entwurfAnlegen({
      vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, baustelle: e.baustelle,
      zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
      von: AKTEUR, kennung: `demo-checkliste-${k.eintrag.nummer}-${e.anr}`,
    });
    if (r && r.refus) { uebersprungen.push(`${gruppe.baustelle || "?"}: ${r.refus.code || "refus"}`); continue; }
    gesaet += 1;
  }
  const ln = await seedeLn(l, weeks);
  const kontrolle = await seedeKontrolle(l);
  return `${gesaet} Checkliste(n) mit Akte · ${ln} · ${kontrolle}`
    + (uebersprungen.length ? ` · übersprungen: ${uebersprungen.slice(0, 4).join(", ")}` : "");
}

// ============================================================
//  02.10.2026 — UN LEISTUNGSNACHWEIS LIBÉRÉ, À FAIRE SIGNER.
//
//  Wilfrid veut voir le Bauüberwacher signer sur le template, depuis le
//  téléphone de la Sakra. La démo ne portait AUCUN LN préparé : le geste ne
//  pouvait pas se montrer. Et il ne pouvait pas se montrer non plus en le
//  créant à la main côté Disposition, puis en ouvrant la session de la Sakra :
//  le monde de la démo vit dans `MEM`, effacé à chaque rechargement.
//
//  CE QUI EST SEMÉ, ET PAR QUELLES PORTES. Un LN InfraGO (le modèle qui porte
//  une zone de la Sakra et une zone du client), sur une Baustelle dont une
//  Schicht a une Sakra destinataire. Il est composé par `lnwVorbereiten`,
//  rangé par `entwurfAnlegen`, puis LIBÉRÉ par `freigeben` comme le
//  LN-Manager le ferait. Il est volontairement INCOMPLET : c'est la décision
//  du 02.10, « dès que le LN-Manager freigeben, ça doit être considéré comme
//  complet », qui le rend signable.
//
//  AUCUNE SIGNATURE n'est posée : les deux zones restent ouvertes. La démo ne
//  signe à la place de personne.
// ============================================================
async function seedeLn(l, weeks) {
  const sd = l && l.data ? l.data.stammdaten : null;
  for (const gruppe of checklisteGrappen({ weeks })) {
    const k = kundeEntscheidung(sd, gruppe.kunde || "");
    if (!k || !k.geregelt || k.refus || !k.kunde) continue;
    if (String(k.kunde.lnwTyp || "").toLowerCase() !== "infrago") continue;
    const bund = postfachDerGruppe(weeks, gruppe);
    const kaesten = gruppenKaesten(weeks, gruppe);
    if (!bund || !kaesten.length) continue;
    const einsaetze = (bund.einsaetze || []).map((e) => ({
      ...e, datum: e && e.datum instanceof Date ? isoDay(e.datum) : String((e && e.datum) || ""),
    }));
    const empfaenger = dokumentEmpfaenger(einsaetze, sd);
    if (!empfaenger.some((p) => p.grund === EMPFANG_GRUND.SAKRA)) continue;
    const r = lnwVorbereiten({
      kunde: k.kunde, einsaetze, baustelleKey: kaesten[0].kasten.key,
      kopf: { auftraggeber: gruppe.kunde || "", baustelle: gruppe.baustelle || "" },
    });
    const v = r && Array.isArray(r.vorbereitungen) ? r.vorbereitungen[0] : null;
    if (!v || !v.entwurf) continue;
    const a = await dokumentAblage.entwurfAnlegen({
      ...v.entwurf, von: AKTEUR, kennung: `demo-lnw-${kaesten[0].kasten.key}`,
    });
    if (!a || a.refus || !a.dokument) return `LN nicht angelegt: ${(a && a.refus && a.refus.code) || "?"}`;
    const f = await dokumentAblage.freigeben(a.dokument.id, {
      von: AKTEUR, grund: "Demo: vom LN-Manager zur Unterschrift freigegeben",
      gabarit: v.gabarit, einsaetze, empfaenger, profile: null,
    });
    return f && f.refus ? `1 LN angelegt, Freigabe verweigert: ${f.refus.code}` : `1 LN freigegeben (${gruppe.baustelle || "?"})`;
  }
  return "kein LN: keine InfraGO-Baustelle mit Sakra";
}

// ============================================================
//  07.10.2026 — UNE BAUSTELLENKONTROLLE, POUR QUE SA SIGNATURE SE MONTRE.
//
//  Wilfrid : « de même pour les Checklisten et la Baustellenkontrolle… et
//  rassure-toi que tous les écrans existent ». La signature sur la feuille de
//  la Kontrolle (page 2) était écrite et tenue par son banc, mais la démo ne
//  portait AUCUNE Kontrolle : le geste ne pouvait pas se montrer.
//
//  PAR LES PORTES DE L'ÉCRAN : `kontrolleVorbereiten` compose la feuille d'une
//  Schicht (comme l'écran « Kontrollbogen vorbereiten »), `entwurfAnlegen` la
//  range avec sa clé d'idempotence. Le chantier est Kaiserslautern, le jour où
//  une Sicherungsaufsicht (150) est planifiée : c'est elle qui signe la zone
//  SA. AUCUNE SIGNATURE n'est posée, et rien du Kontrolleur n'est inventé :
//  ses Bemerkungen restent à écrire par celui qui contrôle.
// ============================================================
async function seedeKontrolle(l) {
  const week = l && l.w1;
  const sd = l && l.data ? l.data.stammdaten : null;
  if (!week || !Array.isArray(week.blocks)) return "keine Kontrolle: keine Woche";
  const bi = week.blocks.findIndex((b) => (b.titles || []).some((t) => t === "Kaiserslautern Hbf"));
  if (bi < 0) return "keine Kontrolle: Kaiserslautern Hbf fehlt im Plan";
  const tag = weekEinsaetze(week).find((e) => e.block === bi && /^1(50|75)\b/.test(String(e.funktion || "")));
  if (!tag) return "keine Kontrolle: keine Sicherungsaufsicht in Kaiserslautern geplant";
  const v = kontrolleVorbereiten({ week, bi, tage: [tag.tag], umfang: UMFANG_SCHICHT, sd,
    akte: null, vorbereitetVon: AKTEUR, qualifikationen: null, freigabe: null });
  if (!v || v.refus || !v.entwurf) return `keine Kontrolle: ${(v && v.refus && v.refus.code) || "?"}`;
  const r = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: AKTEUR,
    kennung: `demo-kontrolle-${week.tag}-${bi}-${tag.tag}` });
  if (!r || r.refus || !r.dokument) return `Kontrolle nicht angelegt: ${(r && r.refus && r.refus.code) || "?"}`;
  return "1 Kontrolle (Kaiserslautern Hbf)";
}
