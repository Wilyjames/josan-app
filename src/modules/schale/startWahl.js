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
//  JEDEM Profil offen, das den Plan überhaupt sehen darf (DISPO_ALLOW) —
//  aus bei allen, bis einer sie für sich einschaltet. Die Einsatzleitung
//  bekommt damit genau, was der Entscheid ihr gibt, und niemand bekommt
//  etwas, das er nicht selbst gewählt hat.
//
//  Bank: src/modules/schale/__tests__/qcm-f15-start-auf-dem-plan.test.jsx
// ============================================================
import { DISPO_ALLOW, PLAN_ANSICHT, istProfil } from "../../lib/roles.js";

/** Das Feld im Profil-Eintrag. Fehlt es, ist die Wahl aus. */
export const START_PLAN_FELD = "startPlan";

/** Die E-Mail als Schlüssel der Profil-Karte (dieselbe Form wie `emLow`). */
const schluessel = (email) => String(email || "").trim().toLowerCase();

/** Darf dieses Profil den Plan überhaupt sehen? Nur dann hat der Haken Sinn. */
export function startPlanMoeglich(drole) {
  if (!istProfil(drole)) return false;
  const allow = DISPO_ALLOW[drole];
  return Array.isArray(allow) && allow.includes(PLAN_ANSICHT);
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
  if (!startPlanGewaehlt(profile, email)) return null;
  if (drole !== undefined && !startPlanMoeglich(drole)) return null;
  return PLAN_ANSICHT;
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
