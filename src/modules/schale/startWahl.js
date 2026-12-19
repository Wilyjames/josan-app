// ============================================================
//  QCM F15 — DER PLAN ALS EINSTIEG, WENN DAS PROFIL ES SO WILL.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile F15
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:98): « Ouverture directe sur
//  le Plan pour l'Exploitation — a) Oui, en option dans son profil
//  (désactivée par défaut) ». Also: kein neuer Standard, kein Zwang, keine
//  Rolle im Code — eine Wahl, die im Profil steht und aus ist, bis jemand
//  sie einschaltet.
//
//  WO DIE WAHL WOHNT. Im Profil des Dispositions-Zugangs selbst
//  (`state:dispoprofiles`, ein Eintrag je E-Mail, derselbe, der Name,
//  Telefon und Geburtstag trägt; KontoView, App.jsx:17758). Kein neuer
//  Speicherschlüssel, kein neues Recht, keine Migration: das Feld
//  `startPlan` fehlt überall, und fehlen heißt aus.
//
//  WARUM KEIN RECHT. Ein Recht aus `role_permissions` gilt je ROLLE, und
//  der Server gibt jedes vergebene Recht zusätzlich dem Administrator
//  (Bank w4-rechte-einheit ⑦). Ein Haken für die Einsatzleitung hätte so
//  auch den Einstieg des Administrators verschoben — das steht in keinem
//  Entscheid. Eine Wahl im eigenen Profil trifft nur den, der sie trifft.
//
//  WARUM KEIN ROLLENNAME. Die Rechte-Regel ③ des Inhabers (#20 6491613069,
//  Wache src/__tests__/rechte/rollen-inventar-wache.test.js) verbietet, ein
//  Recht im Code an einen Rollennamen zu binden. Die Wahl steht deshalb
//  JEDEM Profil offen, dem das LEBENDE Menü den Plan zeigt (`ansichtenVon`,
//  role_permissions) — nicht der festen Tabelle DISPO_ALLOW: ein Schirm, den
//  die Rechte entzogen haben, ist auch keine Wahl mehr —
//  aus bei allen, bis einer sie für sich einschaltet. Die Einsatzleitung
//  bekommt damit genau, was der Entscheid ihr gibt, und niemand bekommt
//  etwas, das er nicht selbst gewählt hat.
//
//  Bank: src/modules/schale/__tests__/qcm-f15-start-auf-dem-plan.test.jsx
// ============================================================
import { ansichtenVon, istProfil, startAnsicht } from "../../lib/roles.js";
import { qcmP1SchirmAn } from "./qcmP1Schirm.js";
import { erstesBildAnsicht } from "./erstesBild.js";   // F10 · A10 : concept:v2_erstes_bild_1219 (AUS : null, rien ne change)

// ------------------------------------------------------------
//  T44 · 41 P47b (ordre M3 ueiy, 16.11.2026) — `src/lib/roles.js` NE BOUGE PLUS.
//  Le lot T44 interdit d'y toucher. La constante du Plan et la règle du choix
//  vivent donc ICI, et `roles.js` est rendu à l'OCTET : `startAnsicht(drole)`
//  garde sa signature d'un seul argument et son corps d'avant-hier.
//  Rien n'est perdu : ce que la l.663 de roles.js faisait sous sa clé,
//  `startAnsichtMitWahl` le fait ici, sous la même clé — mais avec une garde
//  PLUS JUSTE que celle de roles.js : le MENU VIVANT (`ansichtenVon`,
//  role_permissions), et NON la table figée `DISPO_ALLOW`.
//  C'est la correction de P47b (CTRL 4w92) : la règle K3-FIX-W1M-RECHTE dit
//  « un écran retiré n'est plus jamais l'accueil ». Avec `DISPO_ALLOW`, un
//  profil à qui les droits vivants ont RETIRÉ le Plan mais que la table garde
//  serait quand même arrivé sur le Plan. Le catalogue des droits n'est ni lu
//  ni réécrit ici : on lit le menu, pas le catalogue.
//  ⚠ NE PAS « réaligner » ce code sur un commentaire plus ancien : c'est
//  exactement la faille qui a été réparée. Le banc
//  src/__tests__/t44-p47/p47b-enveloppe-menu-vivant.test.js la mesure.
// ------------------------------------------------------------
/** L'écran du Plan. Il vivait dans `roles.js` ; il vit ici depuis P47b. */
export const PLAN_ANSICHT = "plan";

/** Das Feld im Profil-Eintrag. Fehlt es, ist die Wahl aus. */
export const START_PLAN_FELD = "startPlan";

