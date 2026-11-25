// ============================================================
//  TAGESBERICHT · E2 · « Meine Ziele » — le panneau de la personne (25.11.2026), dans Mein Tagesbericht,
//  SOUS la clé tagesbericht:ziele (AUS : jamais monté). Jamais en lecture (la GF a l'onglet « Ziele »).
//  Le trimestre du jour :
//    · ses Funktionsziele (les fonctions qu'elle tient ou remplace) : la MÊME carte que la GF, sans aucun compte ;
//      titulaire (haupt) ce jour-là d'un objectif « Messpunkt » : elle peut écrire un relevé daté ;
//    · ses Entwicklungsziele : elle seule tient le Stand (offen · in Arbeit · erledigt · zurückgestellt + Notiz) et
//      coche ses Meilensteine. Aucun verdict, aucune note.
//  Replié par défaut (le jour reste l'écran principal) ; rien n'est gardé sur l'appareil.
// ============================================================
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { quartalVon, STAND_WERTE, ZWECK_SATZ } from "../ziele.js";
import { useZiele, useZieleSchreiben } from "../hooks.js";
import { istFehler } from "../repository.js";
import ZielKarte, { MesspunktForm } from "./ZielKarte.jsx";

function EntwicklungsStand({ ziel, schreiben }) {
  const basis = "tb-st-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [stand, setStand] = useState(ziel.stand || "offen");
  const [notiz, setNotiz] = useState(ziel.stand_notiz || "");
  const [meldung, setMeldung] = useState(null);
  const melden = (r) => setMeldung(istFehler(r) ? { text: r.fehler, fehler: true } : { text: tt("Gespeichert"), fehler: false });
  return (
    <div className="tb-ziel-form">
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-s"}>{tt("Mein Stand")}</label>
        <JosanWahl id={basis + "-s"} value={stand} onChange={(e) => setStand(e.target.value)}>
          {STAND_WERTE.map((s) => <option key={s.key} value={s.key}>{tt(s.label)}</option>)}
        </JosanWahl>
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-n"}>{tt("Notiz")}</label>
        <input id={basis + "-n"} className="tb-ziel-eingabe" type="text" maxLength={500} value={notiz} onChange={(e) => setNotiz(e.target.value)} />
      </div>
      <button type="button" className="tb-knopf tb-knopf-prim"
        onClick={async () => melden(await schreiben([{ art: "stand", ziel_id: ziel.id, stand, notiz, version: ziel.version }]))}>
        {tt("Stand speichern")}
      </button>
      {ziel.messart === "meilensteine" && ziel.schritte.length ? (
        <ul className="tb-ziel-schritte">
          {ziel.schritte.map((s) => (
            <li key={s.id}>
              <label className="tb-ziel-check">
                <input type="checkbox" checked={!!s.erledigt_am}
                  onChange={async (e) => melden(await schreiben([{ art: "schritt", id: s.id, ziel_id: ziel.id, erledigt: e.target.checked }]))} />
                {" "}{s.titel}
              </label>
            </li>
          ))}
        </ul>
      ) : null}
      {meldung ? <span className={meldung.fehler ? "tb-fehler" : "tb-gespeichert"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</span> : null}
    </div>
  );
}

/**
 * @param {{ heute:string, profilId:string|null, bericht?:object|null, offenStart?:boolean }} props
 *   bericht : le rapport lu (fonctions, affectations) — sert aux noms des fonctions et au droit du relevé (haupt).
 */
export default function MeineZiele({ heute, profilId = null, bericht = null, offenStart = false }) {
  const basis = "tb-mz-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [offen, setOffen] = useState(!!offenStart);
  const q = quartalVon(heute);
  const { ziele: daten, laedt, fehler } = useZiele(q && q.von, q && q.bis, { aktiv: offen });
  const { schreiben, messpunkt } = useZieleSchreiben();
  const namen = useMemo(() => new Map(((bericht && bericht.funktionen) || []).map((f) => [f.id, f.name])), [bericht]);
  const hauptHeute = useMemo(() => new Set(((bericht && bericht.zuordnungen) || [])
    .filter((z) => z.art === "haupt" && (!z.gueltig_ab || z.gueltig_ab <= heute) && (!z.gueltig_bis || z.gueltig_bis >= heute))
    .map((z) => z.funktion_id)), [bericht, heute]);
  const liste = (daten && Array.isArray(daten.ziele) ? daten.ziele : []);
  const funktionsziele = liste.filter((z) => z.art === "funktion");
  const eigene = liste.filter((z) => z.art === "person" && (!profilId || z.profil_id === profilId));

  return (
    <section className="tb-ziele" aria-labelledby={basis + "-t"} data-anker="tagesbericht.meine-ziele">
      <button type="button" className="tb-knopf" id={basis + "-t"} aria-expanded={offen} aria-controls={basis + "-p"} onClick={() => setOffen((o) => !o)}>
        {tt("Meine Ziele")}{q ? " · " + q.label : ""}
      </button>
      {offen ? (
        <div id={basis + "-p"} className="tb-ziele-inhalt">
          <p className="tb-ziel-zweck">{tt(ZWECK_SATZ)}</p>
          {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
          {laedt ? <p className="tb-hinweis" role="status">{tt("Ziele werden geladen …")}</p> : null}
          {!laedt && !fehler && !liste.length ? <p className="tb-hinweis">{tt("Für dieses Quartal sind keine Ziele hinterlegt.")}</p> : null}
          {funktionsziele.map((z) => (
            <ZielKarte key={z.id} ziel={z} heute={heute} funktionName={namen.get(z.funktion_id) || z.funktion_id}>
              {z.messart === "messpunkt" && z.status === "aktiv" && hauptHeute.has(z.funktion_id)
                ? <MesspunktForm heute={heute} onSenden={(a) => messpunkt({ ziel_id: z.id, ...a })} /> : null}
            </ZielKarte>
          ))}
          {eigene.map((z) => (
            <ZielKarte key={z.id} ziel={z} heute={heute}>
              {/* k97p n° 10 : par objectif, jamais par version (un Meilenstein coché garde la Notiz en cours) */}
              <EntwicklungsStand key={z.id} ziel={z} schreiben={schreiben} />
            </ZielKarte>
          ))}
        </div>
      ) : null}
    </section>
  );
}
