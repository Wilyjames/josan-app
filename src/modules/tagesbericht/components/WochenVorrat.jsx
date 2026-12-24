// ============================================================
//  TAGESBERICHT · C1-c — LE BLOC « WOCHENVORRAT » de l'onglet KW (clé tagesbericht:vorrat, concept v7 §4 « C »).
//  Monté par MeinTagesbericht SEULEMENT quand tagesberichtVorratAn() est vrai et hors lecture (nurLesen) : clé AUS,
//  ce fichier n'est jamais rendu et « Mein Tagesbericht » est celui d'hier.
//
//  CE QU'IL MONTRE : la réserve de la KW EN COURS (vorrat.js, pur) — par fonction portée cette KW (titulaire, puis
//  « Vertretung » avec ses jours), par tâche fixe (ou « Ohne feste Aufgabe »), les faits de la file des décisions :
//  texte de la règle, nombre, objets, Frist, « nicht gemessen », « Aufgabe läuft ». Pied : « Quelle: Entscheidungen ».
//  CE QU'IL FAIT, et seulement sur un clic :
//   · « In Geplant übernehmen » : rend une LIGNE de texte à l'appelant (onInGeplant), qui ouvre le jour choisi ; la
//     ligne s'ajoute au champ Geplant de la tâche dans TagEditor et part par l'enregistrement normal du jour (version,
//     40001). Erledigt n'est JAMAIS touché. Un jour futur n'est pas proposé (le serveur n'y accepte aucun texte).
//   · « Als Aufgabe » : le chemin EXISTANT de la maison — uebernahmeAufgabe(fait, profil) (lib/entscheidungen.js :
//     refTabelle « entscheidungen », refId = clientRequestId = id du fait → jamais deux tâches) puis
//     todoSpeichern de useKoordination (koordination/hooks.js), comme l'Entscheidungsfeld. Absent si une tâche existe.
//  JAMAIS : une cloche, une pastille, un push, un envoi tout seul, un écran ouvert d'autorité. Aucune donnée de paie.
//  Textes allemands par tt(), texte brut (React échappe), choix du jour par JosanWahl (jamais de <select>), classes
//  tb-vorrat* (src/styles/tagesbericht.js §19), cibles de 44 px.
//  La file : `welt` = le menueWelt de la coque (docs/tagesbericht/C-APP-PATCH.md) lu pour le PROFIL PRINCIPAL
//  (`drole`) ; sans lui, en démo, le petit monde de vorratDemo.js ; sinon « Vorrat nicht gemessen ».
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react"; import { zustandAbonnieren, zustandVersion } from "../../zwillingZustand/zustand.js";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { entscheidungenFuer, uebernahmeAufgabe } from "../../../lib/entscheidungen.js";
import { useKoordination } from "../../koordination/hooks.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import { useVorrat } from "../hooks.js";
import { demoAktiv } from "../repository.js";
import { wochenvorrat as vorratGestern, geplantZeile, uebernahmeTage } from "../vorrat.js"; import { einmalVorratZu } from "../../../lib/zwilling/signalEinmal.js"; import { schalterAn as einmalKarteAn } from "../../../lib/schalterKarte.js"; const wochenvorrat = einmalVorratZu(vorratGestern, einmalKarteAn);   // lot T3-bis (M40-T3B, 04.12) : sous netz:signal_einmal_kanaele_1204, un fait déjà repris dans la TodoEcke (id commun, objet identifiant seulement : décision M10 n° 76) dit « Aufgabe läuft » au lieu d'offrir une seconde tâche ; AUS = la réserve d'hier, même objet — même ligne, aucune ligne décalée
import { themenAmTag } from "../logic.js"; import { VORN, vorn } from "../vorratKurz1224.js";
import { demoVorratWelt, DEMO_VORRAT_PROFIL } from "../vorratDemo.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";

const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagKurz = (d) => WOCHENTAG[new Date(d + "T12:00:00Z").getUTCDay()] || d;
const deDatum = (d) => (/^\d{4}-\d{2}-\d{2}/.test(String(d || "")) ? `${d.slice(8, 10)}.${d.slice(5, 7)}.` : "");
const SCHWERE = { rot: "rot", orange: "orange", info: "info" };
const sicher = (f, ersatz) => { try { const v = f(); return v == null ? ersatz : v; } catch { return ersatz; } };

/** Une ligne de la réserve (un fait). */
/** Audit lot B (28.11) : la tâche est-elle une tâche de CE jour (la règle du TagEditor, themenAmTag) ? Sinon la ligne
 *  n'y entrerait pas : le TagEditor l'ignore (themaIds) — une tâche close, renommée ou pas encore ouverte ce jour-là. */
const themaAmTag = (bericht, datum, themaId) => sicher(() => themenAmTag(bericht, datum)
  .some((b) => ((b && b.themen) || []).some((t) => t && t.id === themaId)), false);

