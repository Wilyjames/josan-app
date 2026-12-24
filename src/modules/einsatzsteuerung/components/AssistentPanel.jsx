// ============================================================
//  AssistentPanel — W4 · 29.09.2026 (clauses 228 et 241 ④).
//
//  IL REMPLACE LE PANNEAU REPLIE de l'assistant (App.jsx `freiOpen[d]`,
//  l.6816–7060 sur la tete du 29.09), qui montrait une liste de pastilles
//  et un depliant « ⓘ » par candidat.
//
//  CE QU'IL AJOUTE, ET POURQUOI.
//   · « Vorschläge » — ce que le systeme propose POUR CE JOUR, selon le
//     style de la maison (planungsVorschlaege.js). Chaque carte porte sa
//     confiance ET SON FONDEMENT (« 7 von 9 Wochen ») : une confiance sans
//     sa base est un nombre qu'on ne peut pas contester.
//   · « Kandidaten » — le classement existant, mais chaque candidat se
//     deplie sur SES RAISONS (planungsErklaerung.js), les refus de la porte
//     en tete avec leur motif.
//   · « Warum » — ce que le bareme tient pour important, critere par
//     critere, avec sa part QUAND elle existe et « nicht begrenzt » quand
//     elle n'existe pas. Jamais un pourcentage invente.
//
//  CE QU'IL N'EST PAS. Il n'ecrit rien et n'interroge aucune porte
//  lui-meme : `onUebernehmen` et `onEinplanen` sortent vers l'appelant, qui
//  passe par la MEME porte que la saisie (`setP` / « 1-Klick einplanen »).
//  Un ecran ne detient pas le droit d'ecrire — meme regle que SchichtDetail.
//
//  LES REGLES DE LA CHARTE QU'IL APPLIQUE.
//   · un statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton ;
//   · tout bouton qui refuse DIT POURQUOI (`title`), et il est desactive ;
//   · l'etat vide dit POURQUOI il est vide — jamais un tiret ;
//   · une valeur inconnue s'ecrit « nicht bekannt », jamais un zero ;
//   · sous 430 px : une colonne, cibles de 44 px, aucun defilement
//     horizontal, actions en bas ;
//   · toutes les couleurs viennent des jetons de P0 — aucune couleur en dur,
//     aucun !important.
//
//  ANCRES : `data-anker` sur chaque zone et chaque geste (clause 232). Elles
//  sont STABLES et se composent du jour et du Kasten quand il en faut un,
//  pour qu'une recette puisse viser une carte precise.
// ============================================================
import { useMemo, useRef, useState } from "react"; import { useNachDemZeichnen } from "../../../lib/nachDemZeichnen.js";
import { tapSperre } from "../tapSperre.js";   // Revue M1 11.11 : double tap = une seule écriture
import { tt } from "../../../i18n.js"; import { useSinnMelden, planungHerkunft, planungKonstate } from "../../zwillingZustand/assistenten.js";
import { kandidatErklaerung, erklaerungSumme, gewichtsUebersicht, RICHTUNG } from "../../../lib/planungsErklaerung.js";
import { VORSCHLAG_ART, HINDERNIS } from "../../../lib/planungsVorschlaege.js";
import { sperrText } from "../logic.js"; import { useTagUrteile } from "../../planenSmart/planung/useTagUrteile.js"; import { KandidatMachbar, KommtNicht } from "../../planenSmart/planung/Machbar.jsx";   // S6-PLANEN (josan:zwilling_eins_1223)
import FragWerEsWeiss from "../../planenSmart/gemeinsam/FragWerEsWeiss.jsx"; import { funktionsKuerzel, funktionsCode } from "../../../lib/funktionen.js"; import { r36An } from "../../zwillingRegler/r36/schalter.js"; import WirkungsRang from "../../zwillingRegler/r36/WirkungsRang.jsx"; import LehrenNebenan from "../../zwillingRegler/r36/LehrenNebenan.jsx"; import { q3An } from "../../zwillingRegler/q3/schalter.js"; import { Q3_TAB_CSS } from "../../zwillingRegler/q3/stil.js";   // Z1 raccordement 3 (13.12) : onglet « Wirkung », clé zwilling:raccord_36_1213 (AUS : rien) · Q3 (13.12) : LehrenNebenan — le Planungsassistent lit les leçons d'Erfahrung (même clé, AUS : rien) · Q3 (13.12) : onglet actif lisible en sombre (clé zwilling:q3_konzept_1213, AUS : rien)

const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

/** La largeur est LUE, pas supposee (meme precaution que SchichtDetail : la
 *  maison a deja paye un clic hors ecran pour avoir suppose). Hors
 *  navigateur elle vaut 0 et la mise en page reste celle du bureau. */
function fensterBreite() {
  try {
    return (typeof window !== "undefined" && window && Number(window.innerWidth)) || 0;
  } catch { return 0; }
}
const TELEFON_BREITE = 430;

/** Le ton de la pastille d'une famille de proposition. Un TON, pas un
 *  jugement : le Sakra manquant est de la securite, un avertissement est
 *  ambre, le reste est neutre. */
