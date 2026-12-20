// ============================================================
//  TAGESBERICHT · E2 · ZielBezugWahl — « Bezug zu Ziel » et « Hindernis » d'une tâche du jour (25.11.2026).
//  Monté par TagEditor SOUS la clé tagesbericht:ziele (AUS : jamais monté, la carte d'hier).
//  Sous les trois champs de la ThemaKarte : le texte « Zielbezug & Hindernisse » reste libre ; ici, en plus :
//    · « Bezug zu Ziel » : un au plus — les Funktionsziele de la fonction de CETTE tâche en vigueur ce jour-là, et
//      les Entwicklungsziele de la personne (jamais ceux d'un autre : un remplaçant ne voit que les Funktionsziele) ;
//    · « Hindernis » (case) + « Art » (liste fermée). Rien n'est déduit du texte.
//  Écrit TOUT DE SUITE (tagesbericht_zielbezug_schreiben) : la version du jour ne change pas, l'éditeur du jour
//  garde la sienne. Le serveur exige l'entrée (un texte enregistré) et, pour un Hindernis, le texte du champ
//  « Zielbezug & Hindernisse » : son message est montré tel quel.
//  Kompakt (clé tagesbericht:kompakt, passée par TagEditor) : `nurGesetzt` — le bloc ne paraît que si un Bezug ou un
//  Hindernis est DÉJÀ posé pour cette tâche ce jour-là (un jour ancien le montre toujours) ; rien de neuf n'est proposé.
//  Absent : le bloc d'hier.
// ============================================================
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import { HINDERNIS_ARTEN, zieleFuerAufgabe } from "../ziele.js";
import { useZiele, useZieleSchreiben } from "../hooks.js";
import { istFehler } from "../repository.js";

/**
 * @param {{ datum:string, themaId:string, funktionId:string, profilId:string|null }} props
 */
export default function ZielBezugWahl({ datum, themaId, funktionId, profilId = null, nurGesetzt = false }) {
  const basis = "tb-zb-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const { ziele: daten } = useZiele(datum, datum);
  const { bezug } = useZieleSchreiben();
  const [meldung, setMeldung] = useState(null);   // { text, fehler:bool }
  const [lokal, setLokal] = useState(null);       // la valeur envoyée en dernier (avant la relecture)
  // NIT 5 (verdict be-2b08, M3-3b NIT 4) : cocher « Hindernis » OUVRE le choix de l'Art sans rien écrire ; l'écriture
  // part au vrai choix (plus de « Sonstiges » posé d'office)
  const [artWahl, setArtWahl] = useState(false);

  const alle = useMemo(() => (daten && Array.isArray(daten.ziele) ? daten.ziele : []), [daten]);
  const server = useMemo(() => {
    const b = (daten && Array.isArray(daten.bezuege) ? daten.bezuege : []).find((x) => x && x.datum === datum && x.thema_id === themaId);
    return { ziel_id: (b && b.ziel_id) || "", hindernis_art: (b && b.hindernis_art) || "" };
  }, [daten, datum, themaId]);
  const wert = lokal || server;
  const angebot = useMemo(() => zieleFuerAufgabe(alle, { funktionId, datum, profilId }), [alle, funktionId, datum, profilId]);
  // un lien déjà posé vers un objectif clos depuis : il reste, montré « (abgeschlossen) »
  const aktuell = wert.ziel_id ? alle.find((z) => z.id === wert.ziel_id) : null;
  const optionen = aktuell && !angebot.some((z) => z.id === aktuell.id) ? [...angebot, aktuell] : angebot;

  const senden = async (neu) => {
    setLokal(neu);
    setMeldung(null);
    const r = await bezug({ datum, bezuege: [{ thema_id: themaId, ziel_id: neu.ziel_id || null, hindernis_art: neu.hindernis_art || null }] });
    if (istFehler(r)) { setLokal(null); setMeldung({ text: r.fehler, fehler: true }); return; }
    setLokal(null);
    setMeldung({ text: tt("Gespeichert"), fehler: false });
  };

  const zielLabel = (z) => z.titel + (z.art === "person" ? " · " + tt("Entwicklungsziel") : "") + (z.status === "abgeschlossen" ? " " + tt("(abgeschlossen)") : "");
  const hindernisAn = !!wert.hindernis_art || artWahl;
  if (nurGesetzt && !server.ziel_id && !server.hindernis_art && !lokal) return null;

  return (
    <div className="tb-ziel-bezug" data-anker="tagesbericht.zielbezug">
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-ziel"}>{tt("Bezug zu Ziel")}</label>
        <JosanWahl id={basis + "-ziel"} value={wert.ziel_id} disabled={!daten}
          onChange={(e) => senden({ ...wert, ziel_id: e.target.value })}>
          <option value="">{tt("— kein Bezug —")}</option>
          {optionen.map((z) => <option key={z.id} value={z.id}>{zielLabel(z)}</option>)}
        </JosanWahl>
      </div>
      <div className="tb-feld">
        <label className="tb-ziel-check" htmlFor={basis + "-h"}>
          <input id={basis + "-h"} type="checkbox" checked={hindernisAn}
            onChange={(e) => {
              if (e.target.checked) { setArtWahl(true); return; }
              setArtWahl(false);
              if (wert.hindernis_art) senden({ ...wert, hindernis_art: "" });
            }} />
          {" "}{tt("Hindernis")}
        </label>
        {hindernisAn ? (
          <>
            <label className="tb-feld-label" htmlFor={basis + "-art"}>{tt("Art des Hindernisses")}</label>
            <JosanWahl id={basis + "-art"} value={wert.hindernis_art || ""}
              onChange={(e) => { if (!e.target.value) return; setArtWahl(false); senden({ ...wert, hindernis_art: e.target.value }); }}>
              {!wert.hindernis_art ? <option value="">{tt("— bitte wählen —")}</option> : null}
              {HINDERNIS_ARTEN.map((a) => <option key={a.key} value={a.key}>{tt(a.label)}</option>)}
            </JosanWahl>
            <span className="tb-hinweis">{tt("Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben.")}</span>
          </>
        ) : null}
      </div>
      {meldung ? (
        <span className={meldung.fehler ? "tb-fehler" : "tb-gespeichert"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</span>
      ) : null}
    </div>
  );
}
