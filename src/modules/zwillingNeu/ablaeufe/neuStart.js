// JUMEAU-2 (24.12.2026) · « + Neu » : ce qui peut VRAIMENT partir à la main. PUR.
//  Un Ablauf du catalogue part quand chacune de ses étapes a un profil du bureau qui la reçoit (ABLAUF_PROFILE, la liste du serveur) : une étape
//  de l'app elle-même, du Mitarbeiter ou de la Geschäftsführung ne se remet à personne par un dossier. La paie jamais. Rien de coché n'est caché :
//  une étape qui défait (zurücknehmen, löschen …) est montrée, seulement pas cochée d'avance.
import { katalogSicht } from "./sicht.js";
import { modellId } from "../../../lib/zwilling/motorId1217.js";
import { ohneAlteAblaeufe } from "../../../lib/altWeg1217.js";
import { ABLAUF_PROFILE, profilEmpfangAn } from "../../tagesbericht/profilEmpfang.js";
import { ABLAUF_MAX_SCHRITTE } from "../../tagesbericht/ablauf.js";

const DARF = new Set(ABLAUF_PROFILE.filter((p) => p !== "lohn"));
const WEG = /zurück(?:nehmen|ziehen|setzen|geben)|rückgängig|löschen|entfernen|aufheben|widerrufen|entziehen|stornieren|wieder(?: \S+)? öffnen|wiederherstellen/i;
export const MAX = ABLAUF_MAX_SCHRITTE;

/** Les Bereiche du catalogue avec seulement les Abläufe qui peuvent partir. Clé des profils AUS : aucun (le serveur refuserait). */
export function startbar(an = profilEmpfangAn()) {
  if (!an) return [];
  return katalogSicht().map((b) => ({ id: b.id, name: b.name, ablaeufe: b.ablaeufe.filter((a) => !a.lohn && a.schritte.length && a.schritte.every((s) => DARF.has(s.funktion))) })).filter((b) => b.ablaeufe.length);
}
/** Chercher par mots dans le nom, le Bereich, les étapes et les profils ; moins de deux lettres : null. */
export function suchen(wort, bereiche) {
  const w = String(wort || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (w.join("").length < 2) return null;
  return bereiche.flatMap((b) => b.ablaeufe).filter((a) => { const t = `${a.name} ${a.bereichName} ${a.schritte.map((s) => `${s.titel} ${s.funktionName}`).join(" ")}`.toLowerCase(); return w.every((x) => t.includes(x)); });
}
/** Les étapes cochées d'avance (huit au plus, la limite d'un dossier) ; si toutes défont, toutes. */
export function vorgewaehlt(a) {
  const vor = a.schritte.filter((s) => !WEG.test(s.titel)), l = vor.length ? vor : a.schritte;
  return l.slice(0, MAX).map((s) => s.nr);
}
/** Le modèle que la porte existante (ablaufGesten.starten) copie dans le dossier, avec les noms des profils pour cette copie. */
export function modellAus(a, nrs, frist) {
  const da = a.schritte.filter((s) => nrs.includes(s.nr));
  return {
    modell: { id: modellId(a.id), version: 1, name: a.name.slice(0, 80), schritte: da.map((s, i) => ({ nr: i + 1, funktion_id: s.funktion, titel: s.titel.slice(0, 120), frist_werktage: frist, profil: s.funktion })) },
    funktionen: [...new Map(da.map((s) => [s.funktion, { id: s.funktion, name: s.funktionName }])).values()],
  };
}
/** Les modèles que le bureau a faits lui-même : ni archivés, ni les anciens supprimés, ni la paie. */
export const eigene = (modelle) => ohneAlteAblaeufe(Array.isArray(modelle) ? modelle : [], (m) => m && m.id).filter((m) => m && !m.archiviert && !/lohn/i.test(String(m.id)));
