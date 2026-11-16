// ============================================================
//  SchichtBestaetigung — bloc tri-état d'une carte Schicht (vue MA,
//  mobile-first). Statut + Bestätigen / Ablehnen (motif OBLIGATOIRE —
//  `ablehnungGrundFehler`, versionierung.js — car un refus déclenche
//  aussitôt la recherche d'un remplaçant ; « Noch unsicher » = pendeln,
//  et lui n'a rien à justifier) ; bandeau « Geändert — bitte neu
//  bestätigen » listant ce qui a changé (Datum / Uhrzeit / Ort).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { farbeFuer, uhrzeitMarke, uhrzeitMarkeGesehen, uhrzeitMarkeQuittieren } from "../logic.js";
import { treffpunktTeile, treffpunktLinkLabel } from "../../../lib/treffpunkt.js";
import RueckzugHinweis from "./RueckzugHinweis.jsx"; import { NACH_VERSAND_TEXT } from "../../einsatzsteuerung/nachVersandStreng.js"; // T9 : la confirmation défaite se dit au MA ; 12.11 : SPERRE.nach_versand (read_from["schicht:nach_versand_streng"] = "an")
/** La valeur d'un changement, telle qu'elle se LIT.
 *
 *  11.08 — un Treffpunkt porte souvent son lien de carte dans le même champ.
 *  Imprimé brut, c'est une URL de quarante caractères sans espace : elle sort
 *  du cadre sur téléphone et se fait couper au bord de l'écran. On garde le
 *  texte, et le lien devient son étiquette — « Karte », « Google Maps ».
 *  Une valeur sans texte ne disparaît pas pour autant : elle SE nomme par son
 *  lien, sinon le bandeau annoncerait un changement vers « — ». */
const lesbar = (v) => {
  const s = String(v == null ? "" : v).trim();
  if (!s) return "—";
  const t = treffpunktTeile(s);
  if (!t.url) return s;
  const marke = `🗺 ${tt(treffpunktLinkLabel(t.host))}`;
  return t.text ? `${t.text} · ${marke}` : marke;
};

const LABEL = {
  bestaetigt: ["✓", "bestätigt"],
  abgelehnt: ["✕", "abgelehnt"],
  pendeln: ["⏳", "unsicher"],
  geaendert: ["⚠", "neu zu bestätigen"],
  offen: ["·", "offen"],
}; /* W3 · 27.10.2026 — POURQUOI on ne peut pas répondre, dit SUR la carte (le code arrive par `status.sperre` : la ligne d'App.jsx et son `busy` sont épinglés) : un bouton gris sans un mot est un clic mort, un bouton actif que la porte refuse aussi. */ export const SPERRE = Object.freeze({ plan: "Noch nicht freigegeben — du kannst bestätigen, sobald die Einsatzplanung dir den Plan geschickt hat.", vorbei: "Vorbei — die Einsatzleitung bestätigt", nach_versand: NACH_VERSAND_TEXT });   // eslint-disable-line react-refresh/only-export-components -- revue 11.11 : `SPERRE` est importé par deux bancs (w3, design-0311) depuis ce fichier