/** Die E-Mail als Schlüssel der Profil-Karte (dieselbe Form wie `emLow`). */
const schluessel = (email) => String(email || "").trim().toLowerCase();

/** Darf dieses Profil den Plan überhaupt sehen? Nur dann hat der Haken Sinn.
 *  T44 · 41 P47b (ordre M3 fmcz) : le menu VIVANT (`ansichtenVon`,
 *  role_permissions), la même règle que l'enveloppe — et pas `DISPO_ALLOW`,
 *  le catalogue figé du code. Un écran que la matrice a retiré ne doit pas
 *  laisser sa coche dans le profil : elle y resterait, cochable et inerte.
 *  Sans table, le menu EST la liste du code : rien ne change. */
export function startPlanMoeglich(drole) {
  if (!istProfil(drole)) return false;
  const menu = ansichtenVon(drole);
  return Array.isArray(menu) && menu.includes(PLAN_ANSICHT);
}

/** Hat dieser Zugang den Haken gesetzt? Nur ein echtes `true` zählt:
 *  ein fehlendes Profil, ein fehlendes Feld, eine „1" oder ein „ja" sind
 *  aus — eine Wahl, die man nicht getroffen hat, ist keine Wahl. */
export function startPlanGewaehlt(profile, email) {
  const em = schluessel(email);
  if (!em || !profile || typeof profile !== "object") return false;
  const eintrag = profile[em];
  return !!eintrag && typeof eintrag === "object" && eintrag[START_PLAN_FELD] === true;
}

/** Der Einstiegs-Schirm, den dieses Profil GEWÄHLT hat, oder `null`.
 *  `null` heißt „keine Wahl": der Aufrufer lässt dann alles, wie es war. */
export function startWahlAnsicht(profile, email, drole) {
  if (drole !== undefined && !startPlanGewaehlt(profile, email)) { const eb = erstesBildAnsicht(drole); if (eb) return eb; }   // F10 · A10 : sans coche personnelle, l'écran d'A10 (clé AUS : null)
  if (!startPlanGewaehlt(profile, email)) return null;
  if (drole !== undefined && !startPlanMoeglich(drole)) return null;
  return PLAN_ANSICHT;
}

/** L'écran d'arrivée, le choix du profil compris — l'ENVELOPPE de `startAnsicht`.
 *  Sans la clé, sans choix, ou pour un profil qui ne voit pas le Plan, elle rend
 *  EXACTEMENT ce que `startAnsicht(drole)` rendait : aucun appelant ne change de
 *  réponse tant que `schale:qcm_p1_schirm` est éteinte. */
export function startAnsichtMitWahl(drole, wahl) {
  //  K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-M1, complément CTRL 4w92) :
  //  le menu VIVANT (`ansichtenVon`, role_permissions), jamais `DISPO_ALLOW`,
  //  qui est le catalogue FIGÉ du code et que la matrice ne touche pas.
  //  Un écran retiré à un profil n'est jamais son accueil : la coche ne
  //  rouvre pas ce que la Disposition vient de fermer. Sans table, le menu
  //  EST la liste du code, et rien ne change. C'est la règle que
  //  `roles.js#startAnsicht` suit déjà pour lui-même.
  //  Banc : src/__tests__/t44-p47/p47b-enveloppe-menu-vivant.test.js
  if (wahl === PLAN_ANSICHT && qcmP1SchirmAn() && ansichtenVon(drole).includes(PLAN_ANSICHT)) return PLAN_ANSICHT;
  if (wahl != null && wahl !== PLAN_ANSICHT && wahl === erstesBildAnsicht(drole)) return wahl;   // F10 · A10 (clé AUS : erstesBildAnsicht = null)
  return startAnsicht(drole);
}

/** Die Profil-Karte mit gesetztem oder gelöschtem Haken — immer ein NEUES
 *  Objekt (dieselbe Regel wie `setDispoProfiles`, App.jsx:2199: eine Karte,
 *  die sich nicht ändert, darf keine neue Version schreiben). */
export function startWahlSetzen(profile, email, an) {
  const em = schluessel(email);
  if (!em) return profile && typeof profile === "object" ? { ...profile } : {};
  const alt = (profile && typeof profile === "object" ? profile : {});
  const eintrag = { ...(alt[em] && typeof alt[em] === "object" ? alt[em] : {}) };
  if (an) eintrag[START_PLAN_FELD] = true; else delete eintrag[START_PLAN_FELD];
  return { ...alt, [em]: eintrag };
}
