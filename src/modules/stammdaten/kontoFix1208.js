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
//   · B3/G5 — un compte Disposition qui porte la même e-mail qu'une fiche
//     (double casquette) n'apparaissait pas : « Einladen » → 409. Il se
//     rattache par e-mail, état « Dispo-Konto », et peut être relié à la fiche
//     (kontoUmhaengen, autorisé pour role=disposition côté serveur).
//  B2 est un défaut (impasse) : sans clé. B3/G5 renverse la règle L16 A.2
//  (« un compte Dispo ne s'attache pas à un employé », banc l16-a2) : sous la clé.
//
//  CLÉ `verwaltung:konto_fix_1208` (AUS par défaut) — B3/G5 et les AVERTISSEMENTS neufs :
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
 *  sans clé) ; sous la clé, un compte Disposition sans fiche (B3/G5 — la règle L16
 *  A.2 « un compte Dispo ne s'attache pas à un employé » reste la règle AUS).
 *  `mitarbeiter` : les fiches, ou déjà leur `lebendeIds`. */
export function kontoFixPerMail(p, m, mitarbeiter) {
  if (!p || !m || !mailGleich(p.email, m.email)) return false;
  const pid = txt(p.mitarbeiter_id);
  const lebend = mitarbeiter instanceof Set ? mitarbeiter : lebendeIds(mitarbeiter);
  if (p.role === "mitarbeiter") return !!pid && !lebend.has(pid);
  return p.role === "disposition" && !pid && kontoFixAn();
}

/** Le compte tient-il à une fiche SUPPRIMÉE (rattaché ici par e-mail) ? */
export const kontoVerwaist = (a, m, lebend) => !!(a && a.role === "mitarbeiter" && txt(a.mitarbeiter_id)
  && txt(a.mitarbeiter_id) !== txt(m && m.id) && !lebend.has(txt(a.mitarbeiter_id)));

/** Compte Disposition rattaché à la fiche (par id ou par e-mail). */
export const dispoKonto = (a) => !!(a && a.role === "disposition");
/** Le compte Disposition n'est pas encore relié à CETTE fiche (seulement par e-mail). */
export const dispoNurPerMail = (a, m) => dispoKonto(a) && txt(a.mitarbeiter_id) !== txt(m && m.id);

/** G11 : compte Mitarbeiter (ou Dispo relié) sans lien serveur. */
export const nichtVerknuepft = (a) => !!(a && (a.role === "mitarbeiter" || txt(a.mitarbeiter_id)) && !txt(a.mitarbeiter_uuid));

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
