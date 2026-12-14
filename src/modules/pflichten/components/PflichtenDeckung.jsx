// ============================================================
//  LA LECTURE « DECKUNG » — une ligne par obligation, dans l'écran qui porte
//  déjà la complétude.
//
//  Concept « Josan, une entreprise vivante », VERSION 1 (Wortlaut 274), §5 :
//  « pour cet objet, cette activité et cette période, que faut-il établir,
//  avant quand, et qui peut le valider ? », et §15 critère 6 : « Une source
//  absente, refusée ou partielle produit une limite lisible, jamais un faux
//  zéro ou une fausse couverture. »
//
//  AUCUN ÉCRAN NEUF. Ce bloc se monte DANS le dossier du Mitarbeiter de la
//  Verwaltung, sous la Funktions-Lage : c'est là que la complétude se lit déjà,
//  et un onglet de plus aurait séparé la question (« quels papiers ? ») de sa
//  réponse (« pour quelle période, et qui valide ? »).
//
//  AUCUNE CLASSE NEUVE : `kf-liste`, `kf-item`, `kf-item-h`, `kf-item-t`,
//  `kf-chip`, `kf-item-g`, `kf-lt-akt`, `btn-ghost` — toutes déjà au gabarit.
//
//  LE STATUT EST DANS SA PASTILLE, jamais dans un pictogramme de bouton : le
//  « faux vert du pictogramme » a déjà coûté une revue. Et aucun bouton n'est
//  posé sans effet mesurable (S38) : sans `onNachweisAnlegen`, la ligne n'en
//  affiche AUCUN plutôt qu'un bouton mort.
//
//  LES TROIS ÉTATS SE VOIENT. Une obligation non mesurée porte sa pastille
//  bleue « nicht bewertet » et sa phrase ; elle n'est ni verte ni rouge. Quand
//  AUCUNE source n'a répondu, la liste disparaît et une seule ligne le dit :
//  un tableau vide se lirait comme « rien à faire ».
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { pflichtenFuer, offeneEntscheidungen, PFLICHT_ART, GRENZE } from "../../../lib/pflichten/registre.js"; import { deckungenVon, deckungsScore, DECKUNG, DECKUNG_ERGEBNISSE, DECKUNG_SATZ } from "../../../lib/pflichten/deckung.js"; import { medizinVerdeckt, medizinStand, serverTyp } from "../../verwaltung/medizinUrteil.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { useSinnMelden } from "../../zwillingZustand/assistenten.js"; import { pflichtenDeckungKonstate, pflichtenSinnName } from "../pflichtenDeckungSinn1214.js";

/** La couleur de la pastille, par résultat. `nicht_bewertet` est BLEU — ni vert
 *  (ce serait un faux vert) ni rouge (ce serait un reproche). */
const FARBE = Object.freeze({
  [DECKUNG.GEDECKT]: "gruen",
  [DECKUNG.TEILWEISE]: "orange",
  [DECKUNG.ZU_PRUEFEN]: "orange",
  [DECKUNG.FEHLT]: "rot",
  [DECKUNG.ABGELAUFEN]: "rot",
  [DECKUNG.ABGELEHNT]: "rot",
  [DECKUNG.NICHT_BEWERTET]: "blau",
});

/** Le mot court de la pastille. Clé de `tt()` : aucun nombre, aucun nom. */
const PASTILLE = Object.freeze({
  [DECKUNG.GEDECKT]: "gedeckt",
  [DECKUNG.TEILWEISE]: "teilweise gedeckt",
  [DECKUNG.ZU_PRUEFEN]: "zu prüfen",
  [DECKUNG.FEHLT]: "Nachweis fehlt",
  [DECKUNG.ABGELAUFEN]: "abgelaufen oder noch nicht gültig",
  [DECKUNG.ABGELEHNT]: "abgelehnt oder im Konflikt",
  [DECKUNG.NICHT_BEWERTET]: "nicht bewertet",
});

/** Le nom de la famille d'obligation. Clé de `tt()`. */
const ART_WORT = Object.freeze({
  [PFLICHT_ART.DOKUMENT]: "Nachweis",
  [PFLICHT_ART.QUALIFIKATION]: "Schein der Funktion",
  [PFLICHT_ART.UNTERWEISUNG]: "Unterweisung",
  [PFLICHT_ART.LEISTUNGSNACHWEIS]: "Leistungsnachweis",
  [PFLICHT_ART.KONTROLLE]: "Baustellenkontrolle",
  [PFLICHT_ART.CHECKLISTE]: "Checkliste",
});

