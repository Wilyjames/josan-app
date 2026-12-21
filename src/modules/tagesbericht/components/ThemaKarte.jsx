// ============================================================
//  TAGESBERICHT · ThemaKarte — une tâche du jour (lot A4, 24.11.2026, SUIVI 1065n).
//
//  Le numéro et le titre de la tâche, puis les trois champs du classeur (FELDER de konstanten.js :
//  erledigt, geplant, zielbezug), chacun avec son label LIÉ, son hinweis et un compteur jusqu'à
//  TEXT_MAX (le serveur refuse au-delà). En lecture (nurLesen, la GF), aucun champ éditable :
//  le texte seul, ou un tiret.
//
//  Props : { thema:{id,titel}, nr, eintrag:{erledigt,geplant,zielbezug}|null, onAendern(feldKey, text),
//            nurLesen, fehler:{[feldKey]:text}|null, idPraefix,
//            rest:{[feldKey]:text}|null, onRest(feldKey, uebernehmen:bool),
//            (F1, facultatives) zu, onZu(zu), onFokus(dedans), zweiSpalten, zusatz?:node }
//  `zusatz` (B · Dialog, sous la clé tagesbericht:dialog) : le fil et les gestes de la tâche, sous les champs ;
//  (E2, 25.11.2026) : « Bezug zu Ziel » et « Hindernis » SOUS la clé tagesbericht:ziele ;
//  absent (clés AUS) : la carte de la Stufe A au bit près.
//  `rest` : une saisie NON enregistrée (après un 40001 relu, ou un brouillon local plus vieux que le
//  serveur). Elle n'est jamais appliquée seule : on la montre sous son champ, avec « Übernehmen ».
//
//  A11 (24.11.2026, ordre du propriétaire : écrire confortablement, paragraphes, souligner, feutres) :
//  chaque champ est un SchreibFeld (grande zone, barre de mise en forme, « Groß schreiben ») ; la
//  valeur reste du TEXTE (syntaxe de textFormat.js). En lecture et sous « Deine nicht gespeicherte
//  Eingabe », le texte est rendu par TextAnzeige (formaté, jamais de HTML).
//
//  A+2 (fiche TB.2 FICHE 2, Art. 17 — sous la clé tagesbericht:datenschutz, passée par TagEditor) : en lecture,
//  `onSchwaerzen(feldKey)` facultatif pose un bouton « Schwärzen » sous chaque champ NON VIDE ; `geschwaerzt`
//  ({[feldKey]: true}) rend un champ vidé à l'instant « — geschwärzt — ». Les deux absents : le rendu d'hier.
//
//  F1 (fiche TB.2 FICHE 3, clé tagesbericht:schnell, passée par TagEditor) — trois props facultatives ; absentes,
//  le rendu d'hier, mêmes octets :
//   · `onZu(zu:bool)` (+ `zu`) : au téléphone, le titre devient un bouton (tb-thema-umschalter, aria-expanded) ;
//     repliée (`zu`), la carte n'est plus qu'une ligne « {nr} · {titre} · {aperçu Erledigt | „noch leer“} »
//     (tb-thema--zu, tb-thema-vorschau) — un tap déplie. Les champs ne rétrécissent jamais (ordre A11) : on REPLIE.
//   · `onFokus(dedans:bool)` : la carte dit quand un de ses champs a le focus (TagEditor ne la replie pas alors) ;
//   · `zweiSpalten` : une saisie non enregistrée (après 40001) se montre en deux colonnes « Auf dem Server » |
//     « Deine Eingabe (dieses Gerät) », « Meine übernehmen » / « Server behalten ». Aucune fusion.
//
//  F2 (Vorschlag, sous la clé tagesbericht:vorschlag, passée par TagEditor) : `herkunft` ({[feldKey]: wert}) pose la
//  pastille « aus Vorschlag » à côté du label d'un champ NON VIDE repris d'un Vorschlag (saisie seulement ; jamais en
//  lecture : la leitung ne voit pas la marque). Absent : le rendu d'hier.
//  F4 (clé tagesbericht:diktat, passée par TagEditor) : `feldZusatz(feldKey, wert)` facultatif, en écriture
//  seulement, pose ce qu'il rend juste sous le champ (le micro de la dictée sur l'appareil). Absent : le rendu d'hier.
//  F4b (clé tagesbericht:diktat_online) : `feldZusatz` reçoit en 3e argument l'id du champ (le texte dicté va au curseur).
//  Kompakt (clé tagesbericht:kompakt, passée par TagEditor) : `felder` (liste de clés de FELDER) facultatif — seuls ces
//  champs sont montrés, dans l'ordre de FELDER (« erledigt », et un Geplant / Zielbezug déjà écrit). Absent : les trois.
//  D5 (clé tagesbericht:fristen, passée par TagEditor) : `frist` (un nœud : « Frist: Mo 10.12. » et « Erledigt »), posé
//  dans l'en-tête de la carte dépliée, sous le titre. Absent : le rendu d'hier.
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { FELDER, TEXT_MAX } from "../konstanten.js";
import { tagesberichtDesignAn } from "../schalter.js";
import { reinText, istLeer } from "../textFormat.js";
import SchreibFeld from "./SchreibFeld.jsx";
import SchriftWahl from "./SchriftWahl.jsx";   // M9 schrift2 (clé design) : « Schrift » et « Größe » dans chaque Kasten
import TextAnzeige from "./TextAnzeige.jsx";

