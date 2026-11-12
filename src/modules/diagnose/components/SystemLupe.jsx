// ============================================================
//  SystemLupe — LES TROIS LECTURES QUI N'AVAIENT PAS D'ÉCRAN
//  (04.09.2026, ronde ABC · liste A, point 6 · Diagnose, master seul).
//
//  Trois organes de la maison savent déjà dire ce qui ne va pas, et personne
//  ne les interrogeait. Ils vivaient dans `lib/`, testés, verts, muets :
//
//   ① SENTINELLE — KONSTATE (`lib/sentinelle.js`). Le témoin du concept 6.3
//     inscrit ses constats depuis le 03.09 : l'écriture née du chargement
//     (famille i), la porte du planning qui bloque TOUS les hommes d'un coup,
//     et — le plus cher des trois — la divergence AU CENTIME entre le Brutto
//     d'un homme et la somme de ses lignes DATEV (n°230, TEST 48). Le journal
//     se remplissait ; aucun écran ne le lisait. Un centime qui ne se recolle
//     pas se découvrait donc au moment où le Steuerberater le trouve.
//
//   ② DATEI-INTEGRITÄT (`lib/fileindex.js`). L'invariant du R21, en toutes
//     lettres : « aucune ligne sans fichier, aucun fichier sans ligne ».
//     L'index `state:fileindex` n'a qu'un écrivain et AUCUN effaceur — il ne
//     peut que grossir — et il est le SEUL chemin vers les binaires à la
//     restauration : une ligne morte y fait échouer une restauration, un
//     fichier sans ligne y est perdu. Les deux sens se rendent ici.
//
//   ③ WARTESCHLANGE (`lib/storage.js`). Ce qui n'est pas parti, ce qui attend
//     une CONFIRMATION humaine (et ne repartira donc jamais tout seul), ce qui
//     n'a même pas pu être garé sur le disque (`nurImSpeicher` : un
//     rechargement l'efface), ce qui est garé pour un AUTRE compte, et le
//     Papierkorb de la file. Le pied de menu en donnait un chiffre ; d'où il
//     vient et ce qu'il contient ne se voyait nulle part.
//
//  CE QUE CES TROIS ÉCRANS NE FONT PAS : agir. Pas un bouton d'écriture, pas
//  une suppression, pas une reprise — donc pas de garde de mois clos, pas de
//  ligne de Verlauf, pas de cloche : il n'y a aucun acte à tracer. « La
//  Sentinelle ne corrige rien et n'écrit rien d'autre que ses constats : elle
//  est un témoin, pas un acteur » (sentinelle.js, en-tête) — les deux autres
//  suivent la même discipline. Le seul droit en jeu est celui d'OUVRIR la
//  Diagnose, et il appartient au master (`DiagnoseView`).
// ============================================================
/* eslint-disable react-refresh/only-export-components -- `KONSTAT_WORT` est le
   MOT de chaque nature de constat : il vit à côté de l'écran qui le rend, et le
   banc l'interroge par cette porte-ci plutôt que de recopier trois libellés.
   Même raison que dans `StatistikBereich.jsx` (K-1677). */
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { tsLabel } from "../../../lib/format.js";
import { liesKonstate } from "../../../lib/sentinelle.js";
import { fileindexZeilenPruefen, fileindexKoepfePruefen, fileindexIds, FILEINDEX_KEY } from "../../../lib/fileindex.js";   // r363.8 TEMPO-ARCH : beim Öffnen nur Köpfe, Inhalte auf Klick
import { sGet, ausstehendeSchreibungen, ausstehendeFremdeKonten, verworfeneSchreibungen } from "../../../lib/storage.js";
import { STUFE, konstateUebersicht, verwaisteAusSchnappschuss, warteschlangeUebersicht, fmtBytes } from "../logic.js";
// 05.09.2026 · S97 — les phrases de la file d'attente (module pur, sans magasin).
import { haltZeile, schluesselText } from "../../../lib/kollisionsText.js";
import "./diagnoseLesbar.css";   // M3.css-divers (11.11.2026, wagon W4-divers)

const ts = (iso) => tsLabel(iso) || "—";
const CHIP = { [STUFE.OK]: "gruen", [STUFE.WARN]: "orange", [STUFE.KRITISCH]: "rot" };
const ICON = { [STUFE.OK]: "🟢", [STUFE.WARN]: "🟠", [STUFE.KRITISCH]: "🔴" };

