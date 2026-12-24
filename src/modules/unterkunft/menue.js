// ============================================================
//  CLAUSE 305 — LA SOURCE `unterkunftFehlt`, QUE PERSONNE NE PRODUISAIT.
//
//  Proprietaire, clause 305 : « les menus n'ont pas de notification ».
//
//  LE CONSTAT, ET IL EST NET. La règle `unterkunft_fehlt` de la file des
//  décisions (`entscheidungen.js`, « Für die geplante Schicht ist keine
//  Unterkunft reserviert ») lit une source nommée `unterkunftFehlt`. Un
//  balayage de tout le dépôt le dit : AUCUN producteur, nulle part, sauf le
//  banc qui la nourrit à la main. La règle est juste et rien ne l'appelle,
//  c'est « le déclencheur manquant » de la maison, et la conséquence est
//  visible : une source absente rend UNE entrée « nicht gemessen »
//  (`roheFile`), `zaehlerFuerMenue` écrit alors `null` pour la cible, et
//  l'entrée Unterkunft du menu porte un TIRET PERMANENT. Jamais un chiffre.
//
//  CE FICHIER NE RECALCULE RIEN. Le verdict 🏠 d'un homme sur une Schicht a
//  déjà UNE autorité dans cette maison, `maHausStatus` (logic.js), et
//  l'Einsatztabelle comme le Baustellenkasten la lisent par le même tri
//  (`hausStufeSeau`, App.jsx). Une seconde lecture ici aurait divergé au
//  premier correctif, exactement comme `KOORD_ROLLEN` a divergé de la matrice
//  des droits. Les deux seuils de ce tri sont donc REPRIS, nommés, et un banc
//  les confronte aux cinq verdicts de `HAUS_STUFEN`.
//
//  `undefined` TANT QUE RIEN N'EST LU, JAMAIS UNE LISTE VIDE. Une liste vide
//  dit « j'ai regardé les hommes de la semaine et ils ont tous un lit » ; sans
//  semaine ouverte ou sans les logements, c'est faux, et ce faux s'affiche en
//  vert. Et le cas que j'ai failli écrire : s'il n'y a AUCUN cas mais qu'au
//  moins un homme est « pruefung » (on ne sait pas s'il lui faut un lit), la
//  liste vide mentirait aussi. Elle vaut `undefined` : la file dit alors
//  « nicht gemessen », ce qui est la vérité.
//
//  UN LIT AILLEURS N'EST PAS UN LIT ICI, ET CE N'EST PAS UN REPROCHE. Les deux
//  verdicts qui font un cas sont `fehlt` (aucun lit) et `andere_baustelle` (un
//  lit, sur un autre chantier). Le second est un FAIT de planification, pas une
//  faute de l'homme : chaque cas porte donc son motif en propre, et celui-là
//  nomme le chantier où le lit se trouve (concept du 30.09, décision du 01.10).
//
//  Aucune donnée personnelle dans ce fichier.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay, dayDate } from "../../lib/dates.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js"; import { wocheAbHeute } from "../../lib/wocheAbHeute1224.js";
import { maHausStatus, maUnterkunftAm } from "./logic.js"; import { niemandVorOrt } from "../../lib/woche.js";

/** Les verdicts de `maHausStatus` qui FONT un cas pour le menu. Jumeaux du
 *  seau « fall » de `hausStufeSeau` (App.jsx) : un banc les confronte. */
export const UNTERKUNFT_FALL_STUFEN = Object.freeze(["fehlt", "andere_baustelle"]);
/** Et celui qui dit « on ne sait pas » : ni un cas, ni un silence. */
export const UNTERKUNFT_UNKLAR_STUFEN = Object.freeze(["pruefung"]);

/** L'adresse du chantier d'un Einsatz, par la MÊME résolution que la coque :
 *  l'adresse du bloc d'abord, le carnet d'adresses ensuite (App.jsx, `endOf`).
 *
 *  LA MAISON EN A DEUX, ET C'EST VOULU D'EN PRENDRE CELLE-CI. `zielAdresseVon`
 *  (kraftstoff/hooks.js) se rabat en dernier ressort sur le NOM du chantier,
 *  ce qui convient à un calcul de carburant qui veut toujours une cible, mais
 *  pas ici : un nom pris pour une adresse ferait mesurer une distance contre
 *  un mot, et le verdict « il lui faut un lit » sortirait d'une mesure
 *  imaginaire. Sans adresse, `maBedarfStufe` rend « pruefen », et un inconnu
 *  reste un inconnu. */
