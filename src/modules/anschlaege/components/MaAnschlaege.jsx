// ============================================================
//  MaAnschlaege — bannière compacte du Schwarzes Brett côté Mitarbeiter
//  (mobile-first). Affiche les annonces qui ciblent ce Mitarbeiter (Zielgruppe
//  + validité), avec accusé de lecture « gelesen & verstanden ✓ ».
// ============================================================
import { autorAnzeige } from "../autorAnzeige.js";   // AUD-D07-G2-008 : jamais l'adresse comme auteur
import { useContext, useMemo, useState } from "react";
import { BrettKanalKontext, BRETT_KANAL_TEXT } from "../brettKanal.js";   // MA v22 · B.k5 point 2 : le Brett en canal (Team MA)
import { tt } from "../../../i18n.js";
import { getFile } from "../../../lib/files.js";
import { frage } from "../../../lib/frage.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { useAnschlaege } from "../hooks.js"; import { ANSCHLAEGE_KEY } from "../repository.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // repris de fix/luecken-fehlertexte-k1b
import { lesungGueltig, tagLokal } from "../logic.js";

// MA v22 · B.k5 point 2 — la ligne de canal du Brett (Team MA) ; posée au premier rendu en canal.
const STIL_ID = "ma-brett-kanal-stil";
const CSS = `
.brk-zeile{display:flex;align-items:center;gap:var(--sp-3);width:100%;min-height:var(--tap,48px);margin:0 0 var(--sp-3,12px);padding:calc(var(--sp-2) + var(--sp-1) / 2) var(--sp-4);border-radius:var(--sp-4);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0}
.brk-zeile:focus-visible{outline:none;box-shadow:var(--ring)}
.brk-ic{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:calc(var(--sp-6) + var(--sp-1));height:calc(var(--sp-6) + var(--sp-1));border-radius:50%;background:var(--flaeche-tief);font-size:var(--mx-ic-m)}
.brk-t{flex:1 1 auto;display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}
.brk-t b{font-weight:var(--fw-stark,700)}
.brk-t small{color:var(--tx-muted);font-size:var(--t-klein,13px)}
.brk-pfeil{flex:0 0 auto;color:var(--tx-muted)}
.brk-fenster{max-width:min(640px,100%);width:100%}
.brk-fenster .ma-anschlaege{margin:0;max-height:none}
.brk-fenster .ma-an-head{display:none}
.brk-hinweis{display:flex;gap:8px;align-items:flex-start;margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--t-klein,13px);overflow-wrap:anywhere}
.brk-fuss{display:flex;justify-content:center;gap:8px;margin-top:12px;padding:10px;border-top:1px solid var(--linie);color:var(--tx-muted);font-size:var(--t-klein,13px);text-align:center;overflow-wrap:anywhere}
.brk-fenster [data-anker="team.ma.brett.gelesen"]{min-height:var(--tap,44px);padding:8px 14px;border-radius:12px;background:var(--brand,var(--tinte));color:var(--on-brand,var(--flaeche));font-weight:var(--fw-stark,700);text-decoration:none;white-space:normal}
`;
function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}


//  Même écriture de date que côté Disposition (SchwarzesBrett.jsx l.23) —
//  une seule façon de lire un jour dans la maison.
function revDatum(iso) {
  const [y, m, d] = String(iso || "").split("-");
  return d && m ? `${d}.${m}.${y}` : iso;
}

