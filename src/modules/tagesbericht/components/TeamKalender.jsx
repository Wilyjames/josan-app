// ============================================================
//  TAGESBERICHT · TEAMKALENDER (lot A7, Stufe A, 24.11.2026).
//  Le calendrier de la Geschäftsführung : une ligne par personne (nom,
//  monogramme dans sa couleur de registre), une colonne par jour de la
//  période (le mois par défaut, une KW ou une année possibles). Chaque case
//  porte la classe de son statut (tb-status-<key>) et son état :
//  saisi / offen / week-end / férié / aujourd'hui — calculés par logic.js
//  (tagErfasst, sollTage, monatsGitter), jamais ici.
//  Un clic sur une case ouvre le rapport de ce jour (onTagOeffnen), en
//  lecture seule : ce calendrier n'écrit rien.
//  Le cadre .tb-teamkal défile à l'horizontale (feuille A9).
//  Aucune couleur en dur : seulement les classes tb-* du contrat §4.
//  Le fichier n'exporte que le composant (react-refresh) : les petites règles
//  d'affichage (nom, monogramme, couleur) ont leur jumelle dans PersonLeser.jsx.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { DAYS_S, berlinTagPlus } from "../../../lib/dates.js";
import { nameAusEmail, nameSauber } from "../../../lib/roles.js";
import { STATUS, STATUS_KEYS, REGISTERFARBEN, statusLabel } from "../konstanten.js";
import { tagErfasst, sollTage, monatsGitter } from "../logic.js";
import { tagesberichtDesignAn } from "../schalter.js";
import { farbeFuer } from "../farben.js";

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const FARBEN = new Set(REGISTERFARBEN.map((f) => f.key));
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };

/** Les jours de `von` à `bis` inclus (borne : 400 jours, comme le serveur). */
function tageListe(von, bis) {
  if (!ISO.test(String(von || "")) || !ISO.test(String(bis || "")) || von > bis) return [];
  const out = [];
  for (let d = von; d && d <= bis && out.length < 400; d = berlinTagPlus(d, 1)) out.push(d);
  return out;
}