const ART_TON = {
  [VORSCHLAG_ART.LUECKE]: "amber",
  [VORSCHLAG_ART.SAKRA]: "red",
  [VORSCHLAG_ART.STAMMTEAM]: "blue",
  [VORSCHLAG_ART.PERSON]: "slate",
  [VORSCHLAG_ART.WARNUNG]: "amber",
};
const ART_WORT = {
  [VORSCHLAG_ART.LUECKE]: "Offene Funktion",
  [VORSCHLAG_ART.SAKRA]: "Sakra",
  [VORSCHLAG_ART.STAMMTEAM]: "Stammteam",
  [VORSCHLAG_ART.PERSON]: "Person",
  [VORSCHLAG_ART.WARNUNG]: "Hinweis",
};
/** 01.10.2026 · S2 — LES MOTIFS DE LA BEDARFSPROGNOSE, EN MOTS DEJA TRADUITS.
 *  Cinq des huit phrases EXISTENT au dictionnaire depuis longtemps (la porte du
 *  planning les ecrit deja) : on les cite, on n en fabrique pas des jumelles.
 *  Un code nu a l ecran serait un code deguise en libelle (K-1676). */
const AUSNAHME_WORT = {
  abwesend: "abwesend",
  schulung: "Schulung",
  nicht_verfuegbar: "nicht verfügbar",
  nachweis: "Nachweis fehlt, abgelaufen oder nicht kontrolliert — Sperre eingeschaltet",
  schein_fehlt: "ohne Schein",
  schein_abgelaufen: "Schein abgelaufen",
  anderweitig_eingeplant: "anderweitig eingeplant",
  verfuegbarkeit_nicht_erklaert: "Verfügbarkeit nicht erklärt",
  verfuegbarkeit_nicht_gelesen: "Verfügbarkeit nicht gelesen", nachweis_offen: "Nachweis noch nicht geprüft", schein_offen: "kein Schein eingetragen",
};

const HINDERNIS_WORT = {
  [HINDERNIS.MONAT]: "Monat abgeschlossen — keine Änderung möglich",
  [HINDERNIS.NUR_LESEN]: "Nur lesen",
  [HINDERNIS.KEIN_PLATZ]: "Keine freie Zeile in diesem Kasten",
};

/** Le fondement d'une confiance, en toutes lettres : « 7 von 9 Wochen ».
 *  Sans base, on ecrit « nicht bekannt » — jamais un pourcentage seul, qui
 *  laisserait croire a une mesure qu'on n'a pas. */
function basisText(basis) {
  const b = basis || null;
  if (!b || !b.vonWochen) return tt("nicht bekannt");
  return `${b.wochen || 0} ${tt("von")} ${b.vonWochen} ${tt("Wochen")}`;
}

/** Une raison, rendue. Le signe, le libelle, la valeur (avec son unite), le
 *  produit. Un terme qui ne pese pas garde sa ligne et dit pourquoi. */
function GrundZeile({ g, anker }) {
  const sperre = g.richtung === RICHTUNG.SPERRE;
  const ton = sperre ? "red" : g.richtung === RICHTUNG.PLUS ? "green"
    : g.richtung === RICHTUNG.MINUS ? "amber" : "slate";
  return (
    <div className={"w4a-grund" + (g.punkte || sperre ? "" : " w4a-inert")} data-anker={anker}>
      <span className={"wchip " + ton} title={sperre ? tt("Von der Planungs-Tür gesperrt") : tt("Beitrag zum Rang")}>
        {sperre ? "⛔" : g.richtung === RICHTUNG.NULL ? "0" : g.richtung}
      </span>
      <span className="w4a-grund-t">{g.text}</span>
      <span className="w4a-grund-w">
        {g.wertText}{g.einheit && !g.unbekannt ? ` ${g.einheit}` : ""}
      </span>
      <span className="w4a-grund-p num">
        {sperre ? "—" : `${g.punkte > 0 ? "+" : ""}${Math.round(g.punkte * 10) / 10}`}
      </span>
      {g.grund ? <em className="w4a-grund-m">{g.grund}</em> : null}
    </div>
  );
}

