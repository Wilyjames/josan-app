// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ — « Neue Gruppe » NATIVE dans Team (le propriétaire : « créer un nouveau groupe
//  avec les Mitarbeiter de la Dispo qu'on veut »). Logique pure : le tri des candidats et la vérification
//  avant l'envoi. Les candidats viennent du serveur (team_gruppe_kandidaten → { id, name, seite }) ;
//  le groupe est créé par team_gruppe_anlegen (droit schreiben.chat_gruppen, contrôlé côté serveur).
// ============================================================
import { GRUPPE_NAME_MAX } from "../../chat/gruppen.js";

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Les candidats en deux blocs : la Dispo d'abord (« Disposition »), les autres ensuite (« Mitarbeiter »),
 *  chacun par nom ; `q` filtre sur le nom. Une entrée sans id est écartée. */
export function gruppeKandidaten(liste, q = "") {
  const f = norm(q);
  const gut = (Array.isArray(liste) ? liste : []).filter((k) => k && k.id && (!f || norm(k.name).includes(f)));
  const nachName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), "de");
  return {
    dispo: gut.filter((k) => k.seite === "dispo").sort(nachName),
    andere: gut.filter((k) => k.seite !== "dispo").sort(nachName),
  };
}

/** null si tout va bien, sinon le message (en allemand, traduit par tt à l'affichage). */
export function neueGruppeFehler(name, ids) {
  const n = String(name || "").trim();
  if (!n) return "Gruppenname fehlt";
  if (n.length > GRUPPE_NAME_MAX) return "Gruppenname ist zu lang";
  if (!Array.isArray(ids) || !ids.length) return "Mindestens ein Mitglied wählen";
  return null;
}
