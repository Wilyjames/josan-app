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
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { darfSchreiben } from "../../../lib/roles.js";
// 04.09.2026 (règle 1 de Wilfrid, 13 h 30 · audit A1-9 / A1-10) — la boîte de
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

const katLabel = (k) => KAT_LABEL[k] || k;

function Zeile({ z, setzen, zuruecksetzen, toast, akteur, drole, darf = true, monat = null }) {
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
  /* 04.09.2026, règle 1 de Wilfrid (13 h 30) · audit A1-9 — LE SEUL `<select>`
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
  const aufStandard = async () => {
    const standard = KOSTENMODELL_STANDARD[z.kategorie] || "pauschal_tage";
    const ja = await frage({
      titel: tt("Auf Standard zurücksetzen?"),
      text: `${tt(katLabel(z.kategorie))}: ${tt(metaGestellt.label)} → ${tt(wirkungMeta(standard).label)}`,
      details: `${z.anzahl} ${tt("Position(en)")} · ${euro(z.summe)} — `
        + tt("werden ab sofort anders auf die Baustellen verteilt. Alle Auswertungen dieses Zeitraums ändern sich."),
      gefahr: true,
      okLabel: tt("Auf Standard zurücksetzen"),
    });
    if (!ja) return;
    setBusy(true);
    try {
      await zuruecksetzen({ kategorie: z.kategorie, akteur, drole, monat });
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
        <span className="ki-kat-sub">
          {z.anzahl
            ? `${z.anzahl} ${tt("Position(en)")} · ${euro(z.summe)}`
            : tt("noch keine Position")}
        </span>
      </div>

      <select className="inp ki-wahl" value={gestellt} disabled={busy || !darf}
        onChange={(e) => aendern(e.target.value, e.target)}>
        {KOSTEN_WIRKUNG.map((w) => (
          <option key={w} value={w}>{wirkungMeta(w).ic} {tt(wirkungMeta(w).label)}</option>
        ))}
      </select>

      {/* 04.09.2026 — UN SEUL OBJET PAR ÉTAT. La colonne mêlait un lien nu
          (`linkbtn`, or, gras 800) et une pastille : deux graphies pour deux
          informations de même rang. Les deux sont maintenant des `wchip` de
          même hauteur et de même graisse ; le retour au standard reste un
          BOUTON — le geste ne change pas, seul son habit s'aligne. */}
      <div className="ki-status">
        {!z.istStandard && darf && (
          <button className="wchip ki-reset" disabled={busy}
            title={`${tt("Standard")}: ${tt(wirkungMeta(KOSTENMODELL_STANDARD[z.kategorie] || "pauschal_tage").label)}`}
            onClick={aufStandard}>↺ {tt("Standard")}</button>
        )}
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
      <div className="ki-wirkt">
        <span className="ki-wirkt-ic">{meta.ic}</span>
        <span className="ki-wirkt-t">{tt(meta.label)}</span>
      </div>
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
  schreibRechte = null }) {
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
    periode, ankerIso: ankerIso || new Date(), satzBasis: satzBasis || {},
  });
  const gesamt = inv.reduce((s, z) => s + z.summe, 0);
  const geregelt = inv.filter((z) => !z.istStandard).length;

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🧮</span>
        <span className="sec-t">{tt("KOSTEN-INVENTAR — WIE WIRKEN DIESE KOSTEN?")} ({inv.length})</span>
        <span className="grow" />
        {/* Un total sans période ne se compare à rien : on écrit laquelle.
            04.09.2026 — les trois pastilles portaient leur couleur en style
            en ligne : trois graphies possibles pour un même rang. Elles
            prennent les variantes NOMMÉES de `.wchip` (slate / gold), donc
            la même hauteur, la même graisse et le même thème sombre. */}
        {periode && <span className="wchip slate">
          {periodenTitel(periodenKey(ankerIso || new Date(), periode), periode)}</span>}
        <span className="wchip slate ki-summe">{euro(gesamt)}</span>
        {geregelt > 0 &&
          <span className="wchip gold">{geregelt} {tt("angepasst")}</span>}
      </div>
      <div className="sec-b">
        <div className="hint">
          {tt("Hier wird entschieden, WIE jede Art von Kosten auf die Baustellen wirkt — erst danach schlägt die App eine Zuordnung vor. Kfz-Kosten und ihre Versicherungen gehören auf ALLE Baustellen (der ganze Fuhrpark fährt für alle); Material gehört auf die Baustelle, auf die es geht. Eine Position kann jederzeit eine eigene Regel tragen — die schlägt diese Einstellung.")}
        </div>
        {/* 04.09.2026 — UNE TABLE, PAS UN TAS DE CARTES. Chaque ligne portait
            sa bordure, son rayon et SON ombre : neuf cartes flottantes que
            l'œil devait recoller pour lire une colonne. Un seul cadre, une
            seule ombre, des lignes séparées par un filet — l'en-tête tient
            au-dessus des mêmes gouttières. */}
        <div className="ki-tabelle">
          <div className="ki-kopf no-print">
            <span>{tt("Kostenart")}</span><span>{tt("Wirkung einstellen")}</span>
            <span>{tt("Status")}</span><span>{tt("Ergebnis")}</span>
          </div>
          {inv.map((z) => (
            <Zeile key={z.kategorie} z={z} toast={toast}
              akteur={akteur} drole={drole} darf={darf} monat={monat}
              setzen={st.kostenmodellSetzen} zuruecksetzen={st.kostenmodellZuruecksetzen} />
          ))}
        </div>
        <div className="hint">
          {tt("« Nicht umlegen » = Gemeinkosten: der Betrag bleibt sichtbar, belastet aber keine einzige Baustelle. « Direkt » braucht ein Ziel — A-Nr. oder Baustellenname; die A-Nr. gilt zuerst, denn sie ändert sich nicht.")}
        </div>
      </div>
    </section>
  );
}