/** Le mot de chaque nature de constat — jamais la clé technique à l'écran. */
export const KONSTAT_WORT = {
  lohn_cent: "Lohn: Summe der Lohnarten weicht vom Brutto ab (Cent)",
  alle_gesperrt: "Planungstür: niemand mehr planbar",
  schreiben_beim_laden: "Schreiben schon beim Laden (vor der ersten Geste)",
};
/** AUD-D19-G1-003 (04.11.2026) : la phrase allemande de chaque art de constat. */
export const KONSTAT_WAS = {
  lohn_cent: "Die Summe der BRUTTO-Lohnarten weicht vom Brutto ab (Q6: 2000/2001 außerhalb der Summe).",
  alle_gesperrt: "Die Planungstür sperrt alle — niemand ist mehr planbar.",
  schreiben_beim_laden: "Basis-Schreiben vor der ersten Geste des Nutzers (Familie i).",
};

function LupeSec({ n, t, sub, stufe, children, anker }) {
  return (
    <section className="sec" data-anker={anker || undefined}>
      <div className="sec-h"><span className="sec-n">{n}</span>
        <span className="sec-t">{tt(t)}</span>
        {stufe && <span className={"kf-chip " + (CHIP[stufe] || "grau")}>{ICON[stufe] || "🟢"}</span>}
      </div>
      <div className="sec-b">
        {sub && <div className="hint">{tt(sub)}</div>}
        {children}
      </div>
    </section>
  );
}

// ------------------------------------------------------------
//  ① SENTINELLE — KONSTATE
// ------------------------------------------------------------
export function SentinelleKonstate({ konstate = null }) {
  const [gelesen, setGelesen] = useState([]);
  useEffect(() => {
    if (konstate) return;
    let lebt = true;
    liesKonstate().then((k) => { if (lebt) setGelesen(k); }).catch(() => { });
    return () => { lebt = false; };
  }, [konstate]);
  const u = konstateUebersicht(konstate || gelesen);
  return (
    <LupeSec n="👁" t="SENTINELLE — KONSTATE" stufe={u.stufe}
      sub="Was die App an sich selbst gemessen hat. Sie korrigiert nichts — sie stellt fest.">
      <div data-anker="master-lupe-sentinelle" className="kf-item-z">
        <span>{tt("Konstate")}: <b>{u.gesamt}</b></span>
        <span>{tt("davon Lohn-Cent")}: <b>{u.lohnCent}</b></span>
        {u.lohnCent > 0 && <span>{tt("Summe der Abweichungen")}: <b>{u.centSumme.toFixed(2)} €</b></span>}
      </div>
      {!u.gesamt && <div className="hint">{tt("Keine Konstate — die Wächter haben nichts zu melden.")}</div>}
      {u.gesamt > 0 && <>
        <div className="dg-kats">
          {Object.entries(u.nachArt).map(([art, n]) => (
            <span key={art} className="dg-kat">{tt(KONSTAT_WORT[art] || art)} · <b>{n}</b></span>
          ))}
        </div>
        <div className="kf-liste">
          {u.neueste.slice(0, 50).map((k, i) => (
            <div key={(k.schluessel || "") + i} className="kf-item">
              <div className="kf-item-h">
                <b className="kf-item-t">{tt(KONSTAT_WORT[k.art] || k.art)}</b>
                <span className="fns">{ts(k.am)}</span>
              </div>
              <div className="kf-item-z">
                <span>{k.schluessel}</span>
                {k.art === "lohn_cent" && <span>{tt("Differenz")}: <b>{Number(k.diff || 0).toFixed(2)} €</b></span>}
                {k.art === "lohn_cent" && <span>{tt("Brutto")}: {Number(k.brutto || 0).toFixed(2)} €</span>}
                {k.art === "lohn_cent" && <span>{tt("Summe DATEV")}: {Number(k.summeZeilen || 0).toFixed(2)} €</span>}
                {k.art === "alle_gesperrt" && <span>{k.gesperrt} / {k.gesamt}</span>}
              </div>
              {/* AUD-D19-G1-003 (04.11.2026) : les constats DÉJÀ écrits portent la
                  phrase française d'avant ; l'écran dit la phrase allemande de
                  leur art (KONSTAT_WAS), la phrase stockée ne sert qu'en repli. */}
              {(KONSTAT_WAS[k.art] || k.was) && <div className="kf-item-g fns">{KONSTAT_WAS[k.art] ? tt(KONSTAT_WAS[k.art]) : k.was}</div>}
            </div>
          ))}
          {u.neueste.length > 50 && <div className="fns">… {u.neueste.length - 50} {tt("weitere")}</div>}
        </div>
      </>}
    </LupeSec>
  );
}

