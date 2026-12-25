// ============================================================
//  INVENTAIRE DES COÛTS — le panneau où l'on règle comment chaque coût agit.
//
//  Wortlaut 25.07 (26) : « il doit avoir un panel ou on choisit les kosten et
//  on defini ceux qui sont pauschaliser ou ceux qui sont distribuer un un
//  chantier particulier ( A-nummer , meme nom ) sur une periode precise etc »
//  Wortlaut 25.07 (27) : « on doit pouvoir avoir un inventaire de kosten ..
//  einstellen comment ces kostens wirken .. ensuite on a le vorschlag »
//
//  L'ordre du Wortlaut est un ordre de LECTURE : d'abord l'inventaire, ensuite
//  le réglage, ensuite seulement la proposition. Ce panneau est donc la
//  PREMIÈRE chose que voit le Statistiker — la file des Vorschläge n'a de sens
//  qu'une fois les règles posées.
//
//  Une ligne par catégorie, triée par ce qu'elle coûte : on règle d'abord là où
//  il y a de l'argent.
// ============================================================
import { controllingInfoAn } from "../wirtschaftLage.js"; import { inventarDazu, inventarSatz } from "../zahlenLage.js"; import { InfoSatz } from "./InfoLage.jsx"; import { oderLuecke, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { useWurzelMarke } from "../../gemeinsam/wurzelMarke.js";
import { Fragment, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js"; import ZahlTeile, { Zahl } from "./ZahlAuf.jsx"; import { useZahlAuf } from "../zahlAuf1224.js"; import { SUMME } from "../zahlTeile1224.js"; import { inventarTeile } from "../kostenTeile1224.js"; import { siehtLohnJePerson } from "../../../lib/roles.js";
import { darfSchreiben } from "../../../lib/roles.js";
// 04.09.2026 (règle 1 de Proprietaire, 13 h 30 · audit A1-9 / A1-10) — la boîte de
// la maison, jamais la fenêtre système : ce panneau déplace des milliers
// d'euros d'un `onChange`, et ne demandait rien à personne.
import { frage } from "../../../lib/frage.js";
// La table des libellés vit dans son fichier (Fast Refresh + testabilité).
import { KAT_LABEL } from "../kostenKategorien.js";
import {
  kostenInventar, KOSTEN_WIRKUNG, wirkungMeta, KOSTENMODELL_STANDARD,
  // n°85 : l'inventaire compte sur une PÉRIODE, comme le moteur — et il la dit.
  periodenKey, periodenTitel,
} from "../logic.js";

// 06.09.2026 (ordre de Proprietaire, 03 h 35) — AUCUNE CLEF BRUTE À L'ÉCRAN. Le
// repli `|| k` rendait « psa_kleidung » tel quel. Le n°76 interdit ce trou aux
// catégories CHOISISSABLES ; une position ancienne, elle, n'est choisie par
// personne et arrive quand même par le magasin. À défaut de libellé on rend un
// MOT : le souligné devient une espace, la première lettre monte.
const katLabel = (k) => KAT_LABEL[k]
  || String(k || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

function Zeile({ z, setzen, zuruecksetzen, toast, akteur, drole, darf = true, monat = null, zt }) {
  const [busy, setBusy] = useState(false);
  // BEFUND LNS-010 — DEUX COLONNES, DEUX VÉRITÉS, ET ELLES NE SONT PAS LA
  // MÊME. « Wirkung einstellen » pose la règle de la CATÉGORIE (`modellWirkung`,
  // ce que le sélecteur écrit) ; « Ergebnis » dit ce que le moteur fera
  // VRAIMENT de ces euros (`wirkung`, priorité du plus précis). Tant que les
  // deux étaient un seul champ, le panneau annonçait « pauschal » ce que la
  // Rentabilität mettait en direct.
  const gestellt = z.modellWirkung || z.wirkung;
  const meta = wirkungMeta(z.wirkung);
  const metaGestellt = wirkungMeta(gestellt);

  // 04.09.2026 (audit §6.6, ligne « Kostenmodell d'une catégorie ») — CE
  // PANNEAU DÉPLAÇAIT DES MILLIERS D'EUROS SANS DIRE QUI. Deux défauts, un
  // seul geste : (1) `KostenInventar` était rendu sans `drole` → aucune garde,
  // le sélecteur était ouvert à tout profil qui atteignait l'écran ;
  // (2) l'appel ne portait pas `akteur` → `logEreignis({akteur: undefined})`,
  // contre la doctrine que la porte cite elle-même trois lignes plus haut.
  // Les deux champs voyagent maintenant avec le geste, plus le mois affiché,
  // qui laisse le verrou du Monatsabschluss refuser.
  /* 04.09.2026, règle 1 de Proprietaire (13 h 30) · audit A1-9 — LE SEUL `<select>`
     DE L'APP QUI DÉPLACE DE L'ARGENT AU `onChange`, et il ne demandait rien.
     Un doigt qui glisse sur la liste rebasculait toute une catégorie de coûts
     d'une règle à l'autre : toutes les Baustellen du mois changeaient de
     marge, sans un mot et sans retour visible. La boîte nomme la catégorie,
     l'ancienne et la nouvelle règle, puis COMBIEN de positions et COMBIEN
     d'euros suivent. Pas de mot d'irréversibilité : le geste se reprend
     (↺ Standard, ou un autre choix) — la doctrine du 04.09 réserve la phrase
     à ce qui ne se répare pas. */
  const aendern = async (wirkung, feld = null) => {
    if (wirkung === gestellt) return;
    const ja = await frage({
      titel: tt("Kostenmodell ändern?"),
      text: `${tt(katLabel(z.kategorie))}: ${tt(metaGestellt.label)} → ${tt(wirkungMeta(wirkung).label)}`,
      details: `${z.anzahl} ${tt("Position(en)")} · ${euro(z.summe)} — `
        + tt("werden ab sofort anders auf die Baustellen verteilt. Alle Auswertungen dieses Zeitraums ändern sich."),
      gefahr: true,
      okLabel: tt("Kostenmodell ändern"),
    });
    // UN REFUS REMET LA LISTE SUR SON MOT D'AVANT. La question est
    // asynchrone : le navigateur a déjà peint le nouveau choix, et un « non »
    // ne change aucune prop — donc aucun rendu ne viendrait le corriger. On
    // repose donc la valeur du magasin sur le champ lui-même.
    if (!ja) { if (feld) feld.value = gestellt; return; }
    setBusy(true);
    try {
      await setzen({ kategorie: z.kategorie, wirkung, akteur, drole, monat });
      toast && toast(`✓ ${katLabel(z.kategorie)} — ${tt(wirkungMeta(wirkung).label)}`);
    } catch (e) {
      // 06.09.2026 · S59 (confirmation KONF2) — UN REFUS DE LA PORTE LAISSAIT
      // LE MAUVAIS MOT SUR LA LISTE. Exactement la raison écrite six lignes
      // plus haut pour le « non » du dialogue, et elle vaut deux fois : la
      // porte refuse (droit retiré, mois clos), le magasin ne bouge donc pas,
      // `gestellt` non plus — et React, ne voyant aucun changement de `value`,
      // ne repeint rien. La liste montrait « Umsatz-Pauschale » pendant que la
      // maison comptait toujours « Tage-Pauschale » : le toast d'erreur passe
      // et s'efface, le mensonge reste jusqu'au prochain rechargement. Le
      // refus vient d'ailleurs ; la réponse de l'écran est la même.
      // (`aufStandard`, plus bas, part d'un BOUTON : il n'affiche aucun choix,
      // il n'a donc aucun mot à reprendre.)
      if (feld) feld.value = gestellt;
      toast && toast(e.message, "err");
    }
    setBusy(false);
  };

  /* 04.09.2026 · audit A1-10 — LE RETOUR AU STANDARD EST UN CHANGEMENT COMME
     UN AUTRE. Il déplace exactement les mêmes euros que `aendern`, dans
     l'autre sens, et partait d'un clic nu. Même boîte, même chiffrage ; seul
     l'`okLabel` change, parce qu'une promesse nomme SON acte (n°145). Le
     geste vit hors du `onClick` pour que le banc l'atteigne. */
  /* 23.09.2026 (Gate Sweep ⑤) — la porte exige désormais un motif (la règle
     posée par un humain part) : la boîte le demande. Avec `eingabe`, `frage()`
     rend `{ ok, text }`, plus un booléen. */
  const aufStandard = async () => {
    const standard = KOSTENMODELL_STANDARD[z.kategorie] || "pauschal_tage";
    const a = await frage({
      titel: tt("Auf Standard zurücksetzen?"),
      text: `${tt(katLabel(z.kategorie))}: ${tt(metaGestellt.label)} → ${tt(wirkungMeta(standard).label)}`,
      details: `${z.anzahl} ${tt("Position(en)")} · ${euro(z.summe)} — `
        + tt("werden ab sofort anders auf die Baustellen verteilt. Alle Auswertungen dieses Zeitraums ändern sich."),
      gefahr: true,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      okLabel: tt("Auf Standard zurücksetzen"),
    });
    if (!a || !a.ok) return;
    setBusy(true);
    try {
      await zuruecksetzen({ kategorie: z.kategorie, akteur, drole, monat, grund: a.text });
      toast && toast(tt("Auf Standard zurückgesetzt"));
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  return (
    <div className="ki-zeile">
      <div className="ki-kat">
        <b>{tt(katLabel(z.kategorie))}</b>
        {/* 04.09.2026 — L'ÉCHELLE, PAS L'HUMEUR. La sous-ligne portait `fns`,
            une couleur sans taille : elle héritait donc du corps et pesait
            visuellement autant que le nom de la catégorie juste au-dessus.
            Elle a maintenant son rôle nommé (`ki-kat-sub`) et sa place dans
            l'échelle (--fs-sm), comme la ligne de méta d'une carte voisine
            (`.kf-item-z`). Le chiffre y est en chiffres tabulaires. */}
        {/* 06.09.2026 — LE MONTANT SORT DE LA PHRASE. Cette sous-ligne disait
            « 3 Position(en) · 600,00 € » : neuf montants noyés dans neuf
            phrases, à gauche, en graisse 400, impossibles à additionner de
            l'œil. L'argent a sa colonne (`.ki-betrag`) ; il ne reste ici que
            le COMPTE, qui n'est pas de l'argent. */}
        <span className="ki-kat-sub">
          {z.anzahl
            ? `${z.anzahl} ${tt("Position(en)")}`
            : tt(oderLuecke("noch keine Position"))}
        </span>
      </div>

      {/* Sous 820 px l'en-tête disparaît : la cellule dit alors son nom
          elle-même. Une SEULE grammaire de cartes dans la maison — `data-lbl`,
          celle des `.tbl-karten` (le banc responsive-zahlen interdit d'en
          ouvrir une seconde). Un `<select>` ne porte pas de `::before` : il vit
          donc dans une cellule qui, elle, peut en porter un. */}
      <div className="ki-wahl-z" data-lbl={tt("Wirkung")}>
        <JosanWahl className="inp ki-wahl" value={gestellt} data-anker="statistiker-kostenmodell-aendern" data-id={z.kategorie} disabled={busy || !darf}
          aria-label={tt("Wirkung")}
          onChange={(e) => aendern(e.target.value, e.target)}>
          {KOSTEN_WIRKUNG.map((w) => (
            <option key={w} value={w}>{wirkungMeta(w).ic} {tt(wirkungMeta(w).label)}</option>
          ))}
        </JosanWahl>
      </div>

      {/* 04.09.2026 — UN SEUL OBJET PAR ÉTAT. La colonne mêlait un lien nu
          (`linkbtn`, or, gras 800) et une pastille : deux graphies pour deux
          informations de même rang. Les deux sont maintenant des `wchip` de
          même hauteur et de même graisse ; le retour au standard reste un
          BOUTON — le geste ne change pas, seul son habit s'aligne. */}
      <div className="ki-status" data-lbl={tt("Status")}>
        {!z.istStandard && darf && (
          <button data-anker="statistiker-kostenmodell-standard" className="wchip ki-reset" disabled={busy}
            title={`${tt("Standard")}: ${tt(wirkungMeta(KOSTENMODELL_STANDARD[z.kategorie] || "pauschal_tage").label)}`}
            onClick={aufStandard}>↺ {tt("Standard")}</button>
        )}{z.istStandard && !(z.eigeneRegel > 0) && (<span className="wchip" data-anker="statistiker-kostenmodell-ist-standard">✓ {tt("Standard")}</span>)}{!z.istStandard && !darf && (<span className="wchip" title={`${tt("Standard")}: ${tt(wirkungMeta(KOSTENMODELL_STANDARD[z.kategorie] || "pauschal_tage").label)}`}>{tt("angepasst")}</span>)}{/* BA-07 F4 (11.11.2026) : la cellule « Status » ne reste plus vide — au standard « ✓ Standard », réglée sans droit d écrire « angepasst » (posé sur une ligne existante) */}
        {/* Une position qui porte SA propre règle échappe au réglage de la
            catégorie. Le taire donnerait l'illusion d'avoir tout réglé. */}
        {z.eigeneRegel > 0 && (
          <span className="wchip amber"
            title={tt("Diese Positionen tragen eine eigene Regel und folgen dieser Einstellung NICHT.")}>
            {z.eigeneRegel}{tt("×")} {tt("eigene Regel")}
          </span>
        )}
      </div>

      {/* Colonne « Ergebnis » : le pictogramme relit la règle, le mot la
          nomme. Alignée à droite avec la colonne d'en-tête, chiffres
          tabulaires — c'est la colonne qu'on lit en descendant. */}
      <div className="ki-wirkt" data-lbl={tt("Ergebnis")}>
        <span className="ki-wirkt-ic">{meta.ic}</span>
        <span className="ki-wirkt-t">{tt(meta.label)}</span>
      </div>

      {/* 06.09.2026 — LA COLONNE DE L'ARGENT. Seule en gras de toute la ligne,
          à droite, en chiffres tabulaires : neuf montants qui s'alignent sur
          la virgule et se lisent en descendant. */}
      <b className="ki-betrag" data-lbl={tt("Betrag")}><Zahl za={zt.za} k={z.kategorie} s="summe" leer={!z.summe || !zt.rechne({ k: z.kategorie })}>{zahlOderStrich(euro(z.summe))}</Zahl></b>
    </div>
  );
}

export default function KostenInventar({ st, toast, periode = null, ankerIso = null, satzBasis = null,
  drole = "statistiker", akteur = null,
  // 05.09.2026, scénario terrain S59 — LA MOITIÉ HAUTE DE L'ÉCRAN NE VOYAIT
  // PAS LE RETRAIT DU DROIT. Le mesureur décoche `statistiker` sur la ligne
  // « Kosten-Zuordnung » des Schreibrechte, bascule en vue Statistiker et
  // relit l'écran `statzuord` : la file des Vorschläge (`ZuordnungTab`) rend
  // bien ses boutons, elle lit la matrice réglée depuis la ronde ABC ; mais
  // l'INVENTAIRE, posé juste au-dessus sur le même écran, gardait ses neuf
  // sélecteurs armés — « bouton toujours présent malgré le retrait du droit ».
  // La cause tenait en un argument : `darfSchreiben("kosten", drole)` sans le
  // troisième. Deux moitiés d'un même écran ne peuvent pas répondre deux
  // choses à la même question. Absente, la surcharge retombe sur le standard :
  // le comportement d'hier, mot pour mot.
  schreibRechte = null, goto = null, summe = null }) { const za = useZahlAuf(); const kinvMarke = useWurzelMarke("data-rf-kinv"); /* M3 11.11 PR-verw-l-06 : remplace .kf-lt.stk:has(.ki-tabelle) */
  const darf = darfSchreiben("kosten", drole, schreibRechte);
  // Le mois AFFICHÉ : quand la vue est posée sur un mois clos, le réglage se
  // refuse à la porte au lieu de rejouer une paie déjà versée.
  const monat = periode === "monat"
    ? String(periodenKey(ankerIso || new Date(), "monat")).slice(0, 7) : null;
  // n°85 : mêmes euros que la Rentabilität — récurrences dépliées, taux valués
  // sur la même base. Un inventaire qui compte moins que le moteur ment sur ce
  // qu'il promet de montrer.
  const inv = kostenInventar({
    kostenPositionen: st.alleKosten || [],
    einstellungen: st.einstellungen,
    periode, ankerIso: ankerIso || new Date(), satzBasis: satzBasis || {}, mitPosten: za.an,
  }), zt = { za, drole, goto, rechne: inventarTeile(inv, { wort: katLabel, jePerson: siehtLohnJePerson(drole) }) };
  const gesamt = inv.reduce((s, z) => s + z.summe, 0);
  const geregelt = inv.filter((z) => !z.istStandard).length, dazu = inventarDazu(summe, gesamt, (x) => zahlOderStrich(euro(x)), tt);

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🧮")}</span>
        {/* 06.09.2026 — QUARANTE-DEUX CAPITALES POUR NOMMER UN PANNEAU. Le
            titre portait la question en plus du nom : « KOSTEN-INVENTAR — WIE
            WIRKEN DIESE KOSTEN? ». Le nom reste au titre ; la question descend
            d'une ligne, en phrase, là où on lit une phrase. */}
        <span className="sec-t">{tt("KOSTEN-INVENTAR")} ({inv.length})</span>
        <span className="grow" />
        {/* Un total sans période ne se compare à rien : on écrit laquelle.
            04.09.2026 — les trois pastilles portaient leur couleur en style
            en ligne : trois graphies possibles pour un même rang. Elles
            prennent les variantes NOMMÉES de `.wchip` (slate / gold), donc
            la même hauteur, la même graisse et le même thème sombre. */}
        {periode && <span className="wchip slate">
          {periodenTitel(periodenKey(ankerIso || new Date(), periode), periode)}</span>}
        <span className="wchip slate ki-summe"><Zahl za={za} k={SUMME} s="summe" leer={!gesamt}>{zahlOderStrich(euro(gesamt))}</Zahl></span>
        {geregelt > 0 &&
          <span className="wchip gold">{geregelt} {tt("angepasst")}</span>}
      </div>
      <div className="sec-b">{controllingInfoAn() && <InfoSatz anker="statistik.inventar-satz" titel="Kosten-Inventar" satz={inventarSatz(inv, periode ? periodenTitel(periodenKey(ankerIso || new Date(), periode), periode) : "")} />}
        {/* 06.09.2026 — L'AIDE COURAIT SUR TROIS LIGNES ET DEMIE (352 signes,
            quatre phrases). Elle redisait ce que le tableau montre déjà : la
            règle de chaque catégorie est dans sa colonne « Ergebnis », les
            positions à règle propre ont leur pastille. Reste ce que le tableau
            NE dit pas — à quoi sert ce panneau. */}
        <div className="hint">
          {tt("Wie wirken diese Kosten auf die Baustellen? Hier wird es eingestellt.")}{dazu ? ` ${dazu}` : ""}
        </div>
        {/* 04.09.2026 — UNE TABLE, PAS UN TAS DE CARTES. Chaque ligne portait
            sa bordure, son rayon et SON ombre : neuf cartes flottantes que
            l'œil devait recoller pour lire une colonne. Un seul cadre, une
            seule ombre, des lignes séparées par un filet — l'en-tête tient
            au-dessus des mêmes gouttières. */}
        <ZahlTeile {...zt} k={SUMME} /><div className="ki-tabelle" ref={kinvMarke}>
          {/* 06.09.2026 — CINQ EN-TÊTES COURTS. « Wirkung einstellen » faisait
              dix-huit capitales dans une colonne de 176 px : le verbe est dans
              le geste (la liste s'ouvre), le nom suffit à l'en-tête. Et la
              cinquième colonne — « Betrag » — nomme enfin l'argent. */}
          <div className="ki-kopf no-print">
            <span>{tt("Kostenart")}</span><span>{tt("Wirkung")}</span>
            <span>{tt("Status")}</span><span>{tt("Ergebnis")}</span>
            <span>{tt("Betrag")}</span>
          </div>
          {inv.map((z) => (<Fragment key={z.kategorie}>
            <Zeile z={z} zt={zt} toast={toast}
              akteur={akteur} drole={drole} darf={darf} monat={monat}
              setzen={st.kostenmodellSetzen} zuruecksetzen={st.kostenmodellZuruecksetzen} />{za.auf && za.auf.z === z.kategorie ? <div className="ki-teile"><ZahlTeile {...zt} k={z.kategorie} /></div> : null}
          </Fragment>))}
        </div>
        {/* Les deux règles qu'un mot seul ne dit pas — en deux phrases
            courtes. Le reste (l'A-Nr. qui prime sur le nom) est la règle du
            moteur, pas une consigne d'écran : elle vit dans `wirkungFuer`. */}
        <div className="hint">
          {tt("„Nicht umlegen“ belastet keine Baustelle. „Direkt“ braucht ein Ziel: A-Nr. oder Baustelle.")}
        </div>
      </div>
    </section>
  );
}
