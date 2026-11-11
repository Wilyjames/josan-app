// ============================================================
//  11.11.2026 · MOD-UNTERKUNFT-1111 — LES PETITES RÈGLES DES ÉCRANS.
//
//  L'audit du domaine a trouvé, dans les composants, une dizaine de décisions
//  écrites À MÊME LE JSX : quelle décision appartient à quelle carte, quelle
//  clef porte quel envoi, sur quelles échéances un versement se pose. Écrites
//  là, elles ne se mesurent pas — un banc ne peut que relire leur source.
//
//  Elles vivent ici, PURES : l'écran les appelle, le banc aussi
//  (`__tests__/mod1111-schirm-regeln.test.js`). Aucune lecture, aucune
//  écriture, aucun réseau, aucune donnée personnelle.
// ============================================================
import { clean } from "../../lib/format.js";
import { zahlungVorgabe } from "./logic.js";

const R2 = (n) => Math.round((+n || 0) * 100) / 100;
const tag10 = (x) => clean(x).slice(0, 10);

/** LA DÉCISION VIVANTE D'UNE CARTE. Un dossier de l'écran couvre un homme et
 *  un chantier sur TOUTE la période affichée ; son `tageInFolge.von` n'est que
 *  le premier jour de son plus long bloc. Une décision posée depuis le Kasten
 *  d'une AUTRE semaine du même dossier (`bedarfDossierVomPlan`, `von` = le
 *  début de CE bloc-là) ne se retrouvait donc pas : la carte se montrait non
 *  décidée, et une seconde décision vivante pouvait se poser à côté.
 *  Elle appartient à la carte dès que son début tombe dans l'un des blocs du
 *  dossier ; sans blocs (dossier ancien, candidat saisi à la main), la règle
 *  d'avant : le même premier jour. */
export function festgehaltenFuer(entscheidungen, d) {
  if (!Array.isArray(entscheidungen) || !d) return null;
  const folge = d.tageInFolge || {};
  const bloecke = Array.isArray(folge.bloecke) ? folge.bloecke.filter((b) => b && b.von) : [];
  const imDossier = (von) => von === clean(folge.von)
    || bloecke.some((b) => b.von <= von && von <= (b.bis || b.von));
  const eigene = entscheidungen.filter((e) => e && !e.zurueckgenommen
    && clean(e.baustelle).toLowerCase() === clean(d.baustelle).toLowerCase()
    && clean(e.mitarbeiterName).toLowerCase() === clean(d.mitarbeiterName).toLowerCase()
    && imDossier(tag10(e.von)));
  // Le même premier jour d'abord (la règle d'avant, inchangée quand elle trouve).
  return eigene.find((e) => tag10(e.von) === clean(folge.von)) || eigene[0] || null;
}

/** La mobilité d'un dossier, dans le mot que la décision garde : « fahrer »,
 *  « mitfahrer », ou `null` quand les covoiturages n'ont pas été lus — un
 *  inconnu ne s'enregistre pas comme « il conduit ». */
export function mobilitaetVon(fgRolle) {
  if (!fgRolle || !fgRolle.gemessen) return null;
  return fgRolle.nurMitfahrer ? "mitfahrer" : "fahrer";
}

/** Ce que la réévaluation doit retrouver sur le dossier de l'écran. Sans ces
 *  deux champs, `neubewertung` lisait `undefined` : toute décision de NUIT
 *  venue du plan s'affichait « Schichtzeiten geändert · Nacht → Tag » alors
 *  que rien n'avait bougé, et la mobilité restait à jamais « nicht gelesen ». */
export function fallMerkmale(f) {
  return { nachtSchicht: !!f && f.nachtSchicht === true, fgRolle: (f && f.fgRolle) || null };
}

/** LA SIGNATURE D'UN TOUR DU VEILLEUR — ce que le tour a DÉCIDÉ (jamais
 *  l'heure), et désormais aussi CE QUI SONNE : la liste des candidats
 *  automatiques encore ouverts. Sans elle, un candidat écarté À LA MAIN ne
 *  changeait rien à la signature (rien à inscrire, rien à retirer, même
 *  compte rendu) : le tour s'arrêtait avant le balayage, et la cloche
 *  « Unterkunft prüfen » survivait à son candidat jusqu'au rechargement. */
export function waechterSignatur(lauf, kandidaten, schluessel) {
  const l = lauf || {};
  return [
    (l.anlegen || []).map((a) => schluessel(a)).sort().join(";"),
    (l.entfernen || []).map((e) => e.id).sort().join(";"),
    (l.bericht || []).map((b) => `${b.grund}:${b.anzahl}`).join(";"),
    offeneSignatur(kandidaten, schluessel),
  ].join("#");
}

