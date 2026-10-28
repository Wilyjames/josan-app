// ============================================================
//  SchichtBestaetigung — bloc tri-état d'une carte Schicht (vue MA,
//  mobile-first). Statut + Bestätigen / Ablehnen (motif OBLIGATOIRE —
//  `ablehnungGrundFehler`, versionierung.js — car un refus déclenche
//  aussitôt la recherche d'un remplaçant ; « Noch unsicher » = pendeln,
//  et lui n'a rien à justifier) ; bandeau « Geändert — bitte neu
//  bestätigen » listant ce qui a changé (Datum / Uhrzeit / Ort).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { farbeFuer, uhrzeitMarke } from "../logic.js";
import { treffpunktTeile, treffpunktLinkLabel } from "../../../lib/treffpunkt.js";
import RueckzugHinweis from "./RueckzugHinweis.jsx"; // T9 : la confirmation défaite se dit au MA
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
}; /* W3 · 27.10.2026 — POURQUOI on ne peut pas répondre, dit SUR la carte (le code arrive par `status.sperre` : la ligne d'App.jsx et son `busy` sont épinglés) : un bouton gris sans un mot est un clic mort, un bouton actif que la porte refuse aussi. */ export const SPERRE = Object.freeze({ plan: "Noch nicht freigegeben — du kannst bestätigen, sobald die Einsatzplanung dir den Plan geschickt hat.", vorbei: "Vorbei — die Einsatzleitung bestätigt" });

const IN_DIESER_OEFFNUNG = new Set(); /* R34 B5′ : les marques montrées depuis l'ouverture de l'app */ export default function SchichtBestaetigung({ e, status, onAntwort, busy }) {
  const [ablehnenOffen, setAblehnenOffen] = useState(false);
  const [grund, setGrund] = useState("");
  // R34 · B5 — « Uhrzeit geändert » sur une Schicht confirmée (ordre du 22.10 :
  // l'heure ne se re-signe pas, elle se DIT). La marque se montre tant que le
  // Mitarbeiter n'a pas ouvert la Schicht depuis ce changement : ouvrir suffit,
  // rien ne s'écrit au serveur — une mémoire locale, par changement. Lue UNE
  // fois à l'ouverture : elle reste visible pendant cette lecture-ci.
  const marke = uhrzeitMarke(status, e);
  const gesehen = useRef(new Map());
  if (marke && !gesehen.current.has(marke.schluessel)) {
    let war = false;
    try { war = typeof localStorage !== "undefined" && localStorage.getItem(marke.schluessel) === "1"; } catch { /* stockage fermé */ }
    if (war && IN_DIESER_OEFFNUNG.has(marke.schluessel)) war = false; else if (!war) IN_DIESER_OEFFNUNG.add(marke.schluessel); gesehen.current.set(marke.schluessel, war);   // R34 B5′ : un re-montage de la MÊME ouverture (connexion, chargements, onglet) la garde
  }
  const markeZeigen = !!marke && !gesehen.current.get(marke.schluessel);
  useEffect(() => {
    if (!marke) return;
    try { localStorage.setItem(marke.schluessel, "1"); } catch { /* stockage fermé : la marque reviendra, sans dommage */ }
  }, [marke && marke.schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
  // storniert / ausgefallen : rien à bestätigen. MAIS une Schicht simplement
  // PAS ENCORE confirmée porte aussi zaehlt:false (la porte de confirmation) —
  // cacher son bloc, c'est retirer le seul bouton qui permet de la confirmer.
  if (!e || !e.wirk || (!e.wirk.zaehlt && !e.unbestaetigt)) return null;
  const st = (status && status.st) || "offen"; const sperre = (status && SPERRE[status.sperre]) || null;
  const farbe = farbeFuer(st);

  const sende = (s, g) => {
    setAblehnenOffen(false); setGrund("");
    onAntwort(e, s, g || null);
  };

  return (
    <div className="bst no-print" data-anker="bestaetigung.zeile">
      {st === "geaendert" && (
        <div className="bst-band">
          <b>⚠ {tt("Geändert — bitte neu bestätigen")}</b>
          {/* 11.08 (Wilfrid) : « le lien google déborde sur la version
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
          <span className="bst-hint">{tt("Deine Bestätigung bleibt gültig.")}</span>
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
        {sperre ? <span className="bst-hint" data-testid="bst-sperre" data-sperre={status.sperre}>🚫 {tt(sperre)}</span> : st !== "abgelehnt" && (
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