/** F1 : l'aperçu d'une tâche repliée — la 1re ligne de son Erledigt, en texte nu, sans préfixe de liste.
 *  FIX9 (M3-4 n°2) : sans Erledigt, « Geplant: … » puis « Zielbezug: … » — la barre compte la tâche dès l'un des trois. */
const VORSCHAU_MAX = 60;
// DSGVO2 (28.11.2026, ordre permanent de la propriétaire : le champ a été retiré) : sous Kompakt (`felder` passé — la
//  carte de la prod, clé tagesbericht:kompakt AN), le 3e champ de FELDER n'est plus montré — ni libellé, ni texte déjà
//  écrit, ni aperçu de la carte repliée. Affichage seulement : la valeur reste dans `eintrag`, l'éditeur la renvoie
//  telle quelle, la colonne et ses textes restent en base, l'Auskunft (MeineDaten, fichier Art. 20) les rend.
//  Kompakt AUS (sans `felder`) : le rendu d'hier, à l'octet.
const OHNE_ALT = Object.freeze(FELDER.filter((f) => f.key !== "zielbezug"));
function vorschauVon(text) {
  const t = text == null ? "" : String(text);
  if (istLeer(t)) return "";
  const z = reinText(t).split("\n").map((x) => x.replace(/^\s*(?:-|\d{1,4}\.|\[[ xX]?\])\s*/, "").trim()).find(Boolean) || "";
  return z.length > VORSCHAU_MAX ? z.slice(0, VORSCHAU_MAX - 1).trimEnd() + "…" : z;
}

// Design TB.2 n° 9 (clé tagesbericht:design) : on écrit « Aufgabe », pas « Thema » (libellé visible seulement ;
//  la clé de données `f.key` et FELDER ne changent pas). AUS : le hinweis d'hier.
const feldHinweis = (f) => String(f.hinweis).replace(/\bThema\b/g, "Aufgabe").replace(/\bThemen\b/g, "Aufgaben");

/** F1 : un champ de saisie (le focus d'un bouton ne compte pas : on doit pouvoir replier d'un tap). */
const istFeld = (n) => !!n && /^(TEXTAREA|INPUT)$/i.test(String(n.tagName || ""));

/** Une saisie non enregistrée, montrée sous son champ : la reprendre d'un geste, ou l'écarter.
 *  F1 : avec `server` (la valeur du serveur, "" si vide), la forme en deux colonnes ; sans, le rendu d'hier. */
