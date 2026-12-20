// ============================================================
//  PROJEKTIERUNG · LES ERINNERUNGEN DU MODULE (calcul pur)
//
//  Ordre du propriétaire, 16.11.2026 : « le raccord avec le reste de l'app
//  doit être optimisé ». Ce que le module sait et que personne n'apprenait
//  sans ouvrir son écran :
//
//    fehlt       une Schicht des prochains jours cite un Sicherungsplan qui
//                n'a aucun dossier de Projektierung ;
//    entwurf     une Schicht des prochains jours cite un plan dont le dossier
//                n'est pas encore donné au contrôle ;
//    pruefung    un dossier « zur Prüfung » attend son Planprüfer ;
//    ablauf      le plan sort de validité dans les prochains jours, et des
//                Schichten le citent encore après ;
//    ausserhalb  une Schicht à venir tombe hors de la validité du plan.
//
//  LA FORME EST CELLE DES SENTINELLES DE LA MAISON (projekte/lvLose.js,
//  `lvAlarme`) : la fonction rend `{ meldungen, soll }` — les charges de la
//  cloche (`notificationsRepository.sendeAlle`) et les identifiants qui ont
//  encore lieu d'être (`raeumeAuf`). Identifiants calculés : la même
//  Erinnerung rejouée remplace la sienne, elle ne s'empile pas.
//
//  LES DESTINATAIRES sont les profils qui écrivent le Wochenplan
//  (`projektierungDarf`, schalter.js) : ce sont eux qui voient le module. La
//  cloche de la maison s'adresse à un PROFIL (`dispo:<profil>`), pas à une
//  personne : le Planer d'un dossier reçoit donc aussi l'Erinnerung du
//  contrôle, et le texte dit que la Planprüfung revient à une deuxième
//  personne (Vordruck 132.0118V10).
//
//  LA CIBLE DU CLIC est le Kasten du Wochenplan (`{ view: "plan", weekTag,
//  bi }`), d'où la puce de la Schicht mène au dossier. La vue du module
//  n'est dans la matrice d'aucun profil (schalter.js) : `sicheresZiel`
//  (notifications/logic.js) replierait un clic vers elle sur un autre écran.
//  `ziel.nummer` et `ziel.dossierId` voyagent pour le jour où la cloche
//  saura sauter (sprung.js, `sprungAusMeldung`).
//
//  LES DEUX DÉLAIS (7 jours) sont des valeurs de ce module, réglables par
//  l'appelant ; aucune règle officielle ne les fixe. Ils sont à confirmer
//  par le propriétaire.
//
//  CE QUI NE SE DÉCIDE PAS SE DIT : un dossier dont la validité n'a pas été
//  lue ne donne ni « ablauf » ni « ausserhalb », et ressort dans `hinweise`.
//
//  Banc : src/modules/projektierung/__tests__/meldungen.test.js
// ============================================================
import { offeneSipla, schichtenZumPlan } from "./wochenplan.js";
import { dossierZurNummer } from "./verbindung.js";
import { berlinTag } from "../../lib/dates.js";

export const MELDUNG_TYP = "projektierung_erinnerung";
export const MELDUNG_PRAEFIX = "projektierung:";
export const MELDUNG_ART = Object.freeze({
  FEHLT: "fehlt", ENTWURF: "entwurf", PRUEFUNG: "pruefung", ABLAUF: "ablauf", AUSSERHALB: "ausserhalb",
});
/** Une Schicht « approche » à partir de ce nombre de jours (valeur du module, à confirmer). */
export const VORLAUF_TAGE = 7;
/** Un plan « expire bientôt » à partir de ce nombre de jours (valeur du module, à confirmer). */
export const ABLAUF_TAGE = 7;
/** L'Administrator lit toutes les adresses de la Disposition
 *  (notifications/logic.js, `SIEHT_ALLE_DISPO`, n°59) : lui adresser en plus
 *  la sienne lui ferait lire chaque Erinnerung une fois de trop. */
