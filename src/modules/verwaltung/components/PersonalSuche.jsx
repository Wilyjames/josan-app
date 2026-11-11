// ============================================================
//  09.11.2026 · SUCHE-MODULE L1 — LA RECHERCHE EN TÊTE DE PERSONAL.
//  Rendue par VerwaltungBereich au-dessus de chacun des sept écrans de
//  Personal & Kosten. Les sources (`sucheQuellen.js`) lisent ce que
//  `useVerwaltung()` a déjà ; une catégorie dont l'écran n'est pas dans le
//  menu du profil (`ansichtenVon`) ne se montre pas — chercher ne donne
//  aucun droit. Les pièces médicales ne sont jamais indexées.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { ansichtenVon } from "../../../lib/roles.js";
import SucheKopf from "../../suche/SucheKopf.jsx";
import { zuSchirm } from "../../suche/ziel.js";
import { personalSuchQuellen, PERSONAL_VIEWS } from "../sucheQuellen.js";

export default function PersonalSuche({ vw, mitarbeiter, view, rolle, beimZiel }) {
  const quellen = useMemo(() => {
    return personalSuchQuellen({
      vw, mitarbeiter, menu: ansichtenVon(rolle || ""),   // corr-g3 7 : sans rôle, fermé (plus « tout ouvert »)
      oeffnen: (ziel, schluessel) => zuSchirm(ziel.view, schluessel, { extra: ziel, aktuelleView: view }),
    });
  }, [vw, mitarbeiter, view, rolle]);
  return (
    <SucheKopf modulId="personal" quellen={quellen} views={PERSONAL_VIEWS} view={view} beimZiel={beimZiel}
      label={tt("Personal durchsuchen")}
      platzhalter={tt("Mitarbeiter, Dokument, Schulung, Kosten oder PSA suchen")}
      kurz={tt("Personal durchsuchen")} />
  );
}