/** Le jour de la semaine (0 = lundi) d'une date « YYYY-MM-DD » — arithmétique UTC, seule la date compte. */
function wochentag(iso) {
  const m = ISO.exec(String(iso || ""));
  if (!m) return -1;
  return (new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7;
}

/** « 24.11.2026 » */
const datumText = (iso) => { const m = ISO.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

/** Le nom affiché d'une personne : la liste des comptes ({ profil_id: nom }), sinon le nom tiré
 *  de l'adresse, sinon l'adresse elle-même (contrat §5, A10). */
function personAnzeige(p, namen) {
  const id = p && p.profil_id;
  const n = nameSauber((namen || {})[id]);
  if (n) return n;
  const e = String((p && p.email) || "").trim();
  return nameAusEmail(e) || e || tt("Person");
}

/** Deux initiales : « Anna Arndt » → « AA ». */
function monogramm(name) {
  const w = String(name || "").trim().split(/[\s.-]+/).filter(Boolean);
  if (!w.length) return "?";
  return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[w.length - 1][0]).toUpperCase();
}

/** La classe de couleur d'une personne (tb-farbe-<key>), rien si la couleur n'est pas du registre. */
/** Clé `tagesbericht:design` AN : la couleur du Cockpit (farbeFuer, rotation stable sur l'id), même sans `person.farbe` ;
 *  AUS : l'écran d'hier (une classe seulement si la couleur posée est du registre). */
const farbKlasse = (p) => { const f = p && p.person && p.person.farbe; if (designAn()) return `tb-farbe-${farbeFuer(p && p.profil_id, f)}`; return FARBEN.has(f) ? `tb-farbe-${f}` : ""; };

/** Le premier jour d'affectation d'une personne (le Soll ne commence pas avant). */
function ersteZuordnung(p) {
  const ab = ((p && p.funktionen) || []).map((f) => f && f.gueltig_ab).filter((d) => ISO.test(String(d || ""))).sort();
  return ab[0] || null;
}

/** Les jours de la grille de logic.js (week-end, férié), par date, pour tous les mois touchés. */
function gitterTage(tage) {
  const out = new Map();
  const monate = [...new Set(tage.map((d) => d.slice(0, 7)))];
  for (const mk of monate) {
    let wochen;
    try { wochen = monatsGitter(+mk.slice(0, 4), +mk.slice(5, 7)) || []; } catch { wochen = []; }
    for (const w of wochen) {
      const liste = Array.isArray(w) ? w : (w && (w.tage || w.days)) || [];
      for (const t of liste) if (t && t.datum && (t.imMonat !== false || !out.has(t.datum))) out.set(t.datum, t);
    }
  }
  return out;
}

/** Les classes d'une case. */
function zellKlassen({ tag, erfasst, offen, wochenende, feiertag, heute }) {
  const k = ["tb-teamkal-zelle"];
  if (tag && STATUS_KEYS.includes(tag.status)) k.push(`tb-status-${tag.status}`);
  if (erfasst) k.push("tb-monat-tag--erfasst");
  else if (offen) k.push("tb-monat-tag--offen");
  if (wochenende) k.push("tb-monat-tag--we");
  if (feiertag) k.push("tb-monat-tag--feiertag");
  if (heute) k.push("tb-monat-tag--heute");
  return k.join(" ");
}

const LEGENDE_ZUSTAND = [
  ["tb-monat-tag--erfasst", "Erfasst"],
  ["tb-monat-tag--offen", "Offen"],
  ["tb-monat-tag--we", "Wochenende"],
  ["tb-monat-tag--feiertag", "Feiertag"],
  ["tb-monat-tag--heute", "Heute"],
];

/**
 * @param {{ team: object|null, von: string, bis: string, heute: string, namen?: Object<string,string>,
 *           onTagOeffnen?: (profil_id: string, datum: string) => void, laden?: boolean, fehler?: string|null }} props
 */
export default function TeamKalender({ team = null, von, bis, heute, namen = {}, onTagOeffnen = () => {}, laden = false, fehler = null }) {
  const tage = useMemo(() => tageListe(von, bis), [von, bis]);
  const gitter = useMemo(() => gitterTage(tage), [tage]);
  const zeilen = useMemo(() => ((team && Array.isArray(team.personen)) ? team.personen : []).map((p) => {
    const name = personAnzeige(p, namen);
    const ab = ersteZuordnung(p);
    let soll;
    try { soll = sollTage(von, bis, { heute, ab }) || []; } catch { soll = []; }
    const sollSet = new Set(soll);
    const proTag = new Map(((p && p.tage) || []).filter((t) => t && t.datum).map((t) => [t.datum, t]));
    const zellen = tage.map((datum) => {
      const tag = proTag.get(datum) || null;
      const g = gitter.get(datum) || {};
      const wochenende = g.wochenende != null ? !!g.wochenende : wochentag(datum) >= 5;
      const erfasst = !!tag && !!tagErfasst(tag);
      return { datum, tag, erfasst, offen: sollSet.has(datum) && !erfasst, wochenende, feiertag: !!g.feiertag, heute: datum === heute };
    });
    return { p, name, zellen };
  }), [team, namen, tage, gitter, von, bis, heute]);

  if (fehler) return <p className="tb-fehler" role="alert">{String(fehler)}</p>;

  return (
    <section className="tb-teamkal" aria-label={tt("Teamkalender")} data-anker="tagesbericht.teamkalender">
      {laden && <p className="tb-hinweis">{tt("Tagesberichte werden geladen …")}</p>}
      {!laden && !zeilen.length && <p className="tb-hinweis">{tt("Keine Personen mit Tagesbericht in diesem Zeitraum.")}</p>}
      {zeilen.length > 0 && (
        <div className="tb-teamkal-zeile tb-monat-kopf" role="row">
          <span className="tb-teamkal-name" role="columnheader">{tt("Person")}</span>
          {tage.map((d) => (
            <span key={d} className="tb-teamkal-zelle tb-monat-kopf" role="columnheader" title={datumText(d)}>
              {tt(DAYS_S[wochentag(d)] || "")} {Number(d.slice(8, 10))}
            </span>
          ))}
        </div>
      )}
      {zeilen.map(({ p, name, zellen }) => (
        <div key={p.profil_id} className="tb-teamkal-zeile" role="row" data-profil={p.profil_id}>
          <span className="tb-teamkal-name" role="rowheader">
            <span className={`tb-monogramm ${farbKlasse(p)}`.trim()} aria-hidden="true">{monogramm(name)}</span>
            <span className="tb-person-name">{name}</span>
          </span>
          {zellen.map((z) => {
            const was = z.tag && z.tag.status ? tt(statusLabel(z.tag.status)) : z.erfasst ? tt("Erfasst") : z.offen ? tt("Offen") : "";
            const label = [name, datumText(z.datum), was].filter(Boolean).join(" · ");
            return (
              <button key={z.datum} type="button" className={zellKlassen(z)} data-datum={z.datum}
                aria-label={label} title={label} onClick={() => onTagOeffnen(p.profil_id, z.datum)}>
                {z.tag && z.tag.nachgetragen ? <span className="tb-nachgetragen" aria-hidden="true">·</span> : null}
              </button>
            );
          })}
        </div>
      ))}
      <ul className="tb-legende" aria-label={tt("Legende")}>
        {LEGENDE_ZUSTAND.map(([k, l]) => (
          <li key={k}><span className={`tb-legende-punkt ${k}`} aria-hidden="true" />{tt(l)}</li>
        ))}
        {STATUS.map((s) => (
          <li key={s.key}><span className={`tb-legende-punkt tb-status-${s.key}`} aria-hidden="true" />{tt(s.label)}</li>
        ))}
      </ul>
    </section>
  );
}
