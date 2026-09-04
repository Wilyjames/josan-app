// ============================================================
//  04.09.2026, ronde ABC (liste A n°4) — L'ONGLET « BESTÄTIGUNGEN » DE LA
//  PERSONALAKTE.
//
//  CE QUI ÉTAIT MESURÉ (S02) : la confirmation PAR PROCURATION —
//  l'Einsatzplanung qui répond « bestätigt » À LA PLACE d'un Mitarbeiter
//  (WhatsApp, téléphone) — est écrite depuis le 03.09 avec le nom de qui
//  signe (`stellvertretend`, `erfasst_von` dans `state:conf2` ;
//  `erfasst_von`, `quelle`, `grund` dans `state:warueck`). Elle n'était
//  visible NULLE PART pour le profil verwaltung : ni dans la Personalakte,
//  ni par la vue `verlauf`, que ce profil n'a pas au menu. Le dossier d'un
//  homme ne disait donc pas qui avait signé pour lui — alors que c'est
//  exactement le genre de fait qu'on vient chercher dans un dossier six mois
//  plus tard, quand la Schicht est contestée.
//
//  CET ÉCRAN EST EN LECTURE SEULE, ET C'EST VOULU. La confirmation se décide
//  dans son module (bestaetigung) ; la Personalakte la RELIT. Aucun bouton,
//  aucune porte d'écriture, donc aucune garde de rôle à poser ici : ce qui
//  filtre l'accès, c'est le menu qui mène à la Personalakte.
//
//  Les deux magasins sont lus sans les modifier :
//   · `state:conf2` — la réponse par vacation, clé `${tag}_${namensSchluessel}` ;
//     l'entrée porte `stellvertretend`, `erfasst_von`, `quelle`, `ts`.
//   · `state:warueck` — les retours WhatsApp/téléphone transcrits, avant même
//     leur validation : `erfasst_von`, `quelle`, `antwort`, `grund`.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js";
import { dateLabel } from "../../../lib/dates.js";
import { CONF2_KEY, RUECK_KEY } from "../../bestaetigung/repository.js";
// La lecture est PURE et vit à part (un fichier de composant n'exporte que
// des composants) : elle se joue au banc sans monter l'écran.
import { bestaetigungenVon, rueckmeldungenVon } from "../bestaetigungenAkte.js";

const zeit = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? String(iso).slice(0, 16) : dateLabel(d);
};

const ST_WORT = { bestaetigt: "bestätigt", abgelehnt: "abgelehnt",
  pendeln: "offen (pendelt)", offen: "offen" };
const ST_FARBE = { bestaetigt: "gruen", abgelehnt: "rot", pendeln: "orange", offen: "grau" };

