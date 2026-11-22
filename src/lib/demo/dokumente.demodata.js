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
//  REJOUÉ, il ne double rien : si la Dokumentenablage porte déjà un document
//  POSÉ PAR UN SEMIS DE LA DÉMO, il ne touche à rien et le dit ; et la clé
//  d'idempotence de la porte (`kennung`) retrouve une fiche déjà posée au lieu
//  d'en créer une seconde.
//
//  22.11.2026 (M8, lot demo-akte-semis) — LE PLAN PASSAIT PARFOIS DEVANT.
//  Le garde disait « un document, quel qu'il soit ». Or, dans la démo, la
//  dérivation du plan (lib/dokument/planFolger.js, lancée par App.jsx dès que
//  le navigateur est libre, 5 s au plus) range les LN et les Checklisten de
//  chaque grappe, sans Akte, pendant que la chaîne des semis tourne encore
//  (le reste, puis la palette). Quand elle arrivait la première, ce semis
//  lisait « 25 Dokument(e) schon vorhanden » et ne posait RIEN, pas même
//  l'AKTE : la Checkliste du Baustellen-Postfach s'ouvrait alors sur « Noch
//  keine Akte für diese Baustelle » — une fois sur deux, selon le Takt.
//  Désormais : seules les pièces d'un semis (id « dok-demo-… » d'ici,
//  « dok-palette-… » de la palette) arrêtent le semis ; les AKTEN sont toujours posées ;
//  une Checkliste ou un LN que le plan a déjà fait naître pour la grappe est
//  REPRIS (la Checkliste reste celle du plan, le LN du plan est libéré), jamais
//  doublé. Seulement en mode démo en mémoire (`DEMO`, storage.js : `?dev=…`
//  ou sessionStorage josan_demo = "1") ; hors de lui (le bouton « Demo
//  laden » sur un magasin réel), le garde d'avant reste, à l'octet.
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
import { DEMO } from "../storage.js";

const AKTEUR = "Demo";
/** Combien de chantiers reçoivent leur fiche : assez pour montrer, pas un mur. */
const HOECHSTENS = 3;

/**
 *  07.10.2026 — L'ORDRE DES CHANTIERS SEMÉS. Les trois premières grappes du
 *  plan étaient prises telles quelles : Neustadt, Mannheim, Wiesloch. Aucune
 *  n'a de SA planifié (150, 175), et deux n'ont pas d'Auftrag tranché : la
 *  démonstration ne portait AUCUNE Checklist qu'un Mitarbeiter puisse signer
 *  sur sa feuille. Kaiserslautern, le chantier où tout est tranché (Auftrag
 *  JOSAN, Mitarbeiter 114 en 150 SA), venait septième et n'était jamais semé.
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

/** Une pièce posée par un semis de la démo (ici, la palette) — pas par le plan ni par une personne : son id
 *  vient de la clé d'idempotence du semis (« dok-demo-… », « dok-palette-… »). `erstelltVon` ne le dit pas :
 *  la dérivation du plan signe ses pièces du nom de la dernière main du plan, « Demo » compris. */
const vonDerSaat = (d) => !!d && /^dok-(demo|palette)-/.test(String(d.id || ""));
const nrNorm = (v) => String(v || "").trim().toLowerCase();

export async function seede(l) {
  const da = await dokumentAblage.liste();
  if (da == null) return "Dokumentenablage nicht gelesen: nichts gesät";
  // Hors du mode démo en mémoire (DEMO faux : « Demo laden » sur un magasin réel), le garde d'avant, à l'octet.
  const gesaeteDok = DEMO ? da.filter(vonDerSaat) : da;
  if (gesaeteDok.length) return `${da.length} Dokument(e) schon vorhanden: nichts gesät`;
  const weeks = [l.w0, l.w1].filter(Boolean);
  const alleWochen = l && l.data && Array.isArray(l.data.weeks) && l.data.weeks.length ? l.data.weeks : weeks;
  let gesaet = 0; let vomPlan = 0;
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
    // La Checkliste de cette A-Nummer, déjà née du plan (sans Akte) : reprise, pas doublée.
    const kaesten = new Set(gruppenKaesten(alleWochen, gruppe).map((x) => x.kasten.key));
    if (da.some((d) => d && d.vorlage === e.vorlage && (!d.anr || nrNorm(d.anr) === nrNorm(e.anr))
      && ((d.akte && d.akte === k.eintrag.nummer) || kaesten.has(d.baustelle)))) { gesaet += 1; vomPlan += 1; continue; }
    const r = await dokumentAblage.entwurfAnlegen({
      vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, baustelle: e.baustelle,
      zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
      von: AKTEUR, kennung: `demo-checkliste-${k.eintrag.nummer}-${e.anr}`,
    });
    if (r && r.refus) { uebersprungen.push(`${gruppe.baustelle || "?"}: ${r.refus.code || "refus"}`); continue; }
    gesaet += 1;
  }
  const ln = await seedeLn(l, weeks, da);
  return `${gesaet} Checkliste(n) mit Akte${vomPlan ? ` (${vomPlan} aus dem Plan)` : ""} · ${ln}`
    + (uebersprungen.length ? ` · übersprungen: ${uebersprungen.slice(0, 4).join(", ")}` : "");
}

// ============================================================
//  02.10.2026 — UN LEISTUNGSNACHWEIS LIBÉRÉ, À FAIRE SIGNER.
//
//  Proprietaire veut voir le Bauüberwacher signer sur le template, depuis le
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
async function seedeLn(l, weeks, da = []) {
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
    // Le LN de ce Kasten, déjà né du plan : c'est lui que le LN-Manager libère, pas un second.
    const ausPlan = (da || []).find((d) => d && d.vorlage === v.entwurf.vorlage && d.baustelle === kaesten[0].kasten.key) || null;
    const a = ausPlan ? { dokument: ausPlan } : await dokumentAblage.entwurfAnlegen({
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