export function EingabeRest({ ziel, wert, onRest, formatiert = false, server }) {
  if (server !== undefined) {
    const zeigen = (t) => (formatiert ? <TextAnzeige text={t} /> : <span>{t === "" || t == null ? "—" : t}</span>);
    return (
      <div className="tb-konflikt-zwei" data-anker={"tagesbericht.rest." + ziel}>
        <div className="tb-konflikt-spalte">
          <span className="tb-feld-label">{tt("Auf dem Server")}</span>
          {zeigen(server)}
        </div>
        <div className="tb-konflikt-spalte">
          <span className="tb-feld-label">{tt("Deine Eingabe (dieses Gerät)")}</span>
          {zeigen(wert)}
        </div>
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf tb-knopf-prim" onClick={() => onRest && onRest(true)}>{tt("Meine übernehmen")}</button>
          <button type="button" className="tb-knopf" onClick={() => onRest && onRest(false)}>{tt("Server behalten")}</button>
        </div>
      </div>
    );
  }
  return (
    <div className="tb-hinweis" data-anker={"tagesbericht.rest." + ziel}>
      <span>{tt("Deine nicht gespeicherte Eingabe")}:</span>{" "}
      {formatiert ? <TextAnzeige text={wert} /> : <span>{wert}</span>}{" "}
      <button type="button" className="tb-knopf" onClick={() => onRest && onRest(true)}>{tt("Übernehmen")}</button>{" "}
      <button type="button" className="tb-knopf" onClick={() => onRest && onRest(false)}>{tt("Verwerfen")}</button>
    </div>
  );
}

