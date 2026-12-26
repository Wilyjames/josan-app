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
import { useCallback, useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ablaufGesten as GESTEN } from "../ablaufRepository.js";
import { weitergebenText, ERLEDIGT_LABEL } from "../ablauf.js";
import NetzQvLesen from "./NetzQvLesen.jsx"; import { qvLesenHier } from "../zwillingQv2.js";   // M10 (03.12) zwilling-qv2-entlastung : « Mein Teil des Netzes » (clé AUS : jamais monté)
import NetzCockpitLesen from "./NetzCockpitLesen.jsx"; import { cockpitAlleHier } from "../cockpitAlle.js";   // M10-A10 (04.12) T11 : « das Cockpit für alle », en lecture (clé netz:cockpit_alle_1204 AUS : jamais monté)
import { profilTeileAn } from "../profilEmpfang.js";   // M3-P2 (07.12) lot 2 : clé netz:profil_teile_1206 (AUS : rien ne change)
import { profilEmpfangAn, rollenVon } from "../profilEmpfang.js"; import { DROLE_LABEL } from "../../../lib/roles.js";   // PROFIL lot 1 (06.12) : clé netz:profil_empfang_1206 (AUS : rien ne change ; roles.js lu, jamais modifié)
import { ablaufSichtAn, sitzungsIch, woText } from "../ablaufSicht.js";   // M3-AS (07.12) : clé tagesbericht:ablauf_sicht_1207 (AUS : rien ne change)
import NetzSchrittErledigt from "./NetzSchrittErledigt.jsx"; import { zwillingSchrittEndeAn } from "../zwillingSchrittEnde.js";   // M40-T1G (04.12) lot T1-greffe : « Vom Netz gestartete Schritte » + « Erledigt » (clé zwilling:schritt_ende_1204 AUS : jamais monté)

/** M3-AS ④ : l'écran métier d'une étape (fonction, sinon le profil qui la porte) ; inconnu → "". */
const woVon = (z) => woText({ funktion_id: z.schritt && z.schritt.funktion_id,
  profil: (z.teil && z.teil.profil) || (z.aufgabe && z.aufgabe.besitzerRolle) || (z.schritt && z.schritt.profil) });
const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

function ichVon(ich) {
  if (ich && ich.kontoId) return ich;
  let kontoId, a;
  try { kontoId = kontoAktuell() || ""; } catch { kontoId = ""; }
  try { a = verlaufAkteur(); } catch { a = null; }
  if (ablaufSichtAn()) return sitzungsIch(kontoId, a);   // M3-AS ① : tous les profils du compte (drole + droles)
  return { kontoId, name: (a && a.name) || "", drole: (a && a.drole) || "" };
}

/** @param {{ heute?: string, gesten?: object, ich?: { kontoId, name, drole }, start?: Array, nurSchritte?: boolean }} props
 *   `start` : les étapes d'ouverture (bancs, rendu serveur) ; sinon lues par `gesten.meine`.
 *   `nurSchritte` (M3-AS, « Meine Aufgaben ») : la section seule, rien d'autre de monté. */
