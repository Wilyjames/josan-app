// ============================================================
//  TAGESBERICHT · D3 — « VERTRETUNGSPLAN » de la Geschäftsführung (concept v7 §4 D ; T3 §3 ; T1 « Heute vertreten »).
//  Onglet « Vertretung » de « Tagesberichte · Team », SEULEMENT sous la clé tagesbericht:vertretung.
//  Lecture leitung seule (D1 `tagesbericht_vertretungsplan`, ≤ 62 jours ; aucun droit neuf), par l'adaptateur UNIQUE
//  de l'étape D (hooks.js `useVertretungsplan`), projetée par vertretungQuelle.planProjizieren — INDEXÉE PAR JOUR :
//  chaque colonne lit sa cellule par sa date, un jour sans cellule reste vide, jamais décalé.
//    · les alertes : « ungedeckt » (rouge), deux titulaires sans « geteilt » (konflikt), absence sans fin ;
//    · la matrice Funktion × Werktag (deux semaines) : gehalten (le porteur), vertreten durch X (rang),
//      UNGEDECKT en alerte ; « geteilt » pour une fonction à deux titulaires ;
//    · la charge : par personne et par jour, le NOMBRE de fonctions portées (≥ 3 en ambre) — jamais une note ;
//    · les absences de la période (von, bis, posée par la personne ou par la Leitung, rétroactive) ;
//    · « Heute vertreten » : la Leitung pose une fenêtre SANS MOTIF pour une personne (l'appel du matin) ; rétroactive :
//      confirmée d'abord ; conflit de version : « Neu laden ».
//  Jamais un statut du jour, jamais un motif. JosanWahl pour le choix de la personne (jamais <select> natif).
//  Classes tb-vertr-* (§20), tb-matrix*, tb-kachel*, tb-navi* de la Stufe A.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- la période de deux semaines est exportée pour le banc d3-vertretung */
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useEffect, useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import { tagKurz, nameVon } from "../erinnerung.js";
import { useVertretungsplan, useFensterSchreiben, vertretungNeuLaden } from "../hooks.js";
import { tagesberichtVertretungAn, tagesberichtDesignAn } from "../schalter.js";
// Design3b 3e passe (charte du Cockpit) : sous la clé tagesbericht:design SEULEMENT, la case « 0 » de la Last porte
// data-null, pour que la feuille mette les zéros en muted ; clé AUS : aucun attribut, le balisage d'hier.
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
import { planProjizieren } from "../vertretungQuelle.js";
import { zeitraumText, MeldungZeile, meldungAus, rueckwirkendBestaetigt } from "./MeineVertretung.jsx";

/** Le lundi de la semaine de `datum` et deux semaines (lundi → vendredi de la semaine suivante). */
export function planZeitraum(datum) {
  const wt = (new Date(datum + "T12:00:00Z").getUTCDay() + 6) % 7;
  const von = berlinTagPlus(datum, -wt);
  return { von, bis: berlinTagPlus(von, 11) };
}
const vorname = (s) => String(s || "").split(/\s+/)[0] || "—";
export const LAST_HOCH = 3;
const vertretungAnSicher = () => { try { return tagesberichtVertretungAn() === true; } catch { return false; } };