export const LIEST_ALLE = "master";

const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
const istTag = (v) => typeof v === "string" && ISO_TAG.test(v);
const gross = (v) => String(v || "").toUpperCase();

/** Un jour ISO avancé de `n` jours. L'arithmétique se fait en UTC : seule la date est en jeu. */
export function tagPlus(isoTag, n) {
  const m = ISO_TAG.exec(String(isoTag || ""));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + Number(n || 0)));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

/** « 2026-03-09 » → « 09.03.2026 » (le texte d'une cloche est allemand). */
export const tagDe = (isoTag) => { const m = ISO_TAG.exec(String(isoTag || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

/**
 * Les adresses de cloche des profils qui écrivent le Wochenplan.
 * @param {string[]} profile  tous les profils de la Disposition
 * @param {(profil: string) => boolean} darf  `projektierungDarf`
 */
export function meldungEmpfaenger(profile, darf) {
  const erlaubt = (Array.isArray(profile) ? profile : []).filter((p) => typeof p === "string" && p && darf(p) === true);
  const ohne = erlaubt.filter((p) => p !== LIEST_ALLE);
  return (ohne.length ? ohne : erlaubt).map((p) => `dispo:${p}`);
}

/** VAGUE 3 · F3 (C19) : l'adresse du compte nommé pour la Planprüfung (`pruefPerson.konto` de la ligne d'index), ou null. */
export function pruefPersonAdresse(eintrag) {
  const k = eintrag && eintrag.pruefPerson && typeof eintrag.pruefPerson.konto === "string" ? eintrag.pruefPerson.konto.trim().toLowerCase() : "";
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(k) ? `konto:${k}` : null;
}

/** VAGUE 4 · G2 (C19, réserve 2) : les comptes ACTIFS lus dans `dispo_team_konten` (dispoteam/kontenLeser.js), en Set
 *  d'ids minuscules — ou null quand rien de sûr n'est lu (démo, échec, liste vide) : on ne juge alors personne. */
export function aktiveKontenAus(lesung) {
  const k = lesung && Array.isArray(lesung.konten) ? lesung.konten : null;
  if (!k || !k.length) return null;
  return new Set(k.filter((x) => x && x.aktiv === true && typeof x.id === "string").map((x) => x.id.trim().toLowerCase()));
}
/** G2 (C19) : une ligne d'index « zur_pruefung » nomme-t-elle un compte ? (sinon, rien à lire) */
export function pruefPersonGebraucht(eintraege) {
  return (Array.isArray(eintraege) ? eintraege : []).some((e) => e && e.zustand === "zur_pruefung" && !!pruefPersonAdresse(e));
}

const nachTag = (a, b) => String(a.datum).localeCompare(String(b.datum)) || a.wi - b.wi || a.bi - b.bi || a.tag - b.tag;
const plural = (n) => (n === 1 ? "1 Schicht" : `${n} Schichten`);
const ort = (s) => (s && s.baustelle ? ` (${s.baustelle})` : "");

/** La validité d'une ligne d'index, dans la forme que `schichtenZumPlan` attend d'un `kopf`. */
function kopfVon(eintrag) {
  const g = eintrag.geltung && istTag(eintrag.geltung.von) && istTag(eintrag.geltung.bis) ? eintrag.geltung : null;
  return {
    nummer: gross(eintrag.nummer),
    inKraft: g ? { datum: tagDe(g.von) } : null,
    ausserKraft: g ? { datum: tagDe(g.bis) } : null,
  };
}

/**
 * Les Erinnerungen du module.
 * @param {object} p
 * @param {Array} p.weeks              les semaines du Wochenplan (`data.weeks`)
 * @param {Array} p.eintraege          lignes d'index des dossiers, avec `geltung` quand elle est lue
 * @param {string} p.heute             le jour courant, ISO (jour de Berlin)
 * @param {string[]} p.empfaenger      adresses de cloche (`meldungEmpfaenger`)
 * @param {number} [p.vorlaufTage]     une Schicht approche : dans au plus N jours
 * @param {number} [p.ablaufTage]      un plan expire bientôt : dans au plus N jours
 * @param {boolean} [p.pruefPerson]   C19 (clé projektierung:pruefer_person_glocke_1130) : « pruefung » au compte nommé seul
 * @param {Set<string>|null} [p.aktiveKonten]  G2 (C19, réserve 2) : les comptes actifs ; le compte nommé n'y est plus → les profils, comme avant (null : on ne juge pas)
 * @returns {{meldungen: Array, soll: string[], hinweise: Array<{code: string, nummer?: string}>}}
 */
export function projektierungMeldungen({ weeks, eintraege, heute, empfaenger, vorlaufTage = VORLAUF_TAGE, ablaufTage = ABLAUF_TAGE, pruefPerson = false, aktiveKonten = null } = {}) {
  const meldungen = [];
  const soll = [];
  const hinweise = [];
  if (!istTag(heute)) return { meldungen, soll, hinweise: [{ code: "meldung_heute_fehlt" }] };
  const an = (Array.isArray(empfaenger) ? empfaenger : []).filter((a) => typeof a === "string" && a.startsWith("dispo:") && a.length > 6);
  if (!an.length) return { meldungen, soll, hinweise: [{ code: "meldung_ohne_empfaenger" }] };
  const wochen = Array.isArray(weeks) ? weeks : [];
  const zeilen = (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && typeof e.id === "string" && e.nummer);
  const baldBis = tagPlus(heute, vorlaufTage);
  const ablaufBis = tagPlus(heute, ablaufTage);
  const kommt = (s) => istTag(s.datum) && s.datum >= heute;
  const bald = (s) => kommt(s) && s.datum <= baldBis;

  const leg = (art, schluessel, { nummer, dossierId = null, schicht = null, titel, text, adressen = an }) => {
    const woche = schicht ? wochen[schicht.wi] : null;
    const ziel = { view: "plan", ...(woche && woche.tag ? { weekTag: woche.tag, bi: schicht.bi } : {}), nummer, ...(dossierId ? { dossierId } : {}) };
    for (const adresse of adressen) {   // `dispo:<profil>` ou (C19) `konto:<uuid>` : les deux préfixes ont 6 caractères
      const id = `${MELDUNG_PRAEFIX}${art}:${schluessel}:${adresse.slice(6)}`;
      soll.push(id);
      meldungen.push({ id, an: adresse, typ: MELDUNG_TYP, prioritaet: "wichtig", titel, text, ziel });
    }
  };

  // ① Les plans cités et sans dossier : une Schicht approche.
  for (const o of offeneSipla(wochen, zeilen.map((e) => e.nummer))) {
    const nah = o.schichten.filter(bald).sort(nachTag);
    if (!nah.length) continue;
    // La Baustelle de CETTE Schicht (le champ que wochenplan.js lit : `block.addr`).
    const block = ((wochen[nah[0].wi] || {}).blocks || [])[nah[0].bi];
    const erste = { ...nah[0], baustelle: (block && block.addr) || o.baustelle || "" };
    leg(MELDUNG_ART.FEHLT, o.nummer, {
      nummer: o.nummer, schicht: erste,
      titel: `Projektierung fehlt: Sicherungsplan ${o.nummer}`,
      text: `${plural(nah.length)} in den nächsten ${vorlaufTage} Tagen ${nah.length === 1 ? "nennt" : "nennen"} diesen Sicherungsplan, die erste am ${tagDe(erste.datum)}${ort(erste)}. Dazu gibt es noch keine Projektierung.`,
    });
  }

  // ② à ⑤ Les plans qui ont un dossier : le même dossier que la puce montre.
  for (const nummer of [...new Set(zeilen.map((e) => gross(e.nummer)))].sort()) {
    const { eintrag } = dossierZurNummer(zeilen, nummer);
    if (!eintrag) continue;
    const kopf = kopfVon(eintrag);
    const g = eintrag.geltung && kopf.inKraft ? eintrag.geltung : null;
    const kommende = schichtenZumPlan(wochen, kopf).schichten.filter(kommt).sort(nachTag);
    const nah = kommende.filter(bald);

    if (eintrag.zustand === "entwurf" && nah.length) {
      leg(MELDUNG_ART.ENTWURF, eintrag.id, {
        nummer, dossierId: eintrag.id, schicht: nah[0],
        titel: `Projektierung noch im Entwurf: Sicherungsplan ${nummer}`,
        text: `${plural(nah.length)} in den nächsten ${vorlaufTage} Tagen ${nah.length === 1 ? "nennt" : "nennen"} diesen Sicherungsplan, die erste am ${tagDe(nah[0].datum)}${ort(nah[0])}. Das Dossier ist noch nicht zur Planprüfung gegeben.`,
      });
    }

    if (eintrag.zustand === "zur_pruefung") {
      const seit = tagDe(berlinTag(eintrag.geaendert));
      const planer = eintrag.planer && eintrag.planer.name ? ` von ${eintrag.planer.name}` : "";
      const genannt = pruefPerson ? pruefPersonAdresse(eintrag) : null;   // C19 : nommé → lui seul ; sinon les profils
      const person = genannt && aktiveKonten instanceof Set && !aktiveKonten.has(genannt.slice(6)) ? null : genannt;   // G2 (réserve 2) : compte désactivé ou disparu → les profils, comme avant
      leg(MELDUNG_ART.PRUEFUNG, eintrag.id, {
        nummer, dossierId: eintrag.id, schicht: kommende[0] || null, ...(person ? { adressen: [person] } : {}),
        titel: `Projektierung wartet auf die Planprüfung: Sicherungsplan ${nummer}`,
        text: `Zur Planprüfung gegeben${seit ? ` am ${seit}` : ""}${planer}. Die Planprüfung führt eine zweite Person durch.${kommende.length ? ` Nächste Schicht am ${tagDe(kommende[0].datum)}${ort(kommende[0])}.` : ""}`,
      });
    }

    if (!g) {
      if (kommende.length) hinweise.push({ code: "meldung_geltung_unbekannt", nummer });
      continue;
    }
    const aussen = kommende.filter((s) => s.imZeitraum === false);
    const danach = aussen.filter((s) => s.datum > g.bis);
    const laeuftAb = g.bis >= heute && g.bis <= ablaufBis && danach.length > 0;
    if (laeuftAb) {
      leg(MELDUNG_ART.ABLAUF, eintrag.id, {
        nummer, dossierId: eintrag.id, schicht: danach[0],
        titel: `Sicherungsplan ${nummer} tritt am ${tagDe(g.bis)} außer Kraft`,
        text: `${plural(danach.length)} danach ${danach.length === 1 ? "nennt" : "nennen"} diesen Sicherungsplan noch, die erste am ${tagDe(danach[0].datum)}${ort(danach[0])}.`,
      });
    }
    const uebrige = laeuftAb ? aussen.filter((s) => s.datum < g.von) : aussen;
    if (uebrige.length) {
      leg(MELDUNG_ART.AUSSERHALB, eintrag.id, {
        nummer, dossierId: eintrag.id, schicht: uebrige[0],
        titel: `Schicht außerhalb der Gültigkeit: Sicherungsplan ${nummer}`,
        text: `${plural(uebrige.length)} ${uebrige.length === 1 ? "liegt" : "liegen"} außerhalb der Gültigkeit des Sicherungsplans (${tagDe(g.von)} – ${tagDe(g.bis)}), die erste am ${tagDe(uebrige[0].datum)}${ort(uebrige[0])}.`,
      });
    }
  }
  return { meldungen, soll, hinweise };
}