//  `quittiert` (n°302) — « gelesen & verstanden ✓ » est une SIGNATURE :
//  elle dit que cette personne a lu et compris. Dans la vue empruntée elle
//  serait signée par quelqu'un d'autre ; le bouton ne se monte donc pas, et
//  l'état affiché reste celui du salarié, inchangé. Défaut = `true`.
export default function MaAnschlaege({ me, istSakra = false, toast, quittiert = true }) {
  const leser = useMemo(
    () => ({ istDispo: false, istSakra, id: (me && me.id) || null, name: (me && me.name) || "" }),
    [me, istSakra]
  );
  const an = useAnschlaege(leser);
  const [vorschau, setVorschau] = useState(null);
  const alsKanal = useContext(BrettKanalKontext);
  const [kanalOffen, setKanalOffen] = useState(false);

  if (an.liste.length === 0) return <LeseFehlerHinweis quelle={ANSCHLAEGE_KEY} className="hint" text={tt("Die Aushänge konnten nicht geladen werden.")} />;   // rien si la lecture a réussi

  // 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A2-36 : « motif via `eingabe`,
  // pas de phrase ; efface une signature déjà posée »). Le titre n'était même
  // pas une QUESTION, et rien ne disait ce qu'on retire : « gelesen &
  // verstanden ✓ » est une signature (n°302), pas une case à cocher.
  // R3.3 — die Bestätigung, die die Porte ablehnt (Recht aus der Matrix
  // genommen, Kollision erschöpft), sagt es : vorher lief der Fehler
  // ungefangen ins Leere und der Knopf tat schlicht nichts.
  const lesen = async (a) => {
    try { await an.alsGelesen(a.id); }
    catch (e) { toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err"); }
  };
  const zurueckziehen = async (a) => {
    const r = await frage({ titel: tt("Lesebestätigung zurücknehmen?"), text: a && a.titel,
      details: tt("Die bereits gegebene Unterschrift „gelesen & verstanden“ wird endgültig entfernt. Sie kann nur durch ein erneutes Bestätigen wieder entstehen — mit dem heutigen Datum, nicht mit dem alten."),
      gefahr: true,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Ja, Bestätigung zurücknehmen") });
    if (!r || !r.ok) return;
    try {
      await an.lesungZuruecknehmen(a.id, null, r.text);
      toast && toast("↩ " + tt("Lesebestätigung zurückgenommen"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const oeffnen = async (a) => {
    if (!a.dateiId) return;
    const f = await getFile(a.dateiId).catch(() => null);   // 11.11 : hors ligne → le mot, pas une promesse rejetée
    if (!f) return toast && toast(tt("Datei nicht gefunden"), "err");
    setVorschau({ ...f, name: f.name || a.dateiName || "Anhang" });
  };

  const inhalt = (
    <div className="ma-anschlaege">
      {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      <div className="ma-an-head">📌 {tt("Schwarzes Brett")}{an.ungelesen > 0 && <span className="wchip red">{an.ungelesen} {tt("neu")}</span>}</div>
      {an.liste.map((a) => {
        const gelesen = an.hatGelesen(a.id);
        // La date de MA signature, pour ne dire « après ta confirmation » que
        // quand c'est vrai (deux ISO se comparent comme deux chaînes).
        const signiertAm = ((an.lesungen || {})[a.id] || {})[an.leserId] || null;
        const nachSignatur = !!(signiertAm && a.geaendertAm
          && String(a.geaendertAm) > String(signiertAm));
        // S72 — la signature a-t-elle CESSÉ DE VALOIR ? Seul un changement de
        // FOND (`inhaltGeaendertAm`, posé par la porte) l'invalide ; corriger
        // la seule Zielgruppe garde le « ✎ » de la ronde ABC sans redemander
        // une lecture que rien ne justifie.
        const musErneutLesen = !!signiertAm && !lesungGueltig(a, signiertAm);
        return (
          <div key={a.id} className={"ma-an-item" + (gelesen ? "" : " ungelesen")} data-anker="mitarbeiter-schwarzes-brett" data-id={a.id}>
            <div className="ma-an-titel">{a.titel}</div>
            <div className="ma-an-text">{a.text}</div>
            {/* ============================================================
                04.09.2026 — ronde ABC · « ✎ GEÄNDERT AM … » CÔTÉ MITARBEITER
                (liste B).
                La marque existait DEPUIS LE 04.09 côté Disposition
                (SchwarzesBrett.jsx ~l.202) et manquait exactement là où elle
                compte : chez celui qui a signé. Un homme qui a coché
                « gelesen & verstanden » sur « Betriebsversammlung am
                Freitag » lisait « … am Samstag » sans qu'une ligne lui dise
                que le texte avait bougé APRÈS sa signature — et sa signature,
                elle, était toujours là. Le motif est affiché : c'est lui qui
                répond à la seule question qui vaille, « qu'est-ce qui a
                changé, et pourquoi ».
                ============================================================ */}
            {a.geaendertAm && (
              <div className="fns an-geaendert">✎ {tt("Geändert am")} {revDatum(tagLokal(a.geaendertAm))}
                {a.geaendertVon ? " · " + autorAnzeige(a.geaendertVon, a.geaendertVonRolle || a.vonRolle) : ""}
                {a.geaendertGrund ? " · " + a.geaendertGrund : ""}
                {/* Le texte a-t-il bougé APRÈS ma signature ? La marque le dit
                    sans une phrase neuve (qui serait sans ses cinq traductions,
                    banc A8) : l'avis redevient « ungelesen » à l'œil, comme
                    tout ce qu'on n'a pas encore lu. */}
                {/* ============================================================
                    05.09.2026, S72 — LA MARQUE DIT ENFIN CE QU ELLE DEMANDE.
                    Depuis la ronde ABC, un « ✎ » rouge signalait qu'un texte
                    avait bougé après ma signature — et rien de plus : le
                    « gelesen ✓ » restait, le compteur me comptait parmi ceux
                    qui avaient lu. S72 : « geändert am 24.09 — bitte erneut
                    lesen », et le bilan retombe de 1/6 à 0/6. Ma signature
                    n'est pas effacée (elle date un fait) : elle a cessé de
                    valoir pour CE texte, donc le bouton de confirmation
                    revient et l'avis redevient non lu.
                    ============================================================ */}
                {nachSignatur && <span className="wchip red">✎{musErneutLesen ? " " + tt("Bitte erneut lesen") : ""}</span>}
              </div>
            )}
            {a.dateiName && <button className="linkbtn" onClick={() => oeffnen(a)}>📎 {a.dateiName}</button>}
            <div className="ma-an-f">
              <span className="fns">{autorAnzeige(a.von, a.vonRolle)}</span>
              <span className="grow" />
              {gelesen
                ? <>
                    {/* 04.09.2026 — `.wchip.green` EXISTE (styles.js) et porte
                        son pendant sombre : la couleur écrite en dur ici
                        restait vert clair sur fond nuit, illisible. */}
                    <span className="wchip green">{tt("gelesen ✓")}</span>
                    {/* 04.09.2026 — R7 · UNE SIGNATURE POSÉE PAR ERREUR SE
                        RETIRE. (audit l.249.) Sur un téléphone, « gelesen &
                        verstanden ✓ » est à un doigt qui glisse de l'onglet
                        voisin — et il n'y avait aucun retour : la maison
                        gardait la preuve qu'un homme avait lu une consigne
                        qu'il n'avait pas ouverte. Une preuve fausse est pire
                        qu'une preuve absente. Le motif est Pflicht, le retrait
                        va au Verlauf avec la date qu'il efface, et la vue
                        empruntée (`quittiert === false`) ne l'offre pas : on
                        ne défait pas plus la signature d'un autre qu'on ne la
                        pose. */}
                    {quittiert && (
                      <button aria-label={tt("Lesebestätigung zurücknehmen")} className="linkbtn" title={tt("Lesebestätigung zurücknehmen")}
                        onClick={() => zurueckziehen(a)}>↩</button>
                    )}
                  </>
                : quittiert
                  ? <button className="linkbtn" onClick={() => lesen(a)} data-anker={alsKanal ? "team.ma.brett.gelesen" : undefined}>{alsKanal ? "✓ " + tt(BRETT_KANAL_TEXT.knopf) : tt("gelesen & verstanden ✓")}</button>
                  : null}
            </div>
          </div>
        );
      })}
    </div>
  );
  if (!alsKanal) return inhalt;
  stilEinsetzen();
  // MA v22 · B.k5 point 2 — en canal : une ligne, le fil s'ouvre en lecture seule.
  return (
    <>
      <button type="button" className="brk-zeile" data-anker="team.ma.brett" onClick={() => setKanalOffen(true)}>
        <span className="brk-ic" aria-hidden="true">📌</span>
        <span className="brk-t"><b>{tt(BRETT_KANAL_TEXT.titel)}</b><small>{tt(BRETT_KANAL_TEXT.unter)}</small></span>
        {an.ungelesen > 0 && <span className="wchip red">{an.ungelesen} {tt("neu")}</span>}
        <span className="brk-pfeil" aria-hidden="true">›</span>
      </button>
      {kanalOffen && (
        <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && setKanalOffen(false)}>
          <div className="modal brk-fenster" role="dialog" aria-modal="true" aria-label={tt(BRETT_KANAL_TEXT.titel)} data-anker="team.ma.brett.fenster">
            <div className="modal-h"><b>📌 {tt(BRETT_KANAL_TEXT.titel)}</b>
              <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={() => setKanalOffen(false)}>×</button></div>
            <p className="brk-hinweis">🔒 <span>{tt(BRETT_KANAL_TEXT.hinweis)}</span></p>
            {inhalt}
            <div className="brk-fuss" data-anker="team.ma.brett.nur-lesen">📌 {tt(BRETT_KANAL_TEXT.fuss)}</div>
          </div>
        </div>
      )}
    </>
  );
}
