// ============================================================
//  TAGESBERICHT · G3 — « VORSCHLÄGE FÜR FESTE AUFGABEN » (clé tagesbericht:lernen, 25.11.2026).
//  Concept v7 §4 G (apprentissage), axe T6 §2.4 et §3 (« Boîte Vorschläge für feste Aufgaben » de la GF).
//  L'onglet « Vorschläge » de « Tagesberichte · Team » (leitung) : par FONCTION, les textes Erledigt / Geplant
//  qui reviennent (3 jours distincts sur 28), calculés par lernen.js — jamais par personne, jamais un texte à
//  montant ou à nom. Deux gestes, pour la GF seule (le serveur juge, `darf_entscheiden`) :
//    · « Als Thema übernehmen » : le titre (modifiable), puis l'op « thema » existante (tagesbericht_lernen_annehmen) ;
//    · « Ablehnen » : un motif OBLIGATOIRE (3 à 300 caractères) ; la proposition ne revient jamais.
//  L'Administrator lit, sans gestes. Zéro cloche, zéro pastille : rien ne sonne, rien ne s'écrit sans un clic.
//  Écran : texte brut (jamais d'HTML), cibles 44 px (tb-knopf), classes tb-lernen-* (§21 de la feuille).
// ============================================================
/* eslint-disable react-refresh/only-export-components -- les textes et le geste `entscheiden` sont exportés pour le banc lernen-vorschlaege */
import { useEffect, useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js";
import { DiktatFuer, diktatOnlineSichtbar } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import { heuteIso } from "../../../lib/dates.js";
import { useLernen, useStamm } from "../hooks.js";
import { tagesberichtDesignAn } from "../schalter.js";
import { vorschlaegeBerechnen, nachFunktion, belegText, lernZeitraum, grundOk, GRUND_MAX, TITEL_MAX } from "../lernen.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // N1 (13.12)

export const LERNEN_TITEL = "Vorschläge für feste Aufgaben";
export const LERNEN_HINWEIS = "Texte, die sich in den Berichten einer Funktion wiederholen (an 3 verschiedenen Tagen in 4 Wochen). "
  + "Nie je Person; Texte mit Beträgen oder Namen werden nie vorgeschlagen.";
export const NUR_GF = "Nur die Geschäftsführung entscheidet über Vorschläge.";
export const KEINE = "Keine Vorschläge — nichts wiederholt sich gerade.";
export const UEBERNOMMEN = "Als feste Aufgabe übernommen.";
export const ABGELEHNT = "Abgelehnt — dieser Vorschlag kommt nicht wieder.";

const idVon = (v) => `${v.funktion_id}|${v.schluessel}`;
/** Design TB.2 n° 9 (vocabulaire) : « Aufgabe » partout, pas « Thema » — sous la clé design seulement ; AUS : le texte d'hier. */
export const annehmenText = () => { try { return tagesberichtDesignAn() === true ? "Als Aufgabe übernehmen" : "Als Thema übernehmen"; } catch { return "Als Thema übernehmen"; } };

/** Un geste (annehmen / ablehnen) envoyé ; rend la réponse du serveur ou { fehler, code }. Ne lève jamais. */
export async function entscheiden({ modus, vorschlag, titel, grund, annehmen, ablehnen }) {
  const v = vorschlag || {};
  try {
    if (modus === "annehmen") return await annehmen({ funktion_id: v.funktion_id, schluessel: v.schluessel, titel: String(titel ?? v.text ?? "").trim() });
    if (modus === "ablehnen") {
      if (!grundOk(grund)) return { fehler: tt("Grund ist Pflicht (3 bis 300 Zeichen)"), code: "22023" };
      return await ablehnen({ funktion_id: v.funktion_id, schluessel: v.schluessel, grund: String(grund).trim() });
    }
  } catch (e) {
    return { fehler: (e && e.message && fehlerKlartext(e)) || tt("Nicht entschieden — bitte erneut versuchen."), code: null };   // N1 : jamais le texte technique brut
  }
  return { fehler: tt("Nicht entschieden — bitte erneut versuchen."), code: null };
}

function Vorschlag({ v, darf, offen, setOffen, onSenden, laeuft, meldung }) {
  const id = idVon(v);
  const meins = offen && offen.id === id;
  const titelOk = meins && offen.modus === "annehmen" && String(offen.titel || "").trim().length >= 1 && String(offen.titel || "").trim().length <= TITEL_MAX;
  const grundGut = meins && offen.modus === "ablehnen" && grundOk(offen.grund);
  // TB-3 (décision TB.2 n° 3) : au doigt, un `title` ne se voit pas — le motif d'un bouton fermé s'écrit aussi en
  // ligne visible sous les boutons (même texte), et le bouton fermé la nomme (aria-describedby), comme JosanAbendKarte.
  const grundId = "tb-lernen-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "") + "-grund";
  const diktatHier = diktatOnlineSichtbar();   // F4b : l'id du champ n'est posé que sous la clé (éteinte : mêmes octets)
  const titelMotiv = !laeuft && !titelOk ? tt("Bitte einen Titel angeben: 1 bis 120 Zeichen") : undefined;
  const grundMotiv = !laeuft && !grundGut ? tt("Bitte einen Grund angeben: 3 bis 300 Zeichen") : undefined;
  return (
    <li className="tb-lernen-vorschlag" data-vorschlag={id}>
      <p className="tb-lernen-text">„{v.text}“</p>
      <p className="tb-lernen-meta">{tt(belegText(v))}</p>
      {darf && !meins && (
        <div className="tb-lernen-aktion">
          <button type="button" className="tb-knopf tb-knopf-prim" data-geste="annehmen" disabled={laeuft}
            onClick={() => setOffen({ id, modus: "annehmen", titel: v.text, grund: "" })}>{tt(annehmenText())}</button>
          <button type="button" className="tb-knopf" data-geste="ablehnen" disabled={laeuft}
            onClick={() => setOffen({ id, modus: "ablehnen", titel: v.text, grund: "" })}>{tt("Ablehnen")}</button>
        </div>
      )}
      {darf && meins && offen.modus === "annehmen" && (
        <div className="tb-lernen-form">
          <label className="tb-feld">
            <span className="tb-feld-label">{tt("Titel der festen Aufgabe (gilt ab heute)")}</span>
            <input className="tb-feld-text" type="text" name="lernen.titel" maxLength={TITEL_MAX} value={offen.titel}
              onChange={(e) => setOffen({ ...offen, titel: e.target.value })} />
          </label>
          <div className="tb-lernen-aktion">
            <button type="button" className="tb-knopf tb-knopf-prim" data-geste="annehmen-ok" disabled={laeuft || !titelOk} title={titelMotiv}
              aria-describedby={titelMotiv ? grundId : undefined} onClick={() => onSenden("annehmen", v)}>{tt("Übernehmen")}</button>
            <button type="button" className="tb-knopf" data-geste="abbrechen" disabled={laeuft} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
          </div>
          {titelMotiv ? <span id={grundId} className="tb-hinweis" data-anker="tagesbericht.lernen.grund">{titelMotiv}</span> : null}
        </div>
      )}
      {darf && meins && offen.modus === "ablehnen" && (
        <div className="tb-lernen-form">
          <label className="tb-feld">
            <span className="tb-feld-label">{tt("Grund (Pflicht)")}</span>
            <textarea className="tb-feld-text" name="lernen.grund" rows={3} maxLength={GRUND_MAX} required aria-required="true"
              {...(diktatHier ? { id: grundId + "-text" } : {})}
              value={offen.grund} onChange={(e) => setOffen({ ...offen, grund: e.target.value })} />
          </label>
          {diktatHier ? <DiktatFuer feldId={grundId + "-text"} feldLabel={tt("Grund")} /> : null}
          <div className="tb-lernen-aktion">
            <button type="button" className="tb-knopf tb-knopf-prim" data-geste="ablehnen-ok" disabled={laeuft || !grundGut} title={grundMotiv}
              aria-describedby={grundMotiv ? grundId : undefined} onClick={() => onSenden("ablehnen", v)}>{tt("Ablehnen")}</button>
            <button type="button" className="tb-knopf" data-geste="abbrechen" disabled={laeuft} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
          </div>
          {grundMotiv ? <span id={grundId} className="tb-hinweis" data-anker="tagesbericht.lernen.grund">{grundMotiv}</span> : null}
        </div>
      )}
      {meldung && meldung.id === id && (
        <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"} data-code={meldung.code || undefined}>
          {meldung.fehler || meldung.text}
        </p>
      )}
    </li>
  );
}

/** L'écran sans état ni données propres (bancs) : les propositions déjà calculées. */
export function LernVorschlaegeAnsicht({ vorschlaege = [], darf = false, laedt = false, fehler = null, offen = null, setOffen = () => {},
  onSenden = () => {}, laeuft = false, meldung = null } = {}) {
  const gruppen = nachFunktion(vorschlaege);
  return (
    <section className="tb-lernen" data-anker="tagesbericht.lernen" aria-label={tt(LERNEN_TITEL)}>
      <header className="tb-lernen-kopf">
        <h3>{tt(LERNEN_TITEL)}</h3>
        <p className="tb-lernen-meta">{tt(LERNEN_HINWEIS)}</p>
        {!darf && !laedt && !fehler && <p className="tb-lernen-meta" data-nur-gf="ja">{tt(NUR_GF)}</p>}
      </header>
      {laedt && <p className="tb-hinweis">{tt("Vorschläge werden berechnet …")}</p>}
      {fehler && <p className="tb-fehler" role="alert" data-code={fehler.code || undefined}>{fehler.fehler || tt("Lernvorschläge konnten nicht geladen werden.")}</p>}
      {!laedt && !fehler && !gruppen.length && <p className="tb-hinweis">{tt(KEINE)}</p>}
      {meldung && !meldung.id && <p className="tb-hinweis" role="status">{meldung.text}</p>}
      {gruppen.map((g) => (
        <section key={g.funktion_id} className="tb-lernen-gruppe" data-funktion={g.funktion_id}>
          <h4 className="tb-lernen-gruppe-titel">{g.funktion}</h4>
          <ul className="tb-lernen-liste">
            {g.vorschlaege.map((v) => (
              <Vorschlag key={idVon(v)} v={v} darf={darf} offen={offen} setOffen={setOffen} onSenden={onSenden} laeuft={laeuft} meldung={meldung} />
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

/** @param {{ heute?: string, namen?: Object<string,string>, weitereNamen?: string[] }} props
 *  `namen` : { profil_id: nom } des comptes (TagesberichteTeam) ; `weitereNamen` : d'autres noms connus de l'app
 *  (la coque peut les passer). Ils ne servent qu'à ÉCARTER un texte, jamais à l'afficher. */
export default function LernVorschlaege({ heute: heuteVorgabe, namen = {}, weitereNamen = [], onLage = null } = {}) {   // HF4 (13.12) : onLage (absent : rien)
  const heute = heuteVorgabe || heuteIso();
  const z = lernZeitraum(heute);
  const { stamm, fehler: stammFehler, laedt: stammLaedt } = useStamm(); const stammLage = keinFalschesGruenAn() ? (stammFehler ? { fehler: "Funktionen nicht gelesen: Lernvorschläge können nicht berechnet werden." } : !stamm ? "laedt" : null) : null;   // fix:kein_falsches_gruen_1219 : sans Stamm, « nichts wiederholt sich » serait inventé
  const l = useLernen(z && z.von, z && z.bis, { an: !!z });
  const [offen, setOffen] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const alleNamen = useMemo(() => [...Object.values(namen || {}), ...(Array.isArray(weitereNamen) ? weitereNamen : [])], [namen, weitereNamen]);
  const { vorschlaege } = useMemo(() => vorschlaegeBerechnen({
    berichte: (l.quellen && l.quellen.berichte) || [], stamm, entscheide: (l.entscheide && l.entscheide.entscheide) || [],
    namen: alleNamen, heute,
  }), [l.quellen, l.entscheide, stamm, alleNamen, heute]);
  const darf = !!(l.entscheide && l.entscheide.darf_entscheiden === true);
  const lageSig = onLage ? vorschlaege.map(idVon).join("\n") : "";   // HF4 : la liste change de référence à chaque rendu (weitereNamen = []) — on compare son contenu
  useEffect(() => { if (typeof onLage === "function") onLage({ vorschlaege, darf, laedt: !!l.laedt || stammLage === "laedt", fehler: l.fehler ? (l.fehler.fehler || String(l.fehler)) : stammLage && stammLage.fehler ? stammLage.fehler : null }); }, [onLage, lageSig, darf, l.laedt, l.fehler, stammLage && (stammLage.fehler || stammLage)]);   // eslint-disable-line react-hooks/exhaustive-deps -- HF4 : le contenu (lageSig), pas la référence

  const onSenden = async (modus, v) => {
    const r = await entscheiden({ modus, vorschlag: v, titel: offen && offen.titel, grund: offen && offen.grund, annehmen: l.annehmen, ablehnen: l.ablehnen });
    if (r && typeof r.fehler === "string") { setMeldung({ id: idVon(v), fehler: r.fehler, code: r.code || null }); return; }
    setOffen(null);
    // la proposition quitte la liste (décision relue) : le message reste au-dessus de la liste
    setMeldung({ id: null, text: tt(modus === "annehmen" ? UEBERNOMMEN : ABGELEHNT) });
  };

  return (
    <LernVorschlaegeAnsicht vorschlaege={vorschlaege} darf={darf} laedt={l.laedt || stammLage === "laedt"} fehler={l.fehler || (stammLage && stammLage.fehler ? stammLage : null)}
      offen={offen} setOffen={setOffen} onSenden={onSenden} laeuft={l.laeuft} meldung={meldung} />
  );
}