export default function ThemaKarte({ thema, nr, eintrag = null, onAendern, nurLesen = false, fehler = null, idPraefix = "", rest = null, onRest,
  onSchwaerzen, geschwaerzt = null, zu = false, onZu, onFokus, zweiSpalten = false, zusatz = null, herkunft = null, feldZusatz, felder, frist = null }) {
  const eigen = useId();
  const design = tagesberichtDesignAn();
  // Sans tâche ni numéro (props absentes), l'id retombe sur le préfixe ou useId seul : jamais « -undefined ».
  const teil = (thema && thema.id) || nr;
  const basis = (idPraefix || "tb-thema-" + eigen) + (teil == null || teil === "" ? "" : "-" + String(teil));
  const themaId = thema && thema.id != null ? String(thema.id) : "";
  const titelId = basis + "-titel";
  const werte = eintrag || {};
  const klappbar = typeof onZu === "function";       // F1 : au téléphone seulement (TagEditor)
  const zugeklappt = klappbar && !!zu;
  const fokus = typeof onFokus === "function"
    ? {
      onFocus: (e) => { if (istFeld(e && e.target)) onFokus(true); },
      onBlur: (e) => { const n = e && e.relatedTarget, c = e && e.currentTarget; if (!(istFeld(n) && c && typeof c.contains === "function" && c.contains(n))) onFokus(false); },
    }
    : {};

  if (zugeklappt) {
    const geplant = vorschauVon(werte.geplant), ziel = Array.isArray(felder) ? "" : vorschauVon(werte.zielbezug);
    const vorschau = vorschauVon(werte.erledigt) || (geplant ? tt("Geplant:") + " " + geplant : "") || (ziel ? tt("Zielbezug:") + " " + ziel : "");
    return (
      <article className="tb-thema tb-thema--zu" aria-labelledby={titelId} {...fokus}>
        <header className="tb-thema-kopf">
          <span className="tb-thema-nr" aria-hidden="true">{nr}</span>
          <h4 id={titelId}>
            <button type="button" className="tb-thema-umschalter" aria-expanded="false" onClick={() => onZu(false)}>
              {thema && thema.titel}
              <span className="tb-thema-vorschau">{design ? null : " · "}{vorschau || "„" + tt("noch leer") + "“"}</span>
              {/* M8 design3, 2e passe (audit n° 8) : le mot de la planche Main, visible ; l'état est dit par aria-expanded */}
              {design ? <span className="tb-thema-auf" aria-hidden="true">{tt("Aufklappen")}</span> : null}
            </button>
          </h4>
        </header>
      </article>
    );
  }

  // Design TB.2 · ETAT (a), Lesen (clé tagesbericht:design) : en lecture, une Aufgabe dont les trois champs sont vides
  //  (et rien de noirci, aucun fil sous elle) se replie en une ligne « {nr} · {titre} · „noch leer“ » — rien à déplier,
  //  aucun libellé vide. AUS : les trois champs d'hier, chacun « — ».
  const sichtbar = Array.isArray(felder) ? OHNE_ALT : FELDER;
  if (design && nurLesen && zusatz == null && sichtbar.every((f) => istLeer(werte[f.key] == null ? "" : String(werte[f.key])))
    && !(geschwaerzt && sichtbar.some((f) => geschwaerzt[f.key]))) {
    return (
      <article className="tb-thema tb-thema--zu" aria-labelledby={titelId} data-leer="ja">
        <header className="tb-thema-kopf">
          <span className="tb-thema-nr" aria-hidden="true">{nr}</span>
          <h4 id={titelId}>{thema && thema.titel}<span className="tb-thema-vorschau">{" · "}{"„" + tt("noch leer") + "“"}</span></h4>
        </header>
      </article>
    );
  }

  return (
    <article className="tb-thema" aria-labelledby={titelId} {...fokus}>
      <header className="tb-thema-kopf">
        <span className="tb-thema-nr" aria-hidden="true">{nr}</span>
        {klappbar ? (
          <h4 id={titelId}>
            <button type="button" className="tb-thema-umschalter" aria-expanded="true" onClick={() => onZu(true)}>{thema && thema.titel}</button>
          </h4>
        ) : <h4 id={titelId}>{thema && thema.titel}</h4>}
        {frist != null ? frist : null}
      </header>
      {(Array.isArray(felder) ? OHNE_ALT.filter((f) => felder.includes(f.key)) : FELDER).map((f, feldNr) => {
        const feldId = basis + "-" + f.key;
        const hinweisId = feldId + "-hinweis";
        const zaehlerId = feldId + "-zaehler";
        const fehlerId = feldId + "-fehler";
        const wert = werte[f.key] == null ? "" : String(werte[f.key]);
        const meldung = fehler && fehler[f.key];
        if (nurLesen) {
          const weg = !!(geschwaerzt && geschwaerzt[f.key]) && wert === "";
          return (
            <div key={f.key} className="tb-feld">
              <span className="tb-feld-label" id={feldId + "-label"}>{tt(f.label)}</span>
              {weg
                ? <span className="tb-geschwaerzt" role="group" aria-labelledby={feldId + "-label"}>{tt("— geschwärzt —")}</span>
                : <TextAnzeige text={wert} role="group" aria-labelledby={feldId + "-label"} />}
              {typeof onSchwaerzen === "function" && wert !== "" ? (
                <button type="button" className="tb-schwaerzen" data-anker={"tagesbericht.schwaerzen." + f.key}
                  aria-label={tt("Schwärzen") + ": " + tt(f.label)} onClick={() => onSchwaerzen(f.key)}>
                  {tt("Schwärzen")}
                </button>
              ) : null}
            </div>
          );
        }
        return (
          <div key={f.key} className="tb-feld">
            <label className="tb-feld-label" htmlFor={feldId}>{tt(f.label)}</label>
            {herkunft && herkunft[f.key] && wert.trim() !== "" ? (
              <span className="tb-herkunft" data-anker={"tagesbericht.herkunft." + f.key}
                title={herkunft[f.key] === "vorschlag_bearbeitet" ? tt("aus Vorschlag, bearbeitet") : undefined}>
                {tt("aus Vorschlag")}
              </span>
            ) : null}
            <span id={hinweisId} className="tb-hinweis">{tt(design ? feldHinweis(f) : f.hinweis)}</span>
            <SchreibFeld
              id={feldId}
              titel={tt(f.label)}
              max={TEXT_MAX}
              value={wert}
              zaehlerId={zaehlerId}
              aria-invalid={meldung ? "true" : undefined}
              aria-describedby={[hinweisId, zaehlerId, meldung ? fehlerId : ""].filter(Boolean).join(" ")}
              onChange={(text) => { if (typeof onAendern === "function") onAendern(f.key, text); }}
              {...(design && feldNr === 0 ? { werkzeugEnde: <SchriftWahl kompakt /> } : {})}
            />
            {typeof feldZusatz === "function" ? feldZusatz(f.key, wert, feldId) : null}
            {meldung ? <span id={fehlerId} className="tb-fehler" role="alert">{meldung}</span> : null}
            {rest && rest[f.key] != null ? (
              <EingabeRest ziel={themaId + ":" + f.key} wert={rest[f.key]} formatiert
                {...(zweiSpalten ? { server: wert } : {})}
                onRest={(nehmen) => { if (typeof onRest === "function") onRest(f.key, nehmen); }} />
            ) : null}
          </div>
        );
      })}
      {zusatz != null ? zusatz : null}
    </article>
  );
}
