// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE PORTEUR DU JOUR, fonction par fonction. PUR.
//  Source : le relevé du Netz (netz_zwilling_verlauf, déjà lu par l'hôte) — pour chaque fonction, les jours sans porteur et les
//  jours sans remplaçant, jugés par le serveur (netz_motor_traeger). Rien n'est rejugé ici. Aucun nom de personne : le relevé n'en a pas.
//  Relevé absent, d'un autre jour, ou fonction inconnue : `besetzt: null` (« nicht gelesen »), jamais « besetzt ».
//  Samedi, dimanche, férié : personne n'est appelé (règle ⑥ de traegerAm) → jamais « niemand zuständig ».
// ============================================================
import { istWerktag } from "../../../../tagesbericht/ablauf.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { FUNKTION_TEXT } from "./worte.js";

const liste = (v) => (Array.isArray(v) ? v : []);

/** → { gelesen, werktag, je: Map(funktion → { besetzt, vertretung, tageOhne, tage }) } */
export function traegerAus(verlauf, heute) {
  const da = !!verlauf && Array.isArray(verlauf.funktionen) && String(verlauf.stichtag || "") === heute;
  const werktag = istWerktag(heute);
  const je = new Map();
  if (da) for (const f of verlauf.funktionen) if (f && f.id) {
    const ohne = liste(f.ohne_traeger), ohneV = liste(f.ohne_vertretung);
    je.set(f.id, { besetzt: !werktag || !ohne.includes(heute), vertretung: !ohneV.includes(heute), tageOhne: ohne.filter((d) => istWerktag(d)).length, tage: Number(verlauf.tage) || null });
  }
  return { gelesen: da, werktag, je };
}

/** Le porteur d'une étape. Étape à profil : la tâche est au profil entier (`profilBesetzt` : Map facultative) ; sinon à la fonction. */
export function traegerVon(schritt, traeger, { profilBesetzt = null, funktionNamen = null } = {}) {
  const profile = liste(schritt && schritt.profile);
  const f = (schritt && schritt.funktion) || null;
  const t = f ? traeger.je.get(f) || null : null;
  if (profile.length) {
    // la tâche va au profil entier : un titulaire de fonction absent n'y bloque personne (null = « nicht gelesen »), un titulaire présent suffit
    const b = profile.map((p) => (profilBesetzt && profilBesetzt.has(p) ? profilBesetzt.get(p) === true : t && t.besetzt === true ? true : null));
    return { art: "profil", key: profile[0], name: profile.map((p) => DROLE_LABEL[p] || p).join(" und "), besetzt: b.includes(false) ? false : b.includes(null) ? null : true, vertretung: t ? t.vertretung : null };
  }
  if (!f) return { art: null, key: null, name: "Nicht hinterlegt", besetzt: null, vertretung: null };
  const name = (funktionNamen && funktionNamen[f]) || FUNKTION_TEXT[f] || (schritt.funktionName || f);
  return { art: "funktion", key: f, name, besetzt: t ? t.besetzt : null, vertretung: t ? t.vertretung : null };
}
export function traegerText(t) {
  if (t.besetzt === false) return `${t.name}: heute niemand da`;
  if (t.besetzt === true) return t.vertretung === false ? `${t.name}: besetzt, ohne Vertretung` : `${t.name}: besetzt`;
  return `${t.name}: Besetzung nicht gelesen`;
}