export default function BestaetigungenTab({ mitarbeiter = [], maId, setMaId,
  conf2: conf2Prop = null, rueck: rueckProp = null }) {
  const [conf2, setConf2] = useState(conf2Prop || {});
  const [rueck, setRueck] = useState(rueckProp || []);
  const [geladen, setGeladen] = useState(!!(conf2Prop || rueckProp));

  useEffect(() => {
    if (conf2Prop || rueckProp) return;
    let lebt = true;
    (async () => {
      try {
        const [c, r] = await Promise.all([sGet(CONF2_KEY, {}), sGet(RUECK_KEY, [])]);
        if (!lebt) return;
        setConf2(c && typeof c === "object" ? c : {});
        setRueck(Array.isArray(r) ? r : []);
      } catch { /* magasin hors de portée : l'écran le DIT plus bas */ }
      if (lebt) setGeladen(true);
    })();
    return () => { lebt = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ma = (mitarbeiter || []).find((m) => m.id === maId) || null;
  const zeilen = ma ? bestaetigungenVon(conf2, ma.name) : [];
  const rueckZeilen = ma ? rueckmeldungenVon(rueck, ma.name) : [];
  const vertreten = zeilen.filter((z) => z.stellvertretend);

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">✍</span>
        <span className="sec-t">{tt("BESTÄTIGUNGEN — WER HAT FÜR WEN BESTÄTIGT")}</span>
        <span className="grow" />
        {/* ronde RESPONSIVE : largeur nommee (`.inp.w-text` : 100 %, min 24ch,
            ramenee a 100 % sous 390 px) au lieu d'un maxWidth de 260 px. */}
        <select className="inp w-text no-print"
          data-testid="bestaetigungen-ma" value={maId || ""}
          onChange={(e) => setMaId && setMaId(e.target.value)}>
          <option value="">{tt("— Mitarbeiter wählen —")}</option>
          {(mitarbeiter || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Nur lesen. Die Einsatzplanung darf an Stelle eines Mitarbeiters bestätigen (WhatsApp, Telefon) — dann steht hier, WER unterschrieben hat, wann und über welchen Kanal. Entschieden wird die Bestätigung in der Einsatzsteuerung, nicht hier.")}</div>

        {!ma && <div className="hint" style={{ marginTop: 8 }}>{tt("Erst einen Mitarbeiter wählen.")}</div>}

        {ma && !geladen && <div className="hint" style={{ marginTop: 8 }}>{tt("Wird geladen …")}</div>}

        {ma && geladen && (
          <>
            <div className="kf-lt-b frei" style={{ marginTop: 8 }}>
              <span className="lbl" style={{ margin: 0 }}>{tt("Stellvertretend bestätigt")}</span>
              <b data-testid="bestaetigungen-vertreten">{vertreten.length}</b>
            </div>

            <div className="table-scroll" style={{ marginTop: 10 }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Stand")}</th>
                <th>{tt("Kanal")}</th><th>{tt("wer hat bestätigt")}</th><th>{tt("wann")}</th>
              </tr></thead><tbody>
                {zeilen.map((z) => (
                  <tr key={z.tag + "/" + z.schichtKey}>
                    <td className="tnum">{z.tag}</td>
                    <td>{z.baustelle || "—"}</td>
                    <td><span className={"kf-chip " + (ST_FARBE[z.st] || "grau")}>
                      {tt(ST_WORT[z.st] || z.st)}</span></td>
                    <td>{z.quelle === "whatsapp" ? "💬 WhatsApp" : z.quelle === "telefon" ? "☎ " + tt("Telefon") : "📱 App"}</td>
                    {/* Le fait que la Personalakte n'avait pas : la signature
                        n'est pas toujours celle de l'homme. */}
                    <td className="b">{z.stellvertretend
                      ? <>🖊 {z.erfasstVon || tt("Einsatzplanung")}
                        <span className="kf-chip orange" style={{ marginLeft: 6 }}>{tt("in Vertretung")}</span></>
                      : ma.name}</td>
                    <td>{zeit(z.ts)}</td>
                  </tr>))}
                {!zeilen.length && <tr><td colSpan={6} className="fns">
                  {tt("Keine erfasste Bestätigung für diesen Mitarbeiter.")}</td></tr>}
              </tbody></table>
            </div>

            <div className="sec-h" style={{ marginTop: 14 }}><span className="sec-n">💬</span>
              <span className="sec-t">{tt("ERFASSTE RÜCKMELDUNGEN (WHATSAPP / TELEFON)")} ({rueckZeilen.length})</span></div>
            <div className="hint">{tt("Von jemand anderem transkribierte Antworten — auch die, die noch niemand validiert hat. Genau diese sind sonst nirgends im Dossier zu sehen.")}</div>
            <div className="kf-liste" style={{ marginTop: 6 }}>
              {rueckZeilen.map((r) => (
                <div key={r.id || (r.tag + "/" + (r.schichtKey || ""))} className="kf-item">
                  <div className="kf-item-h">
                    <b className="kf-item-t">{r.tag} · {tt(ST_WORT[r.antwort] || r.antwort || "—")}</b>
                    <span className="kf-chip grau">{r.quelle || "whatsapp"}</span>
                    <span className="grow" />
                    <span>🖊 {r.erfasst_von || "—"}</span>
                  </div>
                  <div className="hint">{zeit(r.empfangen_am || r.ts)}
                    {r.grund ? ` · „${r.grund}“` : ""}</div>
                </div>))}
              {!rueckZeilen.length && <div className="hint">{tt("Keine erfasste Rückmeldung.")}</div>}
            </div>
          </>)}
      </div>
    </section>
  );
}
