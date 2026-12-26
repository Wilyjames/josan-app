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
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useEffect, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { useLeseFehler, quelleNeuLaden } from "../../../lib/leseFehlerHook.js";   // R29A-2
import { dateLabel } from "../../../lib/dates.js";
import { CONF2_KEY, RUECK_KEY } from "../../bestaetigung/repository.js";
// 22.10.2026 · A16 — UN SEUL VOCABULAIRE. Cet onglet tenait ses propres
// tables : QUATRE etats (pas de `geaendert`) et `offen` en GRIS, la ou la
// maison le peint ROUGE. Les mots et les couleurs viennent desormais de
// logic.js, avec les cinq etats — trois vocabulaires pour un fait, c est le
// n°97, et le jour ou un etat s ajoute cet ecran le saura. P041-V5 : idem pour les cinq canaux (BESTAETIGUNG_QUELLEN) — `kanalWort`.
import { STAND_WORT, farbeFuer } from "../../bestaetigung/logic.js"; import { anzeigeTag } from "../../../lib/dates.js";   // n°211
// La lecture est PURE et vit à part (un fichier de composant n'exporte que
// des composants) : elle se joue au banc sans monter l'écran.
import { bestaetigungenVon, rueckmeldungenVon } from "../bestaetigungenAkte.js"; const kanalWort = (q) => q === "whatsapp" ? tt("💬 WhatsApp") : q === "telefon" ? "☎ " + tt("Telefon") : q === "manuell" ? "✍ " + tt("Manuell erfasst") : q === "tausch" ? "⇄ " + tt("Schichttausch") : tt("📱 App");   // P041-V5

const zeit = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? String(iso).slice(0, 16) : dateLabel(d);
};


