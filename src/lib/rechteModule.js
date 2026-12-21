// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — « MODULE JE PROFIL » : une vue
//  modulaire sur role_permissions, PAS une seconde source.
//
//  Inhaber (via coordination) : « je Modul mit Modus: Lesen, Schreiben oder
//  Lesen + Schreiben (plus kein Zugriff) ». Abbildung bestätigt (27.10.2026) :
//    Lesen     = ansicht.<vue> + les droits que la vue lit (sauf KOPPLUNG_NIE)
//    Schreiben = les domaines d'écriture du module (schreiben.<bereich>)
//    Kein      = le menu part, l'écriture part ; un droit lu ne part que si
//                AUCUN autre module visible du profil n'en a besoin ;
//                un domaine d'écriture ne part que si aucun autre module en
//                écriture ne le partage (sinon : hinweis, il reste).
//  Le mode se LIT dans la table ; il s'écrit par `rechte_setzen` (Journal,
//  Administrator seul, dernier rôle, auto-verrouillage : tout le serveur).
// ============================================================
import { MODUL_KARTE, KOPPLUNG_NIE_LISTE } from "./rechteModulKarte.js";
import { ANSICHT_LABEL, rechteKatalog } from "./rechteKatalog.js";
import { rechteTabelle } from "./rechteSpeicher.js";
import { rollenMitRecht, katalogZusammen } from "./rechte.js";

export const MODI = Object.freeze(["kein", "lesen", "schreiben", "beides"]);

// FAUTE-A2-droits-06 (13.11.2026) — « KEIN » POUR TOUS LES MODULES D'UN DOMAINE PARTAGÉ.
// Un domaine d'écriture partagé (koordination ×4, fuhrpark ×11 …) ne partait jamais : chaque module
// voyait l'autre encore en écriture, même quand l'Administrator les passait TOUS à « Kein » / « Lesen »
// dans la même Vorschau. C'est un RETRAIT de droit → interrupteur AUS (règle permanente) :
//   app_config.read_from["rechte:modul_kein_gemeinsam"] = "an" → EIN : un module choisi sans
//   écriture dans la même Vorschau ne « partage » plus le domaine ; le dernier le retire.
//   absent / autre valeur → AUS (Standard, Prod) : comme avant, mot pour mot.
// Le lecteur de la carte est l'écran (ModuleJeProfil.jsx) ; ce module n'importe pas backendFlag.
// Fiche : docs/schalter/rechte-modul-kein-gemeinsam.md. Banc : src/__tests__/m2-a2-droits/a2-droits-06-kein-gemeinsam.test.js.
export const MODUL_KEIN_GEMEINSAM_SCHALTER = "rechte:modul_kein_gemeinsam";
export const MODUS_LABEL = Object.freeze({ kein: "Kein Zugriff", lesen: "Lesen", schreiben: "Schreiben", beides: "Lesen + Schreiben" });

const gruppeVon = (v) => (ANSICHT_LABEL[v] && ANSICHT_LABEL[v][1]) || "Weitere";
const labelVon = (v) => (ANSICHT_LABEL[v] && ANSICHT_LABEL[v][0]) || v;
const lesbar = (m) => m.liest.filter((p) => !KOPPLUNG_NIE_LISTE.includes(p));

/** Les modules, dans l'ordre de la carte, avec ce que chaque mode touche. */
export function modulListe() {
  return Object.entries(MODUL_KARTE).map(([ansicht, m]) => ({
    ansicht, label: labelVon(ansicht), gruppe: gruppeVon(ansicht),
    liest: lesbar(m), maskiert: m.liest.filter((p) => KOPPLUNG_NIE_LISTE.includes(p)),
    schreibt: m.schreibt.map((b) => "schreiben." + b),
    modi: m.schreibt.length ? MODI : ["kein", "lesen"],
  }));
}

/** Les droits qu'un profil ne peut PAS perdre (catalogue `unentziehbar` ;
 *  la Geschäftsführung garde chaque domaine d'écriture — règle historique de la
 *  matrice, le serveur la tient aussi).
 *  08.11.2026 · B.k5 (A x6bc point 8, B : « le serveur fait foi partout ») : le
 *  catalogue du SERVEUR (rechte_katalog.unentziehbar) recouvre celui du code, comme
 *  dans RechteMatrix (katalogZusammen). Sans lecture du serveur : le code, comme avant. */
