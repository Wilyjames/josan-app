// ============================================================
//  SchichtDetail — LE PANNEAU PLEIN D UNE CELLULE DU WOCHENPLAN.
//
//  29.09.2026, mission B2 de l'update 2 (concept section 5, ecran 1 ;
//  clause 219 du Wortlaut). C'est le premier des neuf ecrans qui
//  n'existaient pas encore.
//
//  CE QU IL REPARE. Le classeur de Dispo porte, dans ses cellules, des
//  contacts, des consignes, une propriete de mesure et un etat d'Einweisung
//  que le modele de Schicht n'avait nulle part ou mettre : 182 cellules sur
//  4 696 restaient sans destination, dont 112 marques « Maßnahme ist nicht
//  von Josan » (concept, point six du diagnostic). Le contrat du modele
//  (update 2, phase B) leur donne l'objet `z` ; ce panneau leur donne un
//  ecran.
//
//  CE QU IL N EST PAS. Il n'ecrit rien. Aucun repository n'est importe, et
//  c'est volontaire : le composant rend `zNeu` a son appelant par
//  `onAendern`, et c'est App.jsx (mission B4) qui passe la porte a sept
//  etapes. Un ecran ne detient pas le droit d'ecrire.
//
//  LES CINQ REGLES DE LA CHARTE (concept 4B) QU IL APPLIQUE :
//   · chaque statut se lit dans sa PASTILLE, jamais dans la couleur d'un
//     bouton — le faux vert du pictogramme a ete mesure une fois, il ne se
//     remesure pas ;
//   · l'etat vide DIT POURQUOI, il n'affiche pas un tiret ;
//   · sous 430 px le panneau prend toute la largeur, une colonne, cibles de
//     44 px, aucun defilement horizontal ;
//   · un champ inconnu reste a renseigner : la propriete de la mesure
//     s'affiche `unbekannt`, jamais « Josan » par deduction ;
//   · le texte d'origine d'un import reste accessible a cote de ce qui en a
//     ete classe — chaque valeur importee porte son `roh` en repli.
//
//  ET LA REGLE QUI A SA PORTE A ELLE. L'etat d'Einweisung ne se pose que
//  par un geste : `einweisungSetzen` exige une personne et une heure et
//  refuse `quelle: "import"`. Une note ne coche rien (F2).
//
//  ------------------------------------------------------------------
//  P1 · 29.09.2026 (clauses 228 et 232) — LES ANCRES DE CET ECRAN.
//
//  Chaque zone et chaque geste porte un `data-anker` STABLE, de la forme
//  `schicht-detail.<zone>[.<geste>]`. Une recette du registre des 191
//  pages (clause 232) les vise par leur nom : ni par une position, ni par
//  un texte traduit — l'ecran parle cinq langues, un selecteur qui lit le
//  mot allemand ne tiendrait pas une seconde en turc. Les dix zones sont
//  `kopf`, `phasec`, `badges`, `fehler`, `kontakte`, `hinweise`,
//  `eigentum`, `einweisung`, `arbeit`, `bemerkungen` ; le rapport de
//  cette mission les liste avec la recette qui les joue.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react"; const zeitLesbar = (x) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(x || "")) ? berlinZeit(x) : x);   // D1 : le texte libre reste tel quel
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
// 29.09.2026, reprise B2 — `tt` VIENT DU DICTIONNAIRE, PAS DE L APPELANT.
// Le premier jet recevait `tt` en propriete, avec `(s) => s` par defaut. Deux
// defauts dans une seule ligne : (i) le contrat de l'ecran (mission B2) ne
// porte pas `tt`, donc App.jsx (B4) n'a aucune raison de le passer, et
// l'ecran serait reste allemand pour les cinq langues ; (ii) un defaut qui
// rend le mot allemand tel quel est un faux vert — l'ecran s'affiche, rien ne
// rougit, et personne ne voit que la traduction n'a jamais ete demandee.
// Toute la maison importe `tt` (MonatsAbschluss.jsx l.13) ; on s'aligne.
import { tt } from "../../../i18n.js";
import { anrufHref } from "../../../lib/kontakt.js"; import { berlinZeit } from "../../../lib/dates.js";   // revue 11.11 TRANCHÉ (D1) : un horodatage se lit à l'heure de Berlin
// PHASE C · 29.09.2026 (clause 219) — la porte des quatre ecrans, sans JSX :
// l'hote est monte une fois par App.jsx, ce fichier ne fait que demander.
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
// PHASE S · 29.09.2026 (clause 231) — LA MOITIE DOCUMENTAIRE DU PANNEAU.
// « Le Schicht-Detail est la source de tous les documents » : le Kunde et son
// gabarit, les numeros du donneur d'ordre, la commande de materiel de la
// Baustelle, la Sakra du jour et la lettre de chacun vivent desormais ICI, et
// l'apercu montre la ligne que le moteur ecrira. Le panneau est un fichier a
// part parce qu'il a sa propre densite : le melanger a ce fichier aurait rendu
// les deux illisibles.
import NachweisPanel from "./NachweisPanel.jsx"; import SchichtProjektierung from "../../projektierung/components/SchichtProjektierung.jsx"; import { verlaufAkteur } from "../../../lib/verlauf.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx"; import { neueTechnischeId } from "../../../lib/elementSid.js"; import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx";   // LOT C (11.11.2026) : « h » + Date.now() se calculait pareil sur deux appareils
import {
  KONTAKT_ARTEN, HINWEIS_KATEGORIEN, EIGENTUM_WERT,
  EINWEISUNG_LABEL, KONTAKT_LABEL, KATEGORIE_LABEL, EIGENTUM_LABEL,
  EINWEISUNG_STATUS_FOLGE, GELTUNGEN, KLASSIFIZIERUNG, QUELLE,
  kontaktePaare, hinweiseSortiert, einweisungNormalisieren, eigentumNormalisieren,
  bemerkungNormalisieren, zusatzBadges, istTelefon,
  einweisungSetzen, einweisungPflichtSetzen, klassifizierungBestaetigen,
  hinweisSetzen, hinweisEntfernen, kontaktSetzen, kontaktEntfernen, textFeldSetzen,
  bemerkungHinzufuegen, kopiePlan,
} from "../zusatz.js";

