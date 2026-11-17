// ============================================================
//  W7 · FunktionsListe — LA LISTE DE TOUS LES MITARBEITER, CLASSÉS PAR
//  FONCTION (Wortlaut 259 · rendu premium clause 228 · saisie clause 249)
//
//  LE WORTLAUT, mot pour mot (Proprietaire, 30.09.2026) : « oui mais les noms ne
//  sont pas encore classé..il va falloir une liste de tout les mitarbeiter
//  classée avec leur fonction..c est pas encore le cas ». Cet écran EST
//  cette liste, et il ne fait rien d'autre.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QU'IL MONTRE, ET POURQUOI CHAQUE COLONNE EXISTE.
//
//  ① LE COMPTE EN TÊTE. « 86 Mitarbeiter · 31 nicht eingeordnet » : le
//    manque se VOIT au lieu de se découvrir le jour où la cellule du plan
//    ne propose personne. C'est la même doctrine que la bannière des
//    clients sans LNW-Typ (KundenStammdaten) : un manque compté est un
//    manque qu'on referme.
//  ② LES FONCTIONS CONFIRMÉES, en pastilles. Un statut se lit dans sa
//    pastille, jamais dans la couleur d'un bouton (charte 4B point 6).
//  ③ LES PROPOSITIONS DU SYSTÈME, avec LEUR SOURCE ET LEUR PREUVE. Une
//    proposition n'est jamais une confirmation : rien ne s'écrit sans le
//    bouton « Übernehmen », et la preuve est écrite à côté du bouton —
//    « Schein „SAKRA-Schein“ gültig bis 31.03.2027 », « 14 Schichten,
//    zuletzt am 12.09.2026 », « 3 geplante Schichten laut Dispo ».
//    Personne ne clique sur une proposition dont il ne lit pas le motif.
//  ④ CELUI DONT PERSONNE NE SAIT RIEN le dit tel quel : ni fiche, ni
//    Schein, ni Schicht, ni Dispo. L'écran ne lui invente pas une fonction
//    pour remplir sa ligne (défaut n°449, « un inconnu montré comme un
//    fait »).
//  ⑤ LE CHOIX À LA MAIN (07.10.2026, clause 393). Mesuré : la liste n'offrait
//    qu'un geste, « Übernehmen » sur une proposition — et une proposition
//    naît d'un Schein, d'une Schicht ou d'une Dispo. Le monde de démo en est
//    semé ; l'app réelle ne l'est pas : un nom importé sans aucune trace
//    restait « nicht eingeordnet » sans AUCUN bouton, et personne ne pouvait
//    le classer. Le système n'invente toujours rien (④) : c'est la personne
//    qui choisit une fonction du catalogue, par la MÊME porte
//    (`funktionenBestaetigen`), et le Verlauf garde « Von Hand zugeordnet ».
//
//  CE QU'IL NE FAIT PAS. Il ne calcule RIEN : `funktionslisteBauen` et
//  `zeilenFiltern` (lib/funktionsliste.js) sont purs et sont la seule
//  autorité — un second tri dans le composant donnerait deux ordres pour
//  une seule liste. Il ne juge aucun droit : `darfSchreiben` arrive en
//  prop et le refus DIT pourquoi par son `title` (règle du 09.08 ; le banc
//  `audit-knopf-ohne-grund` compte les infobulles vides).
//
//  LA SAISIE N'EST PAS REFUSÉE LETTRE PAR LETTRE (clause 249) : la
//  recherche passe par `GeduldigesFeld`, qui garde le texte tapé et dit
//  QUAND il jugera. Elle ne juge d'ailleurs rien du tout — elle filtre.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (bloc
//  ANKER-W7-FUNKTIONSLISTE, préfixe `.fnl-`), aucune couleur en dur,
//  aucun `!important`, une colonne sous 430 px, cibles de 44 px, sombre
//  complet. Chaque texte passe par `tt()`.
//
//  Gardes : src/modules/verwaltung/__tests__/w7-funktionsliste-schirm.test.jsx
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import { funktionsCode, funktionsName, FUNKTIONEN, normFunktion } from "../../../lib/funktionen.js";
import { QUELLE_LABEL, belegSatzMit, funktionslisteBauen, zeilenFiltern } from "../../../lib/funktionsliste.js";
// Clause 249 : aucune saisie ne refuse lettre par lettre. Le champ garde le
// texte tapé même quand le magasin renvoie sa valeur (règle du 24.07).
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx"; import { sipoAutomatisch, SIPO_AUTO_TEXT } from "../sipo425.js";   // HOTFIX Sipo⇒425 (12.11) : 425 dérivé, montré, jamais écrit