const LEERE_LISTE = [];
export default function AssistentPanel({
  // Le jour et le chantier — l'en-tete du panneau.
  tag = 0, baustelle = "", kunde = "", datumLabel = "",
  // 30.09.2026 · W5, S35 — LE FORMATEUR DE DATE, ET POURQUOI IL EST ICI.
  //
  // `datumLabel` est le jour DEJA mis en mots (une chaine, pour l'en-tete) ;
  // celui-ci est la FONCTION que `sperrText` attend en troisieme argument.
  // Sans elle, le motif d'un blocage perd son « depuis quand » : le panneau
  // dirait « Prüfungsschein (abgelaufen) » la ou la cellule du plan dit
  // « …(abgelaufen) · 12.09.2026 ». S35 tient que « la porte et l'assistant
  // disent le MEME mot » — deux surfaces d'un seul fait ne se contredisent
  // pas. Absente, le panneau lit ce qu'il lisait avant : rien n'est desarme.
  datumFormat = null,
  // Ce que l'appelant a DEJA calcule. Rien n'est recalcule ici : deux
  // calculs d'un meme fait sont deux endroits ou il peut diverger.
  vorschlaege: alleVorschlaege = LEERE_LISTE, kandidaten = LEERE_LISTE, gesperrt = null, nachgereiht = null,
  // De quoi expliquer un candidat — le contexte de l'assistant et les
  // options du score, tels que `befundFor` les a formes.
  ctx = {}, erklaerungOpt = {}, gewichte = null,
  // Le filtre par fonction : la liste des fonctions OUVERTES ce jour-la.
  funktionen = [], funktion = "", onFunktion = null,
  // L'etat du style, deja mis en mots par `stilText`.
  stilText = "",
  // Les gestes. Ils SORTENT — la porte est chez l'appelant.
  onUebernehmen = null, onAblehnen = null, onEinplanen = null, onSchliessen = null,
  // Le verdict de la porte pour « einplanen », rendu par l'appelant :
  // `{erlaubt, grund}`. Absent, le bouton reste ouvert comme avant.
  pruefe = null,
  // Les pastilles que le Kasten sait deja poser (Auslastung, km, Note…).
  // Elles arrivent en fonction : ce panneau n'en recalcule aucune.
  pastillen = null,
  nurLesen = false,
  // La section ouverte et le candidat deplie AU DEPART. Ce ne sont pas des
  // commodites de banc : rouvrir le panneau sur la section qu'on venait de
  // lire est ce que l'Einsatzleiter attend, et l'appelant est le seul a
  // savoir ce qu'il lisait. Ils n'ont pas d'autre effet — l'etat reste
  // interne au panneau.
  sektionStart = "vorschlaege", offenStart = "",
  // DEUX EMPLACEMENTS, ET PAS UNE SECONDE IMPLEMENTATION.
  //  · `kopfExtra` : la bande de faits du jour que le panneau replie portait
  //    deja (Sakra ok, cout de l'equipe, vehicules libres). Elle est calculee
  //    par App.jsx et elle y reste — la refaire ici en serait une deuxieme
  //    version, la famille de pannes que U0.2 a fermee.
  //  · `barem` : le reglage des poids. `BaremEditor` existe depuis E7 et
  //    `gewichteFuer`/`STRATEGIE` tiennent la regle. La section « Warum »
  //    EXPLIQUE le bareme ; elle ne le reimplemente pas, elle lui fait une
  //    place.
  kopfExtra = null, barem = null,
  // ------------------------------------------------------------
  //  01.10.2026 · S2 (Wortlaut 274) — LA BEDARFSPROGNOSE, DANS L ECRAN DE
  //  PLANIFICATION QUI EXISTE DEJA.
  //
  //  Le concept concret §2 veut le tableau « KW, fonction, besoin confirme,
  //  capacite mobilisable, deficit » la ou l on planifie — et « aucun ecran
  //  neuf ». Il arrive DEJA CALCULE (`lib/bedarfsprognose.js`, pur) : ce
  //  panneau n en recalcule pas une ligne, exactement comme pour les candidats
  //  et les propositions.
  //
  //  `null` = l appelant ne l a pas mesuree, ET ALORS L ONGLET N APPARAIT PAS.
  //  C est S38 : aucun bouton sans effet mesurable, et aucun onglet qui
  //  ouvrirait un tableau vide en laissant croire a un calcul qui n a pas eu
  //  lieu. Un objet dont `zeilen` vaut `null` est autre chose : les sources
  //  n ont pas repondu, l onglet paraît et il le DIT.
  // ------------------------------------------------------------
  bedarf: bedarfQuelle = null,
  machbar = null,   // S6-PLANEN : { week, posten, matrix } quand josan:zwilling_eins_1223 est AN ; null : la liste d'hier
}) { const bedarf = useNachDemZeichnen(bedarfQuelle); useSinnMelden(planungHerkunft({ datum: erklaerungOpt && erklaerungOpt.datum, baustelle, kunde }) || "planung_ohne_tag", planungKonstate, { vorschlaege: alleVorschlaege, datum: erklaerungOpt && erklaerungOpt.datum, baustelle, kunde, nurLesen });   /* Z1 ligne 8 (zwilling:alle_sinne_1213, AUS : rien n'est bâti) : les manques du Planungsassistent → file du Zwilling */   // R3.4 : une FONCTION (le Wochenplan) se calcule après le premier dessin ; d'ici là `rechnet`
  const [offen, setOffen] = useState(offenStart);        // le candidat deplie
  const [sektion, setSektion] = useState(sektionStart);
  const breite = fensterBreite();
  const telefon = breite > 0 && breite <= TELEFON_BREITE;
  const lesen = nurLesen === true;

  const gesperrtePersonen = (gesperrt && Array.isArray(gesperrt.personen)) ? gesperrt.personen : [];
  // 30.09.2026 · W5, S35 — LA FENETRE DE DIX, REPRISE DE L ECRAN D AVANT.
  // Le panneau replie d App.jsx n en montrait que `VU_KANDIDATEN` (dix) et
  // comptait le reste. Le deplacement dans ce composant avait emporte la
  // troncature : 126 bloques se seraient deroules d un coup. La regle est
  // ecrite ICI, avec son nom, pour qu on la voie.
  const GESPERRT_FENSTER = 10;
  const gesperrteGezeigt = gesperrtePersonen.slice(0, GESPERRT_FENSTER);
  const gesperrteRest = Math.max(0, gesperrtePersonen.length - gesperrteGezeigt.length);
  const nachgereihtNamen = new Set(((nachgereiht && nachgereiht.namen) || []));
  const uebersicht = gewichtsUebersicht(gewichte, tt);

  const erklaerungVon = (name, gruende) => kandidatErklaerung(
    { name, gruende: gruende || [], ...erklaerungOpt, gewichte },
    ctx, tt, { dateLabel: erklaerungOpt && erklaerungOpt.dateLabel },
  );

  // Revue M1 (11.11) : un double tap planifiait la personne visée ET la suivante, glissée sous le doigt.
  const darfTippen = useRef(tapSperre()).current;
  const uebernehmen = (v) => { if (!lesen && typeof onUebernehmen === "function" && darfTippen()) onUebernehmen(v); };
  const ablehnen = (v) => { if (typeof onAblehnen === "function") onAblehnen(v); };

  const vorschlagSperrText = (v) => {
    const teile = [];
    if (v.hindernis) teile.push(tt(HINDERNIS_WORT[v.hindernis] || v.hindernis));
    if (v.gruende && v.gruende.length) teile.push(sperrText(v.gruende, tt, datumFormat));
    if (!v.aenderungen || !v.aenderungen.length) teile.push(tt("Kein Vorschlag zum Übernehmen"));
    return teile.filter(Boolean).join(" · ");
  };

  // LE FILTRE A UN EFFET ICI AUSSI, ET PAS SEULEMENT CHEZ L'APPELANT. Le
  // classement des candidats depend de la fonction visee : c'est l'appelant
  // qui le recalcule (`onFunktion`). Les PROPOSITIONS, elles, sont deja
  // calculees — le filtre les reduit sur place. Un filtre qui ne changerait
  // qu'une des deux listes se lirait comme s'il n'avait pas pris.
  // Les AVERTISSEMENTS restent : ils disent ce qui manque, et un manque ne
  // se filtre pas.
  const filterCode = funktion ? funktionsCode(funktion) : null;
  // S6-PLANEN : le juge du Planspiel sur les mêmes candidats. Qui ne peut pas venir (véhicule, trajet, lit) n'est plus proposé, et sa raison se lit.
  const zuPruefen = useMemo(() => (machbar ? [...kandidaten, ...alleVorschlaege.flatMap((v) => (v.daten && v.daten.namen) || [])] : []), [machbar, kandidaten, alleVorschlaege]);
  const mach = useTagUrteile(machbar, zuPruefen), kommtNicht = (n) => { const u = mach.urteil(n); return !!u && u.stand === "nicht_moeglich"; };
  const vorschlaege = !mach.an ? alleVorschlaege : alleVorschlaege.filter((v) => v.art === VORSCHLAG_ART.WARNUNG || !((v.daten && v.daten.namen) || []).some((n) => kommtNicht(n) && mach.urteil(n).hindernis !== "personal"));
  const kandidatenDa = mach.an ? kandidaten.filter((n) => !kommtNicht(n)).map((n, i) => [n, i, (mach.urteil(n) || {}).nachrang ? 1 : 0]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(([n]) => n) : kandidaten;   // S6 : qui a encore besoin d'un lit ou d'un véhicule vient après
  const gezeigteVorschlaege = !filterCode ? vorschlaege : vorschlaege.filter((v) => {
    if (v.art === VORSCHLAG_ART.WARNUNG) return true;
    const c = v.daten && v.daten.funktion ? funktionsCode(v.daten.funktion) : null;
    // Une proposition SANS fonction connue reste visible : la cacher sur un
    // filtre reviendrait a la faire disparaitre pour une valeur qu'on n'a pas.
    return !c || c === filterCode;
  });

  return (
    <section className={"w4a card" + (telefon ? " w4a-telefon" : "")}
      data-anker="w4-assistent" aria-label={tt("Planungs-Assistent")}>

      {/* ---------- EN-TETE : le jour, la Baustelle, l'etat du style ---------- */}
      <header className="w4a-kopf schirm-kopf" data-anker="w4-assistent-kopf">
        <div className="w4a-kopf-t">
          <h3 id="w4a-titel">🧠 {tt("Planungs-Assistent")}</h3>
          <div className="w4a-sub">
            {tt(TAGE[Number(tag) % 7] || TAGE[0])}
            {datumLabel ? ` · ${datumLabel}` : ""}
            {baustelle ? ` · ${baustelle}` : ""}
            {kunde ? ` · ${kunde}` : ""}
            {lesen ? ` · ${tt("Nur lesen")}` : ""}
          </div>
          {stilText ? <div className="w4a-stil" data-anker="w4-assistent-stil">{stilText}</div> : null}
        </div>
        <button type="button" className="w4a-x" data-anker="w4-assistent-schliessen"
          aria-label={tt("Schließen")} title={tt("Schließen")}
          onClick={() => typeof onSchliessen === "function" && onSchliessen()}>✕</button>
      </header>

      {/* ---------- LE FILTRE PAR FONCTION ---------- */}
      {/* ---------- LA BANDE DE FAITS DU JOUR, telle que l'appelant la tient ---------- */}
      {kopfExtra ? <div className="w4a-fakten" data-anker="w4-assistent-fakten">{kopfExtra}</div> : null}

      <div className="w4a-filter" data-anker="w4-assistent-filter" role="group"
        aria-label={tt("Nach Funktion filtern")}>
        <button type="button" className={"chip-pick" + (funktion ? "" : " on")}
          data-anker="w4-filter-alle" aria-pressed={!funktion}
          onClick={() => typeof onFunktion === "function" && onFunktion("")}>{tt("Alle")}</button>
        {(funktionen || []).filter(Boolean).map((f) => {
          const code = funktionsCode(f);
          return (
            <button key={f} type="button" className={"chip-pick" + (funktion === f ? " on" : "")}
              data-anker={`w4-filter-${code || f}`} aria-pressed={funktion === f}
              title={String(f)}
              onClick={() => typeof onFunktion === "function" && onFunktion(f)}>
              {funktionsKuerzel(code) || String(f)}
            </button>
          );
        })}
      </div>

      {/* ---------- LES TROIS SECTIONS ---------- */}
      {q3An() ? <style data-anker="q3-tab-stil">{Q3_TAB_CSS}</style> : null}<div className="w4a-seg seg" data-anker="w4-assistent-sektionen" role="tablist">
        {[["vorschlaege", "Vorschläge", gezeigteVorschlaege.length],
          ["kandidaten", "Kandidaten", kandidatenDa.length],
          ["warum", "Warum", null],
          // S2 : l onglet n existe QUE si la prevision a ete passee. Son
          // compte est le nombre de lignes, et `null` quand les sources n ont
          // pas repondu — jamais un zero qui dirait « aucun besoin ».
          ...(bedarf ? [["bedarf", "Bedarf", bedarf.rechnet ? "…" : Array.isArray(bedarf.zeilen) ? bedarf.zeilen.length : null]] : []), ...(r36An() ? [["wirkung", "Wirkung", kandidatenDa.length]] : []),
        ].map(([id, wort, n]) => (
            <button key={id} type="button" role="tab" aria-selected={sektion === id}
              className={"chip-pick" + (sektion === id ? " on" : "")}
              data-anker={`w4-sektion-${id}`}
              onClick={() => setSektion(id)}>
              {tt(wort)}{n == null ? "" : ` (${n})`}
            </button>
          ))}
      </div>

      {/* ============================================================
          SECTION 1 — LES PROPOSITIONS
          ============================================================ */}
      {sektion === "vorschlaege" && (
        <div className="w4a-liste" data-anker="w4-vorschlaege">
          {!gezeigteVorschlaege.length && (
            // `.empty` dit CE QUI manque, `.empty-grund` dit POURQUOI. La
            // premiere version mettait `stilText` a la place du motif : sur
            // un style reconnu elle affichait « Stil aus 6 Wochen » comme
            // raison d'un ecran vide, ce qui n'en est pas une.
            <div className="empty" data-anker="w4-vorschlaege-leer">
              {tt("Der Assistent hat für diesen Tag nichts vorzuschlagen.")}
              {stilText ? <span className="empty-grund">{stilText}</span> : null}
            </div>
          )}
          {gezeigteVorschlaege.map((v) => {
            const warnung = v.art === VORSCHLAG_ART.WARNUNG;
            const refus = vorschlagSperrText(v);
            const kann = !lesen && v.anwendbar && !warnung;
            return (
              <article key={v.schluessel} className={"w4a-karte card" + (warnung ? " w4a-warnung" : "")}
                data-anker={`w4-vorschlag-${v.schluessel}`}>
                <div className="w4a-karte-kopf">
                  <span className={"wchip " + (ART_TON[v.art] || "slate")}
                    title={tt("Art des Vorschlags")}>{tt(ART_WORT[v.art] || v.art)}</span>
                  <b className="w4a-karte-t">{tt(v.titelSchluessel)}</b>
                  {v.daten && v.daten.funktionKurz
                    ? <span className="wchip slate" title={String(v.daten.funktion || "")}>{v.daten.funktionKurz}</span>
                    : null}
                </div>
                {v.daten && (v.daten.namen || []).length
                  ? <div className="w4a-karte-namen" data-anker={`w4-vorschlag-namen-${v.schluessel}`}>
                    {v.daten.namen.join(" · ")}
                  </div> : null}
                <p className="w4a-karte-e">{tt(v.erklaerungSchluessel)}</p>
                <div className="w4a-karte-basis" data-anker={`w4-vorschlag-basis-${v.schluessel}`}>
                  <span className="k">{tt("Grundlage")}</span>
                  <span className="v">{basisText(v.basis)}</span>
                  <span className="r">
                    {v.vertrauen == null
                      ? tt("nicht bekannt")
                      : `${tt("Vertrauen")} ${Math.round(v.vertrauen * 100)} %`}
                  </span>
                  {v.daten && v.daten.quelle === "kunde"
                    ? <span className="wchip slate" title={tt("Gewohnheit dieses Kunden, nicht dieser Baustelle")}>
                      {tt("vom Kunden")}</span> : null}
                </div>
                {refus ? <div className="w4a-karte-refus field-fehler"
                  data-anker={`w4-vorschlag-refus-${v.schluessel}`}>{refus}</div> : null}
                {!warnung && (
                  <div className="w4a-karte-akt aktionen-unten">
                    <button type="button" className="btn-prim" disabled={!kann}
                      data-anker={`w4-vorschlag-uebernehmen-${v.schluessel}`}
                      title={kann ? tt("Vorschlag übernehmen — wird über dieselbe Tür gesetzt wie eine Eingabe")
                        : (refus || tt("Nur lesen"))}
                      onClick={() => uebernehmen(v)}>✓ {tt("Übernehmen")}</button>
                    <button type="button" className="btn-ghost"
                      data-anker={`w4-vorschlag-ablehnen-${v.schluessel}`}
                      title={tt("Diesen Vorschlag für diese Woche nicht mehr zeigen")}
                      onClick={() => ablehnen(v)}>{tt("Nicht vorschlagen")}</button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ============================================================
          SECTION 2 — LES CANDIDATS, ET CE QUE LA PORTE A DIT
          ============================================================ */}
      {sektion === "kandidaten" && (
        <div className="w4a-liste" data-anker="w4-kandidaten">
          {/* Les ⛔ EN PREMIER : ceux que la porte ecarte, avec son motif.
              Les cacher serait le filtre silencieux que le n°325 a chasse. */}
          {gesperrtePersonen.length > 0 && (
            <div className="w4a-gruppe" data-anker="w4-kandidaten-gesperrt">
              <div className="w4a-gruppe-t">
                <span className="wchip red">⛔ {(gesperrt && gesperrt.anzahl) || gesperrtePersonen.length}</span>
                {tt("Von der Planungs-Tür gesperrt")}
              </div>
              {/* S35 ⑤ — LA CLEF PORTE LE RANG, PAS LE SEUL NOM. Deux
                  homonymes bloques donnaient deux clefs identiques, et React
                  reutilisait la ligne de l un pour l autre : le motif du
                  premier s affichait sous le nom du second. Le rang de la
                  liste est stable (tri deterministe, n°325). */}
              {gesperrteGezeigt.map((p, pi) => (
                <div key={`s_${pi}|${p.name}`} className="w4a-kandidat w4a-kandidat-gesperrt"
                  data-anker={`w4-kandidat-gesperrt-${p.name}`}>
                  <b className="w4a-kandidat-n">{p.name}</b>
                  <span className="w4a-kandidat-m">
                    {(p.gruende && p.gruende.length)
                      ? sperrText(p.gruende, tt, datumFormat)
                      : tt("Grund wurde nicht genannt")}
                  </span>
                </div>
              ))}
              {/* LE RESTE EST COMPTE, PAS CACHE (n°325, S35). Sur la
                  production, 126 hommes bloques par les memes cinq documents :
                  les lister tous ferait du panneau un mur que personne ne lit,
                  et les taire serait le filtre silencieux que n°325 a chasse.
                  La liste est deja triee du motif le plus RARE au plus
                  frequent (planungsAssistent.js), donc la fenetre montre le
                  cas exceptionnel — le seul que le planificateur traite
                  autrement. */}
              {gesperrteRest > 0 && (
                <div className="w4a-hinweis" data-anker="w4-kandidaten-gesperrt-rest">
                  {gesperrteRest} {tt("weitere gesperrt — Gründe nach Motiv gruppiert oben")}
                </div>
              )}
              {gesperrt && gesperrt.ohneGrund > 0 && (
                <div className="w4a-hinweis" data-anker="w4-kandidaten-ohne-grund">
                  {/* Le compte est A COTE de la cle, jamais dedans (regle
                      S74) — et aucun signe brut ne s'intercale : le multiplie
                      « × » etait du texte JSX hors tt(), donc de l'allemand
                      typographique dans les cinq langues. */}
                  {gesperrt.ohneGrund} {tt("ohne genannten Grund")}
                </div>
              )}
            </div>
          )}

          {!kandidatenDa.length && (
            <div className="empty" data-anker="w4-kandidaten-leer">
              <div className="empty-grund">
                {kandidaten.length ? tt("Wer frei ist, kann nicht kommen. Die Gründe stehen unten.") : gesperrtePersonen.length
                  ? tt("Niemand frei — alle sind von der Planungs-Tür gesperrt, die Gründe stehen oben.")
                  : tt("Niemand frei an diesem Tag.")}
              </div>
            </div>
          )}

          {mach.an ? <p className={"ps-satz" + (mach.gelesen === false ? " ps-offen" : "")} role="status" data-anker="w4-machbar">{mach.laeuft ? tt("Wily prüft Zeiten, Fahrzeug, Fahrt und Bett …") : mach.gelesen ? tt("Fahrzeug, Fahrt und Bett sind geprüft.") : tt("Fahrzeug, Fahrt und Bett sind noch nicht gelesen.")}</p> : null}
          {kandidatenDa.map((n) => {
            const auf = offen === n;
            const gruende = auf ? erklaerungVon(n, []) : null;
            const verdikt = typeof pruefe === "function" ? (pruefe(n) || {}) : null;
            const kann = !lesen && (!verdikt || verdikt.erlaubt !== false);
            return (
              <div key={n} className="w4a-kandidat" data-anker={`w4-kandidat-${n}`}>
                <div className="w4a-kandidat-kopf">
                  <b className="w4a-kandidat-n">{n}</b>
                  {nachgereihtNamen.has(n) && (
                    <span className="wchip red"
                      title={tt("Kein gültiger Schein für diese Funktion — nachgereiht, nicht ausgeschlossen")}>
                      🎓 {tt("ohne Schein")}</span>
                  )}
                  {typeof pastillen === "function" ? pastillen(n) : null}
                  <button type="button" className="btn-ghost w4a-warum"
                    data-anker={`w4-kandidat-warum-${n}`} aria-expanded={auf}
                    title={tt("Warum dieser Vorschlag?")}
                    onClick={() => setOffen(auf ? "" : n)}>ⓘ {tt("Warum")}</button>
                  {!lesen && (
                    <button type="button" className="btn-prim w4a-einplanen" disabled={!kann}
                      data-anker={`w4-kandidat-einplanen-${n}`}
                      title={kann
                        ? tt("Direkt einplanen — Zeile wird angelegt, Name gesetzt, Benachrichtigung geht raus")
                        : ((verdikt && verdikt.grund) || tt("Nur lesen"))}
                      onClick={() => typeof onEinplanen === "function" && darfTippen() && onEinplanen(n)}>
                      ＋ {tt("einplanen")}</button>
                  )}
                </div>
                <KandidatMachbar urteil={mach.urteil(n)} onBett={machbar ? machbar.onBett : null} />
                {auf && gruende && (
                  <div className="w4a-gruende" data-anker={`w4-kandidat-gruende-${n}`}>
                    <div className="w4a-gruende-kopf">
                      <b>{tt("Warum dieser Vorschlag?")}</b>
                      <span className="num">{tt("Gesamt")} {Math.round(erklaerungSumme(gruende))}</span>
                    </div>
                    {gruende.map((g, i) => (
                      <GrundZeile key={g.code} g={g} anker={`w4-kandidat-grund-${n}-${i}`} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {mach.an ? <KommtNicht namen={kandidaten.filter(kommtNicht)} urteil={mach.urteil} /> : null}
        </div>
      )}

      {/* ============================================================
          SECTION 3 — CE QUE LE BAREME TIENT POUR IMPORTANT
          ============================================================ */}
      {sektion === "warum" && (
        <div className="w4a-liste" data-anker="w4-warum">
          {barem ? <div className="w4a-barem" data-anker="w4-warum-barem">{barem}</div> : null}
          <p className="w4a-warum-kopf">
            {tt("Der Anteil wird nur über die begrenzten Kriterien gerechnet — die anderen haben keine Obergrenze.")}
          </p>
          {uebersicht.map((k) => (
            <div key={k.code} className="w4a-warum-z" data-anker={`w4-warum-${k.code}`}>
              <span className="w4a-warum-t">{k.text}</span>
              <span className="w4a-warum-a num">
                {k.anteil == null ? tt("nicht begrenzt") : `${Math.round(k.anteil * 100)} %`}
              </span>
              <span className="w4a-warum-g num">
                {k.anteil == null && k.gewichtJeEinheit != null
                  ? `${k.gewichtJeEinheit} ${tt("pro")} ${k.einheit || tt("Einheit")}`
                  : (k.spanne != null ? `± ${k.spanne}` : tt("nicht bekannt"))}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ============================================================
          SECTION 4 — LA BEDARFSPROGNOSE (S2, Wortlaut 274)

          Le tableau du §2, dans un `.table-scroll` : KW, fonction, besoin
          confirme, capacite mobilisable, deficit. Chaque ligne se deplie sur
          SON detail — qui est exclu et pourquoi —, parce qu un deficit sans ses
          noms ne se verifie pas. Le nombre de l inconnu (`unsicher`) se lit a
          cote de la capacite et N EST PAS soustrait du deficit : combler un
          trou avec des gens qu on n a pas appeles serait une promesse.
          ============================================================ */}
      {sektion === "wirkung" && r36An() ? <><WirkungsRang kandidaten={kandidatenDa} ctx={ctx} adresse={(erklaerungOpt && erklaerungOpt.adresse) || ""} baustelle={baustelle} onEinplanen={onEinplanen} pruefe={pruefe} nurLesen={lesen} /><LehrenNebenan ort="planungsassistent" baustelle={baustelle} kunde={kunde} funktion={funktion} /></> : null}{sektion === "bedarf" && bedarf && (
        <div className="w4a-liste" data-anker="vorschau.bedarf">
          {bedarf.rechnet ? <div className="empty" data-anker="vorschau.bedarf.rechnet" aria-busy="true">{tt("Bedarf wird berechnet…")}</div> : !Array.isArray(bedarf.zeilen) || (bedarf.stand && bedarf.stand.medizin === "gesperrt")
            ? (
              <div className="empty" data-anker="vorschau.bedarf.ungelesen">
                {tt(Array.isArray(bedarf.zeilen) ? "Nur für Einsatzleitung und Verwaltung: Die Vorschau braucht Nachweise, die dein Profil nicht sieht." : "Nicht gelesen — diese Vorschau hat ihre Quellen nicht gelesen.")}
                {bedarf.stand && Array.isArray(bedarf.stand.fehlendeQuellen) && bedarf.stand.fehlendeQuellen.length
                  ? <span className="empty-grund">{bedarf.stand.fehlendeQuellen.join(" · ")}</span>
                  : null}<FragWerEsWeiss grund={bedarf.stand && bedarf.stand.medizin} />
              </div>
            )
            : !bedarf.zeilen.length
              ? (
                <div className="empty" data-anker="vorschau.bedarf.leer">
                  {/* 16.10.2026 · BUGS-947 S121-7 — CET ETAT VIDE PARLAIT D'UNE
                      AUTRE SECTION. Il portait le texte des Vorschläge (« le
                      Assistent n'a rien à proposer »), alors qu'ici la
                      question est le BESOIN : zéro ligne de besoin ne veut
                      pas dire « rien à proposer », cela veut dire qu'aucun
                      besoin n'a été trouvé sur la période. Le lecteur cherchait
                      une proposition absente au lieu de lire un fait.
                      TEXTE NEUF à signaler : ses cinq traductions sont dues
                      (lot i18n L02). */}
                  {tt("Kein Bedarf für diesen Zeitraum gefunden.")}
                </div>
              )
              : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{tt("KW")}</th>
                        <th>{tt("Funktion")}</th>
                        <th className="num">{tt("Bestätigter Bedarf")}</th>
                        <th className="num">{tt("Mobilisierbare Kapazität")}</th>
                        <th className="num">{tt("Defizit")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bedarf.zeilen.map((z) => {
                        const id = `${z.kw}-${z.funktion}`;
                        const auf = offen === `bedarf:${id}`;
                        return [
                          <tr key={id} data-anker={`vorschau.bedarf.zeile.${id}`}>
                            <td>{z.kw}</td>
                            <td>
                              {z.funktionKurz}
                              <button aria-label={tt("Wer ist ausgenommen, und warum")} type="button" className="btn-ghost w4a-warum"
                                data-anker={`vorschau.bedarf.warum.${id}`} aria-expanded={auf}
                                title={tt("Wer ist ausgenommen, und warum")}
                                onClick={() => setOffen(auf ? "" : `bedarf:${id}`)}>ⓘ</button>
                            </td>
                            <td className="num">{z.bedarf}</td>
                            <td className="num">
                              {z.kapazitaet}
                              {z.unsicher
                                ? <span className="wchip amber"
                                  title={tt("Diese Personen sind nicht mitgezählt: ihre Verfügbarkeit ist nicht erklärt oder nicht gelesen.")}>
                                  +{z.unsicher}</span>
                                : null}
                            </td>
                            <td className="num">
                              {z.defizit
                                ? <span className="wchip red">{z.defizit}</span>
                                : <span className="wchip green">{z.defizit}</span>}
                            </td>
                          </tr>,
                          auf
                            ? (
                              <tr key={`${id}-warum`} data-anker={`vorschau.bedarf.detail.${id}`}>
                                <td colSpan={5}>
                                  <div className="w4a-gruende">
                                    <div className="w4a-gruende-kopf">
                                      <b>{tt("Wer ist ausgenommen, und warum")}</b>
                                    </div>
                                    {(z.detail && z.detail.ausgenommen ? z.detail.ausgenommen : []).map((x, i) => (
                                      <div key={`a${i}|${x.name}`} className="w4a-kandidat w4a-kandidat-gesperrt">
                                        <b className="w4a-kandidat-n">{x.name}</b>
                                        <span className="w4a-kandidat-m">
                                          {tt(AUSNAHME_WORT[x.grund] || x.grund)} · {x.tage.length}
                                        </span>
                                      </div>
                                    ))}
                                    {(z.detail && z.detail.unsicher ? z.detail.unsicher : []).map((x, i) => (
                                      <div key={`u${i}|${x.name}`} className="w4a-kandidat">
                                        <b className="w4a-kandidat-n">{x.name}</b>
                                        <span className="w4a-kandidat-m">
                                          {tt(AUSNAHME_WORT[x.grund] || x.grund)} · {x.tage.length}
                                        </span>
                                      </div>
                                    ))}
                                    {/* La formation : les trois cas du §2, et jamais une date inventee. */}
                                    <div className="w4a-hinweis" data-anker={`vorschau.bedarf.schulung.${id}`}>
                                      {z.schulung
                                        ? (
                                          <>
                                            {z.schulung.thema} · {z.schulung.bis}
                                            {z.schulungText ? ` · ${tt(z.schulungText)}` : ""}
                                            {z.schulung.funktionBekannt
                                              ? null
                                              : ` · ${tt("Der Bezug dieser Schulung zu dieser Funktion ist nicht erfasst.")}`}
                                          </>
                                        )
                                        : tt(z.schulungText || "Keine geplante Schulung bekannt")}
                                    </div>
                                    {z.hinweis
                                      ? <div className="w4a-hinweis">{tt(z.hinweis)}</div>
                                      : null}
                                  </div>
                                </td>
                              </tr>
                            )
                            : null,
                        ];
                      })}
                    </tbody>
                  </table>
                </div>
              )}
        </div>
      )}
    </section>
  );
}
