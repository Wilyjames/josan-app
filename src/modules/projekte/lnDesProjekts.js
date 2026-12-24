// Les LN d'un projet, pour sa fiche (ProjektLnListe.jsx) : la lecture du Postfach (postfachLesen) et sa règle d'appartenance (projektTeilen), pour ce projet seul. PUR.
import { postfachLesen } from "../ln/postfach.js";
import { kaestenAusWochen } from "../ln/postfachAdapter.js";
import { projektKaesten, projektZustand, istVorbereitetLn } from "../ln/lnProjektPostfach.js";
import { dossiersAnreichern, lnNummerVon } from "../ln/lnPostfachDesign1212.js";
import { kwVonDossier } from "../ln/eingangNavigation.js";
import { LN_MODUS_INFRAGO_BUERO, bueroVarianteLeser } from "../ln/projektBuero.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** `vorbereitet` : la même règle que l'onglet « Vorbereitete LN der Projekte » ; du plus récent au plus ancien. */
export function lnDesProjekts({ projekt, dokumente, weeks = null } = {}) {
  const leer = { vorbereitet: [], uebrige: [], archiv: [] };
  if (!projekt || !Array.isArray(dokumente)) return leer;
  const wochen = Array.isArray(weeks) ? weeks : null;
  const lesung = postfachLesen({ dokumente, klassisch: null, kaesten: wochen ? kaestenAusWochen(wochen) : null, varianteFuer: bueroVarianteLeser([projekt]) });
  dossiersAnreichern(lesung.dossiers, { weeks: wochen, dokumente, an: true });   // numéro et projet du document, que l'onglet « Projekte » soit allumé ou non
  // la règle des Kästen vaut pour tout projet ; projektKaesten ne regarde que les projets Büro, d'où la marque posée sur une copie
  const eigene = projektKaesten(wochen, [{ ...projekt, archiviert: false, ln_modus: LN_MODUS_INFRAGO_BUERO }]);
  const liste = (lesung.dossiers || [])
    .filter((d) => (txt(d.lnProjekt) ? txt(d.lnProjekt) === txt(projekt.id) : eigene.has(txt(d.baustelleKey))))
    .map((d) => {
      const zustand = projektZustand(d), kw = kwVonDossier(d);
      return { id: d.id, vor: istVorbereitetLn(d), nr: lnNummerVon(d) || "", baustelle: txt(d.baustelle), zeitraum: d.zeitraum || null, zustand, kw: kw ? `${Number(kw.schluessel.slice(6))}/${kw.schluessel.slice(0, 4)}` : "" };
    })
    .sort((a, b) => txt(b.zeitraum && b.zeitraum.von).localeCompare(txt(a.zeitraum && a.zeitraum.von)) || a.nr.localeCompare(b.nr, "de", { numeric: true }));
  return { vorbereitet: liste.filter((d) => d.vor), uebrige: liste.filter((d) => !d.vor && d.zustand !== "archiviert"), archiv: liste.filter((d) => d.zustand === "archiviert") };
}