/** La phrase d'une limite. Clé de `tt()` : la source, elle, voyage à côté — un
 *  nom de source dans la clé en ferait une chaîne par source. */
const GRENZE_WORT = Object.freeze({
  [GRENZE.QUELLE_STUMM]: "Quelle nicht gelesen: hier steht keine Null, sondern eine Lücke.",
  [GRENZE.QUELLE_UNLESBAR]: "Quelle geantwortet, aber nicht lesbar.",
  [GRENZE.QUELLE_UNBEKANNT]: "Unbekannter Quellenname: diese Angabe wurde nicht gelesen.",
  [GRENZE.KEIN_KATALOG]: "Kein Katalog der verpflichtenden Unterweisungen: ein Fehlen ist hier nicht messbar.",
  [GRENZE.FUNKTION_OHNE_ANFORDERUNG]: "Diese Funktion verlangt laut Katalog keinen Schein.",
  [GRENZE.FUNKTION_UNBEKANNT]: "Diese Funktionsschreibweise kennt der Katalog nicht.",
  [GRENZE.KEINE_FRIST_IM_DOMAENE]: "Keine Frist im Fachbereich hinterlegt.",
  [GRENZE.AUTORITAET_OFFEN]: "Freigebende Stelle noch nicht benannt.",
  [GRENZE.BLOCKIEREND_OFFEN]: "Sperrwirkung noch nicht entschieden.",
});

const DATUM_DE = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? m[3] + "." + m[2] + "." + m[1] : String(s || ""); };   // 11.11.2026 : un jour se lit « 31.12.2026 » sur un écran allemand, pas « 2026-12-31 »
const ZEITRAUM_WORT = (z) => (z && (z.von || z.bis) ? [z.von, z.bis].filter(Boolean).map(DATUM_DE).join(" → ") : "");   // D1 ↓ : une pièce que ce profil ne peut pas lire (médicale, ou sans catégorie — `serverTyp`) n'est ni présente ni absente
const VERDECKT = (p) => !!p && p.art === PFLICHT_ART.DOKUMENT && !!p.nachweisVerlangt && serverTyp({ kategorie: p.nachweisVerlangt.kategorie }) && medizinVerdeckt() && schalterAn("pflichten:medizin_unbewertet");   // INTERRUPTEUR, AUS par défaut : docs/schalter/pflichten-medizin-unbewertet.md
/**
 *  @param {object}   p
 *  @param {object}   p.objekt     `{ art, id, name }` — l'objet métier.
 *  @param {string[]|string|null} p.taetigkeit  l'activité (une fonction).
 *  @param {object|null} p.zeitraum `{ von, bis }` ISO, ou `null`.
 *  @param {object|null} p.quellen   les sources, par les noms de `QUELLEN_NAMEN`.
 *                                   Une clé absente est MUETTE, et se dit.
 *  @param {(pflicht:object)=>any} p.nachweiseFuer  la recherche autorisée. Elle
 *                                   rend `null` quand elle n'a pas pu lire :
 *                                   la ligne dira « nicht bewertet », jamais
 *                                   « fehlt ».
 *  @param {((pflicht:object)=>void)|null} p.onNachweisAnlegen  le geste. Absent
 *                                   = aucun bouton (S38).
 *  @param {Date|null} p.jetzt       l'instant (un banc le fixe).
 */
