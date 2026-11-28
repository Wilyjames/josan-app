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
import { DAYS_S, MONATE, berlinTagPlus } from "../../../lib/dates.js";
import { nameAusEmail, nameSauber } from "../../../lib/roles.js";
import { STATUS, STATUS_KEYS, REGISTERFARBEN, statusLabel } from "../konstanten.js";
import { tagErfasst, sollTage, monatsGitter } from "../logic.js";
import { tagesberichtDesignAn } from "../schalter.js";
import { farbeFuer } from "../farben.js";
// M3 · légende (hotfix de la propriétaire, 27.11.2026 ; clé design seule) : un marqueur unique par état, la même légende
import { MARKE_STATUS, markeVon } from "../legende.js";
import { TagMarke, MarkenLegende } from "./TagMarke.jsx";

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
export default function TeamKalender({ team = null, von, bis, heute, namen = {}, onTagOeffnen = () => {}, onMonatWaehlen = () => {}, laden = false, fehler = null }) {
  const tage = useMemo(() => tageListe(von, bis), [von, bis]);
  const gitter = useMemo(() => gitterTage(tage), [tage]);
  const zeilen = useMemo(() => ((team && Array.isArray(team.personen)) ? team.personen : []).map((p) => {
    const name = personAnzeige(p, namen);
    const ab = ersteZuordnung(p);
    let soll;
    // audit A (28.11, clé design — celle de la prod ; AUS : le calcul d'hier, empreintes à l'octet) : comme le serveur
    //  (tagesbericht_soll_tage) et le Cockpit (teamKennzahlen) — dû seulement dans une affectation, jamais un jour au statut
    //  Feiertag (sans ces deux arguments : « ! offen » après la fin d'une affectation, ou un jour « Feiertag » compté offen)
    const sollArgs = designAn() ? { heute, ab, zuordnungen: Array.isArray(p && p.funktionen) ? p.funktionen : [], tage: (p && p.tage) || [] } : { heute, ab };
    try { soll = sollTage(von, bis, sollArgs) || []; } catch { soll = []; }
    const sollSet = new Set(soll);
    const proTag = new Map(((p && p.tage) || []).filter((t) => t && t.datum).map((t) => [t.datum, t]));
    const zellen = tage.map((datum) => {
      const tag = proTag.get(datum) || null;
      const g = gitter.get(datum) || {};
      const wochenende = g.wochenende != null ? !!g.wochenende : wochentag(datum) >= 5;
      const erfasst = !!tag && !!tagErfasst(tag);
      return { datum, tag, erfasst, offen: sollSet.has(datum) && !erfasst, soll: sollSet.has(datum), wochenende, feiertag: !!g.feiertag, heute: datum === heute };
    });
    return { p, name, zellen };
  }), [team, namen, tage, gitter, von, bis, heute]);

  if (fehler) return <p className="tb-fehler" role="alert">{String(fehler)}</p>;
  if (designAn()) return <KalenderDesign zeilen={zeilen} tage={tage} laden={laden} onTagOeffnen={onTagOeffnen} onMonatWaehlen={onMonatWaehlen} />;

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

// ---- M8 design3c (clé tagesbericht:design ; AUS : le calendrier d'hier, au même octet) ------------------------------
/** M3 · légende (27.11) : les statuts qui ont leur propre marqueur (legende.js : Urlaub, Krank, Schulung, Frei, Feiertag) ;
 *  un jour de travail saisi (Büro, Einsatz, …) n'est qu'un ✓ « erfasst » — aucun aplat de couleur par statut de travail. */
/** M3 · légende : le marqueur d'une case (legende.js) — Urlaub, Krank, Schulung, Frei, Feiertag ont le leur ; sinon ✓ / !. */
const zellMarke = (z) => markeVon({ status: (z.tag && z.tag.status) || "", erfasst: z.erfasst, offen: z.offen, feiertag: z.feiertag });
/** M3 · légende : le libellé au survol (title) et au lecteur d'écran dit aussi l'état du Bericht d'un jour de travail
 *  (« Büro · erfasst »), un férié et le week-end. */
function zellText(name, z) {
  const status = z.tag && z.tag.status ? z.tag.status : "";
  const teile = [name, datumText(z.datum)];
  if (status) teile.push(tt(statusLabel(status)));
  if (!MARKE_STATUS.includes(status)) {
    if (z.erfasst) teile.push(tt(status ? "erfasst" : "Erfasst"));
    else if (z.offen) teile.push(tt(status ? "offen" : "Offen"));
  }
  if (!status && z.feiertag) teile.push(tt("Feiertag"));
  if (z.wochenende && !status && !z.erfasst) teile.push(tt("Wochenende"));
  return teile.filter(Boolean).join(" · ");
}

/**
 * Bureau : la grille personnes × jours, aérée (cases de 42 px), aujourd'hui en colonne à peine teintée, week-ends en
 * muted, états en pastilles douces ; les NOMS vivent dans une colonne À CÔTÉ du cadre qui défile (pas de position
 * collante, interdite par la maison : styles.test ②) — chaque rangée garde son nom pour le lecteur d'écran (tb-tk-sr).
 * Téléphone : une vraie vue, une carte par personne avec ses chiffres et son mois en sept colonnes.
 */
function KalenderDesign({ zeilen, tage, laden, onTagOeffnen, onMonatWaehlen }) {
  const wt = (d) => tt(DAYS_S[wochentag(d)] || "");
  const versatz = tage.length ? Math.max(0, wochentag(tage[0])) : 0;
  const jahr = jahrMonate(zeilen, tage);
  return (
    <section className="tb-teamkal tb-tk" aria-label={tt("Teamkalender")} data-anker="tagesbericht.teamkalender">
      {laden ? <p className="tb-tk-leer">{tt("Tagesberichte werden geladen …")}</p> : null}
      {!laden && !zeilen.length ? <p className="tb-tk-leer">{tt("Keine Personen mit Tagesbericht in diesem Zeitraum.")}</p> : null}
      {zeilen.length > 0 ? (
        <>
          <div className="tb-tk-karte">
            <div className="tb-tk-namen" aria-hidden="true">
              <span className="tb-tk-namenkopf">{tt("Person")}</span>
              {zeilen.map(({ p, name }) => (
                <span key={p.profil_id} className="tb-tk-name" data-profil-name={p.profil_id}>
                  <span className={`tb-monogramm tb-tk-mono ${farbKlasse(p)}`.trim()}>{monogramm(name)}</span>
                  <span className="tb-person-name">{name}</span>
                </span>
              ))}
            </div>
            <div className="tb-tk-scroll" role="region" aria-label={tt("Teamkalender")} tabIndex={0}>
              <div className="tb-teamkal-zeile tb-monat-kopf tb-tk-kopf" role="row">
                <span className="tb-tk-sr" role="columnheader">{tt("Person")}</span>
                {tage.map((d) => {
                  const z = (zeilen[0].zellen.find((x) => x.datum === d)) || {};
                  return (
                    <span key={d} className={"tb-teamkal-zelle tb-monat-kopf tb-tk-tag" + (z.wochenende ? " tb-monat-tag--we" : "") + (z.heute ? " tb-monat-tag--heute" : "")}
                      role="columnheader" data-datum={d} aria-label={datumText(d)}>
                      <span className="tb-tk-wt" aria-hidden="true">{wt(d)}</span><span className="tb-tk-nr" aria-hidden="true">{Number(d.slice(8, 10))}</span>
                    </span>
                  );
                })}
              </div>
              {zeilen.map(({ p, name, zellen }) => (
                <div key={p.profil_id} className="tb-teamkal-zeile tb-tk-zeile" role="row" data-profil={p.profil_id}>
                  <span className="tb-tk-sr" role="rowheader">{name}</span>
                  {zellen.map((z) => (
                    <button key={z.datum} type="button" className={zellKlassen(z) + " tb-tk-zelle"} data-datum={z.datum}
                      data-marke={zellMarke(z) || undefined} aria-label={zellText(name, z)} title={zellText(name, z)}
                      onClick={() => onTagOeffnen(p.profil_id, z.datum)}>
                      <TagMarke art={zellMarke(z)} />
                      {z.tag && z.tag.nachgetragen ? <span className="tb-nachgetragen" aria-hidden="true">·</span> : null}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
          {jahr ? <JahrMonate monate={jahr} onMonatWaehlen={onMonatWaehlen} /> : <ul className="tb-tk-liste" aria-label={tt("Teamkalender")}>
            {zeilen.map(({ p, name, zellen }) => {
              const n = (f) => zellen.filter(f).length;
              const erfasst = n((z) => z.erfasst), offen = n((z) => z.offen && !z.erfasst);
              return (
                <li key={p.profil_id} className="tb-tk-person" data-profil-liste={p.profil_id}>
                  <div className="tb-tk-person-kopf">
                    <span className={`tb-monogramm tb-tk-mono ${farbKlasse(p)}`.trim()} aria-hidden="true">{monogramm(name)}</span>
                    <span className="tb-person-name">{name}</span>
                    <span className="tb-tk-zahlen">{erfasst} {tt("erfasst")}{offen ? <> · <span className="tb-tk-offen">{offen} {tt("offen")}</span></> : null}</span>
                  </div>
                  <div className="tb-tk-mini" role="group" aria-label={name}>
                    {DAYS_S.map((w) => <span key={w} className="tb-tk-mini-wt" aria-hidden="true">{tt(w)}</span>)}
                    {Array.from({ length: versatz }, (_, i) => <span key={"v" + i} className="tb-tk-mini-leer" aria-hidden="true" />)}
                    {zellen.map((z) => (
                      <button key={z.datum} type="button" className={zellKlassen(z) + " tb-tk-minitag"} data-datum={z.datum}
                        data-marke={zellMarke(z) || undefined} aria-label={zellText(name, z)} title={zellText(name, z)}
                        onClick={() => onTagOeffnen(p.profil_id, z.datum)}>
                        <span aria-hidden="true">{Number(z.datum.slice(8, 10))}</span>
                        <TagMarke art={zellMarke(z)} />
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>}
          <MarkenLegende className="tb-tk-legende" />
        </>
      ) : null}
    </section>
  );
}

// ---- M3 train10 (clé design seule) : Kalender › Jahr en vue resserrée sous 1025 px ------------------------------------
/** Une année (plus de deux mois) : les 365 jours de chaque personne faisaient des milliers de px au téléphone. Sous 1025 px
 *  (là où la liste de cartes remplace la grille), l'année se lit en douze mini-cartes de mois pour toute l'équipe : le nom
 *  du mois, la quote teintée (≥ 90 vert, 70 à 89 ambre, < 70 rouge doux), une jauge fine (par pas de 5 %, posée par la
 *  feuille : aucun style en ligne) et « n erfasst · m offen ». Un
 *  tap ouvre le mois (période Monat). Les chiffres viennent des cases déjà calculées (sollTage, tagErfasst) : rien de neuf. */
function jahrMonate(zeilen, tage) {
  const keys = [...new Set(tage.map((d) => d.slice(0, 7)))];
  if (keys.length <= 2) return null;
  return keys.map((mk) => {
    let soll = 0, erfasst = 0, offen = 0, heute = false;
    for (const { zellen } of zeilen) for (const z of zellen) {
      if (z.datum.slice(0, 7) !== mk) continue;
      if (z.soll) soll += 1;
      if (z.soll && z.erfasst) erfasst += 1;
      if (z.offen) offen += 1;
      if (z.heute) heute = true;
    }
    const quote = soll ? erfasst / soll : null;
    const stufe = quote === null ? "leer" : quote >= 0.9 ? "ok" : quote >= 0.7 ? "warn" : "gefahr";
    return { mk, jahr: +mk.slice(0, 4), monat: +mk.slice(5, 7), soll, erfasst, offen, quote, stufe, heute };
  });
}

const prozent = (q) => (q === null ? "—" : Math.round(Math.min(1, q) * 100) + " %");

function JahrMonate({ monate, onMonatWaehlen }) {
  return (
    <ul className="tb-tk-jahr" aria-label={tt("Monate")}>
      {monate.map((m) => {
        const name = tt(MONATE[m.monat - 1] || "");
        const zahlen = m.soll ? `${m.erfasst} ${tt("erfasst")}` + (m.offen ? ` · ${m.offen} ${tt("offen")}` : "") : tt("kein Soll");
        return (
          <li key={m.mk}>
            <button type="button" className="tb-tk-monat" data-monat={m.mk} data-stufe={m.stufe} data-heute={m.heute ? "ja" : undefined}
              aria-label={[name + " " + m.jahr, prozent(m.quote), zahlen].join(" · ")} onClick={() => onMonatWaehlen(m.jahr, m.monat)}>
              <span className="tb-tk-monat-kopf" aria-hidden="true">
                <span className="tb-tk-monat-name">{name}</span>
                <span className="tb-tk-monat-quote">{prozent(m.quote)}</span>
              </span>
              <span className="tb-tk-monat-jauge" aria-hidden="true"><span data-fuell={m.quote === null ? 0 : Math.round(Math.min(1, m.quote) * 20) * 5} /></span>
              <span className="tb-tk-monat-zahlen" aria-hidden="true">{zahlen}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