// ------------------------------------------------------------
//  ② DATEI-INTEGRITÄT
// ------------------------------------------------------------
export function DateiIntegritaet({ befund = null, schnappschuss = null }) {
  // `befund` fourni (le banc) fait foi tout de suite ; sinon on relit la
  // maison. L'état ne sert qu'au second cas — pas de setState dans l'effet
  // pour recopier une prop qu'on peut lire directement.
  const [gelesen, setGelesen] = useState(null);
  const [waisen, setWaisen] = useState(null);
  const [inhalteLaufen, setInhalteLaufen] = useState(false);
  const b = befund || gelesen;
  useEffect(() => {
    if (befund) return;
    let lebt = true;
    fileindexKoepfePruefen().then((r) => { if (lebt) setGelesen(r); }).catch(() => { });   // r363.8 TEMPO-ARCH : Köpfe (Größen), keine Octets
    return () => { lebt = false; };
  }, [befund]);
  // Die volle Prüfung (lädt jede Datei) : nur auf Klick.
  const inhaltePruefen = () => {
    setInhalteLaufen(true);
    fileindexZeilenPruefen().then((r) => setGelesen({ ...r, quelle: "inhalte" })).catch(() => { })
      .finally(() => setInhalteLaufen(false));
  };
  useEffect(() => {
    if (!schnappschuss) return;
    let lebt = true;
    sGet(FILEINDEX_KEY, []).then((idx) => {
      if (lebt) setWaisen(verwaisteAusSchnappschuss(fileindexIds(idx), schnappschuss));
    }).catch(() => { });
    return () => { lebt = false; };
  }, [schnappschuss]);
  const stufe = !b ? STUFE.OK : (b.stimmt === true ? STUFE.OK : STUFE.WARN);
  return (
    <LupeSec anker="master-lupe-datei" n="🗂" t="DATEI-INTEGRITÄT" stufe={waisen && waisen.verwaist.length ? STUFE.WARN : stufe}
      sub="Der Datei-Index und die echten Dateien im Abgleich: keine Zeile ohne Datei, keine Datei ohne Zeile.">
      {!b && <div className="hint">{tt("Lädt …")}</div>}
      {b && <>
        <div className="kf-item-z">
          <span>{tt("Zeilen")}: <b>{b.zeilen}</b></span>
          <span>{tt("eindeutig")}: <b>{b.eindeutig}</b></span>
          <span>{tt("Dateien vorhanden")}: <b>{b.dateien == null ? tt("nicht geprüft") : b.dateien}</b></span>
          {b.bytes != null && <span>{tt("Größe")}: <b>{fmtBytes(b.bytes)}</b></span>}
        </div>
        <div className="hint">{b.stimmt === true ? "✓ " : "⚠ "}{tt(b.text)}</div>
        {b.zeilenOhneDatei.length > 0 && (
          <div className="kf-item-g dg-log klein">
            <b>{tt("Tote Zeilen (Datei fehlt)")}</b>
            {b.zeilenOhneDatei.slice(0, 50).map((id) => <div key={id} className="fns">{id}</div>)}
          </div>
        )}
        {b.doppelt.length > 0 && (
          <div className="kf-item-g">
            <b>{tt("Doppelte Zeilen")}</b>
            {b.doppelt.slice(0, 50).map((id) => <div key={id} className="fns">{id}</div>)}
          </div>
        )}
      </>}
      {waisen && (
        <div className="kf-item-g">
          <b>{tt("Verwaiste Dateien (kein Leser mehr)")}</b>
          <div className="fns">{tt(waisen.text)}</div>
          {waisen.verwaist.slice(0, 50).map((id) => <div key={id} className="fns">{id}</div>)}
        </div>
      )}
      {!befund && b && b.quelle === "koepfe" && (
        <div className="kf-item-z">
          <button type="button" className="btn-ghost" disabled={inhalteLaufen} onClick={inhaltePruefen}
            title={tt("Lädt jede Datei vollständig — kann viele MB übertragen.")}>
            {inhalteLaufen ? tt("Lädt …") : tt("Dateiinhalte vollständig prüfen")}</button>
        </div>
      )}
      <div className="hint">ⓘ {tt("Diese Ansicht liest nur — nichts wird gelöscht oder repariert.")}</div>
    </LupeSec>
  );
}