export default function PflichtenDeckung({
  objekt = null, taetigkeit = null, zeitraum = null, quellen = null,
  nachweiseFuer = null, onNachweisAnlegen = null, jetzt = null,
}) {
  // PLUSIEURS ACTIVITÉS, PAS SEULEMENT LA PREMIÈRE. Un homme peut exercer deux
  // fonctions (Zweitfunktion) : ne juger que la première laisserait le Schein de
  // la seconde hors de la lecture, en silence. Le registre répond par activité ;
  // on l'appelle donc une fois par activité et on réunit — les identifiants
  // étant déterministes, une obligation commune aux deux n'apparaît qu'une fois.
  const ergebnis = useMemo(() => {
    const liste = Array.isArray(taetigkeit) ? taetigkeit.filter(Boolean) : [taetigkeit];
    const teile = (liste.length ? liste : [null])
      .map((t) => pflichtenFuer({ objekt, taetigkeit: t, zeitraum, quellen, jetzt }));
    if (teile.length === 1) return teile[0];
    const vus = new Map();
    const grenzen = [];
    for (const r of teile) {
      for (const p of (r.pflichten || [])) if (!vus.has(p.id)) vus.set(p.id, p);
      for (const g of r.grenzen) grenzen.push(g);
    }
    // `gemessen` est vrai dès qu'UNE activité a su répondre ; les limites des
    // autres restent lisibles, et c'est tout l'objet du bloc « Grenzen ».
    const gemessen = teile.some((r) => r.gemessen);
    return {
      ...teile[0],
      gemessen,
      pflichten: gemessen ? [...vus.values()].sort((a, b) => a.id.localeCompare(b.id)) : null,
      grenzen,
    };
  }, [objekt, taetigkeit, zeitraum, quellen, jetzt]);

  const medT = medizinStand(); const deckungen = useMemo(() => { void medT; const r = deckungenVon(ergebnis.pflichten, (p) => { if (VERDECKT(p)) return null; try { return typeof nachweiseFuer === "function" ? nachweiseFuer(p) : null; } catch (e) { console.warn("[pflichten] nachweiseFuer", e); return null; } });
    return r.liste ? { ...r, liste: r.liste.map((x) => (VERDECKT(x.pflicht) ? { ...x, deckung: { ...x.deckung, blockierend: null } } : x)) } : r; }, [ergebnis, nachweiseFuer, medT]);   // D1 : « nicht bewertet », et aucun blocage affirmé sur une pièce invisible   // 11.11.2026 : une recherche absente ou qui jette rend « nicht bewertet » ligne par ligne — elle ne blanchit plus l'écran

  const score = useMemo(() => deckungsScore(deckungen), [deckungen]); useSinnMelden(pflichtenSinnName(objekt), pflichtenDeckungKonstate, objekt && deckungen && deckungen.liste ? { objekt, liste: deckungen.liste } : null);   /* AUTO-GELD 14.12 concept #133 : le sens Pflichten-Deckung (clé concept:lv_waechter_1214 + alle_sinne + ein_zustand ; AUS : rien n'est bâti, aucun appel) */
  // ------------------------------------------------------------
  //  S182-3 (BUGS-947) — UN VERT QUI COUVRAIT DES LIGNES NON COUVERTES.
  //
  //  La pastille du haut ne regardait que `score.blockierend.anzahl` et
  //  `score.unbekannt`. Une obligation FEHLT ou ABGELAUFEN qui n est pas
  //  BLOQUANTE (`blockierend: false`) ne touchait donc ni l un ni l autre : la
  //  carte s ouvrait sur un « gedeckt » VERT alors que le detail, juste en
  //  dessous, affichait la ligne en rouge. C est le faux vert que le §5 nomme
  //  — « une exigence ne disparait pas derriere un bon resume » — et celui qui
  //  lit la pastille sans deplier ne descend pas voir.
  //
  //  LA TROISIEME COULEUR EXISTAIT DEJA : `teilweise_gedeckt` est un resultat
  //  du modele, avec son orange et son mot (`FARBE`, `PASTILLE`). Rien de neuf
  //  n est invente ici, et aucune cle de langue n est ajoutee.
  //  `je` vient de `deckungsScore` : aucun compte n est refait a l ecran.
  // ------------------------------------------------------------
  const teilweise = useMemo(() => {   // 11.11.2026 (046-5) : le RÉSULTAT du haut ; 0 couverte n'est pas « teilweise » mais le pire non couvert
    if (!score.gemessen || !score.je) return false; if (score.je[DECKUNG.GEDECKT] > 0) return DECKUNG_ERGEBNISSE.some((e) => e !== DECKUNG.GEDECKT && e !== DECKUNG.NICHT_BEWERTET && score.je[e] > 0) && DECKUNG.TEILWEISE;
    return [DECKUNG.ABGELEHNT, DECKUNG.ABGELAUFEN, DECKUNG.FEHLT, DECKUNG.ZU_PRUEFEN, DECKUNG.TEILWEISE]
      .find((e) => score.je[e] > 0) || false;
  }, [score]);
  const offen = useMemo(() => offeneEntscheidungen(ergebnis), [ergebnis]);
  // audit modA 08.12 (clé `pflichten:audit_fix_modA_1208`, AUS par défaut) — UNE LIGNE ROUGE CONNUE NE SE CACHE PAS
  // DERRIÈRE UNE INCONNUE. AUS : une seule obligation « nicht bewertet » peignait la pastille du haut en bleu
  // « nicht bewertet », même quand une autre ligne, juste en dessous, était « Nachweis fehlt » (le §5 : « une exigence
  // ne disparaît pas derrière un résumé »). AN : le résultat connu le plus grave passe avant l'inconnue ; le compte
  // « nicht bewertet » reste dit sur la ligne de périmètre, juste en dessous.
  const bekanntVorUnbekannt = (() => { try { return schalterAn("pflichten:audit_fix_modA_1208"); } catch { return false; } })();
  const kopfStufe = score.blockierend && score.blockierend.anzahl ? "sperrend"
    : bekanntVorUnbekannt && teilweise ? "teilweise"
      : score.unbekannt ? "unbekannt" : teilweise ? "teilweise" : "gedeckt";

  // Les limites, dédoublonnées par (motif, source) : une même source muette
  // nommée par trois familles reste UNE limite.
  const grenzen = useMemo(() => {
    const vus = new Set();
    return (ergebnis.grenzen || []).filter((g) => {
      const k = g.grund + "|" + (g.quelle || "");
      if (vus.has(k)) return false;
      vus.add(k);
      return true;
    });
  }, [ergebnis]);

  const zr = ZEITRAUM_WORT(ergebnis.zeitraum);

  return (
    // 01.10.2026 · clause 311 (étalon §4, sixième faute) — `ganz` : la liste
    // n'a plus de cadre à hauteur bornée qui défile DANS la page qui défile.
    // Vu sur la capture d'avant : la cinquième obligation était coupée à
    // mi-carte au bord du cadre. `pfl-deckung` porte la mise en page du bloc
    // REDESIGN-311 · PFLICHTEN-DECKUNG.
    <div className="kf-liste ganz pfl-deckung" data-anker="pflichten.deckung" data-testid="pflichten-deckung"
      style={{ marginBottom: 10 }}>

      <div className="kf-item blau" data-anker="pflichten.kopf">
        <div className="kf-item-h">
          <b className="kf-item-t">🛡 {tt("Pflichten und Deckung")}{zr ? " · " + zr : ""}</b>
          {score.gemessen && !score.umfang.pflichten && schalterAn("pflichten:umfang0_ohne_plakette") ? null /* D2, INTERRUPTEUR AUS par défaut (docs/schalter/pflichten-umfang0-ohne-plakette.md) : aucune obligation, aucune pastille */ : score.gemessen
            ? (
              <span className={"kf-chip " + (kopfStufe === "sperrend" ? "rot"
                : kopfStufe === "unbekannt" ? "blau" : kopfStufe === "teilweise" ? FARBE[teilweise] : "gruen")}>
                {kopfStufe === "sperrend"
                  ? tt("sperrende Pflicht offen")
                  : kopfStufe === "unbekannt" ? tt("nicht bewertet")
                    : kopfStufe === "teilweise" ? tt(PASTILLE[teilweise]) : tt("gedeckt")}
              </span>)
            : <span className="kf-chip blau">{tt("nicht gemessen")}</span>}
        </div>
        {/* LE SCORE MONTRE SON PÉRIMÈTRE, SES INCONNUES ET SES BLOCAGES (§5),
            et jamais un pourcentage qui les mêlerait. Les trois nombres sont
            lus de `deckungsScore` ; aucun n'est recalculé ici. */}
        {score.gemessen && (
          <div className="kf-item-g">
            {tt("Umfang")}: {score.umfang.pflichten} · {tt("nicht bewertet")}: {score.unbekannt}
            {" · "}{tt("sperrend")}: {score.blockierend.anzahl}
          </div>)}
      </div>

      {!ergebnis.gemessen && (
        <div className="kf-item blau" data-anker="pflichten.nicht-gemessen">
          <div className="kf-item-g">
            {tt("Nicht gemessen: keine der befragten Quellen hat geantwortet. Das ist keine Null.")}
          </div>
        </div>)}

      {ergebnis.gemessen && !ergebnis.pflichten.length && (
        <div className="kf-item blau" data-anker="pflichten.liste">
          <div className="kf-item-g">
            {tt("Aus den gelesenen Quellen folgt hier keine Pflicht.")}
          </div>
        </div>)}

      {ergebnis.gemessen && !!ergebnis.pflichten.length && (
        <div data-anker="pflichten.liste">
          {deckungen.liste.map((x, i) => {
            const p = x.pflicht;
            const d = x.deckung;
            const nom = (p.nachweisVerlangt && (p.nachweisVerlangt.typName
              || p.nachweisVerlangt.vorlage
              || (Array.isArray(p.nachweisVerlangt.titel)
                ? p.nachweisVerlangt.titel.join(" / ") : p.nachweisVerlangt.titel)))
              || tt(ART_WORT[p.art] || "Nachweis");
            return (
              <div key={p.id} className={"kf-item " + FARBE[d.ergebnis]}
                data-anker={"pflichten.zeile-" + i}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{tt(ART_WORT[p.art] || "Nachweis")} · {nom}</b>
                  {/* LE STATUT DANS SA PASTILLE. */}
                  <span className={"kf-chip " + FARBE[d.ergebnis]}>{tt(PASTILLE[d.ergebnis])}</span>
                </div>
                <div className="kf-item-g">{tt(DECKUNG_SATZ[d.ergebnis])}</div>
                {/* L'ÉCHÉANCE ET L'AUTORITÉ, OU LEUR ABSENCE NOMMÉE. Un champ
                    tu se lirait comme « pas d'échéance ». */}
                <div className="kf-item-g">
                  {p.frist
                    ? tt("Frist") + ": " + DATUM_DE(p.frist.am)
                    : tt(GRENZE_WORT[GRENZE.KEINE_FRIST_IM_DOMAENE])}
                  {" · "}
                  {p.freigabeAutoritaet
                    ? tt("Freigabe") + ": " + String(p.freigabeAutoritaet).replace(/[a-z]+/g, (k) => DROLE_LABEL[k] || k)   // P076-F6 : le NOM du profil, pas sa clé
                    : tt(GRENZE_WORT[GRENZE.AUTORITAET_OFFEN])}
                  {p.blockierend === null
                    ? " · " + tt(GRENZE_WORT[GRENZE.BLOCKIEREND_OFFEN]) : ""}
                </div>
                {/* LE DÉTAIL PAR PARTIE (§5), seulement quand il y en a
                    plusieurs : une pièce unique n'a rien à détailler. */}
                {d.teile.length > 1 && (
                  <div className="kf-item-g">
                    {d.teile.map((t) => DATUM_DE(t.schluessel) + " " + tt(PASTILLE[t.ergebnis])).join(" · ")}
                  </div>)}
                {/* L'EXCEPTION AUTORISÉE : ses quatre champs, et la phrase qui
                    empêche de la lire comme une preuve (§5). */}
                {d.ausnahme && (
                  <div className="kf-item-g">
                    {tt("Genehmigte Ausnahme")}: {d.ausnahme.grund} · {d.ausnahme.umfang}
                    {" · "}{d.ausnahme.autor} · {d.ausnahme.dauer}
                    {" — "}{tt("Sie erlaubt die Handlung; sie ersetzt keinen Nachweis.")}
                  </div>)}
                {/* LE GESTE. Posé SEULEMENT quand l'hôte en fournit un, et
                    seulement là où il a un sens : un document attendu.
                    Le type vient de la LIGNE que l'opérateur a sous les yeux,
                    donc d'un choix — ce n'est pas le défaut S21, où le
                    formulaire s'ouvrait sur le premier type du catalogue. */}
                {!!onNachweisAnlegen && p.art === PFLICHT_ART.DOKUMENT
                  && d.ergebnis !== DECKUNG.GEDECKT && (
                  <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
                    <button className="btn-ghost sm" data-anker={"pflichten.geste-" + i}
                      onClick={() => onNachweisAnlegen(p)}>
                      ＋ {tt("Nachweis hinzufügen")}
                    </button>
                  </div>)}
              </div>);
          })}
        </div>)}

      {!!grenzen.length && (
        <div className="kf-item blau" data-anker="pflichten.grenzen">
          <div className="kf-item-h"><b className="kf-item-t">{tt("Grenzen dieser Lesung")}</b></div>
          {grenzen.map((g) => (
            <div key={g.grund + "|" + (g.quelle || "")} className="kf-item-g">
              {tt(GRENZE_WORT[g.grund] || "Quelle nicht gelesen: hier steht keine Null, sondern eine Lücke.")}
              {g.quelle ? " (" + g.quelle + ")" : ""}
            </div>))}
        </div>)}

      {/* LES DÉCISIONS QUI MANQUENT NE SONT PAS DES MANQUEMENTS. §16 :
          « Obligations : nommer les autorités, échéances, exigences bloquantes
          et exceptions autorisées » est une décision de Proprietaire. Elle se montre
          à part, pour que personne ne la lise comme une faute de la maison. */}
      {offen.gemessen && (!!offen.autoritaet.length || !!offen.frist.length
        || !!offen.blockierend.length) && (
        <div className="kf-item blau" data-anker="pflichten.offen">
          <div className="kf-item-g">
            {tt("Noch zu entscheiden (nicht zu beheben)")}: {tt("Freigabe")} {offen.autoritaet.length}
            {" · "}{tt("Frist")} {offen.frist.length}
            {" · "}{tt("sperrend")} {offen.blockierend.length}
          </div>
        </div>)}
    </div>);
}