export default function SchichtBestaetigung({ e, status, onAntwort, busy }) {
  const [ablehnenOffen, setAblehnenOffen] = useState(false);
  const [grund, setGrund] = useState(""); const [gesendet, setGesendet] = useState(null);   // revue 11.11 (D7) : la réponse partie — le motif ne s'efface qu'une fois la porte d'accord
  if (gesendet && !busy && ((status && status.st) || "offen") === gesendet.st && (gesendet.st !== "abgelehnt" || String((status && status.grund) || "") === gesendet.grund)) { setGesendet(null); setAblehnenOffen(false); setGrund(""); }   // D7 (état ajusté au rendu, motif React) : refus de la porte (l'écran revient à l'état d'avant) → le formulaire et le motif restent
  // R34 · B5 — « Uhrzeit geändert » sur une Schicht confirmée (ordre du 22.10 :
  // l'heure ne se re-signe pas, elle se DIT). Mémoire locale, rien au serveur.
  // EXT-02b (28.10) — LA MARQUE RESTE JUSQU'AU GESTE « Verstanden ». Avant, un
  // `useEffect` posait « déjà vu » au MONTAGE ; or `MaPlan` monte toute la
  // semaine à la connexion : la marque se consommait avant d'être lue, et la
  // carte remontée en suivant la cloche ne la montrait plus (test d'écran 3.4,
  // connexion fraîche). Le rendu ne pose rien ; la mémoire dit QUI a vu.
  const marke = uhrzeitMarke(status, e);
  const [quittiert, setQuittiert] = useState(null); // le changement retiré par le geste, dans cette vue
  const markeZeigen = !!marke && quittiert !== marke.schluessel && !uhrzeitMarkeGesehen(marke);
  const markeQuittieren = () => {
    if (!marke || busy) return;               // vue empruntée, semaine non libérée : on lit, on ne pose rien
    uhrzeitMarkeQuittieren(marke);            // le seul écrit — au geste, par personne et par changement
    setQuittiert(marke.schluessel);
  };
  // (aucun effet : rien ne s'écrit à l'ouverture)
  //
  // storniert / ausgefallen : rien à bestätigen. MAIS une Schicht simplement
  // PAS ENCORE confirmée porte aussi zaehlt:false (la porte de confirmation) —
  // cacher son bloc, c'est retirer le seul bouton qui permet de la confirmer.
  if (!e || !e.wirk || (!e.wirk.zaehlt && !e.unbestaetigt)) return null;
  const st = (status && status.st) || "offen"; const sperre = (status && SPERRE[status.sperre]) || null;
  const farbe = farbeFuer(st);

  const sende = (s, g) => {
    setGesendet({ st: s, grund: String(g || "") });   // D7 (TRANCHÉ) : plus d'effacement AVANT le résultat — la ligne du haut ferme et vide quand la réponse est enregistrée
    onAntwort(e, s, g || null);
  };

  return (
    <div className="bst no-print" data-anker="bestaetigung.zeile" data-status={st}>
      {st === "geaendert" && (
        <div className="bst-band">
          <b>⚠ {tt("Geändert — bitte neu bestätigen")}</b>
          {/* 11.08 (Proprietaire) : « le lien google déborde sur la version
              téléphone — ce n'est pas responsive mobile. »
              Ce bandeau imprimait la valeur BRUTE. Pour un Treffpunkt, cette
              valeur contient l'URL complète de la carte : quarante caractères
              sans espace, sortis du cadre et coupés au bord de l'écran.
              Le n°64 avait déjà tranché la bonne forme AILLEURS — le texte se
              lit, le lien devient « 🗺 Karte ». On l'applique ici aussi :
              `treffpunktTeile` est le seul juge de ce découpage, et le
              bandeau cesse d'en avoir un second. */}
          {(status.aenderungen || []).map((a, i) => (
            <span key={i} className="bst-diff">
              {tt(a.feld)}: <s>{lesbar(a.alt)}</s> → <b>{lesbar(a.neu)}</b>
            </span>
          ))}
        </div>
      )}<RueckzugHinweis status={status} />
      {markeZeigen && (
        <div className="bst-band" data-anker="bestaetigung.uhrzeit-geaendert">
          <b>🕒 {tt("Uhrzeit geändert")}</b>
          <span className="bst-diff">{tt("Uhrzeit")}: <s>{marke.alt}</s> → <b>{marke.neu || "—"}</b></span>
          <span className="bst-hint">{tt("Deine Bestätigung bleibt gültig.")}</span><button type="button" className="btn-ghost sm" disabled={busy} onClick={markeQuittieren}>{tt("Verstanden")}</button>
        </div>
      )}
      <div className="bst-row">
        <span className={"bst-pill " + farbe}>{(LABEL[st] || LABEL.offen)[0]} {tt((LABEL[st] || LABEL.offen)[1])}</span>
        {/* ------------------------------------------------------------
            05.09.2026 · S02 — LA SIGNATURE QUI N'EST PAS LA SIENNE SE VOIT
            SUR LA SCHICHT.

            Le §3.4 autorise l'Einsatzleitung à confirmer À LA PLACE du
            Mitarbeiter (téléphone, WhatsApp) et exige alors motif et canal.
            L'entrée les porte (`stellvertretend`, `erfasst_von`, `grund`) et
            la Personalakte les lit depuis la ronde ABC — mais la carte de la
            Schicht n'affichait qu'une pastille verte identique à celle d'une
            confirmation donnée en personne. L'homme qui rouvre sa semaine ne
            pouvait pas voir qu'on avait signé pour lui, ni pourquoi : c'est
            précisément ce que le §3.4 promet de laisser au dossier.

            NOMMÉ, MOTIVÉ, PAS ACCUSATEUR : « en Vertretung » est un FAIT (S02,
            poste Verwaltung : « aucune remarque négative — la procuration
            n'est pas un incident »). Sans nom, l'écran replie sur
            « Einsatzplanung », exactement comme la Personalakte.

            LE MOT EST CELUI DE LA MAISON, ET IL PARLE SIX LANGUES. La carte se
            lit sur le téléphone du Mitarbeiter — Piotr en polonais dans S02 —
            donc chaque morceau vient d'une clé DÉJÀ traduite (« in Vertretung »,
            « Einsatzplanung », « wer hat bestätigt »), la même que le tableau
            de la Personalakte. Un libellé neuf aurait affiché de l'allemand sur
            l'écran polonais de celui-là même pour qui la mention existe.
            ------------------------------------------------------------ */}
        {status && status.stellvertretend && (
          <span className="bst-pill orange"
            title={tt("wer hat bestätigt") + ": " + (status.erfasst_von || tt("Einsatzplanung"))}>
            🖊 {status.erfasst_von || tt("Einsatzplanung")} · {tt("in Vertretung")} · §3.4
          </span>
        )}
        {/* Le motif accompagne un refus — et, depuis S02, une inscription par
            procuration : c'est la seule phrase qui dise POURQUOI quelqu'un
            d'autre a signé (« telefonisch bestätigt, Akku leer »). */}
        {(st === "abgelehnt" || (status && status.stellvertretend)) && status.grund
          && <span className="bst-grund">„{status.grund}“</span>}
        {!sperre && st !== "bestaetigt" && (
          <button className="bst-ok" data-anker="bestaetigung.ja" disabled={busy}
            onClick={() => sende("bestaetigt")}>
            ✓ {tt(st === "geaendert" ? "Neu bestätigen" : "Bestätigen")}
          </button>
        )}
        {/* Audit 03-K2 (30.10.2026) : le troisième état n'est plus caché
            derrière « Ablehnen » — qui hésite le dit d'un geste, sans passer
            par le chemin du refus. Δ3 : avant « Ablehnen » (tab = ordre lu). */}
        {!sperre && st !== "pendeln" && !ablehnenOffen && (
          <button className="bst-later" data-testid="bst-unsicher-zeile" disabled={busy}
            onClick={() => sende("pendeln")}>⏳ {tt("Noch unsicher")}</button>
        )}
        {sperre ? <span className="bst-hint" data-testid="bst-sperre" data-sperre={status.sperre}><svg className="bst-schloss" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg> {tt(sperre)}</span> : st !== "abgelehnt" && (
          <button className="bst-nein" data-anker="bestaetigung.nein" disabled={busy}
            onClick={() => setAblehnenOffen((v) => !v)}>
            ✕ {tt("Ablehnen")}
          </button>
        )}
      </div>
      {ablehnenOffen && (
        <div className="bst-form">
          {/* Audit des champs 04.09.2026 — même champ que dans
              `UnbestaetigtBoard`, écrit deux fois : 140 caractères ne
              tiennent pas dans une ligne, et le placeholder qui sert
              d'étiquette disparaît dès qu'on écrit. */}
          <label className="lbl grow">{tt("Grund")}
            <textarea className="inp ta" rows={2} value={grund} maxLength={140}
              aria-label={tt("Grund (Pflicht)")}
              placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setGrund(ev.target.value)} />
          </label>
          {/* Le bouton reste visible mais inerte : un bouton qui disparaît
              laisse croire que le refus est impossible. */}
          <button className="bst-nein solid" disabled={busy || !grund.trim()}
            title={!grund.trim() ? tt("Bitte kurz sagen, warum — die Einsatzleitung muss Ersatz finden") : ""}
            onClick={() => sende("abgelehnt", grund.trim())}>✕ {tt("Ablehnen")}</button>
          <button className="bst-later" disabled={busy}
            onClick={() => sende("pendeln")}>⏳ {tt("Noch unsicher")}</button>
          {!grund.trim() && <div className="bst-hint">{tt("Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen. Unsicher? → „Noch unsicher“.")}</div>}
        </div>
      )}
    </div>
  );
}