/** La part « ce qui sonne » de la signature : les candidats automatiques
 *  encore ouverts, par leur clé, triés. C'est elle que le veilleur ajoute. */
export function offeneSignatur(kandidaten, schluessel) {
  return (kandidaten || []).filter((k) => k && !k.entfernt && String(k.quelle || "") === "automatisch")
    .map((k) => schluessel(k)).sort().join(";");
}

/** LA SÉLECTION QUI PART. Les cases cochées survivent au changement de
 *  semaine (les ids ne portent pas la KW) : un homme coché « offen » en KW 46
 *  et déjà « versorgt » en KW 47 n'a plus de case, mais restait dans le lot —
 *  le bouton disait « 2 zuweisen » et lui posait un second séjour. Seuls les
 *  cochés ENCORE ouverts partent. */
export function auswahlOffen(eintraege, gewaehlt, offenStatus) {
  return (eintraege || []).filter((p) => p && gewaehlt && gewaehlt.has(p.id)
    && (offenStatus || []).includes(p.status));
}

/** UN GESTE, UNE FOIS. Tant que l'acte `k` court, un second appui ne fait
 *  rien (rend `undefined`) : la porte lit puis écrit, deux appels partis
 *  avant la première réponse passaient tous deux son contrôle de doublon. */
export async function einmal(ref, k, tat) {
  const laeuft = ref.current || (ref.current = {});
  if (laeuft[k]) return undefined;
  laeuft[k] = true;
  try { return await tat(); } finally { delete laeuft[k]; }
}

/** LA CLEF D'UN ENVOI EST LIÉE À SON CONTENU (cinquième exigence L09, déjà
 *  écrite pour la Hauskarte). Gardée après un échec, elle rend le geste
 *  repris idempotent ; mais si l'homme CORRIGE le formulaire avant de
 *  recliquer, c'est un autre acte — avec l'ancienne clef, la porte rendait
 *  la première pièce (650 €) sous un toast « angelegt ✓ », et la correction
 *  (700 €) était avalée. Même contenu : même clef. Contenu changé : clef neuve. */
export function rufFuerInhalt(ref, praefix, inhalt) {
  const s = JSON.stringify(inhalt === undefined ? null : inhalt);
  const c = ref.current;
  if (c && typeof c === "object" && c.inhalt === s) return c.ruf;
  const ruf = praefix + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36);
  ref.current = { inhalt: s, ruf };
  return ruf;
}

/** UN VERSEMENT DU MOIS, SUR LES ÉCHÉANCES DU MOIS. Deux baux sur le même
 *  mois font deux échéances (décision Q2 du 04.11) ; la boîte de la carte
 *  propose le reste du MOIS (196 €) mais écrivait tout sur la PREMIÈRE :
 *  celle-ci « Bezahlt » avec 98 € de trop, l'autre « Überfällig » de 98 €.
 *  On remplit les échéances ouvertes dans l'ordre, chacune jusqu'à son
 *  reste ; un surplus va sur la dernière (le trop-perçu reste lisible).
 *  Rend [{ id, betrag }] — vide quand aucune échéance ne tient le mois (la
 *  porte legacy reste alors la seule voie). Les parts se calculent UNE fois
 *  par geste (l'écran les garde avec sa clef) : un geste repris après une
 *  panne rejoue les mêmes parts, il ne les recalcule pas sur un état à demi écrit. */
export function zahlungVerteilen(zahlungen, unterkunftId, monat, betrag) {
  const eigene = (zahlungen || []).filter((z) => z && z.unterkunftId === unterkunftId && z.monat === monat);
  let rest = R2(betrag);
  if (!eigene.length) return [];
  if (!(rest > 0)) return [{ id: eigene[0].id, betrag: +betrag }];   // un montant nul ou illisible : la porte le refuse et le dit
  const teile = [];
  for (const z of eigene) {
    const offen = R2(zahlungVorgabe(z));
    if (!(offen > 0) || !(rest > 0)) continue;
    const b = Math.min(rest, offen);
    teile.push({ id: z.id, betrag: R2(b) });
    rest = R2(rest - b);
  }
  if (rest > 0) {
    const ziel = teile.length ? teile[teile.length - 1] : null;
    if (ziel) ziel.betrag = R2(ziel.betrag + rest);
    else teile.push({ id: eigene[eigene.length - 1].id, betrag: rest });
  }
  return teile;
}

/** Le champ de la fiche s'appelle « Kontakt (Tel./E-Mail) » : ce n'est un
 *  numéro que s'il en a la forme. `""` sinon — un `tel:` posé sur une adresse
 *  de courriel ou sur « Frau … 0621 … » compose n'importe quoi. */