/** La vue pure (bancs : appelée directement). `daten` = planProjizieren(…) ; `namen` = { profil_id: nom }. */
export function VertretungsplanAnsicht({ daten, laedt = false, fehler = null, namen = {}, heute, onWoche = () => {}, onHeute = () => {},
  formular = { profil_id: "", von: "", bis: "" }, onFormular = () => {}, onEintragen = () => {}, onNeuLaden = () => {}, laeuft = false, meldung = null, basisId = "vplan", ohneKacheln = false }) {   // HF4 (13.12) : ohneKacheln — la Lage premium porte les trois chiffres
  // banc 390 : le motif de « Heute vertreten » refusé, visible et lié au bouton (modèle JosanAbendKarte) ; le hook avant les retours
  const grundId = "tb-vplan-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "") + "-grund";
  if (fehler) return <p className="tb-fehler" role="alert">{fehler.fehler}</p>;
  if (laedt || !daten) return <p className="tb-hinweis" role="status">{tt("Vertretungsplan wird geladen …")}</p>;

  const name = (p) => nameVon(p, namen);
  const ungedeckt = daten.hinweise.filter((h) => h.art === "ungedeckt");
  const vertretenZahl = daten.funktionen.reduce((n, f) => n + daten.tage.filter((d) => d >= heute && f.zellen[d] && f.zellen[d].art === "vertreten").length, 0);
  const ohneEnde = daten.hinweise.filter((h) => h.art === "ohne_ende");
  // les personnes à choisir : la liste des comptes (namen) et celles du plan ; le serveur refuse qui n'est pas un compte bureau actif
  const personen = [...new Set([...Object.keys(namen || {}), ...daten.last.map((p) => p.profil_id)])]
    .map((pid) => ({ profil_id: pid, name: name({ profil_id: pid }) })).sort((a, b) => a.name.localeCompare(b.name, "de"));

  const zelle = (z) => {
    if (!z) return { klasse: "", text: "—", art: "aus" };
    if (z.art === "ungedeckt") return { klasse: "tb-vertr-zelle--ungedeckt", text: z.konflikt ? tt("zwei Inhaber") : tt("ungedeckt"), art: z.art };
    if (z.art === "vertreten") {
      const t = z.traeger[0] || {};
      return { klasse: "tb-vertr-zelle--vertreten", text: `↪ ${vorname(name(t))}${Number.isInteger(t.rang) ? ` (${t.rang}.)` : ""}`, art: z.art };
    }
    return { klasse: "tb-vertr-zelle--gehalten", text: z.traeger.map((t) => vorname(name(t))).join(" · ") || "—", art: z.art };
  };

  return (
    <section className="tb-vertr-plan" aria-labelledby={`${basisId}-titel`} data-anker="tagesbericht.vertretungsplan">
      <h3 className="tb-vertr-titel" id={`${basisId}-titel`}>{tt("Vertretungsplan")}</h3>
      <nav className="tb-navi" aria-label={tt("Zeitraum")}>
        <button type="button" className="tb-navi-pfeil" aria-label={tt("Zurück")} data-schritt="-1" onClick={() => onWoche(-1)}>‹</button>
        <strong aria-live="polite">{tagKurz(daten.von)} – {tagKurz(daten.bis)}</strong>
        <button type="button" className="tb-navi-pfeil" aria-label={tt("Weiter")} data-schritt="1" onClick={() => onWoche(1)}>›</button>
        <button type="button" className="tb-navi-heute" onClick={onHeute}>{tt("Heute")}</button>
      </nav>

      {ohneKacheln ? null : (
      <div className="tb-kachel-reihe">
        <div className={"tb-kachel" + (ungedeckt.length ? " tb-vertr-alarm" : "")}><span className="tb-kachel-wert">{ungedeckt.length}</span><span className="tb-kachel-label">{tt("Tage ungedeckt (ab heute)")}</span></div>
        <div className="tb-kachel"><span className="tb-kachel-wert">{vertretenZahl}</span><span className="tb-kachel-label">{tt("Tage in Vertretung (ab heute)")}</span></div>
        <div className="tb-kachel"><span className="tb-kachel-wert">{ohneEnde.length}</span><span className="tb-kachel-label">{tt("Abwesenheiten ohne Ende")}</span></div>
      </div>)}

      {daten.hinweise.length ? (
        <ul className="tb-vertr-hinweise" aria-label={tt("Hinweise")}>
          {daten.hinweise.map((h, i) => (
            <li key={i} className={"tb-vertr-hinweis" + (h.art === "ohne_ende" ? "" : " tb-vertr-hinweis--alarm")} data-art={h.art}>
              {h.art === "ungedeckt" ? `${h.name} · ${tagKurz(h.datum)}: ${tt("ungedeckt — niemand vertritt")}`
                : h.art === "konflikt" ? `${h.name}: ${tt("zwei Hauptverantwortliche, Funktion nicht geteilt — bitte eine Zuordnung beenden")}`
                  : `${name(h)}: ${tt("abwesend seit")} ${tagKurz(h.datum)}, ${tt("Ende offen — bitte ein Ende eintragen")}`}
            </li>
          ))}
        </ul>
      ) : <p className="tb-hinweis">{tt("Jede Funktion ist in diesem Zeitraum gedeckt.")}</p>}

      <div className="tb-matrix" role="region" aria-label={tt("Funktionen und Tage")} tabIndex={0}>
        <table>
          <thead><tr className="tb-matrix-kopf"><th scope="col">{tt("Funktion")}</th>{daten.tage.map((d) => <th key={d} scope="col">{tagKurz(d)}</th>)}</tr></thead>
          <tbody>
            {daten.funktionen.map((f) => (
              <tr key={f.funktion_id} className="tb-matrix-zeile">
                <th scope="row">{f.name}{f.geteilt ? <span className="tb-hinweis"> · {tt("geteilt")}</span> : null}</th>
                {daten.tage.map((d) => { const c = zelle(f.zellen[d]); return <td key={d} className={"tb-matrix-zelle " + c.klasse} data-art={c.art} data-datum={d}>{c.text}</td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="tb-vertr-untertitel">{tt("Last: Funktionen je Person und Tag")}</p>
      <div className="tb-matrix" role="region" aria-label={tt("Last je Person")} tabIndex={0}>
        <table>
          <thead><tr className="tb-matrix-kopf"><th scope="col">{tt("Person")}</th>{daten.tage.map((d) => <th key={d} scope="col">{tagKurz(d)}</th>)}</tr></thead>
          <tbody>
            {daten.last.map((p) => (
              <tr key={p.profil_id} className="tb-matrix-zeile">
                <th scope="row">{name(p)}</th>
                {daten.tage.map((d) => { const n = p.je_tag[d] || 0; return <td key={d} data-datum={d} data-null={n === 0 && designAn() ? "" : undefined} className={"tb-matrix-zelle tb-vertr-last" + (n >= LAST_HOCH ? " tb-vertr-last--hoch" : "")}>{n}</td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="tb-vertr-untertitel">{tt("Abwesenheiten")}</p>
      {daten.fenster.length ? (
        <ul className="tb-vertr-liste">
          {daten.fenster.map((f) => (
            <li key={f.id} className="tb-vertr-fenster">
              <span>{name(f)}</span>
              <span className="tb-vertr-text">{zeitraumText(f.von, f.bis)} · {f.quelle === "leitung" ? tt("eingetragen von der Leitung") : tt("selbst eingetragen")}{f.rueckwirkend ? ` · ${tt("rückwirkend eingetragen")}` : ""}</span>
            </li>
          ))}
        </ul>
      ) : <p className="tb-hinweis">{tt("Keine Abwesenheit in diesem Zeitraum.")}</p>}

      <form className="tb-vertr-form" aria-label={tt("Heute vertreten")} onSubmit={(e) => { if (e && e.preventDefault) e.preventDefault(); onEintragen(formular); }}>
        <p className="tb-vertr-untertitel">{tt("Heute vertreten")}</p>
        <p className="tb-hinweis">{tt("Ohne Grund. Die Vertretung sieht nur: Funktion zu vertreten.")}</p>
        <label className="tb-feld" htmlFor={`${basisId}-person`}>
          <span className="tb-feld-label">{tt("Person")}</span>
          <JosanWahl id={`${basisId}-person`} value={formular.profil_id || ""} onChange={(e) => onFormular({ ...formular, profil_id: e.target.value })}>
            <option value="">{tt("— Person wählen —")}</option>
            {personen.map((p) => <option key={p.profil_id} value={p.profil_id}>{p.name}</option>)}
          </JosanWahl>
        </label>
        <label className="tb-feld" htmlFor={`${basisId}-von`}>
          <span className="tb-feld-label">{tt("Von")}</span>
          <DatumFeld id={`${basisId}-von`} className="tb-feld-text" name="von" value={formular.von || heute}
            onChange={(e) => onFormular({ ...formular, von: e.target.value })} />
        </label>
        <label className="tb-feld" htmlFor={`${basisId}-bis`}>
          <span className="tb-feld-label">{tt("Bis")}</span>
          <DatumFeld id={`${basisId}-bis`} className="tb-feld-text" name="bis" value={formular.bis || heute}
            onChange={(e) => onFormular({ ...formular, bis: e.target.value })} />
        </label>
        <div className="tb-werkzeug">
          <button type="submit" className="tb-knopf tb-knopf-prim" disabled={laeuft || !formular.profil_id}
            title={laeuft ? tt("Wird gespeichert …") : !formular.profil_id ? tt("Zuerst eine Person wählen") : ""}
            aria-describedby={!laeuft && !formular.profil_id ? grundId : undefined}>{tt("Heute vertreten")}</button>
        </div>
        {!laeuft && !formular.profil_id ? <p id={grundId} className="tb-hinweis" data-anker="tagesbericht.vertretungsplan.grund">{tt("Zuerst eine Person wählen")}</p> : null}
        <MeldungZeile meldung={meldung} onNeuLaden={onNeuLaden} />
      </form>
    </section>
  );
}

/** Le conteneur : deux semaines à partir du lundi de la semaine choisie. */
export default function Vertretungsplan({ heute, namen = {}, onLage = null }) {   // HF4 (13.12) : onLage (clé zwilling:digzw_premium_1213 ; absent : rien)
  const [anker, setAnker] = useState(heute);
  const [formular, setFormular] = useState({ profil_id: "", von: heute, bis: heute });
  const [meldung, setMeldung] = useState(null);
  const { von, bis } = planZeitraum(anker);
  const { plan, laedt, fehler } = useVertretungsplan(von, bis, { an: vertretungAnSicher() });
  const { schreiben, laeuft } = useFensterSchreiben();
  const projiziert = useMemo(() => (onLage ? planProjizieren(plan, { heute }) : null), [onLage, plan, heute]);   // HF4
  useEffect(() => { if (typeof onLage === "function") onLage({ daten: projiziert, heute, laedt: !!laedt, fehler: fehler ? (fehler.fehler || String(fehler)) : null, zeitraum: `${tagKurz(von)} – ${tagKurz(bis)}` }); }, [onLage, projiziert, heute, laedt, fehler, von, bis]);   // HF4
  const onEintragen = async (f) => {
    const fenster = { profil_id: f.profil_id, von: f.von || heute, bis: f.bis || f.von || heute };
    if (!(await rueckwirkendBestaetigt(fenster, heute))) return;
    const r = await schreiben({ fenster, version: null });
    if (r && r.fehler) { setMeldung(meldungAus(r, heute)); return; }
    setMeldung(meldungAus(r, heute, tt("Eingetragen. Die Vertretung sieht: Funktion zu vertreten.")));
    setFormular({ profil_id: "", von: heute, bis: heute });
  };
  return (
    <VertretungsplanAnsicht daten={planProjizieren(plan, { heute })} laedt={laedt} fehler={fehler} namen={namen} heute={heute}
      onWoche={(n) => setAnker((a) => berlinTagPlus(a, 7 * n))} onHeute={() => setAnker(heute)}
      formular={formular} onFormular={setFormular} onEintragen={onEintragen} onNeuLaden={() => { setMeldung(null); vertretungNeuLaden(); }}
      laeuft={laeuft} meldung={meldung} ohneKacheln={typeof onLage === "function"} />
  );
}
