// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:lesbar_1215, partie AUTO-KOMM (revue externe, section 2 : « Alles erledigt »).
//  Règle : un écran ne dit « Alles erledigt », « Nichts offen » ni « Alles im grünen Bereich » que si TOUTES les sources
//  qu'il résume sont lues et vides. Une source pas encore lue ou en erreur → l'écran le dit (« Noch nicht alles gelesen »,
//  « Nicht gelesen: Leistungsnachweise »), jamais un « tout est fait ».
//  Écrans : Lage (bureau : « Jetzt erledigen », phrase d'en-tête ; MA : « Noch offen ») et les autres écrans de la fiche.
//  Le Leitstand et la Kette sont à HF-TEXTE (même clé, autres fichiers). AUS : rien de ce fichier ne change l'écran.
// ============================================================
import { schalterAn } from "../data/backendFlag.js"; import { oderLuecke } from "./planUngelesen.js";

export const LESBAR_SCHALTER = "hotfix:lesbar_1215";
export const lesbarAn = () => { try { return schalterAn(LESBAR_SCHALTER) === true; } catch { return false; } };

/** Les portes de « Jetzt erledigen » (startTag.dispoErledigen), dites comme une chose. */
export const TUER_WORT = Object.freeze({ unbest: "Bestätigungen", ln: "Leistungsnachweise", antr: "Anträge", msgs: "Nachrichten" });
export const NICHT_GELESEN = "Noch nicht alles gelesen";
export const NICHT_GELESEN_MA = "Noch nicht alles gelesen — sobald alles da ist, steht hier, was offen ist.";

/** Marque, clé AN, les portes que le profil a mais dont la source n'est pas lue (propriété non énumérable : la liste
 *  des lignes reste la même, à l'octet). AUS : la liste telle quelle. */
export function ungelesenMarkieren(zeilen, fehlt) {
  if (lesbarAn() && Array.isArray(zeilen)) Object.defineProperty(zeilen, "ungelesen", { value: Object.freeze([...(fehlt || [])]), enumerable: false });
  return zeilen;
}
/** Les portes non lues d'une liste marquée ; [] clé AUS ou sans marque. */
export const ungelesenVon = (zeilen) => (lesbarAn() && zeilen && Array.isArray(zeilen.ungelesen) ? zeilen.ungelesen : []);
/** « Nicht gelesen: Leistungsnachweise, Anträge ». */
export const ungelesenText = (liste) => `Nicht gelesen: ${(liste || []).map((t) => TUER_WORT[t] || t).join(", ")}`;

/** Mein Zwilling : le titre et la phrase quand une source (Katalog, étapes du Netz) n'est pas encore lue ou est tombée. */
export const MZ_OFFEN_TITEL = "Noch nicht alles gelesen";
export const MZ_OFFEN_SATZ = "Ein Teil deiner Schritte ist noch nicht gelesen — ob etwas bei dir liegt, ist noch offen.";
/** L'état d'une lecture : null/undefined en cours → "laedt", "fehler" → "fehler", sinon "gelesen". */
export const leseStand = (wert, { laedt = undefined, fehler = null } = {}) => (wert === laedt ? "laedt" : wert === fehler ? "fehler" : "gelesen");

/** Mein Zwilling MA (raccord7 maStand) : un domaine encore en lecture ou illisible → jamais « alles erledigt ». */
export const maOffen = (s) => lesbarAn() && !!s && (!!s.laedt || (Array.isArray(s.nichtLesbar) && s.nichtLesbar.length > 0));
export const MA_OFFEN_SATZ = "Ein Teil deiner Bereiche ist noch nicht gelesen — dort kann noch etwas für dich liegen.";

/** La Lage MA (lageMitarbeiter) : le plan, le Kompass et les Nachweise lus pour CHAQUE horizon. Sert de garde aux
 *  phrases « Nichts offen : Schichten bestätigt, …, alle Nachweise da ». */