export function telefonLink(kontakt) {
  const t = clean(kontakt);
  if (!/^\+?[\d\s/().-]{5,}$/.test(t)) return "";
  const nummer = t.replace(/[^\d+]/g, "");
  return nummer.replace(/\D/g, "").length >= 5 ? "tel:" + nummer : "";
}

/** Un nombre allemand porte une virgule : « 72,5 », jamais « 72.5 ». */
export const zahlDe = (n) => (n == null || n === "" ? "" : String(n).replace(".", ","));

/** LE COÛT QUE LA CARTE MONTRE EST CELUI QUI PART. Pour un homme déjà logé
 *  (`stand: "vorhanden"`), le dossier ne porte pas de côté « Unterkunft » :
 *  la carte calculait bien l'offre saisie (240 €) et activait le bouton, mais
 *  l'envoi lisait le dossier — `null` — et la porte refusait « Die Kosten des
 *  Angebots sind Pflicht. » sous un coût affiché. Impasse. */
export function unterkunftSeite(d, rechne) {
  const u = d && d.unterkunft;
  return u && u.betrag != null ? u : rechne();
}

/** Les sources du veilleur, dans les mots de l'écran — pas « unterkuenfte »
 *  ni « tank-anfragen ». Une clé inconnue reste lisible telle quelle. */
export const QUELLE_TEXT = Object.freeze({ plan: "Plan", mitarbeiter: "Mitarbeiter",
  "baustellen-adressen": "Baustellen-Adressen", unterkuenfte: "Unterkünfte",
  "tank-anfragen": "Tank-Anfragen", regeln: "Regeln", "distanz-matrix": "Entfernungen" });
export function quellenText(fehlt, tt = (x) => x) {
  return (fehlt || []).map((k) => tt(QUELLE_TEXT[k] || k)).join(", ");
}

/** LA LIGNE DU DERNIER TOUR. Lu en entier : le compte. Rien de lu : les
 *  sources qui manquent. Et le cas du milieu, qui se taisait : lu EN PARTIE —
 *  le tour compte ses cas mais ne retire rien (S199-2) ; l'écran disait
 *  « 0 entfernt » sans dire pourquoi. */
export function laufZeile(lauf, tt = (x) => x) {
  const l = lauf || {};
  if (!l.gelesen) return `${tt("nicht gelesen")}: ${quellenText(l.fehlt, tt)}`;
  const zahl = `${l.faelle} ${tt("Fälle geprüft")} · ${l.angelegt} ${tt("neu")} · ${l.entfernt} ${tt("entfernt")}`;
  return (l.fehlt || []).length
    ? `${zahl} · ${tt("unvollständig gelesen")}: ${quellenText(l.fehlt, tt)} — ${tt("nichts wird entfernt")}`
    : zahl;
}

/** LE CAS, VU DEPUIS LA DÉCISION. Quand la carte retrouve une décision posée
 *  sur un AUTRE bloc du dossier que le plus long, la réévaluation doit comparer
 *  ses dates à CE bloc — sinon elle dirait « Zeitraum geändert » pour un plan
 *  qui n'a pas bougé. Le dossier n'est pas modifié : on rend une vue. */
export function fallFuerEntscheidung(d, e) {
  const folge = (d && d.tageInFolge) || {};
  const von = tag10(e && e.von);
  if (!von || von === clean(folge.von)) return d;
  const block = (Array.isArray(folge.bloecke) ? folge.bloecke : [])
    .find((b) => b && b.von && b.von <= von && von <= (b.bis || b.von));
  if (!block) return d;
  const laenge = Math.round((new Date((block.bis || block.von) + "T12:00:00") - new Date(block.von + "T12:00:00")) / 86400000) + 1;
  return { ...d, tageInFolge: { ...folge, von: block.von, bis: block.bis || block.von, laenge } };
}

/** REV-1111 — LA RÉPARTITION RETENUE APPARTIENT AU GESTE ENTIER : clef d'envoi,
 *  maison, mois ET montant. Retenue par la seule clef, un montant corrigé après
 *  un échec (900 → 950) repartait avec l'ancienne répartition (900 encaissés).
 *  Le même geste rejoué à l'identique garde, lui, la même répartition (et les
 *  mêmes sous-clefs `ruf:id`) : pas de second versement. Rend { cache, teile }. */
export function zahlungTeileFuer(cache, ruf, zahlungen, unterkunftId, monat, betrag) {
  const sig = `${ruf}|${unterkunftId}|${monat}|${R2(betrag)}`;
  const c = cache && cache.sig === sig ? cache : { sig, ruf, teile: zahlungVerteilen(zahlungen, unterkunftId, monat, betrag) };
  return { cache: c, teile: c.teile };
}