let SERVER_KATALOG = [];
export function unentziehbarVomServer(zeilen) {
  SERVER_KATALOG = Array.isArray(zeilen) ? zeilen.filter((z) => z && typeof z.recht === "string") : [];
}
const fest = (drole) => new Set(katalogZusammen(SERVER_KATALOG, rechteKatalog())
  .filter((e) => (e.unentziehbar || []).includes(drole)).map((e) => e.recht));

/** Les modes possibles d'un module POUR CE PROFIL : sans écriture, Kein/Lesen ;
 *  écriture fixée (GF), Schreiben/Lesen + Schreiben. */
// R34 · B1 (test d'écran 03.11 : fuhrpark se connectait sur un menu vide) —
// « Mein Konto » ne lit aucun droit et reste au menu de tout profil qui se
// connecte (roles.js, ansichtenLive). La matrice ne propose donc pas de le
// retirer : l'écran et le serveur disent le même mode, « Lesen », fixe.
export const FESTE_ANSICHTEN = Object.freeze(["konto"]);
export function modiFuer(drole, m) {
  if (FESTE_ANSICHTEN.includes(m.ansicht)) return ["lesen"];
  if (!m.schreibt.length) return ["kein", "lesen"];
  const f = fest(drole);
  return m.schreibt.every((r) => f.has(r)) ? ["schreiben", "beides"] : MODI;
}

const schreibModus = (m, hat) => m.schreibt.length > 0 && m.schreibt.every((r) => hat.has(r));

/** Le mode d'un module pour un ensemble de droits (Set des permissions du rôle). */
export function modusVon(ansicht, hat) {
  const m = modulListe().find((x) => x.ansicht === ansicht);
  if (!m) return "kein";
  const l = hat.has("ansicht." + ansicht), s = schreibModus(m, hat);
  return l && s ? "beides" : l ? "lesen" : s ? "schreiben" : "kein";
}

/** Les lignes que pose le passage d'un module à `ziel`, pour ce profil.
 *  `hat` : Set des permissions actuelles du rôle (il n'est pas modifié).
 *  Rend { aenderungen: [{drole, recht, an}], hinweise: [texte], danach: Set }. */