export function maLageGelesen(lage) {
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  return hz.length > 0 && hz.every((h) => h && h.kompass && h.kompass.gelesen && h.nachweise && h.nachweise.gelesen);
}

// ------------------------------------------------------------
//  Correction 11, ce qui manquait à c42684a020 (REPRISE, train 15.12) — même clé hotfix:lesbar_1215 ; AUS : rien ne change.
//  R26 · Mein Zwilling (Fokus) : « Alles erledigt » seulement si la liste commune le permet. `gemeinsam` :
//    null = pas de liste commune ici (clés zwilling:concept_reste_1213 / zwilling:ein_zustand_1213 éteintes) → le texte d'hier ;
//    undefined = la liste n'est pas encore lue → on ne dit que l'état personnel ;
//    un nombre = les points ouverts de la liste (les mêmes que « Auch in deiner Liste ») ; 0 → « Alles erledigt » reste vrai.
//  R53 · Team-Cockpit : les « offene Tage » comptent aussi le jour en cours, pas encore dû → on dit combien sont déjà fällig ;
//    et les Stunden ne viennent que des jours avec Bericht → on dit que les jours offen n'y sont pas.
// ------------------------------------------------------------
export const MZ_EIGEN_TITEL = "Heute keine eigenen Schritte oder Aufträge offen";
const mzEigen = (gemeinsam) => lesbarAn() && gemeinsam !== null && gemeinsam !== 0;
/** Le titre de l'état calme de Mein Zwilling (Fokus). AUS, sans liste commune, ou liste vide : `titel` tel quel. */
export const mzRuheTitel = (titel, gemeinsam) => (mzEigen(gemeinsam) ? MZ_EIGEN_TITEL : titel);
/** La phrase sous ce titre. AUS, sans liste commune, ou liste vide : `satz` tel quel. */
export function mzRuheSatz(satz, gemeinsam) {
  if (!mzEigen(gemeinsam)) return satz;
  if (typeof gemeinsam === "number" && gemeinsam > 0) return `${oderLuecke("Für deine Funktionen ist heute nichts offen.")} In der gemeinsamen Liste ${gemeinsam === 1 ? "steht noch 1\u00a0Punkt" : `stehen noch ${gemeinsam.toLocaleString("de-DE")}\u00a0Punkte`}.`;
  return "Für deine Funktionen ist heute nichts offen. Die gemeinsame Liste ist noch nicht gelesen.";
}

/** Team-Cockpit (cockpitDaten) : les offene Tage, séparés en déjà fällig (jours passés) et d'aujourd'hui (le jour court encore). */
export function teamOffenTeile(d) {
  const heute = d && d.heute;
  let heuteOffen = 0;
  for (const p of (d && Array.isArray(d.personen) ? d.personen : [])) {
    if (p && p.k && Array.isArray(p.k.offeneTage) && p.k.offeneTage.includes(heute)) heuteOffen += 1;
  }
  const offen = Math.max(0, Number(d && d.gesamt && d.gesamt.offen) || 0);
  return { offen, heute: Math.min(heuteOffen, offen), faellig: Math.max(0, offen - heuteOffen) };
}
const zahlDe = (n) => Number(n).toLocaleString("de-DE");
/** Le complément d'une tuile du Team-Cockpit (« offen », « stunden ») ; "" clé AUS, autre tuile, ou rien d'ouvert. */
export function teamLesbarZusatz(key, d) {
  if (!lesbarAn()) return "";
  const t = teamOffenTeile(d);
  if (!t.offen) return "";
  if (key === "offen") return t.heute ? ` · davon ${zahlDe(t.faellig)} fällig, ${zahlDe(t.heute)} heute noch möglich` : " · alle fällig";
  if (key === "stunden") return ` · ohne die ${zahlDe(t.offen)}\u00a0offenen Tage`;
  return "";
}
/** Abonnement vide (clé AUS : l'écran ne s'abonne à rien de plus qu'hier). */
export const ohneAbo = () => () => {};