function Fall({ fall, funktion, thema, kw, heute, bericht, uebernommen, busy, angelegt, meldung, onInGeplant, onAufgabe }) {
  const tage = uebernahmeTage(funktion, heute).filter((d) => !thema || themaAmTag(bericht, d, thema));
  const [tag, setTag] = useState(() => (tage.includes(heute) ? heute : tage.at(-1) || ""));
  const zeile = geplantZeile(fall, kw);
  const meta = [
    fall.anzahl > 1 ? `${fall.anzahl} ${tt("offen")}` : "",
    (fall.objekte || []).slice(0, 3).join(", "),
    fall.frist && deDatum(fall.frist) ? `${tt("Frist")} ${deDatum(fall.frist)}` : "",
  ].filter(Boolean).join(" · ");
  const aufgabe = fall.aufgabe || (angelegt ? { status: null } : null);
  return (
    <li className={`tb-vorrat-fall tb-vorrat-fall--${SCHWERE[fall.schwere] || "info"}`} data-fall={fall.id}>
      <span className="tb-vorrat-text">{tt(fall.text)}</span>
      {meta ? <span className="tb-vorrat-meta">{meta}</span> : null}
      {fall.nichtGemessen ? <span className="tb-vorrat-meta">{tt("Quelle stumm — nicht gemessen")}</span> : null}
      {aufgabe ? <span className="tb-vorrat-aufgabe">{tt("Aufgabe läuft")}{aufgabe.status ? ` · ${tt(aufgabe.status)}` : ""}</span> : null}
      {uebernommen ? <span className="tb-vorrat-meta">{`${tt("In Geplant übernommen am")} ${tagKurz(uebernommen)}`}</span> : null}
      {fall.nichtGemessen ? null : (
        <div className="tb-vorrat-aktion">
          {thema && zeile && tage.length > 1 ? (
            <JosanWahl className="tb-feld-text" name={`vorrat-tag-${fall.id}`} aria-label={tt("Tag wählen")} value={tag}
              onChange={(e) => setTag(e.target.value)}>
              {tage.map((d) => <option key={d} value={d}>{`${tagKurz(d)} ${deDatum(d)}`}</option>)}
            </JosanWahl>
          ) : null}
          {thema && zeile && tage.length ? (
            <button type="button" className="tb-knopf" data-geste="geplant" onClick={() => onInGeplant({ datum: tag || tage.at(-1), thema_id: thema, zeile, id: fall.id })}>
              {tt("In Geplant übernehmen")}
            </button>
          ) : null}
          {aufgabe ? null : (
            <button type="button" className="tb-knopf" data-geste="aufgabe" disabled={!!busy} aria-busy={busy ? "true" : undefined}
              title={busy ? tt("Wird gespeichert …") : undefined} onClick={() => onAufgabe(fall.id)}>
              {tt("Als Aufgabe")}
            </button>
          )}
        </div>
      )}
      {meldung ? <p className="tb-vorrat-meldung" role="status">{meldung}</p> : null}
    </li>
  );
}

/**
 * @param {{ bericht, heute:string, datum:string, welt?:object, drole?:string, planMontag?:string|null,
 *           onInGeplant?:(x:{datum, thema_id, zeile, id})=>void }} props
 */