export default function BestaetigungenTab({ mitarbeiter = [], maId, setMaId,
  // `weeks` — LE PLAN, sans lequel la version d une confirmation ne peut pas
  // etre verifiee (voir bestaetigungenAkte.js). Il arrive par VerwaltungBereich
  // quand celui-ci le passe ; tant qu il ne l a pas, chaque ligne DIT qu elle
  // n est pas verifiee au lieu d affirmer un etat (routé : ABW-A16-AKTE-PLAN).
  weeks = null,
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
      } catch { /* magasin hors de portée : l'écran le DIT plus bas (R29A-2 : `sGet` ne jette pas, il note le Lesefehler — c'est lui que l'écran lit) */ }
      if (lebt) setGeladen(true);
    })();
    return () => { lebt = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // R29A-2 (11.11.2026) — UNE LECTURE TOMBÉE N'EST PAS UN DOSSIER VIDE : le
  // vide ne s'affirme que si le magasin a été lu ; sinon la forme d'erreur de
  // la maison, et « Erneut laden » relit les deux magasins de CET onglet.
  const conf2Fehler = useLeseFehler(CONF2_KEY); const rueckFehler = useLeseFehler(RUECK_KEY);
  const neuLaden = async () => {
    await quelleNeuLaden([CONF2_KEY, RUECK_KEY]);
    if (conf2Prop || rueckProp) return;
    const [c, r] = await Promise.all([sGet(CONF2_KEY, {}), sGet(RUECK_KEY, [])]);
    setConf2(c && typeof c === "object" ? c : {}); setRueck(Array.isArray(r) ? r : []);
  };
  const ma = (mitarbeiter || []).find((m) => m.id === maId) || null;
  const zeilen = ma ? bestaetigungenVon(conf2, ma.name, { weeks, maId: ma.id || null }) : [];   // HF 19.11 : la clé A22 par maId
  const ungeprueft = zeilen.filter((z) => !z.geprueft).length;
  const rueckZeilen = ma ? rueckmeldungenVon(rueck, ma.name, ma.id) : [];
  const vertreten = zeilen.filter((z) => z.stellvertretend && z.rohStand === "bestaetigt");   // P042-3 : un refus saisi par procuration n'est pas une confirmation

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("✍")}</span>
        <span className="sec-t">{tt("BESTÄTIGUNGEN — WER HAT FÜR WEN BESTÄTIGT")}</span>
        <span className="grow" />
        {/* ronde RESPONSIVE : largeur nommee (`.inp.w-text` : 100 %, min 24ch,
            ramenee a 100 % sous 390 px) au lieu d'un maxWidth de 260 px. */}
        <JosanWahl className="inp w-text no-print rf-personal-best-ma"
          data-testid="bestaetigungen-ma" value={maId || ""}
          onChange={(e) => setMaId && setMaId(e.target.value)}>
          <option value="">{tt("— Mitarbeiter wählen —")}</option>
          {(mitarbeiter || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </JosanWahl>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Nur lesen. Die Einsatzplanung darf an Stelle eines Mitarbeiters bestätigen (WhatsApp, Telefon) — dann steht hier, WER unterschrieben hat, wann und über welchen Kanal. Entschieden wird die Bestätigung in der Einsatzsteuerung, nicht hier.")}</div>

        {!ma && <div className="empty vw-leer"><span className="empty-ic">👤</span>{tt("Erst einen Mitarbeiter wählen.")}</div>}

        {/* 05.09.2026, premium — le contenu a une FORME connue (des lignes de
            vacation) : il charge en squelette, jamais en une phrase seule. Le
            mot part au lecteur d'écran, avec la même clef qu'avant. */}
        {ma && !geladen && <div className="vw-skel" aria-busy="true" aria-label={tt("Wird geladen …")}><div className="skel-karte"><div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" /></div></div>}

        {ma && geladen && (
          <>
            {/* 05.09.2026, premium — le chiffre prend la MÊME forme que les
                tuiles de montants du territoire (`kos-summen`) : étiquette en
                petites capitales larges, chiffre serré à chasse fixe. Les deux
                mesures en px disparaissent — la classe les porte. */}
            {ungeprueft > 0 && <div className="hint" data-testid="bestaetigungen-ungeprueft">
              {tt("Version nicht geprüft")} — {tt("Der Plan dieser Woche liegt diesem Reiter nicht vor.")}</div>}
            <div className="kf-lt-betraege kos-summen vw-abstand">
              <div className="kf-lt-b frei">
                <span className="lbl">{tt("Stellvertretend bestätigt")}</span>
                <b data-testid="bestaetigungen-vertreten">{conf2Fehler && !zeilen.length ? "—" : vertreten.length}</b>
              </div>
            </div>

            {/* 05.09.2026, premium — SIX COLONNES NE TIENNENT PAS DANS 360 px.
                Sous 620 px, une vacation = une carte nommée (`ts-karten` +
                `tbl-karten`, une étiquette `data-lbl` par cellule) : le jour
                en titre, le canal et la signature sur leur ligne. Au poste de
                travail le tableau reste un tableau. */}
            <div className="table-scroll ts-karten" style={{ marginTop: 10 }}>
              <table className={"tbl" + karten(zeilen.length) + " vw-tbl"}><thead><tr>
                <th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Stand")}</th>
                <th>{tt("Kanal")}</th><th>{tt("wer hat bestätigt")}</th><th>{tt("wann")}</th>
              </tr></thead><tbody>
                {zeilen.map((z) => (
                  <tr key={z.tag + "/" + z.schichtKey}>
                    <td className="tnum" data-lbl={tt("Tag")}>{z.datum ? dateLabel(new Date(z.datum + "T12:00:00")) : z.tag}</td>
                    <td data-lbl={tt("Baustelle")}>{z.baustelle || "—"}</td>
                    <td data-lbl={tt("Stand")}><span className={"kf-chip " + farbeFuer(z.st)}>
                      {tt(STAND_WORT[z.st] || z.st)}</span>
                      {/* On ne PRETEND jamais : sans le plan de cette semaine,
                          la version de la reponse n a pas pu etre controlee. */}
                      {!z.geprueft && <span className="kf-chip grau" title={tt("Der Plan dieser Woche liegt diesem Reiter nicht vor.")}
                        style={{ marginLeft: 6 }}>{tt("Version nicht geprüft")}</span>}</td>
                    <td data-lbl={tt("Kanal")}>{kanalWort(z.quelle)}</td>
                    {/* Le fait que la Personalakte n'avait pas : la signature
                        n'est pas toujours celle de l'homme. */}
                    <td className="b" data-lbl={tt("wer hat bestätigt")}>{z.stellvertretend
                      ? <>🖊 {z.erfasstVon || tt("Einsatzplanung")}
                        <span className="kf-chip orange" style={{ marginLeft: 6 }}>{tt("in Vertretung")}</span></>
                      : ma.name}</td>
                    <td data-lbl={tt("wann")}>{zeit(z.ts)}</td>
                  </tr>))}
                {!zeilen.length && <tr><td colSpan={6} className="fns">
                  {conf2Fehler ? <LeseFehlerHinweis quelle={CONF2_KEY} onErneut={neuLaden} className="" /> : tt("Keine erfasste Bestätigung für diesen Mitarbeiter.")}</td></tr>}
              </tbody></table>
            </div>

            <div className="sec-h vw-abstand"><span className="sec-n">{secIkone("💬")}</span>
              <span className="sec-t">{tt("ERFASSTE RÜCKMELDUNGEN (WHATSAPP / TELEFON)")} ({rueckZeilen.length})</span></div>
            <div className="hint">{tt("Von jemand anderem transkribierte Antworten — auch die, die noch niemand validiert hat. Genau diese sind sonst nirgends im Dossier zu sehen.")}</div>
            <div className="kf-liste" style={{ marginTop: 6 }}>
              {rueckZeilen.map((r) => (
                <div key={r.id || (r.tag + "/" + (r.schichtKey || ""))} className="kf-item">
                  <div className="kf-item-h">
                    <b className="kf-item-t">{anzeigeTag(r.tag)} · {tt(STAND_WORT[r.antwort] || r.antwort || "—")}</b>
                    <span className="kf-chip grau">{r.quelle === "telefon" ? "☎ " + tt("Telefon") : r.quelle && r.quelle !== "whatsapp" ? r.quelle : tt("💬 WhatsApp")}</span>
                    <span className="grow" />
                    <span>🖊 {r.erfasst_von || "—"}</span>
                  </div>
                  <div className="hint">{zeit(r.empfangen_am || r.ts)}
                    {r.grund ? ` · „${r.grund}“` : ""}</div>
                </div>))}
              {!rueckZeilen.length && (rueckFehler ? <LeseFehlerHinweis quelle={RUECK_KEY} onErneut={neuLaden} className="empty vw-leer" />
                : <div className="empty vw-leer"><span className="empty-ic">💬</span>{tt("Keine erfasste Rückmeldung.")}</div>)}
            </div>
          </>)}
      </div>
    </section>
  );
}