export default function MeineAblaufSchritte({ heute: heuteProp, gesten = GESTEN, ich: ichProp = null, start = null, nurSchritte = false, onGelesen = null } = {}) {
  const heute = heuteProp || heuteIso();
  const [ich] = useState(() => ichVon(ichProp));
  const [qv] = useState(() => qvLesenHier(ich.drole));   // M10 (03.12) : clé zwilling:qv2_entlastung_1203 ET profil Büro hors Leitung (le serveur filtre)
  const [alle] = useState(() => cockpitAlleHier(ich.drole));   // M10-A10 (04.12) T11 : clé netz:cockpit_alle_1204 ET profil Büro hors Leitung (le serveur filtre)
  const [netzEnde] = useState(() => zwillingSchrittEndeAn());
  const [profilAn] = useState(() => profilEmpfangAn());   // PROFIL lot 1 : AUS → l'appel et le rendu d'hier
  const [teileAn] = useState(() => profilTeileAn());   // M3-P2 lot 2 : AUS → le rendu d'avant
  const [sichtAn] = useState(() => ablaufSichtAn());   // M3-AS : AUS → le rendu d'avant
  const [imProfil, setImProfil] = useState([]);   // M40-T1G (04.12) lot T1-greffe : clés tagesbericht:netz ET zwilling:schritt_ende_1204
  const [schritte, setSchritte] = useState(() => (Array.isArray(start) ? start : null));
  const [meineGelesen, setMeineGelesen] = useState(() => Array.isArray(start));   // T11 : « Wartet auf dich » n'affiche un nombre que si mes étapes ont vraiment été lues
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [leseFehler, setLeseFehler] = useState(false);   // M3 audit-fix 08.12 (9) : mes étapes NON lues ≠ aucune étape

  useEffect(() => { if (onGelesen) onGelesen(meineGelesen && !leseFehler ? schritte : null); }, [onGelesen, meineGelesen, leseFehler, schritte]);   /* A2 23.12 : la tête dit les mêmes étapes, sans deuxième lecture */ const heuteP = profilAn ? heute : null;   // PROFIL lot 1 : clé AUS → aucune dépendance de plus (le rechargement d'hier)
  const holen = useCallback(() => gesten.meine(profilAn ? { kontoId: ich.kontoId, rollen: rollenVon(ich), heute: heuteP } : { kontoId: ich.kontoId }), [gesten, ich, profilAn, heuteP]);   // PROFIL lot 1 (hier : { kontoId } seul)
  const uebernehmen = useCallback((r) => { setLeseFehler(!r || (r.fehler !== undefined && !Array.isArray(r.schritte))); setMeineGelesen(!!r && Array.isArray(r.schritte)); setSchritte(r && Array.isArray(r.schritte) ? r.schritte : []); if (profilAn) setImProfil(r && Array.isArray(r.imProfilErledigt) ? r.imProfilErledigt : []); }, [profilAn]);   // PROFIL lot 1 : useCallback (profilAn est constant : l'effet ne se rejoue pas)   // T11 : meineGelesen n'est lu que sous la clé AN (AUS : le rendu d'hier)
  const tabRunde = useTabellenRunde(/^netz_motor_vorgaenge$|^netz_schritt_teile_erledigt$|^tagesbericht_ablaeufe$/); useEffect(() => {
    let lebt = true;
    Promise.resolve().then(holen).then((r) => { if (lebt) uebernehmen(r); }, () => { if (lebt) { setSchritte([]); setMeineGelesen(false); setLeseFehler(true); } });   // M3 audit-fix 08.12 (9) : une lecture tombée se dit
    return () => { lebt = false; };
  }, [holen, uebernehmen, tabRunde]);
  const laden = async () => { let r; try { r = await holen(); } catch { r = null; } uebernehmen(r); };   // M3 audit-fix 08.12 (9) : un rejet = « nicht gelesen », jamais une exception muette
  const erneut = async () => { setLaeuft(true); try { await laden(); } finally { setLaeuft(false); } };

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
    } else if (teileAn && r && Array.isArray(r.wartetAufTeile) && r.wartetAufTeile.length) {   // M3-P2 lot 2 : la partie est faite, d'autres parties restent (clé AUS : jamais)
      setMeldung({ fehler: false, text: tt("Teil erledigt. Weitergegeben wird, wenn alle Teile erledigt sind.") });
    } else setMeldung({ fehler: false, text: mitWeitergabe && r.weitergegeben ? tt("Erledigt und weitergegeben.") : tt("Als erledigt gemeldet.") });
    await laden();
  };

  const leer = !leseFehler && (!schritte || (!schritte.length && !meldung && !(profilAn && imProfil.length)));   // PROFIL lot 1 : AUS → la condition d'hier   // M10 (03.12) : la condition d'hier, nommée (hier : return null en ligne)
  const meine = leer ? null : (
    <section className="tb-ablauf" data-anker="tagesbericht.ablauf.meine" aria-label={tt("Meine Ablauf-Schritte")}>
      <div className="tb-ablauf-kopf"><h3>{tt("Meine Ablauf-Schritte")}</h3></div>
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {leseFehler ? (
        <div className="tb-ablauf-aktion" data-anker="tagesbericht.ablauf.meine-fehler">
          <p className="tb-fehler" role="alert" data-ablauf-meine="nicht-gelesen">{tt("Meine Ablauf-Schritte wurden nicht gelesen.")}</p>
          <button type="button" className="tb-knopf" disabled={laeuft} data-geste="erneut-laden-meine" onClick={erneut}>{tt("Erneut laden")}</button>
        </div>
      ) : null}
      <ul className="tb-ablauf-schritte">
        {(schritte || []).map((z) => (
          <li key={z.aufgabe.id} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-aufgabe={z.aufgabe.id}>
            <span className="tb-ablauf-name">{z.name} · {tt("Schritt")} {z.nr} {tt("von")} {z.anzahl}</span>
            <strong className="tb-ablauf-titel">{z.schritt.titel}</strong>
            {teileAn && z.teil ? <span className="tb-ablauf-stand" data-teil={z.teil.k}>{tt("Teil")} {z.teil.k} {tt("von")} {z.teil.anzahl}: {z.teil.titel}{z.wartetAufTeile ? ` · ${tt("weitere Teile noch offen")}: ${z.wartetAufTeile.length}` : ""}</span> : null}{/* M3-P2 lot 2 : la partie (clé AUS : jamais) */}
            {profilAn && z.aufgabe.besitzerRolle && !z.aufgabe.besitzerId ? <span className="tb-ablauf-stand" data-profil={z.aufgabe.besitzerRolle}>{tt("Für das Profil")}: {DROLE_LABEL[z.aufgabe.besitzerRolle] || z.aufgabe.besitzerRolle}{(teileAn && z.teil ? z.teil.profil : z.schritt.profil) && (teileAn && z.teil ? z.teil.profil : z.schritt.profil) !== z.aufgabe.besitzerRolle ? ` · ${tt("Profil ohne aktive Mitglieder")}` : ""}</span> : null}
            {z.aufgabe.deadline ? <span className="tb-ablauf-stand">{tt("Frist")}: {datumDe(z.aufgabe.deadline)}</span> : null}
            {sichtAn && z.anlass ? <span className="tb-ablauf-stand" data-sicht="anlass">{tt("Anlass")}: {z.anlass}</span> : null}{/* M3-AS ③ : de quoi il s'agit (clé AUS : jamais) */}
            {sichtAn && woVon(z) ? <span className="tb-ablauf-stand" data-sicht="wo">{tt("Wo?")} {woVon(z)}</span> : null}{/* M3-AS ④ : un TEXTE, jamais un lien (P5) */}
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
      {profilAn && imProfil.length ? (   // PROFIL lot 1 : ce que le profil a déjà fait — sans nom, sans geste
        <>
          <h4 className="tb-ablauf-name">{tt("Vom Profil erledigt")}</h4>
          <ul className="tb-ablauf-schritte" data-anker="tagesbericht.ablauf.profil-erledigt">
            {imProfil.map((z) => (
              <li key={z.aufgabe.id} className="tb-ablauf-schritt" data-aufgabe={z.aufgabe.id} data-stand="erledigt">
                <span className="tb-ablauf-name">{z.name} · {tt("Schritt")} {z.nr} {tt("von")} {z.anzahl}</span>
                <strong className="tb-ablauf-titel">{z.schritt.titel}</strong>
                <span className="tb-ablauf-stand">{tt("Erledigt")}{z.aufgabe.erledigtAm ? ` · ${datumDe(String(z.aufgabe.erledigtAm).slice(0, 10))}` : ""}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
  if (nurSchritte) return netzEnde ? <>{meine}<NetzSchrittErledigt /></> : meine;   // M3-AS ② : « Meine Aufgaben » (profil secondaire) — mes étapes, et (M3 08.12) les étapes lancées par le Netz
  // M10 (03.12) zwilling-qv2-entlastung : clé AUS → `meine` (null ou la section d'hier, à l'octet) ; AN → « Mein Teil des Netzes »
  // à une place FIXE (2e enfant) : il ne se remonte pas quand les étapes arrivent (une seule lecture)
  // M10-A10 (04.12) T11 : clé netz:cockpit_alle_1204 AN → le cockpit en lecture (il contient « Mein Teil des Netzes »), à la même
  // place fixe ; « Wartet auf dich » = mes étapes ouvertes ci-dessus. Clé AUS : la ligne d'hier, telle quelle.
  if (netzEnde) return <>{meine}<NetzSchrittErledigt />{alle ? <NetzCockpitLesen meineOffen={meineGelesen && schritte ? schritte.length : null} /> : qv ? <NetzQvLesen /> : null}</>;   // M40-T1G (04.12) lot T1-greffe : le bloc juste sous mes étapes ; le reste comme hier
  if (alle) return <>{meine}<NetzCockpitLesen meineOffen={meineGelesen && schritte ? schritte.length : null} /></>;
  return qv ? <>{meine}<NetzQvLesen /></> : meine;
}
