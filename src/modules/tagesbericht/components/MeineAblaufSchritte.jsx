// ============================================================
//  TAGESBERICHT · G2 — « MEINE ABLAUF-SCHRITTE » (clé tagesbericht:ablauf, dans « Mein Tagesbericht »).
//  Les étapes de chaîne ouvertes du compte : le nom de la chaîne, « Schritt n von N », le titre, la Frist.
//  Deux gestes, et seulement deux :
//    · « Erledigt melden »                                   — l'étape suivante ATTEND (la GF la voit) ;
//    · « Erledigt melden und an ‹Funktion› weitergeben »     — UN geste : ma tâche faite, la suivante posée chez
//      qui porte la fonction aujourd'hui (relais par geste : SAMMEL_JA_ERLAUBT reste false).
//  Jamais le nom d'un autre porteur, jamais un statut d'absence. P5 : aucun lien — la fonction suivante (la paie
//  comprise) est un TEXTE ; aucun <a>, aucune vue ouverte depuis ici.
//  Sans étape ouverte : rien n'est rendu (l'écran d'hier).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ablaufGesten as GESTEN } from "../ablaufRepository.js";
import { weitergebenText, ERLEDIGT_LABEL } from "../ablauf.js";
import NetzQvLesen from "./NetzQvLesen.jsx"; import { qvLesenHier } from "../zwillingQv2.js";   // M10 (03.12) zwilling-qv2-entlastung : « Mein Teil des Netzes » (clé AUS : jamais monté)

const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

function ichVon(ich) {
  if (ich && ich.kontoId) return ich;
  let kontoId, a;
  try { kontoId = kontoAktuell() || ""; } catch { kontoId = ""; }
  try { a = verlaufAkteur(); } catch { a = null; }
  return { kontoId, name: (a && a.name) || "", drole: (a && a.drole) || "" };
}

/** @param {{ heute?: string, gesten?: object, ich?: { kontoId, name, drole }, start?: Array }} props
 *   `start` : les étapes d'ouverture (bancs, rendu serveur) ; sinon lues par `gesten.meine`. */
export default function MeineAblaufSchritte({ heute: heuteProp, gesten = GESTEN, ich: ichProp = null, start = null } = {}) {
  const heute = heuteProp || heuteIso();
  const [ich] = useState(() => ichVon(ichProp));
  const [qv] = useState(() => qvLesenHier(ich.drole));   // M10 (03.12) : clé zwilling:qv2_entlastung_1203 ET profil Büro hors Leitung (le serveur filtre)
  const [schritte, setSchritte] = useState(() => (Array.isArray(start) ? start : null));
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);

  const holen = useCallback(() => gesten.meine({ kontoId: ich.kontoId }), [gesten, ich.kontoId]);
  const uebernehmen = (r) => setSchritte(r && Array.isArray(r.schritte) ? r.schritte : []);
  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(holen).then((r) => { if (lebt) uebernehmen(r); }, () => { if (lebt) setSchritte([]); });
    return () => { lebt = false; };
  }, [holen]);
  const laden = async () => uebernehmen(await holen());

  const melden = async (z, mitWeitergabe) => {
    setLaeuft(true);
    setMeldung(null);
    const r = await gesten.weitergeben({ aufgabeId: z.aufgabe.id, ich, heute, mitWeitergabe });
    setLaeuft(false);
    if (r && r.refus) setMeldung({ fehler: true, text: r.refus.text });
    else if (r && r.fehler) setMeldung({ fehler: true, text: r.fehler });
    else if (mitWeitergabe && r.weitergegeben && r.eingetragen === false) {
      // la tâche est posée ; le serveur n'a pas inscrit le relais au dossier (la GF le rattrape)
      setMeldung({ fehler: false, text: tt("Erledigt und weitergegeben. Im Ablauf trägt es die Geschäftsführung nach.") });
    } else setMeldung({ fehler: false, text: mitWeitergabe && r.weitergegeben ? tt("Erledigt und weitergegeben.") : tt("Als erledigt gemeldet.") });
    await laden();
  };

  const leer = !schritte || (!schritte.length && !meldung);   // M10 (03.12) : la condition d'hier, nommée (hier : return null en ligne)
  const meine = leer ? null : (
    <section className="tb-ablauf" data-anker="tagesbericht.ablauf.meine" aria-label={tt("Meine Ablauf-Schritte")}>
      <div className="tb-ablauf-kopf"><h3>{tt("Meine Ablauf-Schritte")}</h3></div>
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      <ul className="tb-ablauf-schritte">
        {schritte.map((z) => (
          <li key={z.aufgabe.id} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-aufgabe={z.aufgabe.id}>
            <span className="tb-ablauf-name">{z.name} · {tt("Schritt")} {z.nr} {tt("von")} {z.anzahl}</span>
            <strong className="tb-ablauf-titel">{z.schritt.titel}</strong>
            {z.aufgabe.deadline ? <span className="tb-ablauf-stand">{tt("Frist")}: {datumDe(z.aufgabe.deadline)}</span> : null}
            <div className="tb-ablauf-aktion">
              <button type="button" className="tb-knopf" disabled={laeuft} data-geste="erledigt" onClick={() => melden(z, false)}>
                {tt(ERLEDIGT_LABEL)}
              </button>
              {z.naechster ? (
                <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} data-geste="weitergeben" onClick={() => melden(z, true)}>
                  {weitergebenText(z.naechster)}
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
  // M10 (03.12) zwilling-qv2-entlastung : clé AUS → `meine` (null ou la section d'hier, à l'octet) ; AN → « Mein Teil des Netzes »
  // à une place FIXE (2e enfant) : il ne se remonte pas quand les étapes arrivent (une seule lecture)
  return qv ? <>{meine}<NetzQvLesen /></> : meine;
}