function adresseDesEinsatzes(week, einsatz, baustellenAdr) {
  const bloc = week && week.blocks && week.blocks[einsatz.block];
  return clean(bloc && bloc.addr) || baustellenAdresse(baustellenAdr || {}, clean(einsatz.baustelle));
}

/**
 *  Les hommes de la semaine ouverte pour qui le lit manque, NOMMÉS.
 *
 *  Rend `undefined` tant que la semaine, les Einsätze ou les logements n'ont
 *  pas été lus, `[]` quand tout le monde est logé ou n'a besoin de rien, et
 *  sinon un fait par personne et par chantier.
 *
 *  `startVon` est la fonction de la coque qui donne l'adresse de départ d'un
 *  homme : on la REÇOIT au lieu de la refaire, pour que le domicile ait une
 *  seule lecture dans l'application.
 */
export function unterkunftFehltListe({ week, einsaetze, unterkuenfte,
  baustellenAdr = null, regeln = null, startVon, heute } = {}) {
  if (!week || !Array.isArray(einsaetze) || !Array.isArray(unterkuenfte)
    || typeof startVon !== "function") return undefined;

  const faelle = new Map(), ab = wocheAbHeute(week.monday, heute);
  let unklar = 0;
  for (const e of einsaetze) {
    if (!e) continue;
    // Une Schicht annulée n'a besoin de personne : le même mot que partout.
    if (niemandVorOrt(clean(e.status))) continue;   // MOD-1111 : Storniert OU Ausfallschicht — l'autorité de la maison
    const nmw = clean(e.name);
    if (!nmw) continue;
    // Le jour d'un Einsatz se DÉRIVE du lundi et de son index : l'Einsatz ne
    // porte pas de date, et un lecteur qui croit le contraire compare une
    // chaîne vide à une date (le défaut de `abwesenheitOffen`, 01.10).
    const tag = dayDate(week.monday, e.tag);
    if (!tag) { unklar += 1; continue; }
    const datum = isoDay(tag); if (datum < ab) continue;   // 24.12.2026 : la nuit passée ne se loge plus
    const bName = clean(e.baustelle);
    const wer = clean(e.maId) && maUnterkunftAm(unterkuenfte, clean(e.maId), datum) ? clean(e.maId) : nmw;   // MOD-1111 : le lit par l'id s'il y est, sinon par le NOM
    const stand = maHausStatus({
      maStart: startVon(nmw), baustellenAdr: adresseDesEinsatzes(week, e, baustellenAdr),
      unterkuenfte, maIdOderName: wer, datum, baustelle: bName, regeln,
    });
    const stufe = stand && stand.stufe;
    if (UNTERKUNFT_UNKLAR_STUFEN.includes(stufe)) { unklar += 1; continue; }
    if (!UNTERKUNFT_FALL_STUFEN.includes(stufe)) continue;
    // Cinq jours sans lit sur le même chantier, c'est UN fait : la même
    // leçon que les Nachweise manquants (la file dédoublonne par clé, et on
    // ne la laisse pas découvrir cinq fois le même homme).
    const schluessel = `${nmw.toLowerCase()}|${bName.toLowerCase()}`;
    if (faelle.has(schluessel)) continue;
    const anders = stufe === "andere_baustelle";
    faelle.set(schluessel, {
      id: `unterkunft_fehlt_${schluessel}`,
      name: bName ? `${nmw} · ${bName}` : nmw,
      baustelle: bName, tag: datum, person: nmw,
      grund: anders
        ? `Bett auf einer anderen Baustelle${clean(stand.eigeneBaustelle) ? ` (${clean(stand.eigeneBaustelle)})` : ""}`
        : "Kein Bett für diese Baustelle",
    });
  }

  if (faelle.size) return [...faelle.values()];
  // Aucun cas, mais au moins un inconnu : on ne dit pas « tout le monde est
  // logé ». La file écrira « nicht gemessen », et ce sera vrai.
  return unklar > 0 ? undefined : [];
}