/** La pastille d'une source. Le papier est un fait établi (vert), la
 *  Schicht passée un constat (bleu d'information), la Dispo une intention
 *  (ambre). Aucune n'est rouge : une proposition n'est pas une faute. */
const QUELLE_CHIP = Object.freeze({ schein: "green", schicht: "blue", dispo: "amber" });

/** La preuve, dans la langue du lecteur. La composition vit dans le noyau
 *  (`belegSatzMit`, funktionsliste.js) : le banc la joue sans rendre, et
 *  ce fichier n'exporte que son composant (règle du rafraîchissement à
 *  chaud — une constante exportée ici casserait le Fast Refresh). */
const belegSatz = (v) => belegSatzMit(v, tt);

/** Le libellé complet d'un code, pour l'infobulle : « 300 SAS ·
 *  Schaltantragsteller » (14.10.2026). Le sigle seul ne dit rien à qui arrive. */
const codeTitel = (code) => {
  // `funktionsName` veut le NUMÉRO, pas l'écriture officielle : elle rend ""
  // pour « 150 SA » et « Sakra » pour « 150 ». Mesuré au banc ⑤, premier
  // rendu — sans `funktionsCode`, chaque pastille portait son propre sigle
  // en guise d'explication, c'est-à-dire rien.
  const n = clean(funktionsName(funktionsCode(code)));
  return n ? `${code} · ${n}` : String(code);
};

