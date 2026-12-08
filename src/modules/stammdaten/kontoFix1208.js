// ============================================================
//  M3 · konto-fix 1208 — LE RACCORD FICHE ↔ COMPTE À L'ÉCRAN DES STAMMDATEN.
//
//  Le client relie un compte à sa fiche par `mitarbeiter_id`, sinon par e-mail
//  (eigeneAkte, lib/profil-laden.js). L'écran (`accOf`) ne regardait l'e-mail
//  que pour un compte Mitarbeiter SANS id. Deux impasses en sortaient :
//   · B2 — Wiedereintritt : le compte d'un sorti garde l'id de sa fiche
//     supprimée ; la fiche neuve (même e-mail) ne le voyait pas et proposait
//     « Einladen » → 409 konto_besteht, sans chemin de retour. Un compte dont
//     l'id ne désigne AUCUNE fiche vivante se rattache désormais par e-mail,
//     marqué `verwaist` : l'écran propose de l'umhängen ICI et de le réactiver.
//  B2 est un défaut (impasse) : sans clé. Un compte Disposition ne se rattache
//  JAMAIS à une fiche (règle L16 A.2, banc l16-a2) : le « Verknüpfen » Dispo
//  (B3/G5) n'est PAS livré (arbitrage M3 du 08.12).
//
//  CLÉ `verwaltung:konto_fix_1208` (livrée AN, la clé reste le retour arrière) — les AVERTISSEMENTS neufs :
//   · G11 « ⚠ nicht verknüpft » : compte Mitarbeiter sans mitarbeiter_uuid ;
//   · G7  changer l'e-mail d'une fiche dont le compte n'y tient QUE par l'e-mail ;
//   · C7  l'e-mail saisie est déjà celle d'une autre fiche ;
//   · C6  le texte d'aide sous le tableau (« strikt an diesen Namen gebunden »
//         était faux : le compte tient à la FICHE, pas au nom).
//  Fiche : docs/schalter/verwaltung-konto-fix-1208.md
//  Banc : src/__tests__/m3-konto-fix-1208/konto-fix-schirm.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { mailGleich } from "../verwaltung/einladung.js";

export const KONTO_FIX_1208 = "verwaltung:konto_fix_1208";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function kontoFixAn() { try { return schalterAn(KONTO_FIX_1208) === true; } catch { return false; } }

const txt = (v) => String(v == null ? "" : v).trim();

/** Les ids des fiches vivantes (celles que l'écran tient). */
export const lebendeIds = (mitarbeiter) => new Set((Array.isArray(mitarbeiter) ? mitarbeiter : []).map((x) => txt(x && x.id)).filter(Boolean));

/** Le rattachement PAR E-MAIL qui s'ajoute à celui d'hier (`accOf`, compte Mitarbeiter
 *  sans id) : un compte Mitarbeiter dont l'id ne désigne aucune fiche vivante (B2,
 *  sans clé). Jamais un compte Disposition (L16 A.2).
 *  `mitarbeiter` : les fiches, ou déjà leur `lebendeIds`. */
export function kontoFixPerMail(p, m, mitarbeiter) {
  if (!p || !m || !mailGleich(p.email, m.email)) return false;
  const pid = txt(p.mitarbeiter_id);
  const lebend = mitarbeiter instanceof Set ? mitarbeiter : lebendeIds(mitarbeiter);
  return p.role === "mitarbeiter" && !!pid && !lebend.has(pid);
}

/** Le compte tient-il à une fiche SUPPRIMÉE (rattaché ici par e-mail) ? */
export const kontoVerwaist = (a, m, lebend) => !!(a && a.role === "mitarbeiter" && txt(a.mitarbeiter_id)
  && txt(a.mitarbeiter_id) !== txt(m && m.id) && !lebend.has(txt(a.mitarbeiter_id)));

/** G11 : compte Mitarbeiter sans lien serveur (un compte Dispo n'en porte jamais : L16 A.2). */
export const nichtVerknuepft = (a) => !!(a && a.role === "mitarbeiter" && !txt(a.mitarbeiter_uuid));

/** G7 + C7 : les avertissements avant d'enregistrer une nouvelle e-mail.
 *  `[]` = rien à dire. */
export function emailWarnungen({ m, neu, konto: a, mitarbeiter }) {
  const aus = [];
  if (!m || mailGleich(neu, m.email)) return aus;
  if (a && txt(a.mitarbeiter_id) !== txt(m.id))
    aus.push(`Das Konto ${txt(a.email)} hängt nur über die E-Mail an dieser Personalakte. Nach der Änderung findet es die Akte nicht mehr — vorher „Umhängen“ (verknüpfen) verwenden.`);
  const andere = txt(neu) ? (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((x) => x && txt(x.id) !== txt(m.id) && mailGleich(x.email, neu)) : null;
  if (andere) aus.push(`Diese E-Mail steht schon bei ${txt(andere.name) || "einer anderen Personalakte"} — ein Konto gehört zu genau einer Personalakte.`);
  return aus;
}