export function modulAenderungen(drole, ansicht, ziel, hat, ohneSchreiben = null) {   // A2-droits-06 : `ohneSchreiben` (Set de vues, EIN seulement) = modules choisis sans écriture dans la même Vorschau
  if (drole === "master") throw new Error("Der Administrator hat jedes Modul — nicht abwählbar.");
  const alle = modulListe();
  const m = alle.find((x) => x.ansicht === ansicht);
  if (!m) throw new Error("Unbekanntes Modul: " + ansicht);
  if (!m.modi.includes(ziel)) throw new Error(`„${labelVon(ansicht)}“ hat nichts zu schreiben — nur „Kein Zugriff“ oder „Lesen“.`);
  if (FESTE_ANSICHTEN.includes(ansicht) && ziel !== "lesen") throw new Error(`„${labelVon(ansicht)}“ bleibt für jedes Profil mit Anmeldung — fest (nicht entziehbar).`);
  if (!modiFuer(drole, m).includes(ziel)) throw new Error(`„${labelVon(ansicht)}“: Schreiben ist für dieses Profil fest (nicht entziehbar).`);
  const f = fest(drole);
  const neu = new Set(hat), aenderungen = [], hinweise = [];
  const an = (recht) => { if (!neu.has(recht)) { neu.add(recht); aenderungen.push({ drole, recht, an: true }); } };
  const ab = (recht) => {
    if (!neu.has(recht)) return;
    if (f.has(recht)) { hinweise.push(`${recht} bleibt — für dieses Profil nicht entziehbar`); return; }
    neu.delete(recht); aenderungen.push({ drole, recht, an: false });
  };
  const lesen = ziel === "lesen" || ziel === "beides";
  const schreiben = ziel === "schreiben" || ziel === "beides";
  const andere = alle.filter((x) => x.ansicht !== ansicht);

  if (lesen) { an("ansicht." + ansicht); m.liest.forEach(an); }
  else {
    ab("ansicht." + ansicht);
    for (const p of m.liest) {
      const brauchen = andere.filter((x) => neu.has("ansicht." + x.ansicht) && x.liest.includes(p));
      if (!brauchen.length) ab(p);
      else if (neu.has(p)) hinweise.push(`${p} bleibt — gebraucht von ${brauchen.map((x) => x.label).join(", ")}`);
    }
  }
  if (schreiben) {
    m.schreibt.forEach(an);
    const mit = andere.filter((x) => x.schreibt.length && x.schreibt.every((r) => neu.has(r)) && !schreibModus(x, hat));
    if (mit.length) hinweise.push(`Schreiben gilt gemeinsam auch für ${mit.map((x) => x.label).join(", ")} (gleiche Schreib-Bereiche)`);
  }
  else {
    for (const b of m.schreibt) {
      const teilen = andere.filter((x) => x.schreibt.includes(b) && schreibModus(x, hat) && !(ohneSchreiben && ohneSchreiben.has(x.ansicht)));
      if (!teilen.length) ab(b);
      else if (neu.has(b)) hinweise.push(`${b} bleibt — auch Schreiben in ${teilen.map((x) => x.label).join(", ")}`);
    }
  }
  if (m.maskiert.length && lesen)
    hinweise.push(`${m.maskiert.join(", ")}: wird über „Lesen“ nie mitgegeben (eigener Schalter in „Alle Rechte“) — die Ansicht öffnet maskiert`);
  return { aenderungen, hinweise, danach: neu };
}

// K4-RECHTE-SCHIRM · 30.10.2026 : venus de ModuleJeProfil.jsx (un fichier de composant n'exporte que le composant).
/** Les droits du rôle, lus dans la table vivante (Set de permissions).
 *  K4-RECHTE-SCHIRM · 30.10.2026 (Koordinator #43, Punkt 6) : AUSSI les droits
 *  que seul le serveur connaît (`plan.select`, `kraftstoff.select` …) — ceux
 *  que « Lesen » pose et que « Kein » retire. Lus seulement dans le catalogue
 *  du code, ils manquaient : la Vorschau annonçait « dazu » pour un droit déjà
 *  là, et « Kein Zugriff » laissait le droit lu au serveur (RLS). */
export function rechteVonRolle(drole) {
  const s = new Set();
  for (const e of rechteKatalog()) if (rollenMitRecht(e.recht).includes(drole)) s.add(e.recht);
  const tabelle = rechteTabelle();
  if (tabelle) for (const [recht, rollen] of tabelle) if (rollen.has(drole)) s.add(recht);
  return s;
}

/** La Vorschau : les choix en attente appliqués l'un après l'autre. */
export function vorschauBerechnen(drole, wahl, hat, { keinGemeinsam = false } = {}) {   // A2-droits-06 : `keinGemeinsam` = l'interrupteur, lu par l'écran (AUS par défaut)
  let stand = new Set(hat); const aenderungen = [], hinweise = [];
  const ohneSchreiben = keinGemeinsam === true ? new Set(Object.entries(wahl || {}).filter(([, z]) => z === "kein" || z === "lesen").map(([v]) => v)) : null;
  for (const [ansicht, ziel] of Object.entries(wahl)) {
    if (modusVon(ansicht, stand) === ziel) continue;
    const r = modulAenderungen(drole, ansicht, ziel, stand, ohneSchreiben);
    aenderungen.push(...r.aenderungen); hinweise.push(...r.hinweise); stand = r.danach;
  }
  const vorher = new Set(hat), netto = [...new Map(aenderungen.map((a) => [a.recht, a])).values()].filter((a) => a.an !== vorher.has(a.recht)); return { aenderungen: netto, hinweise, danach: stand };   // audit 11.11 (L2) : un droit qui finit comme avant n'apparaît pas (jamais « weg » ET « dazu »)
}