export default function FunktionsListe({
  stammdaten = null,
  qualis = null,
  wochen = null,
  maFunktionen = null,
  heute = null,
  darfSchreiben = false,
  onUebernehmen = null,
  onZuruecknehmen = null,
  toast = null,
}) {
  const [suche, setSuche] = useState("");
  const [funktion, setFunktion] = useState("");
  const [zuerst, setZuerst] = useState(true);
  const [refusText, setRefusText] = useState(""); const [refusBei, setRefusBei] = useState("");   // R29A-5 : la carte où l'on a cliqué — le refus s'y lit, pas 30 cartes plus haut
  const [laeuft, setLaeuft] = useState("");
  // LE CHEMIN DE RETOUR, OUVERT SUR UN HOMME OU SUR UNE SEULE DE SES
  // FONCTIONS (clause 518, 08.10.2026). `null` = fermé ; `{maId, code:null}`
  // = on reprend TOUT ; `{maId, code:"250 BE"}` = on ne reprend que
  // celle-là. Deux formes dans un seul état, parce que c'est le MÊME geste
  // avec la même exigence de motif : deux états auraient permis d'ouvrir
  // les deux à la fois et de ne plus savoir lequel le motif sert.
  const [offenerRueckweg, setOffenerRueckweg] = useState(null);
  const [grund, setGrund] = useState("");
  /** Le retrait ouvert SUR CETTE PERSONNE, ou `null`. Rend l'entrée entière
   *  (et non un booléen) parce que l'écran a besoin de savoir LAQUELLE de
   *  ses fonctions est visée pour l'écrire au-dessus du champ de motif. */
  const rueckwegFuer = (maId) =>
    (offenerRueckweg && offenerRueckweg.maId === maId ? offenerRueckweg : null);
  // ⑤ le choix à la main, ligne par ligne : { [maId]: code }.
  const [wahl, setWahl] = useState({});

  const liste = useMemo(
    () => funktionslisteBauen({ sd: stammdaten, wochen, qualis, heute, maFunktionen }),
    [stammdaten, wochen, qualis, heute, maFunktionen],
  );
  const zeilen = useMemo(
    () => zeilenFiltern(liste.zeilen, { suche, funktion, nichtEingeordnetZuerst: zuerst }),
    [liste, suche, funktion, zuerst],
  );

  // LE MOTIF DU REFUS, ÉCRIT UNE FOIS, et VIDE quand rien ne refuse : une
  // infobulle vide écrite en dur serait un motif inventé.
  const ohneRecht = darfSchreiben
    ? "" : tt("Zum Einordnen der Mitarbeiter fehlt die Berechtigung für die Verwaltung.");

  const rufen = async (was, args) => {
    setRefusText(""); setRefusBei(args.maId || "");
    setLaeuft(`${args.maId}|${(args.codes || []).join(",")}`);
    try {
      const f = was === "zurueck" ? onZuruecknehmen : onUebernehmen;
      if (typeof f !== "function") {
        // Aucun chemin d'écriture branché : on le DIT, on ne fait pas
        // semblant d'avoir écrit (« un PASS qui commente le désastre »).
        setRefusText(tt("Dieser Schirm ist noch nicht mit der Tür verbunden — nichts wurde geschrieben."));
        return false;      // S201-1 : rien écrit, donc rien à vider
      }
      const r = await f(args);
      if (was === "zurueck") { setOffenerRueckweg(null); setGrund(""); }
      toast && toast(`✓ ${tt(was === "zurueck" ? "Funktionen zurückgenommen" : "Funktion übernommen")}`);
      // BUGS-947 · S203-4 — LA CASCADE QUI N'A PAS SUIVI SE DIT ICI. La porte
      // `funktionenBestaetigen` écrit les Stammdaten PUIS remet la Zuordnung
      // en phase ; quand la seconde échppe, la liste est posée mais la
      // planification lit encore l'ancienne. Le dépôt le rapporte désormais
      // (`zuordnungFehler`) au lieu de le garder pour la console : l'écran le
      // montre, et la personne sait qu'il reste un geste à refaire.
      if (r && r.zuordnungFehler)
        setRefusText(`${tt("Zuordnung fehlt")} — ${tt(r.zuordnungFehler)}`);
      // BUGS-947 · S201-1 — CETTE PORTE AVALE SON PROPRE REFUS, DONC ELLE DOIT
      // LE DIRE À SON APPELANT. `rufen` attrape l'erreur (c'est voulu : le
      // refus s'affiche en clair, il ne remonte pas en rejet non capturé) et
      // RENTRAIT NORMALEMENT. `vonHand` enchainait donc toujours sur
      // `setWahl(... [])` : après un refus, les codes cochés à la main — trois
      // ou quatre, choisis un par un dans le catalogue — étaient effacés, et
      // tout était à refaire sous un message d'erreur. On rend donc le verdict.
      return true;
    } catch (e) {
      setRefusText(klartextBreit(tt((e && e.message) || "Nicht möglich")));
      return false;
    } finally {
      setLaeuft("");
    }
  };

  const uebernehmen = (z, v) =>
    rufen("uebernehmen", { maId: z.maId, codes: [...z.bestaetigt, v.code], basis: [...z.bestaetigt] });   // R29A-4 : `basis` = la liste que CET écran montrait — la porte n'ajoute que l'ajout, un écran périmé n'efface plus celui d'un autre poste

  // ⑤ LE CHOIX À LA MAIN : la même porte, le motif dit d'où vient la fonction.
  //
  //  08.10.2026 · CLAUSE 521, PROPRIETAIRE : « On doit pouvoir zuordnen plusieurs
  //  fonctions a un meme mitarbeiter ». L'écran savait déjà en PORTER
  //  plusieurs, et chaque clic en AJOUTAIT une ; mais il fallait trois
  //  gestes pour trois fonctions, choisir, valider, recommencer. « Pouvoir
  //  en assigner plusieurs » veut dire les cocher ensemble et les poser
  //  d'un seul coup.
  //
  //  UNE SEULE ÉCRITURE POUR TOUTE LA POIGNÉE, et ce n'est pas qu'un
  //  raccourci : trois appels auraient fait trois lignes de Verlauf et
  //  trois cloches pour UNE décision, et la porte aurait relu la fiche
  //  entre chacun. La porte prend une LISTE depuis toujours ; on la lui
  //  donne entière.
  const gewaehlte = (z) => (Array.isArray(wahl[z.maId]) ? wahl[z.maId] : []);
  const umschalten = (z, code) => setWahl((w) => {
    const vorher = Array.isArray(w[z.maId]) ? w[z.maId] : [];
    return { ...w, [z.maId]: vorher.includes(code)
      ? vorher.filter((c) => c !== code) : [...vorher, code] };
  });
  const vonHand = async (z) => {
    const codes = gewaehlte(z).filter(Boolean);
    if (!codes.length) return;
    const ok = await rufen("uebernehmen", {
      maId: z.maId,
      codes: [...z.bestaetigt, ...codes], basis: [...z.bestaetigt],
      grund: codes.length > 1 ? "Von Hand zugeordnet (mehrere)" : "Von Hand zugeordnet",
    });
    // S201-1 : la main ne se vide QUE si la maison a pris ce qu'elle tenait.
    if (ok) setWahl((w) => ({ ...w, [z.maId]: [] }));
  };
  // Le catalogue moins ce que la personne porte déjà (comparé par la forme
  // normalisée : « 150 SA » et « 150 » sont la même fonction).
  const wahlListe = (z) => {
    const hat = new Set(z.bestaetigt.map((c) => normFunktion(c)));
    return FUNKTIONEN.filter((f) => !hat.has(normFunktion(f)));
  };

  // LE RETRAIT, ENTIER OU D UNE SEULE FONCTION (clause 518, 08.10.2026).
  //
  //  `codes: null` reprend TOUT ; `codes: [c]` ne reprend que celle-là. La
  //  porte `funktionenZuruecknehmen` savait déjà faire les deux et le disait
  //  dans son propre commentaire (« corriger une seule ligne fausse ne doit
  //  pas effacer les trois autres ») ; c'est cet écran qui n'avait jamais
  //  demandé le partiel, et un homme à trois fonctions dont une seule était
  //  fausse devait les perdre toutes les trois.
  //
  //  LE MOTIF RESTE OBLIGATOIRE DANS LES DEUX CAS, et c'est voulu : retirer
  //  « 150 SA » sort un homme de ses Schichten, qu'on lui retire une
  //  qualification ou quatre.
  const zuruecknehmen = (z, code = null) =>
    rufen("zurueck", { maId: z.maId, codes: code ? [code] : null, grund: clean(grund) });

  const kopfZahl = `${liste.zahl.gesamt} ${tt("Mitarbeiter")} · ${liste.zahl.nichtEingeordnet} ${tt("nicht eingeordnet")}`;

  return (
    <div className="fnl" data-testid="funktionsliste" data-anker="funktionsliste">
      <div className="schirm-kopf fnl-kopf" data-anker="funktionsliste.kopf">
        <div className="fnl-kopf-text">
          <h2>{tt("Funktionen der Mitarbeiter")}</h2>
          {/* « Wozu » : la raison d'être de l'écran, en une phrase. Sans
              elle, personne ne sait pourquoi il faudrait classer 86 fiches. */}
          <p className="fnl-wozu" data-anker="funktionsliste.wozu">
            {tt("Wozu: Die Planung schlägt nur eingeordnete Namen zuerst vor. Wer hier keine Funktion trägt, erscheint in der Zelle zwar weiterhin, aber markiert.")}
          </p>
        </div>
        <div className="fnl-zahlen" data-testid="fnl-zahlen" data-anker="funktionsliste.zahlen">
          <span className="wchip slate">{liste.zahl.gesamt} {tt("Mitarbeiter")}</span>
          <span className={"wchip " + (liste.zahl.nichtEingeordnet ? "amber" : "green")}
            title={kopfZahl}>
            {liste.zahl.nichtEingeordnet} {tt("nicht eingeordnet")}
          </span>
        </div>
      </div>

      {/* SUR QUELLE PÉRIODE ON A COMPTÉ. « 14 Schichten » se lit comme un
          total ; ce n'en est pas un — l'app ne tient en mémoire qu'une
          fenêtre de semaines (`wochenFenster`, −240 j / +420 j). Le nombre
          est juste ; sans cette borne il serait lu plus largement qu'il ne
          vaut, et c'est la forme la plus discrète du défaut n°449. */}
      {liste.quellenGelesen.plan && liste.zeitraum &&
        <p className="fnl-wozu" data-testid="fnl-zeitraum" data-anker="funktionsliste.zeitraum">
          {tt("Schichten und Dispo werden über den geladenen Plan gezählt")}
          {" — "}{berlinDatum(liste.zeitraum.von) || liste.zeitraum.von}
          {" – "}{berlinDatum(liste.zeitraum.bis) || liste.zeitraum.bis}
          {". "}{tt("Ältere Wochen liegen nicht im Speicher und zählen hier nicht mit.")}
        </p>}

      {/* CE QU'ON N'A PAS LU SE DIT. Un magasin absent ne vaut pas « rien
          dedans » : sans cette ligne, l'écran promettrait « aucun Schein »
          à qui n'a simplement pas encore chargé `state:qualis` (n°450). */}
      {(!liste.quellenGelesen.schein || !liste.quellenGelesen.plan) &&
        <p className="fnl-unbekannt" data-testid="fnl-unbekannt" data-anker="funktionsliste.unbekannt">
          {!liste.quellenGelesen.schein ? tt("Die Scheine sind nicht geladen — aus dieser Quelle kommt hier kein Vorschlag.") : ""}
          {!liste.quellenGelesen.schein && !liste.quellenGelesen.plan ? " " : ""}
          {!liste.quellenGelesen.plan ? tt("Der Plan ist nicht geladen — aus Schichten und Dispo kommt hier kein Vorschlag.") : ""}
        </p>}

      <div className="fnl-filter" data-testid="fnl-filter" data-anker="funktionsliste.filter">
        <label className="field fnl-feld">
          <span>{tt("Suche")}</span>
          <GeduldigesFeld className="inp" value={suche} placeholder={tt("Name")}
            data-testid="fnl-suche" data-anker="funktionsliste.suche" ankerName="funktionsliste.suche"
            onCommit={(v) => setSuche(v)} />
        </label>
        <label className="field fnl-feld">
          <span>{tt("Funktion")}</span>
          <JosanWahl value={funktion} onChange={(e) => setFunktion(e.target.value)}
            data-testid="fnl-funktion" data-anker="funktionsliste.funktion">
            <option value="">{tt("Alle Funktionen")}</option>
            {liste.funktionen.map((f) =>
              <option key={f} value={f}>{codeTitel(f)}</option>)}
          </JosanWahl>
        </label>
        <label className="fnl-schalter" data-anker="funktionsliste.sortierung">
          <input type="checkbox" checked={zuerst} onChange={(e) => setZuerst(e.target.checked)}
            data-testid="fnl-zuerst" />
          <span>{tt("Nicht eingeordnete zuerst")}</span>
        </label>
      </div>

      {refusText && !zeilen.some((z) => z.maId && z.maId === refusBei) &&
        <div className="fnl-refus" role="alert" data-testid="fnl-refus" data-anker="funktionsliste.refus">{refusText}</div>}

      <div className="fnl-liste" data-testid="fnl-liste" data-anker="funktionsliste.liste">
        {zeilen.map((z) => (
          <div key={z.maId || z.name} className={"card fnl-zeile" + (z.nichtEingeordnet ? " fnl-offen" : "")}
            data-testid={"fnl-zeile-" + (z.maId || z.name)} data-anker="funktionsliste.zeile">
            <div className="fnl-kopfzeile">
              <span className="fnl-name">{z.name}</span>
              {z.nichtEingeordnet
                ? <span className="wchip amber" data-anker="funktionsliste.nicht-eingeordnet"
                  data-testid={"fnl-offen-" + (z.maId || z.name)}
                  title={tt("Für diesen Mitarbeiter ist keine Funktion hinterlegt.")}>
                  {tt("nicht eingeordnet")}
                </span>
                : <span className="fnl-chips" data-anker="funktionsliste.bestaetigt">
                  {/* UN HOMME PORTE PLUSIEURS FONCTIONS, ET CHACUNE SE RETIRE
                      SEULE (clause 518). LA PASTILLE RESTE UNE PASTILLE : elle
                      dit un état et ne devient pas un bouton (charte 4B point
                      6, « un statut se lit dans sa pastille, jamais dans la
                      couleur d'un bouton »). Le geste vit donc À CÔTÉ d'elle,
                      dans son propre bouton, et il n'apparaît que pour qui a
                      le droit d'écrire. */}
                  {z.bestaetigt.map((c) => (
                    <span key={c} className="fnl-chip-paar">
                      <span className="wchip green" title={codeTitel(c)}>{c}</span>
                      {!!z.maId && !z.ausgetreten && darfSchreiben &&
                        <button type="button" className="fnl-chip-weg"
                          data-anker="funktionsliste.funktion-weg"
                          data-testid={"fnl-weg-" + z.maId + "-" + c}
                          disabled={laeuft !== ""}
                          aria-label={`${tt("Diese Funktion zurücknehmen")}: ${c}`}
                          title={`${tt("Diese Funktion zurücknehmen")}: ${codeTitel(c)}`}
                          onClick={() => { setOffenerRueckweg({ maId: z.maId, code: c }); setGrund(""); }}>
                          {tt("×")}
                        </button>}
                    </span>
                  ))}{sipoAutomatisch(z.bestaetigt).map((c) => <span key={"auto-" + c} className="fnl-chip-paar" data-testid={"fnl-auto-" + (z.maId || z.name) + "-" + c}><span className="wchip green" title={`${codeTitel(c)} — ${tt(SIPO_AUTO_TEXT)}`}>{c} · {tt(SIPO_AUTO_TEXT)}</span></span>)}
                </span>}
            </div>

            {refusText && !!z.maId && z.maId === refusBei &&
              <div className="fnl-refus" role="alert" data-testid="fnl-refus" data-anker="funktionsliste.refus">{refusText}</div>}
            {/* La provenance de ce qui est confirmé. La Zuordnung de la
                Verwaltung COUVRE la fiche (`funktionenVon`) : taire laquelle
                a parlé enverrait corriger au mauvais endroit. */}
            {!z.nichtEingeordnet && z.quelleBestaetigt &&
              <p className="fnl-quelle" data-testid={"fnl-quelle-" + (z.maId || z.name)}>
                {z.quelleBestaetigt === "verwaltung"
                  ? tt("Zuordnung der Verwaltung")
                  : tt("Aus der Personalakte")}
              </p>}

            {z.vorgeschlagen.length > 0 &&
              <div className="fnl-vorschlaege" data-anker="funktionsliste.vorschlaege">
                <h4 className="fnl-titel">{tt("Vorschläge des Systems")}</h4>
                {z.vorgeschlagen.map((v) => (
                  <div key={v.code} className="fnl-vorschlag" data-anker="funktionsliste.vorschlag"
                    data-testid={"fnl-vorschlag-" + (z.maId || z.name) + "-" + v.code}>
                    <span className={"wchip " + (QUELLE_CHIP[v.quelle] || "slate")} title={codeTitel(v.code)}>
                      {v.code}
                    </span>
                    <span className="fnl-beleg">
                      <b>{tt(QUELLE_LABEL[v.quelle] || v.quelle)}</b>
                      <span className="fnl-beleg-text">{belegSatz(v)}</span>
                      {(v.weitereBelege || []).map((w, i) =>
                        <span key={i} className="fnl-beleg-mehr">
                          {tt(QUELLE_LABEL[w.quelle] || w.quelle)} · {belegSatz(w)}
                        </span>)}
                    </span>
                    <button type="button" className="btn-ghost fnl-uebernehmen"
                      data-anker="funktionsliste.uebernehmen"
                      data-testid={"fnl-uebernehmen-" + (z.maId || z.name) + "-" + v.code}
                      disabled={!darfSchreiben || laeuft !== ""}
                      title={ohneRecht || tt("Diese Funktion in die Personalakte übernehmen")}
                      onClick={() => uebernehmen(z, v)}>
                      {tt("Übernehmen")}
                    </button>
                  </div>
                ))}
              </div>}

            {z.ohneHinweis &&
              <p className="fnl-nichts" data-testid={"fnl-nichts-" + (z.maId || z.name)}>
                {tt("Kein Schein, keine geleistete Schicht, kein Dispo-Eintrag — das Haus weiß nichts über die Funktionen dieser Person.")}
              </p>}

            {/* ⑤ LE CHOIX À LA MAIN — pour chaque fiche qui existe encore. */}
            {!!z.maId && !z.ausgetreten &&
              <div className="fnl-vorschlaege" data-anker="funktionsliste.von-hand">
                <h4 className="fnl-titel">{tt("Von Hand zuordnen")}</h4>
                {/* CLAUSE 521 : ON EN COCHE PLUSIEURS, ON POSE UNE FOIS.
                    Une liste déroulante ne rend qu'une valeur : elle forçait
                    un geste par fonction. Des cases rendent une POIGNÉE, et
                    la porte prend une liste depuis toujours.
                    La liste est bornée et défile (clauses 442, 457, 510) :
                    le catalogue grandit, la boîte non. Chaque case porte son
                    étiquette, qui lui donne ses 44 px au doigt. */}
                <div className="fnl-wahlliste" data-anker="funktionsliste.von-hand-wahl">
                  {wahlListe(z).map((f) => (
                    <label key={f} className="fnl-wahl-zeile"
                      title={ohneRecht || codeTitel(f)}>
                      <input type="checkbox"
                        checked={gewaehlte(z).includes(f)}
                        disabled={!darfSchreiben || laeuft !== ""}
                        data-testid={"fnl-wahl-" + z.maId + "-" + f}
                        onChange={() => umschalten(z, f)} />
                      <span>{codeTitel(f)}</span>
                    </label>
                  ))}
                  {!wahlListe(z).length &&
                    <p className="fnl-nichts" data-testid={"fnl-alle-" + z.maId}>
                      {tt("Diese Person trägt bereits jede Funktion des Katalogs.")}
                    </p>}
                </div>
                <div className="fnl-vorschlag">
                  <button type="button" className="btn-ghost fnl-uebernehmen"
                    data-anker="funktionsliste.zuordnen" data-testid={"fnl-zuordnen-" + z.maId}
                    disabled={!darfSchreiben || laeuft !== "" || !gewaehlte(z).length}
                    title={ohneRecht || (!gewaehlte(z).length
                      ? tt("Zuerst mindestens eine Funktion wählen.")
                      : tt("Diese Funktionen in die Personalakte übernehmen"))}
                    onClick={() => vonHand(z)}>
                    {gewaehlte(z).length > 1
                      ? `${tt("Zuordnen")} (${gewaehlte(z).length})`
                      : tt("Zuordnen")}
                  </button>
                </div>
              </div>}

            {/* LE CHEMIN DE RETOUR, AVEC SON MOTIF. Retirer « 150 SA » sort
                un homme de ses Schichten : le bouton reste mort tant que le
                motif est vide, et il dit pourquoi. */}
            {/* LE PANNEAU DU MOTIF SERT LES DEUX RETRAITS (clause 518) : la
                croix d'une pastille l'ouvre sur UNE fonction, le lien du bas
                sur TOUTES. Il DIT laquelle, parce qu'un motif écrit sans
                savoir ce qu'on retire est un oui signé en blanc. */}
            {!z.nichtEingeordnet && darfSchreiben && rueckwegFuer(z.maId) &&
              <div className="fnl-rueckweg" data-anker="funktionsliste.rueckweg">
                <p className="fnl-rueckweg-was" data-testid={"fnl-was-" + z.maId}>
                  {rueckwegFuer(z.maId).code
                    ? `${tt("Diese Funktion zurücknehmen")}: ${codeTitel(rueckwegFuer(z.maId).code)}`
                    : `${tt("Einordnung dieses Mitarbeiters zurücknehmen")} (${z.bestaetigt.join(", ")})`}
                </p>
                <label className="field fnl-feld fnl-breit">
                  <span>{tt("Grund")}</span>
                  <input value={grund} onChange={(e) => setGrund(e.target.value)}
                    placeholder={tt("Warum wird die Einordnung zurückgenommen?")}
                    data-testid={"fnl-grund-" + z.maId} data-anker="funktionsliste.grund" />
                </label>
                <div className="aktionen-unten">
                  <button type="button" className="btn-ghost"
                    onClick={() => { setOffenerRueckweg(null); setGrund(""); }}
                    title={tt("Abbrechen")}>{tt("Abbrechen")}</button>
                  <button type="button" className="btn-danger"
                    data-anker="funktionsliste.zuruecknehmen"
                    data-testid={"fnl-zurueck-ok-" + z.maId}
                    disabled={!clean(grund) || laeuft !== ""}
                    title={clean(grund) ? tt("Einordnung zurücknehmen") : tt("Ohne Grund wird nichts zurückgenommen.")}
                    onClick={() => zuruecknehmen(z, rueckwegFuer(z.maId).code)}>
                    {tt("Zurücknehmen")}
                  </button>
                </div>
              </div>}
            {!z.nichtEingeordnet && darfSchreiben && !rueckwegFuer(z.maId) &&
              <button type="button" className="fnl-rueckweg-auf"
                data-anker="funktionsliste.rueckweg-auf"
                data-testid={"fnl-zurueck-" + z.maId}
                title={tt("Einordnung dieses Mitarbeiters zurücknehmen")}
                onClick={() => { setOffenerRueckweg({ maId: z.maId, code: null }); setGrund(""); }}>
                {tt("Einordnung zurücknehmen")}
              </button>}
          </div>
        ))}
        {!zeilen.length &&
          <p className="fnl-leer" data-testid="fnl-leer">
            {clean(suche) || clean(funktion)
              ? tt("Kein Mitarbeiter passt zu dieser Suche.")
              : tt("Noch kein Mitarbeiter in den Stammdaten.")}
          </p>}
      </div>

      {/* LES SORTIS, À PART ET MARQUÉS. Leur fiche n'existe plus : on ne
          leur invente aucune fonction, on montre ce que le plan garde
          d'eux — et ils ne comptent pas dans le total du haut. */}
      {liste.ausgetretene.length > 0 &&
        <details className="fnl-aus" data-testid="fnl-ausgetretene" data-anker="funktionsliste.ausgetretene">
          <summary>{liste.ausgetretene.length} {tt("ausgeschiedene Mitarbeiter")}</summary>
          <p className="fnl-wozu">{tt("Ihre Personalakte gibt es nicht mehr. Was hier steht, stammt allein aus dem Plan.")}</p>
          {liste.ausgetretene.map((z) => (
            <div key={z.maId} className="fnl-zeile fnl-zeile-aus" data-testid={"fnl-aus-" + z.maId}>
              <span className="fnl-name">{z.name}</span>
              <span className="wchip slate">
                {tt("ausgeschieden")}{z.austrittAm ? ` · ${berlinDatum(z.austrittAm) || z.austrittAm}` : ""}
              </span>
              <span className="fnl-chips">
                {z.vorgeschlagen.map((v) =>
                  <span key={v.code} className="wchip slate" title={belegSatz(v)}>{v.code}</span>)}
              </span>
            </div>
          ))}
        </details>}
    </div>
  );
}