const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

// Les libelles allemands des jetons. Ils passent par tt() a l'usage ; cette
// table ne fait que traduire une valeur stockee en une phrase montrable.
// 30.09.2026 - D5 : EIGENTUM_FELD_LABEL et EINWEISUNG_LABEL ont demenage
// dans zusatz.js, le vocabulaire du module, parce que la recherche globale les
// lit aussi. Memes mots, memes cles de langue - seul le domicile change.
const GELTUNG_LABEL = { schicht: "Nur diese Schicht", baustelle: "Ganze Baustelle" };
const BADGE_LABEL = {
  kritisch: "Kritisch", hinweise: "Hinweise", vorgeschlagen: "Vorgeschlagen",
  kontakte: "Kontakte", einweisung: "Einweisung", eigentum: "Maßnahme",
  bemerkungen: "Bemerkungen",
};

/** La largeur est LUE, pas supposee — la maison a deja paye un clic hors
 *  ecran pour avoir suppose. Hors navigateur (bancs, rendu serveur) elle
 *  vaut 0 et la mise en page reste celle du bureau. */
function fensterBreite() {
  try {
    return (typeof window !== "undefined" && window && Number(window.innerWidth)) || 0;
  } catch { return 0; }
}

/** Le texte d'origine, en repli. Il ne remplace jamais le texte classe : il
 *  se pose A COTE, ferme, et s'ouvre d'un geste. */
function Roh({ wert }) {
  const roh = wert && wert.roh ? String(wert.roh) : "";
  if (!roh) return null;
  return (
    <details className="sd-roh">
      <summary>{tt("Originaltext")}</summary>
      <div className="sd-roh-t">{roh}</div>
    </details>
  );
}

function QuellePastille({ wert }) {
  const q = wert && wert.quelle;
  if (q !== QUELLE.IMPORT && q !== QUELLE.HAND) return null;
  return (
    <span className="wchip slate sd-quelle" title={tt("Quelle")}>
      {q === QUELLE.IMPORT ? tt("Importiert") : tt("Von Hand")}
    </span>
  );
}

