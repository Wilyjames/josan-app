// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — LE PANNEAU CENTRAL DES ADRESSES DE
//  CHANTIER, sans React (le banc le lit tel quel).
//
//  Inhaber, 30.10 ~22:55 : « il doit aussi pouvoir de son module mettre les
//  adresses des Baustellen pour que ça marche et cela doit être mis dans un
//  panel central pour toute l'app ».
//
//  UNE source : `stammdaten.baustellenAdr` (le texte que tout le monde lit,
//  `baustellenAdresse`) et, à côté, `stammdaten.baustellenAdrFelder` (les
//  champs). L'écriture passe par `mitBaustellenAdresse` (lib/baustellen-adresse.js),
//  le droit par `baustellen.adresse_bearbeiten` — table vivante d'abord, standard
//  du catalogue ensuite, et le serveur le vérifie (20261031146100).
// ============================================================
import { hatRecht } from "../../lib/rechte.js"; import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { readFromKarte } from "../../data/backendFlag.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { baustellenAdresseFelder, adresseZusammensetzen, mitBaustellenAdresse } from "../../lib/baustellen-adresse.js";

export const BAUSTELLEN_ADRESSE_RECHT = "baustellen.adresse_bearbeiten";

/** Ce profil peut-il écrire une adresse de chantier ? */
export const darfBaustellenAdresseBearbeiten = (drole) =>
  !!clean(drole) && (hatRecht(BAUSTELLEN_ADRESSE_RECHT, clean(drole)) || (!adresseNurRechtAn() && ADRESSE_BEREICHE.some((b) => darfSchreiben(b, clean(drole), schreibRechteAktuell()))));   // PR-gf-c-12 (tranché M2.chef-serveur, 11.11) : l'écran dit la règle du serveur (20261031146100:61-65) — la Feldgruppe baustellen_adresse s'ouvre par le droit OU par un Bereich de « stamm » ; interrupteur 428800 EIN : le droit seul (adresseNurRechtAn, en bas)

const norm = (v) => String(v ?? "").replace(/\s+/g, " ").trim().toLowerCase()
  .normalize("NFD").replace(/[̀-ͯ]/g, "");

/** L'état d'une adresse : « vollstaendig » (Straße, PLZ, Ort), « unvollstaendig », « fehlt ». */
export function adressStatus(f) {
  if (!f || !clean(f.text)) return "fehlt";
  const de = !clean(f.land) || /^(de|deu|d|deutschland|germany|allemagne)$/i.test(clean(f.land)); return clean(f.strasse) && clean(f.plz) && clean(f.ort) && (!de || /^\d{5}$/.test(clean(f.plz))) ? "vollstaendig" : "unvollstaendig";   // parcours 069 P069-08 : une PLZ allemande = 5 chiffres ; hors d'Allemagne on ne juge pas
}

/** Les lignes du panneau : chaque chantier du plan (avec son nombre d'Einsätze)
 *  PLUS chaque chantier que le carnet connaît déjà — un nom ne disparaît pas du
 *  panneau parce que le plan ne le porte plus. Un seul rang par chantier (norme
 *  du nom). Tri alphabétique, comme Kraftstoff › Adressen. */
export function adressZeilen({ weeks = [], stammdaten = {} } = {}) {
  const je = new Map();
  const dazu = (name, n) => {
    const b = clean(name);
    if (!b || b === "—") return;
    const k = norm(b);
    const z = je.get(k) || { name: b, einsaetze: 0 };
    z.einsaetze += n;
    je.set(k, z);
  };
  for (const w of weeks || []) for (const e of weekEinsaetze(w) || []) dazu(e && e.baustelle, 1);
  for (const k of Object.keys((stammdaten && stammdaten.baustellenAdr) || {})) dazu(k, 0);
  return [...je.values()]
    .map((z) => { const f = baustellenAdresseFelder(stammdaten, z.name); return { ...z, felder: f, status: adressStatus(f) }; })
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
}

/** Le compte du panneau : « 7/9 Adressen vollständig ». */
export function adressStand(zeilen = []) {
  const s = { gesamt: zeilen.length, vollstaendig: 0, unvollstaendig: 0, fehlt: 0 };
  for (const z of zeilen) s[z.status] = (s[z.status] || 0) + 1;
  return s;
}

// ---- Audit Modul Stammdaten · 11.11.2026 ----
/** Der Nutzer hat die GEZEIGTE Adresse geändert ? Verglichen wird die Eingabe
 *  mit den gezeigten Feldern, nicht mit dem gespeicherten Text : eine alte
 *  Adresse (Text ohne Komma, mit « Deutschland ») wurde sonst beim bloßen
 *  Durchtabben der Zeile neu geschrieben. */
export const adresseGeaendert = (eingabe, gezeigt) =>
  adresseZusammensetzen(eingabe) !== adresseZusammensetzen(gezeigt);

/** Die Koordinaten einer Prüfung landen nur bei der Adresse, die sie messen :
 *  wurde die Adresse geändert, während die Prüfung lief, bleibt alles, wie es
 *  ist (die alte Adresse überschreibt die neue nicht). Rein, für `mutiereStammdaten`. */
export const mitKoordinaten = (sd, name, gemessen, punkt) =>
  (baustellenAdresseFelder(sd, name).text === ((gemessen && gemessen.text) || "") && gemessen && gemessen.text
    ? mitBaustellenAdresse(sd, name, { ...gemessen, ...punkt }) : sd);
const ADRESSE_BEREICHE = ["plan", "verwaltung", "stammdaten_import"];   // PR-gf-c-12 : les Bereiche de « stamm » (stammGruppeDarf, lib/roles.js) — en bas : les lignes du haut restent à leur place
export const ADRESSE_NUR_RECHT_SCHALTER = "stammdaten.adresse_nur_recht";   // PR-gf-c-12 (20261111428800) : `read_from[…] = "ein"` → le serveur n'ouvre baustellen_adresse que par le DROIT et jette l'adresse sans message (PATCH 200) ; l'écran verrouille donc le champ pour qui n'a pas le droit
/** L'interrupteur, lu comme les autres écrans (`app_config.read_from`, relu toutes les 5 min). Absent, autre valeur ou carte illisible = AUS : règle « droit OU Bereich ». */
export function adresseNurRechtAn() {
  try { return readFromKarte()[ADRESSE_NUR_RECHT_SCHALTER] === "ein"; } catch { return false; }
}
import { setJeKontoSchalterLeser } from "../../lib/rechte.js"; setJeKontoSchalterLeser(() => readFromKarte());   // Q6 (20261113432720) : rechte.js lit read_from["rechte.je_konto"] par la même carte (AUS sans elle) — en bas, les lignes du haut sont citées par numéro
