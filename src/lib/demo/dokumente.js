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
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf } from "../checkliste.js";

const AKTEUR = "Demo";
/** Combien de chantiers reçoivent leur fiche : assez pour montrer, pas un mur. */
const HOECHSTENS = 3;

export async function seede(l) {
  const da = await dokumentAblage.liste();
  if (da == null) return "Dokumentenablage nicht gelesen: nichts gesät";
  if (da.length) return `${da.length} Dokument(e) schon vorhanden: nichts gesät`;
  const weeks = [l.w0, l.w1].filter(Boolean);
  let gesaet = 0;
  const uebersprungen = [];
  for (const gruppe of checklisteGrappen({ weeks })) {
    if (gesaet >= HOECHSTENS) break;
    const bund = postfachDerGruppe(weeks, gruppe);
    // Une Checkliste appartient à UNE A-Nummer (Wortlaut 246) : une grappe qui
    // en porte plusieurs, ou aucune, n'engendre pas de fiche ici.
    if (!bund || (bund.anrs || []).length !== 1) { uebersprungen.push(gruppe.name || "?"); continue; }
    const k = await aktenRepository.konsolidieren({ gruppe, kunde: gruppe.kunde || "" },
      { drole: "master", akteur: AKTEUR, grund: "Demo" });
    if (!k || !k.eintrag) { uebersprungen.push(gruppe.name || "?"); continue; }
    const e = checklisteEntwurf(bund, { akte: k.eintrag.nummer });
    const r = await dokumentAblage.entwurfAnlegen({
      vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, baustelle: e.baustelle,
      zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
      von: AKTEUR, kennung: `demo-checkliste-${k.eintrag.nummer}-${e.anr}`,
    });
    if (r && r.refus) { uebersprungen.push(`${gruppe.name || "?"}: ${r.refus.code || "refus"}`); continue; }
    gesaet += 1;
  }
  return `${gesaet} Checkliste(n) mit Akte` + (uebersprungen.length ? ` · übersprungen: ${uebersprungen.slice(0, 4).join(", ")}` : "");
}