// ------------------------------------------------------------
//  ③ WARTESCHLANGE
// ------------------------------------------------------------
export function Warteschlange({ wartend = null, fremd = null, verworfen = null }) {
  const w = wartend || ausstehendeSchreibungen();
  const f = fremd || ausstehendeFremdeKonten();
  const v = verworfen || verworfeneSchreibungen();
  const u = warteschlangeUebersicht({ wartend: w, fremd: f, verworfen: v });
  return (
    <LupeSec anker="master-lupe-warteschlange" n="📬" t="WARTESCHLANGE" stufe={u.stufe}
      sub="Was noch nicht beim Server ist: wartende Schreibungen, auf Bestätigung wartende Eingaben, der Papierkorb der Warteschlange.">
      <div className="kf-item-z">
        <span>{tt("Wartend")}: <b>{u.wartend}</b></span>
        <span>{tt("Wartet auf Bestätigung")}: <b>{u.bestaetigung}</b></span>
        <span>{tt("Nur im Speicher (Neuladen löscht sie)")}: <b>{u.nurImSpeicher}</b></span>
        <span>{tt("Fremde Konten")}: <b>{u.fremdKonten}</b> ({u.fremdAnzahl})</span>
        <span>{tt("Papierkorb")}: <b>{u.verworfen}</b></span>
      </div>
      {/* 05.09.2026 — S86 · « LEER » NE SE DIT PAS QUAND QUELQUE CHOSE EST GARÉ.
          La condition ne regardait que MA file et MON Papierkorb : sur le
          téléphone de chantier où trois saisies d'Osman dorment sous
          `ausstand:fremd`, la Diagnose disait à Ibrahim « ✓ Warteschlange
          leer ». Ce qui est garé au compte d'un autre n'est PAS parti — la
          file n'est vide que lorsque le garage l'est aussi. */}
      {!u.wartend && !u.verworfen && !u.fremdAnzahl && <div className="hint">✓ {tt("Warteschlange leer")}</div>}
      {/* 05.09.2026 · S97 — « le conflit dit en anglais technique au lieu
          d'une phrase » est une signature d'échec du scénario, et la carte la
          portait deux fois : le titre était la CLEF DE MAGASIN
          (`plan:week:14.09-20.09.26`), et la cause était le JETON du magasin
          (`Grund: kollision`), passé à `tt()` qui n'a évidemment aucune entrée
          pour un mot-jeton — il ressortait donc tel quel dans les six langues.
          `haltZeile` rend la phrase ; la clef reste en infobulle, parce qu'un
          master qui diagnostique en a besoin. */}
      {w.length > 0 && (
        <div className="kf-liste">
          {w.slice(0, 50).map((e) => {
            const z = haltZeile(e);
            return (
            <div key={e.key} className="kf-item">
              <div className="kf-item-h">
                <b className="kf-item-t" title={z.roh}>{z.was}</b>
                <span className="fns">{ts(e.ts || null)}</span>{/* 11.11.2026 : `new Date(e.ts).toISOString()` levait (RangeError) sur un ts illisible et blanchissait la Diagnose ; tsLabel lit le nombre tel quel */}
              </div>
              <div className="kf-item-z">
                <span>{z.warum}</span>
                {e.wartetAufBestaetigung && <span>⏸ {tt("wartet auf Bestätigung")}</span>}
                {e.nurImSpeicher && <span>⚠ {tt("nur im Speicher")}</span>}
              </div>
            </div>
            );
          })}
        </div>
      )}
      {/* 05.09.2026 — S86 · LE GARAGE SE NOMME, COMPTE PAR COMPTE.
          La carte donnait DEUX nombres agrégés (« Fremde Konten : 1 (3) ») :
          on savait que trois entrées étaient garées, jamais À QUI. Le tableau
          d'impact du scénario lit ici « 3 (Osman) garées, 1 (Ibrahim) active »
          — il faut donc le compte en face du nombre. `ausstehendeFremdeKonten()`
          rend déjà `[{konto, anzahl}]` : la donnée était là, l'écran ne la
          montrait pas. Lecture seule — rien n'est envoyé depuis cette carte,
          et une entrée garée n'est JAMAIS touchée par un autre compte. */}
      {f.length > 0 && (
        <div className="kf-item-g dg-log klein">
          <b>{tt("Fremde Konten")}</b>
          {f.slice(0, 50).map((x) => (
            <div key={x.konto} className="fns">
              {x.konto} · <b>{x.anzahl}</b>{" "}
              {x.anzahl === 1
                ? tt("Eintrag ist auf einem anderen Konto geparkt")
                : tt("Einträge sind auf einem anderen Konto geparkt")}
            </div>
          ))}
        </div>
      )}
      {v.length > 0 && (
        <div className="kf-item-g dg-log klein">
          <b>{tt("Papierkorb der Warteschlange")}</b>
          {v.slice(0, 50).map((e) => (
            <div key={e.key} className="fns" title={e.key}>
              {schluesselText(e.key).text} · {ts(e.verworfenAm)} · {e.verworfenVon || "—"} · {e.grund || "—"}
            </div>
          ))}
        </div>
      )}
      <div className="hint">ⓘ {tt("Diese Ansicht liest nur — nichts wird gesendet oder verworfen.")}</div>
    </LupeSec>
  );
}

/** Les trois d'un bloc — ce que DiagnoseView monte sous le menu Diagnose. */
export default function SystemLupe({ schnappschuss = null }) {
  return (<>
    <SentinelleKonstate />
    <DateiIntegritaet schnappschuss={schnappschuss} />
    <Warteschlange />
  </>);
}