export default function SchichtDetail({
  z, tag = 0, kasten = null, nurLesen = false,
  // 01.10.2026 — la marque du Baustellenkasten (`block.eigentum`), seule
  // source de l'Eigentum. Absente, l'écran dit « im Baustellenkasten noch
  // nicht festgelegt » au lieu de supposer « Josan ».
  kastenEigentum = null,
  // 01.10.2026 — ce que le Kasten porte déjà et que le panneau documentaire
  // LIT au lieu de le redemander : le matériel planifié (lignes de commande
  // de `materialAusPlan`, `null` = non câblé), le Kunde et l'A-Nummer du jour.
  planMaterial = null, planKunde = "", planAnr = "", planOrt = "",
  // 04.11.2026 · AUD-D04-G2-009 — l'Ansprechpartner saisi dans la ligne du
  // plan (`day.ap`) : « Noch kein Kontakt hinterlegt » se lisait sous une
  // Schicht qui en portait un. Il se montre ici, en lecture, avec sa source.
  planAp = "",
  // 01.10.2026 · Proprietaire : « il doit avoir l espace pour le Anummer ». La
  // porte du jour : l'A-Nummer saisie ici s'écrit dans `day.anr`.
  onAnrAendern, onKundeAendern, kundenNamen = [],
  // PHASE C · 29.09.2026 (clause 219) — la cle du chantier, `${week.tag}|${bi}`,
  // celle que le Postfach, le LN-Management et le carburant emploient deja.
  // Absente, les deux portes de la phase C restent fermees ET DISENT POURQUOI :
  // un panneau ouvert sans dossier ne saurait pas de quoi il parle.
  baustelleKey = "",
  onAendern, onSchliessen,
  // La copie sur plusieurs jours ne rentre PAS dans `onAendern(zNeu)` : elle
  // touche d'autres cellules que celle-ci. Elle a donc sa propre sortie, et
  // l'appelant (B4) reste seul a decider ce qu'il en fait.
  onKopieren,
  // `akteur` et `jetzt` ne sont pas du decor : `einweisungSetzen` et
  // `klassifizierungBestaetigen` REFUSENT sans personne ni heure. Les laisser
  // vides ferme la porte a l'ecran plutot que de dater un acte au nom de
  // personne — et l'ecran le dit, il ne l'avale pas.
  akteur = "", jetzt = () => new Date().toISOString(),
  // ============================================================
  //  PHASE S · 29.09.2026 (clause 231) — CE QUE LE PANNEAU DOCUMENTAIRE
  //  DEMANDE A L INTEGRATEUR, ET POURQUOI CHAQUE PIECE EST NECESSAIRE.
  //
  //  `nachweis`      : `block.nachweis`, le niveau KASTEN (Kunde, Vorlage,
  //                    Kopf, commande de materiel). Absent = « zu ergänzen ».
  //  `datum`         : la DATE ISO de ce jour (`AAAA-MM-JJ`). Sans elle, le
  //                    statut du materiel ne se calcule pas — et l'apercu le
  //                    DIT au lieu de supposer un « Vorhaltung ».
  //  `wochentag`     : l'abreviation imprimee (« MO »), celle des manuels.
  //  `von` / `bis`   : les heures de la Schicht, pour la pause du formulaire
  //                    (30 min jusqu'a 10 h, 60 au-dela). Absentes, la pause
  //                    reste « nicht gemessen », jamais zero.
  //  `personen`      : les lignes de `block.pers` VISIBLES ce jour-la, sous la
  //                    forme `{ index, id, name, funktion, personalnummer,
  //                    lnwBuchstabe }`. `index` est la position dans
  //                    `block.pers` : c'est elle que `onPersonAendern` rend.
  //  `kunde`         : la fiche Kunden-Stammdaten (C4), pour la lettre du
  //                    gabarit. Absente, la lettre reste ouverte AVEC son
  //                    motif — jamais une lettre approchante.
  //
  //  AUCUNE DE CES PIECES N EST OBLIGATOIRE. Tant que l'integrateur ne les
  //  passe pas, le panneau documentaire ne s'affiche pas du tout (voir plus
  //  bas) : un panneau a moitie cable annoncerait « rien a remplir » pour un
  //  Kasten qui a tout a remplir, et ce serait un faux vert de plus.
  // ============================================================
  nachweis = null, datum = "", wochentag = "", von = "", bis = "",
  personen = null, kunde = null,
  onNachweisAendern, onPersonAendern,
}) {
  // PHASE C · 29.09.2026 — les deux portes de la Schicht. Le refus a SON
  // champ : `kopieFehler` a deja appris le 29.09 ce que coute un champ
  // d'erreur partage — « annuler la copie » effacait un refus qui n'avait
  // rien a voir avec elle.
  const [phaseCFehler, setPhaseCFehler] = useState("");
  const phaseCTor = (schirm, extra = {}) => {
    setPhaseCFehler("");
    const r = phaseCOeffnen({ schirm, baustelleKey, ...extra });
    if (r && r.refus) setPhaseCFehler(tt(r.refus.text));
  };
  const [neuerKontakt, setNeuerKontakt] = useState({ art: KONTAKT_ARTEN[0], name: "", tel: "" });
  const [neuerHinweis, setNeuerHinweis] = useState({ text: "", kategorie: HINWEIS_KATEGORIEN[0], kritisch: false });
  const [neueBemerkung, setNeueBemerkung] = useState("");
  const [kopie, setKopie] = useState(null); // { hinweisId, auswahl: number[] } — jamais preselectionne
  // 29.09.2026, reprise B2 : ce champ s'appelait `kopieFehler` et portait
  // POURTANT tous les refus du panneau (statut sans personne, contact vide,
  // champ inconnu). « Annuler la copie » effacait donc un refus qui n'avait
  // rien a voir avec la copie. Un seul nom pour un seul role.
  const [fehler, setFehler] = useState("");

  const breite = fensterBreite();
  const telefon = istTelefon(breite);
  const lesen = nurLesen === true;
  const zed = z && typeof z === "object" ? z : {};

  // 16.10.2026 · BUGS-947 JOSAN-V2-R02 — chaque ligne garde `ri`, son indice
  // dans `zed.kontakte` brut : c'est le seul indice que `kontaktEntfernen`
  // comprend. L'indice de la boucle, lui, est celui du tri.
  const kontakte = kontaktePaare(zed.kontakte);
  const hinweise = hinweiseSortiert(zed.hinweise);
  const einweisung = einweisungNormalisieren(zed.einweisung);
  const eigentum = eigentumNormalisieren(zed.eigentum);
  const bemerkungen = (Array.isArray(zed.bemerkungen) ? zed.bemerkungen : [])
    .map(bemerkungNormalisieren).filter(Boolean);
  const badges = zusatzBadges(zed);

  // Le geste sort d'ici sous forme de `zNeu` ; rien d'autre ne quitte ce
  // fichier. Une porte qui refuse (statut sans personne, copie sans portee)
  // leve — le message est montre, pas avale.
  //
  // 16.10.2026 · BUGS-947 S125-8 — LE REFUS RETIENT LA SAISIE.
  // Le refus etait montre, et le geste appelant vidait son formulaire QUAND
  // MEME : un contact refuse, un Hinweis refuse, une Bemerkung refusee
  // laissaient un champ vide et un message, donc tout a retaper. `aendern`
  // rend desormais son VERDICT — vrai si la porte a tenu — et seuls les trois
  // formulaires qui se vident le lisent (les gestes sans saisie l'ignorent,
  // comme avant).
  const aendern = (fn) => {
    if (lesen || typeof onAendern !== "function") return false;
    setFehler("");
    try { onAendern(fn()); return true; }
    catch (e) { setFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); return false; }
  };

  const kopieStarten = (id) => { setFehler(""); setKopie({ hinweisId: id, auswahl: [] }); };
  const kopieUmschalten = (d) => setKopie((k) => {
    if (!k) return k;
    const an = k.auswahl.includes(d);
    return { ...k, auswahl: an ? k.auswahl.filter((x) => x !== d) : [...k.auswahl, d] };
  });
  const kopieBestaetigen = () => {
    if (!kopie) return;
    const h = hinweise.find((x) => x.id === kopie.hinweisId);
    if (!h) { setFehler(tt("Hinweis nicht gefunden")); return; }
    try {
      const plan = kopiePlan(h, { vonTag: Number(tag), auswahl: kopie.auswahl });
      if (typeof onKopieren === "function") onKopieren(plan);
      setKopie(null); setFehler("");
    } catch (e) { setFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); }
  };

  return (
    <section className={"sd" + (telefon ? " sd-telefon" : "")} aria-label={tt("Schicht-Detail")}
      data-anker="schicht-detail">
      <header className="sd-kopf" data-anker="schicht-detail.kopf">
        <div className="sd-kopf-t">
          <h3>{tt("Schicht-Detail")}</h3>
          <div className="sd-kopf-sub">
            {tt(TAGE[Number(tag) % 7] || TAGE[0])}
            {kasten && kasten.name ? " · " + String(kasten.name) : ""}
            {lesen ? " · " + tt("Nur lesen") : ""}
          </div>
        </div>
        {/* 01.10.2026 · Wortlaut 311 — les deux portes montent dans l'en-tête
            collant, en pastilles, à côté de la fermeture : elles étaient deux
            blocs pleine largeur avant la première information de la Schicht. */}
      {/* ============================================================
          PHASE C · 29.09.2026 (clause 219) — LES DEUX PORTES DE LA SCHICHT.

          Les updates 3 et 4 demandent la Checkliste et la Kontrolle « depuis
          le chantier ET depuis sa Schicht ». Le chantier les a dans le
          Baustellen-Postfach ; les voici sur la Schicht.

          LE JOUR VOYAGE AVEC LA DEMANDE, et c'est tout le prix de ce
          deuxieme chemin : `tag` part avec la Kontrolle, qui ouvre donc sa
          portee sur CE jour-la. Sans lui, l'ecran aurait ouvert une portee
          vide et il aurait fallu recocher le jour qu'on venait de designer.

          LE REFUS DIT SON MOTIF, avant le clic (`title`) et apres (la
          ligne d'erreur) : sans cle de chantier, ce panneau ne sait pas de
          quel dossier il parle, et il le dit plutot que de s'ouvrir vide.
          ============================================================ */}
      <div className="sd-phasec no-print" data-anker="schicht-detail.phasec">
        <button type="button" className="sd-mehr" disabled={!baustelleKey}
          data-anker="schicht-detail.phasec.checkliste"
          title={baustelleKey
            ? tt("Baustellen-Checkliste dieser Akte öffnen")
            : tt("Ohne Baustelle lässt sich der Schirm nicht öffnen.")}
          /* Le JOUR voyage avec le geste (Wortlaut 246) : la Checkliste s'ouvre
             sur l'A-Nummer de CETTE Schicht, sans la faire choisir. */
          onClick={() => phaseCTor(PHASEC_SCHIRME.CHECKLISTE, { tag: Number(tag) })}>{tt("Checkliste")}</button>
        <button type="button" className="sd-mehr" disabled={!baustelleKey}
          data-anker="schicht-detail.phasec.kontrolle"
          title={baustelleKey
            ? tt("Baustellenkontrolle für diese Schicht vorbereiten")
            : tt("Ohne Baustelle lässt sich der Schirm nicht öffnen.")}
          onClick={() => phaseCTor(PHASEC_SCHIRME.KONTROLLE, { tag: Number(tag) })}>{tt("Kontrolle vorbereiten")}</button>
        {phaseCFehler && (
          <div className="sd-hinweis kritisch" role="alert" data-anker="schicht-detail.phasec.fehler">
            {phaseCFehler}
          </div>
        )}
      </div>
        <button className="sd-x" aria-label={tt("Schließen")} title={tt("Schließen")}
          data-anker="schicht-detail.kopf.schliessen"
          onClick={() => typeof onSchliessen === "function" && onSchliessen()}>✕</button>
      </header>

      {badges.length > 0 && (
        <div className="sd-badges" data-anker="schicht-detail.badges">
          {badges.map((b) => (
            <span key={b.id} className={"wchip " + (b.ton || "slate")} data-badge={b.id}>
              {tt(BADGE_LABEL[b.id] || b.id)}
              {b.zahl != null ? " " + b.zahl : ""}
              {b.wert ? " · " + tt(EINWEISUNG_LABEL[b.wert] || EIGENTUM_LABEL[b.wert] || b.wert) : ""}
            </span>
          ))}
        </div>
      )}
      {fehler && <div className="sd-fehler" role="alert" data-anker="schicht-detail.fehler">{fehler}</div>}

      {/* 01.10.2026 · Wortlaut 311 — LA GRILLE DES SECTIONS. Au bureau, deux
          colonnes de cartes (Kontakte | Hinweise, Eigentum | Einweisung, Art
          der Arbeit | Bemerkungen), le Nachweis sur toute la largeur ; au
          téléphone, une colonne. L'ordre du DOM ne change pas : seules les
          cartes se rangent. */}
      <div className="sd-raster">
      {/* ---------------- KONTAKTE ---------------- */}
      <div className="sd-sek" data-anker="schicht-detail.kontakte">
        <h4 className="sd-sek-h">{tt("Kontakte")}{kontakte.length ? <span className="sd-zahl">{kontakte.length}</span> : null}</h4>
        {String(planAp || "").trim() && (
          <div className="sd-zeile sd-kontakt" data-anker="schicht-detail.kontakte.plan-ap">
            <span className="wchip slate">{tt("Ansprechpartner")}</span>
            <span className="sd-wert">{String(planAp).trim()}</span>
            <span className="fns">{tt("Quelle")}: {tt("Wochenplan")}</span>
          </div>
        )}
        {kontakte.length === 0 && !String(planAp || "").trim() && (
          <div className="empty sd-leer" data-anker="schicht-detail.kontakte.leer">
            {tt("Noch kein Kontakt hinterlegt — weder die Dispo-Mappe noch eine Hand hat hier einen eingetragen.")}
          </div>
        )}
        {kontakte.map(({ k, ri }) => (
          <div key={k.art + "-" + ri} className="sd-zeile sd-kontakt" data-anker="schicht-detail.kontakte.zeile">
            <span className="wchip slate">{tt(KONTAKT_LABEL[k.art] || k.art)}</span>
            <span className="sd-wert">{k.name || tt("noch einzutragen")}</span>
            {/* 06.11.2026 · lot « anrufen » : le numéro du contact s'appelle d'un geste. */}
            <span className="sd-wert sd-tel">{anrufHref(k.tel) ? <a href={anrufHref(k.tel)} data-anker="schicht-detail.kontakte.anrufen">📞 {k.tel}</a> : (k.tel || "")}</span>
            <span className="sd-wert">{k.ort || ""}</span>
            <span className="sd-wert">{k.zeit || ""}</span>
            <span className="wchip slate sd-geltung">{tt(GELTUNG_LABEL[k.geltung] || k.geltung)}</span>
            <QuellePastille wert={k} />
            <Roh wert={k} />
            {!lesen && (
              <button className="btn-ghost sm sd-weg" data-anker="schicht-detail.kontakte.entfernen"
                onClick={() => aendern(() => kontaktEntfernen(zed, ri))}>
                {tt("Entfernen")}
              </button>
            )}
          </div>
        ))}
        {!lesen && (
          <div className="sd-neu" data-anker="schicht-detail.kontakte.neu">
            <JosanWahl className="inp sd-kat" aria-label={tt("Art")} value={neuerKontakt.art}
              onChange={(e) => setNeuerKontakt({ ...neuerKontakt, art: e.target.value })}>
              {KONTAKT_ARTEN.map((art) => <option key={art} value={art}>{tt(KONTAKT_LABEL[art])}</option>)}
            </JosanWahl>
            <input className="inp" aria-label={tt("Name")} placeholder={tt("Name")} value={neuerKontakt.name}
              onChange={(e) => setNeuerKontakt({ ...neuerKontakt, name: e.target.value })} />
            <input className="inp" aria-label={tt("Telefon")} placeholder={tt("Telefon")} value={neuerKontakt.tel}
              onChange={(e) => setNeuerKontakt({ ...neuerKontakt, tel: e.target.value })} />
            {/* Un contact vide n'est pas un contact : la porte reste fermee
                tant que ni nom ni telephone n'est entre (zusatz.js le
                refuserait de toute facon, autant le dire a l'ecran). */}
            <button className="btn-prim" data-anker="schicht-detail.kontakte.hinzufuegen"
              disabled={!String(neuerKontakt.name).trim() && !String(neuerKontakt.tel).trim()}
              title={!String(neuerKontakt.name).trim() && !String(neuerKontakt.tel).trim()
                ? tt("Ein Kontakt braucht mindestens einen Namen oder eine Telefonnummer.") : ""}
              onClick={() => {
                const ok = aendern(() => kontaktSetzen(zed, null, {
                  ...neuerKontakt, quelle: QUELLE.HAND, geltung: GELTUNGEN[0],
                }));
                if (ok) setNeuerKontakt({ art: KONTAKT_ARTEN[0], name: "", tel: "" });
              }}>{tt("Hinzufügen")}</button>
          </div>
        )}
      </div>

      {/* ---------------- HINWEISE ---------------- */}
      <div className="sd-sek" data-anker="schicht-detail.hinweise">
        <h4 className="sd-sek-h">{tt("Hinweise")}{hinweise.length ? <span className="sd-zahl">{hinweise.length}</span> : null}</h4>
        {hinweise.length === 0 && (
          <div className="empty sd-leer" data-anker="schicht-detail.hinweise.leer">
            {tt("Keine Hinweise — was hier fehlt, stand auch nicht in der Dispo-Mappe.")}
          </div>
        )}
        {hinweise.map((h, i) => (
          <div key={(h.id || "h") + "-" + i} className={"sd-zeile sd-hinweis" + (h.kritisch ? " kritisch" : "")}
            data-anker="schicht-detail.hinweise.zeile" data-hinweis={h.id || ""}>
            <span className={"wchip " + (h.kritisch ? "red" : "slate")}>
              {tt(KATEGORIE_LABEL[h.kategorie] || h.kategorie)}
            </span>
            {h.kritisch && <span className="wchip red">{tt("Kritisch")}</span>}
            <span className="sd-wert sd-hinweis-t">{h.text}</span>
            <span className="wchip slate sd-geltung">{tt(GELTUNG_LABEL[h.geltung] || h.geltung)}</span>
            {h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN && (
              <span className="wchip amber">{tt("Vorgeschlagen")}</span>
            )}
            {h.klassifizierung === KLASSIFIZIERUNG.BESTAETIGT && (
              <span className="wchip slate">{tt("Bestätigt")}{h.bestaetigtAm ? " · " + zeitLesbar(h.bestaetigtAm) : ""}</span>
            )}
            <QuellePastille wert={h} />
            <Roh wert={h} />
            {!lesen && h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN && (
              <button className="btn-prim sm" data-anker="schicht-detail.hinweise.bestaetigen"
                onClick={() => aendern(() => klassifizierungBestaetigen(zed, h.id, { akteur, zeit: jetzt() }))}>
                {tt("Vorschlag bestätigen")}
              </button>
            )}
            {!lesen && (
              <>
                <button className="btn-ghost sm" data-anker="schicht-detail.hinweise.kopieren"
                  onClick={() => kopieStarten(h.id)}>{tt("Hinweis kopieren")}</button>
                <button className="btn-ghost sm sd-weg" data-anker="schicht-detail.hinweise.entfernen"
                  onClick={() => aendern(() => hinweisEntfernen(zed, h.id))}>
                  {tt("Entfernen")}
                </button>
              </>
            )}
            {kopie && kopie.hinweisId === h.id && (
              <div className="sd-kopie" data-anker="schicht-detail.hinweise.kopie">
                <div className="hint">{tt("Auf welche Tage? Bitte auswählen — es gibt keine Vorauswahl.")}</div>
                <div className="sd-kopie-tage">
                  {TAGE.map((name, d) => d === Number(tag) ? null : (
                    <button key={name} className={"chip-pick" + (kopie.auswahl.includes(d) ? " on" : "")}
                      aria-pressed={kopie.auswahl.includes(d) ? "true" : "false"}
                      data-anker="schicht-detail.hinweise.kopie.tag" data-tag={d}
                      onClick={() => kopieUmschalten(d)}>{tt(name)}</button>
                  ))}
                </div>
                <button className="btn-prim" disabled={kopie.auswahl.length === 0}
                  data-anker="schicht-detail.hinweise.kopie.bestaetigen"
                  title={kopie.auswahl.length === 0 ? tt("Auf welche Tage? Bitte auswählen — es gibt keine Vorauswahl.") : ""}
                  onClick={kopieBestaetigen}>{tt("Kopieren")}</button>
                <button className="btn-ghost" data-anker="schicht-detail.hinweise.kopie.abbrechen"
                  onClick={() => { setKopie(null); setFehler(""); }}>
                  {tt("Abbrechen")}
                </button>
              </div>
            )}
          </div>
        ))}
        {!lesen && (
          <div className="sd-neu" data-anker="schicht-detail.hinweise.neu">
            <input className="inp" value={neuerHinweis.text} aria-label={tt("Neuer Hinweis")}
              placeholder={tt("Neuer Hinweis")}
              onChange={(e) => setNeuerHinweis({ ...neuerHinweis, text: e.target.value })} />
            <JosanWahl className="inp sd-kat" aria-label={tt("Kategorie")} value={neuerHinweis.kategorie}
              onChange={(e) => setNeuerHinweis({ ...neuerHinweis, kategorie: e.target.value })}>
              {HINWEIS_KATEGORIEN.map((k) => <option key={k} value={k}>{tt(KATEGORIE_LABEL[k])}</option>)}
            </JosanWahl>
            {/* 29.09.2026, reprise B2 : `neuerHinweis.kritisch` existait, etait
                lu a l'ecriture, et AUCUN geste ne pouvait le mettre a vrai —
                un etat mort. Une consigne critique saisie a la main naissait
                donc toujours non critique, et la pastille rouge du contrat
                n'etait atteignable que par l'import. */}
            <button className={"chip-pick" + (neuerHinweis.kritisch ? " on" : "")}
              aria-pressed={neuerHinweis.kritisch ? "true" : "false"}
              data-anker="schicht-detail.hinweise.neu.kritisch"
              onClick={() => setNeuerHinweis({ ...neuerHinweis, kritisch: !neuerHinweis.kritisch })}>
              {tt("Kritisch")}
            </button>
            <button className="btn-prim" data-anker="schicht-detail.hinweise.hinzufuegen"
              disabled={!String(neuerHinweis.text).trim()}
              title={!String(neuerHinweis.text).trim() ? tt("Ein Hinweis braucht einen Text.") : ""}
              onClick={() => {
                const ok = aendern(() => hinweisSetzen(zed, {
                  id: neueTechnischeId("h"), text: neuerHinweis.text, kategorie: neuerHinweis.kategorie,
                  kritisch: neuerHinweis.kritisch, autor: akteur, zeit: jetzt(),
                  quelle: QUELLE.HAND, geltung: GELTUNGEN[0],
                }));
                if (ok) setNeuerHinweis({ text: "", kategorie: HINWEIS_KATEGORIEN[0], kritisch: false });
              }}>{tt("Hinzufügen")}</button>
          </div>
        )}
      </div>

      {/* ---------------- EIGENTUM DER MASSNAHME ----------------
          01.10.2026 · Proprietaire : « quand on choisi eigentum der maßnahme ca ne
          fnctionne pas » et « si le eigentum der maßnahme est josan...tout doit
          aller chez josan ( personal , material , leistung usw..) si c est une
          fremdfirma tout es pour la fremdfirma..donc ce menu n a pas sa place ».
          Le menu à quatre lignes est retiré : choisir la Maßnahme laissait
          Personal, Material et Leistung sur « unbekannt ». L'Eigentum se pose
          UNE fois, au Baustellenkasten, et se LIT ici. Une marque importée de
          la Dispo-Mappe ne parle que si le Kasten se tait, et elle le dit. */}
      {(() => {
        const mK = kastenEigentum && kastenEigentum.massnahme;
        const kTrancht = mK === EIGENTUM_WERT.JOSAN || mK === EIGENTUM_WERT.FREMD;
        const mT = eigentum && eigentum.massnahme;
        const tTrancht = mT === EIGENTUM_WERT.JOSAN || mT === EIGENTUM_WERT.FREMD;
        const wert = kTrancht ? mK : (tTrancht ? mT : EIGENTUM_WERT.UNBEKANNT);
        const firma = wert === EIGENTUM_WERT.FREMD
          ? ((kTrancht && kastenEigentum.firma) || (eigentum && eigentum.firma) || "") : "";
        return (
          <div className="sd-sek" data-anker="schicht-detail.eigentum">
            <h4 className="sd-sek-h">{tt("Eigentum der Maßnahme")}</h4>
            <div className="sd-zeile sd-eigentum" data-anker="schicht-detail.eigentum.stand" data-wert={wert}>
              <span className={"wchip " + (wert === EIGENTUM_WERT.UNBEKANNT ? "amber" : "slate")}>
                {tt(EIGENTUM_LABEL[wert])}{firma ? " · " + firma : ""}
              </span>
              <span className="sd-wert">
                {wert === EIGENTUM_WERT.UNBEKANNT
                  ? tt("Im Baustellenkasten noch nicht festgelegt.")
                  : kTrancht
                    ? tt("Personal, Material und Leistung folgen dieser Angabe. Festgelegt im Baustellenkasten.")
                    : tt("Aus der Dispo-Mappe übernommen. Im Baustellenkasten festlegen, damit es für alle Tage gilt.")}
              </span>
              {!kTrancht && tTrancht && <Roh wert={eigentum} />}
            </div>
            {wert !== EIGENTUM_WERT.UNBEKANNT && (
              <div className="sd-zeile sd-eigentum" data-anker="schicht-detail.eigentum.folge">
                <span className="sd-wert sd-eigentum-f">{tt("Personal, Material und Leistung")}</span>
                <span className="wchip slate">{tt(EIGENTUM_LABEL[wert])}{firma ? " · " + firma : ""}</span>
              </div>
            )}
          </div>
        );
      })()}

      {/* ---------------- EINWEISUNG ---------------- */}
      <div className="sd-sek" data-anker="schicht-detail.einweisung">
        <h4 className="sd-sek-h">{tt("Einweisung")}</h4>
        <div className="hint">{tt("Ein Status wird gesetzt, nie aus einer Notiz gelesen.")}</div>
        <div className="sd-zeile" data-anker="schicht-detail.einweisung.pflicht">
          <span className="sd-wert">{tt("Einweisung ist Pflicht")}</span>
          <span className={"wchip " + (einweisung && einweisung.pflicht ? "amber" : "slate")}>
            {einweisung && einweisung.pflicht ? tt("Ja") : tt("Nein")}
          </span>
          {!lesen && (
            <button className={"chip-pick" + (einweisung && einweisung.pflicht ? " on" : "")}
              aria-pressed={einweisung && einweisung.pflicht ? "true" : "false"}
              data-anker="schicht-detail.einweisung.pflicht.umschalten"
              onClick={() => aendern(() => einweisungPflichtSetzen(zed, !(einweisung && einweisung.pflicht)))}>
              {tt("Umschalten")}
            </button>
          )}
        </div>
        <div className="sd-zeile sd-einweisung" data-anker="schicht-detail.einweisung.status">
          <span className={"wchip " + (einweisung && einweisung.status === "nachweis_erhalten" ? "green" : "amber")}>
            {tt(EINWEISUNG_LABEL[(einweisung && einweisung.status) || "zu_tun"])}
          </span>
          {einweisung && einweisung.zeit && <span className="sd-wert">{zeitLesbar(einweisung.zeit)}</span>}
          {einweisung && einweisung.akteur && <span className="sd-wert">{einweisung.akteur}</span>}
        </div>
        {!lesen && (
          <div className="sd-neu" data-anker="schicht-detail.einweisung.neu">
            {EINWEISUNG_STATUS_FOLGE.map((st) => (
              <button key={st} className={"chip-pick" + (einweisung && einweisung.status === st ? " on" : "")}
                aria-pressed={einweisung && einweisung.status === st ? "true" : "false"}
                data-anker={"schicht-detail.einweisung.wahl." + st}
                onClick={() => aendern(() => einweisungSetzen(zed, { status: st, akteur, zeit: jetzt() }))}>
                {tt(EINWEISUNG_LABEL[st])}
              </button>
            ))}
          </div>
        )}{!lesen && <ImpaktVorschau geste="einweisung" daten={{ einweisung, schicht: { baustelle: baustelleKey, datum, von, bis } }} />}
      </div>

      {/* ---------------- ART DER ARBEIT · SIPLA · UNTERLAGEN ---------------- */}
      <div className="sd-sek" data-anker="schicht-detail.arbeit">
        <h4 className="sd-sek-h">{tt("Art der Arbeit")}</h4>
        {[["artDerArbeit", "Art der Arbeit"], ["sipla", "SiPla"], ["unterlagen", "Unterlagen zum Mitnehmen"]].map(([feld, label]) => (
          <div key={feld} className="sd-zeile" data-anker="schicht-detail.arbeit.feld" data-feld={feld}>
            <span className="sd-wert sd-eigentum-f">{tt(label)}</span>
            {lesen
              ? <span className="sd-wert">{zed[feld] || tt("noch einzutragen")}</span>
              /* 27.10.2026 · R3.3 — geschrieben wird beim Verlassen/Enter, nicht je
                 Taste: textFeldSetzen trimmt, und ein Leerzeichen am Ende verschwand
                 sofort wieder (« Gleis 3 » wurde « Gleis3 »). */
              : <GeduldigesFeld className="inp" aria-label={tt(label)} value={zed[feld] || ""}
                placeholder={tt("noch einzutragen")}
                onCommit={(wert) => aendern(() => textFeldSetzen(zed, feld, wert))} />}
          </div>
        ))}
        {/* 29.09.2026 · Wortlaut 247 — « le betra doit tjrs ce prendre dans
            schicht detail ». Betra et SiPla sont ceux de la BAUSTELLE : saisis
            à une Schicht, la Checkliste les reprend pour tous les jours de la
            même A-Nummer, et la phrase le dit à qui saisit. La ligne porte la
            même ancre que ses trois voisines (liste de P1). */}
        <SchichtProjektierung z={zed} baustelleKey={baustelleKey} tag={tag} drole={(verlaufAkteur() || {}).drole} datum={datum || null} von={von} bis={bis} personen={personen} planMaterial={planMaterial} titel={(kasten && kasten.name) || ""} adresse={planOrt} status={(kasten && kasten.status) || ""} /><div className="hint">{tt("Betra und SiPla gelten für die Baustelle: an einer Schicht eingetragen, übernimmt die Checkliste sie für alle Tage derselben A-Nummer.")}</div>
        <div className="sd-zeile" data-anker="schicht-detail.arbeit.feld" data-feld="betra">
          <span className="sd-wert sd-eigentum-f">{tt("Betra")}</span>
          {lesen
            ? <span className="sd-wert">{zed.betra || tt("noch einzutragen")}</span>
            : <GeduldigesFeld className="inp" aria-label={tt("Betra")} value={zed.betra || ""}
              placeholder={tt("noch einzutragen")}
              onCommit={(wert) => aendern(() => textFeldSetzen(zed, "betra", wert))} />}
        </div>
      </div>

      {/* ---------------- BEMERKUNGEN ---------------- */}
      <div className="sd-sek" data-anker="schicht-detail.bemerkungen">
        <h4 className="sd-sek-h">{tt("Bemerkungen")}{bemerkungen.length ? <span className="sd-zahl">{bemerkungen.length}</span> : null}</h4>
        {bemerkungen.length === 0 && (
          <div className="empty sd-leer" data-anker="schicht-detail.bemerkungen.leer">
            {tt("Keine Bemerkung für diesen Tag.")}
          </div>
        )}
        {bemerkungen.map((b, i) => (
          <div key={(b.id || "b") + "-" + i} className="sd-zeile sd-bemerkung"
            data-anker="schicht-detail.bemerkungen.zeile">
            <span className="sd-wert sd-bemerkung-t">{b.text}</span>
            <span className="sd-wert sd-mini">{[b.autor, zeitLesbar(b.zeit)].filter(Boolean).join(" · ")}</span>
            <span className="wchip slate sd-geltung">{tt(GELTUNG_LABEL[b.geltung] || b.geltung)}</span>
            <QuellePastille wert={b} />
            <Roh wert={b} />
          </div>
        ))}
        {!lesen && (
          <div className="sd-neu" data-anker="schicht-detail.bemerkungen.neu">
            <input className="inp" value={neueBemerkung} aria-label={tt("Neue Bemerkung")}
              placeholder={tt("Neue Bemerkung")} onChange={(e) => setNeueBemerkung(e.target.value)} />
            <button className="btn-prim" data-anker="schicht-detail.bemerkungen.hinzufuegen"
              disabled={!String(neueBemerkung).trim()}
              title={!String(neueBemerkung).trim() ? tt("Eine Bemerkung braucht einen Text.") : ""}
              onClick={() => {
                const ok = aendern(() => bemerkungHinzufuegen(zed, {
                  id: neueTechnischeId("b"), text: neueBemerkung, autor: akteur, zeit: jetzt(),
                  quelle: QUELLE.HAND, geltung: GELTUNGEN[0],
                }));
                if (ok) setNeueBemerkung("");
              }}>{tt("Hinzufügen")}</button>
          </div>
        )}
      </div>
      {/* 01.10.2026 · Wortlaut 311 — les Bemerkungen passent AVANT le Nachweis :
          les cartes courtes se rangent ensemble dans les deux colonnes, et le
          Nachweis, large, ferme la page sur toute la largeur. */}
      {/* ============================================================
          PHASE S · 29.09.2026 (clause 231) — LE PANNEAU DOCUMENTAIRE.

          IL NE S AFFICHE QUE QUAND IL EST CABLE. `personen` vaut `null` tant
          que l'integrateur ne l'a pas passe, et c'est la difference qui compte :
          `null` n'est pas `[]`. Une liste VIDE veut dire « personne n'est
          inscrit ce jour-la », et le panneau le dit ; `null` veut dire « on ne
          m'a rien donne a lire », et alors le panneau se tait au lieu
          d'annoncer un Kasten sans materiel et sans equipe.

          La porte d'ecriture reste celle du Zusatz : le volet documentaire du
          jour vit DANS `z` (`z.lnw`), donc `onLnwAendern` est exactement
          `onAendern`. Les deux autres niveaux ont leur propre sortie, parce
          qu'ils touchent d'autres objets que cette cellule : le Kasten
          (`onNachweisAendern`) et une ligne de personnel (`onPersonAendern`).
          ============================================================ */}
      {personen !== null && (
        <div className="sd-sek sd-nachweis" data-anker="sd-nachweis">
          <h4 className="sd-sek-h">{tt("Nachweis dieser Schicht")}</h4>
          <NachweisPanel
            nachweis={nachweis} lnw={zed.lnw || null}
            datum={datum} wochentag={wochentag} von={von} bis={bis}
            personen={personen} kunde={kunde} nurLesen={lesen}
            planMaterial={planMaterial} planKunde={planKunde} planAnr={planAnr} planOrt={planOrt}
            onAnrAendern={onAnrAendern} onKundeAendern={onKundeAendern} kundenNamen={kundenNamen}
            onNachweisAendern={onNachweisAendern}
            onLnwAendern={(zNeu) => aendern(() => { const n = { ...zed }; if (zNeu && zNeu.lnw) n.lnw = zNeu.lnw; else delete n.lnw; return n; })}   /* 11.11 (audit F12) : le Nachweis du jour n'écrit QUE z.lnw — il remplaçait tout le Zusatz */
            onPersonAendern={onPersonAendern} />
        </div>
      )}

      </div>
    </section>
  );
}