export default function WochenVorrat({ bericht = null, heute: heuteProp, datum: datumProp, welt = null, drole = "", planMontag = null, onInGeplant }) {
  // S38 (audit-schirm-rendu) : sans `heute` ni `datum`, le jour de Berlin — jamais une date invalide
  const istTag = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || ""));
  const heute = istTag(heuteProp) ? heuteProp : heuteIso();
  const datum = istTag(datumProp) ? datumProp : heute;
  const { vorrat, laedt, fehler } = useVorrat({ an: true });
  const ko = useKoordination({ drole, akteur: drole });
  const demo = !welt && sicher(() => demoAktiv(), false);
  const profil = demo ? DEMO_VORRAT_PROFIL : drole;
  const quelle = welt || (demo ? demoVorratWelt(heute) : null);
  const stand = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);   // la file du serveur change sans que le monde change
  const file = useMemo(() => (quelle && profil ? sicher(() => entscheidungenFuer(profil, quelle), null) : null), [quelle, profil, stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  const faktIndex = useMemo(() => new Map((file || []).map((e) => [e.id, e])), [file]);
  const todos = ko && ko.gelesen ? ko.todos : null;
  const r = useMemo(() => wochenvorrat({ vorrat, bericht, file, todos, heute, datum, planMontag }), [vorrat, bericht, file, todos, heute, datum, planMontag]);
  const [uebernommen, setUebernommen] = useState(() => new Map());   // état du client, tant que l'onglet est ouvert
  const [angelegt, setAngelegt] = useState(() => new Set());
  const [alle, setAlle] = useState(() => new Set());   // die Listen, die der Leser ganz geöffnet hat
  const umlegen = (k) => setAlle((m) => { const n = new Set(m); if (!n.delete(k)) n.add(k); return n; });
  const [busy, setBusy] = useState(null);
  const [meldungen, setMeldungen] = useState(() => new Map());
  const melden = (id, text) => setMeldungen((m) => new Map(m).set(id, text));

  const inGeplant = (x) => {
    setUebernommen((m) => new Map(m).set(x.id, x.datum));
    if (typeof onInGeplant === "function") onInGeplant(x);
  };
  const aufgabe = async (id) => {
    if (busy) return;
    const e = faktIndex.get(id);
    const entwurf = e ? uebernahmeAufgabe(e, drole || profil) : null;
    if (!entwurf) { melden(id, tt("Dieser Fakt trägt keine gültige Kennung — es wurde keine Aufgabe erstellt.")); return; }
    if (!ko || typeof ko.todoSpeichern !== "function") { melden(id, tt("Die Aufgaben-Tür ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben.")); return; }
    setBusy(id);
    try {
      await ko.todoSpeichern(entwurf);
      setAngelegt((s) => new Set(s).add(id));
      melden(id, tt("Aufgabe angelegt."));
    } catch (err) {
      melden(id, `${tt("Die Aufgabe wurde nicht gespeichert.")} ${err ? fehlerKlartext(err) : ""}`.trim());   // N1 (13.12) : jamais le texte technique brut
    } finally { setBusy(null); }
  };

  const kwText = r.kw ? `KW ${r.kw.kw}` : "";
  let inhalt;
  if (r.zustand === "andereKw") inhalt = <p className="tb-vorrat-meldung">{tt("Vorrat nur für die laufende KW.")}</p>;
  else if (r.zustand === "planWoche") inhalt = <p className="tb-vorrat-meldung">{`${tt("Vorrat nur für die laufende KW — Wochenplan auf")} ${kwText} ${tt("öffnen")}.`}</p>;
  else if (fehler) inhalt = <p className="tb-vorrat-meldung" role="alert">{fehler.fehler || tt("Wochenvorrat konnte nicht geladen werden.")}</p>;
  else if (laedt) inhalt = <p className="tb-vorrat-meldung" role="status">{tt("Wochenvorrat wird geladen …")}</p>;
  else if (r.zustand === "ohneDaten") inhalt = <p className="tb-vorrat-meldung">{tt("Vorrat nicht gemessen.")}</p>;
  else if (r.zustand === "leer") inhalt = <p className="tb-vorrat-meldung">{tt("Keine offenen Punkte für deine Funktionen in dieser KW.")}</p>;
  else {
    inhalt = <>
      {r.stumm ? <p className="tb-vorrat-meldung">{tt("Vorrat nicht gemessen — die Quellen haben nicht geantwortet.")}</p> : null}
      {r.funktionen.map((f) => (
        <div key={f.funktion_id} className={f.art === "vertretung" ? "tb-vorrat-funktion tb-vorrat-funktion--vertretung" : "tb-vorrat-funktion"} data-funktion={f.funktion_id}>
          <h4>{f.name}{f.art === "vertretung" ? ` · ${tt("Vertretung am")} ${f.tage.map(tagKurz).join(", ")}` : ""}</h4>
          {f.themen.map((t) => (
            <div key={t.thema_id || "ohne"} className="tb-vorrat-thema">
              <p className="tb-vorrat-thema-titel">{t.titel || tt("Ohne feste Aufgabe")}</p>
              <ul className="tb-vorrat-liste">
                {vorn(t.faelle, alle.has(`${f.funktion_id}|${t.thema_id}`)).map((x) => (
                  <Fall key={x.id} fall={x} funktion={f} thema={t.thema_id} kw={r.kw} heute={heute} bericht={bericht}
                    uebernommen={uebernommen.get(x.id)} busy={busy} angelegt={angelegt.has(x.id)} meldung={meldungen.get(x.id)}
                    onInGeplant={inGeplant} onAufgabe={aufgabe} />
                ))}
              </ul>
              {t.faelle.length > VORN ? <button type="button" className="tb-knopf" data-geste="alle" aria-expanded={alle.has(`${f.funktion_id}|${t.thema_id}`)} onClick={() => umlegen(`${f.funktion_id}|${t.thema_id}`)}>
                {alle.has(`${f.funktion_id}|${t.thema_id}`) ? tt("Weniger anzeigen") : `${tt("Alle anzeigen")} (${t.faelle.length})`}</button> : null}
            </div>
          ))}
        </div>
      ))}
    </>;
  }
  return (
    <section className="tb-vorrat" aria-label={tt("Wochenvorrat")} data-zustand={r.zustand}>
      <div className="tb-vorrat-kopf">
        <h3>{tt("Wochenvorrat")}</h3>
        <span className="tb-vorrat-unter">{[tt("Vorschläge aus dem Cockpit"), kwText].filter(Boolean).join(" · ")}</span>
      </div>
      {inhalt}
      <p className="tb-vorrat-quelle">{tt("Quelle: Entscheidungen")}</p>
    </section>
  );
}
