// ============================================================
//  « MEIN ZWILLING PREMIUM » (hotfix 05.12, propriétaire via M3 18:15Z ; clé client ui:mein_zwilling_premium_1205).
//  Le RENDU seul de « Mein digitaler Zwilling » sous la clé : mêmes données (la lecture serveur ne change pas), mêmes
//  gestes (les portes d'aujourd'hui, passées par MeinZwilling.jsx), rien d'autre lu ni écrit.
//   · en-tête sobre (pas de ModulKopf en héros) : titre, phrase, date du jour (celle du serveur, Berlin), chips des fonctions ;
//   · rien en cours (ni Schritt, ni Auftrag, ni Signal) : UNE carte calme (icône au trait du système), la Vertretung des
//     14 jours en une ligne, ou en liste compacte quand il y en a une ;
//   · du contenu : seuls les domaines non vides en carte (Schritte, Aufträge, Signale), pastille seulement si > 0 ; les
//     domaines vides repliés en UNE ligne discrète ; accent latéral seulement sur ce qui demande une action ;
//   · Vertretung : un bloc compact « Ich vertrete » / « Mich vertreten », une ligne par personne (nom affiché seul), jour, rang.
//  Sans fonction ce jour : la carte calme dit MZ_LEER (le même texte qu'hier). Sous AUS ce fichier n'est jamais rendu.
// ============================================================
import { tt } from "../../../i18n.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { MzZahl } from "../../zwillingRegler/premium/kachelKnopf1214.jsx";
import { ERLEDIGT_LABEL, weitergebenText } from "../ablauf.js"; import { lesbarAn, MZ_OFFEN_TITEL, MZ_OFFEN_SATZ } from "../../../lib/lesbarErledigt1215.js";
import StartIcon from "../../smart/components/StartIcon.jsx";
import { tagLang, viaText } from "../meinZwillingTag.js"; import { profileZeile } from "../../../lib/fixProfileAlle1217.js";   // C7 17.12 : fix:profile_alle_1217 (AUS : "")

export const MZP_RUHE_TITEL = "Heute liegt nichts bei dir";
export const MZP_RUHE_SATZ = "Keine offenen Schritte, Aufträge oder Signale für deine Funktionen.";
export const MZP_VERTRETUNG_LEER = "Vertretung: in den nächsten 14 Tagen nichts eingetragen.";

const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const liste = (v) => (Array.isArray(v) ? v : []);

// Valeurs par défaut (rendu sans props, p. ex. banc audit-schirm-rendu) : les textes d'hier, jamais « undefined ».
const TITEL_STD = "Mein digitaler Zwilling";
const SATZ_STD = "Was heute über deine Funktionen bei dir liegt.";
const LEER_STD = "Dir ist heute keine Funktion zugeordnet. Sobald du eine Funktion hältst oder vertrittst, stehen hier ihre Schritte. Deine übrigen Aufgaben zeigt die Lage unter „Bei dir“.";
const nichts = () => {};

const WURZEL = { className: "tb-modul tb-mz tb-mzp", "data-design": "ja", "data-anker": "mein-zwilling", "data-premium": "ja" };

function Kopf({ funktionen, heute, titel, satz }) {
  const tag = tagLang(heute);
  return (
    <header className="tb-mzp-kopf" data-anker="mein-zwilling.kopf">
      <h2>{tt(titel)}</h2>
      <p className="tb-mzp-satz">{tt(satz)}{profileZeile() || null}</p>
      {tag || (funktionen && funktionen.length) ? (
        <div className="tb-mzp-kopfzeile">
          {tag ? <time className="tb-mzp-datum" dateTime={String(heute).slice(0, 10)}>{tag}</time> : null}
          {funktionen && funktionen.length ? (
            <ul className="tb-mz-funktionen" aria-label={tt("Meine Funktionen heute")}>
              {funktionen.map((f) => (
                <li key={f.funktion_id} className={f.als === "vertretung" ? "tb-mz-funktion tb-mz-funktion--vertretung" : "tb-mz-funktion"} data-funktion={f.funktion_id}>
                  {f.name}{f.als === "vertretung" ? <span className="tb-mz-meta">· {tt("Vertretung")}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

function Karte({ titel, anzahl, anker, aktion, children }) {
  return (
    <section className={aktion ? "tb-mzp-karte tb-mzp-karte--aktion" : "tb-mzp-karte"} data-anker={anker} aria-label={tt(titel)}>
      <div className="tb-mzp-karte-kopf"><h3>{tt(titel)}</h3>{anzahl > 0 ? (hfTexteAn() ? <MzZahl anzahl={anzahl} anker={anker} /> : <span className="tb-mz-zahl">{anzahl}</span>) : null}</div>
      {children}
    </section>
  );
}

/** Le bloc compact de la Vertretung : une ligne par personne. Rend null quand les deux listes sont vides. */
function VertretungListe({ ichVertrete, michVertreten, heute }) {
  if (!ichVertrete.length && !michVertreten.length) return null;
  return (
    <div className="tb-mzp-vertretung">
      {ichVertrete.length ? (
        <div className="tb-mzp-gruppe">
          <h4>{tt("Ich vertrete")}</h4>
          <ul className="tb-mzp-zeilen">
            {ichVertrete.map((x) => (
              <li key={`${x.funktion_id}:${x.datum}`} className="tb-mzp-zeile" data-vertrete={x.funktion_id}>
                <span className="tb-mzp-name">{x.titular || x.funktion}</span>
                <span className="tb-mz-meta">{x.titular ? `${x.funktion} · ` : ""}{x.datum === heute ? tt("heute") : datumDe(x.datum)}{x.rang != null ? ` · ${tt("Rang")} ${x.rang}` : ""}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {michVertreten.length ? (
        <div className="tb-mzp-gruppe">
          <h4>{tt("Mich vertreten")}</h4>
          <ul className="tb-mzp-zeilen">
            {michVertreten.map((x) => (
              <li key={`${x.funktion_id}:${x.rang}:${x.name}`} className="tb-mzp-zeile" data-vertreter={x.funktion_id}>
                <span className="tb-mzp-name">{x.name}</span>
                <span className="tb-mz-meta">{x.funktion}{x.rang != null ? ` · ${tt("Rang")} ${x.rang}` : ""}{x.heute ? ` · ${tt("heute")}` : ""}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/** L'état « chargement » ou « échec » sous la clé (même texte qu'hier, en-tête sobre). */
export function MeinZwillingPremiumHinweis({ titel = TITEL_STD, satz = SATZ_STD, heute = "", kind = null } = {}) {
  return <div {...WURZEL}><Kopf funktionen={null} heute={heute} titel={titel} satz={satz} />{kind}</div>;
}

/** @param {{ daten: object, heute: string, titel: string, satz: string, leerText: string, meldung: object|null,
 *  laeuft: boolean, melden: Function, quittieren: Function }} props */
export default function MeinZwillingPremium({ daten: datenProp = null, heute = "", titel = TITEL_STD, satz = SATZ_STD, leerText = LEER_STD,
  meldung = null, laeuft = false, melden = nichts, quittieren = nichts, profilSchritte = false, extra = null, netzStand = null } = {}) {   // M3-DF : profilSchritte / extra sous zwilling:mein_profil_schritte_1208 (AUS : false / null, le rendu d'hier)
  const daten = datenProp && typeof datenProp === "object" ? datenProp : {};   // garde : sans réponse, l'état « sans fonction » propre
  const tag = daten.heute || heute;
  const funktionen = liste(daten.funktionen);
  const schritte = liste(daten.schritte);
  const auftraege = liste(daten.auftraege);
  const signale = liste(daten.signale);
  const v = daten.vertretung || {};
  const ichVertrete = liste(v.ich_vertrete);
  const michVertreten = liste(v.mich_vertreten);
  const kopf = <Kopf funktionen={funktionen} heute={tag} titel={titel} satz={satz} />;
  const hinweis = meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null;

  if (!funktionen.length && !(profilSchritte && schritte.length)) {
    return (
      <div {...WURZEL} data-leer="ja">
        {kopf}
        <section className="tb-mzp-ruhe" data-anker="mein-zwilling.leer" aria-label={tt("Heute keine Funktion")}>
          <span className="tb-mzp-ikon"><StartIcon name="kreishaken" groesse={28} /></span>
          <div className="tb-mzp-ruhe-text"><h3>{tt("Heute keine Funktion")}</h3><p>{tt(leerText)}</p></div>
        </section>
        {extra}
      </div>
    );
  }

  const schritteFehlen = daten.schritte_gelesen === false;
  const hatSchritte = schritteFehlen || schritte.length > 0; const netzOffen = lesbarAn() && (netzStand === "laedt" || netzStand === "fehler");
  const hatVertretung = ichVertrete.length > 0 || michVertreten.length > 0;
  const offeneAuftraege = auftraege.filter((a) => !(a.empfang && a.empfang.art)).length;

  if (!hatSchritte && !auftraege.length && !signale.length) {
    return (
      <div {...WURZEL} data-ruhe={netzOffen ? undefined : "ja"}>
        {kopf}
        {hinweis}
        <section className="tb-mzp-ruhe" data-anker={netzOffen ? "mein-zwilling.nicht-gelesen" : "mein-zwilling.ruhe"} aria-label={tt(netzOffen ? MZ_OFFEN_TITEL : MZP_RUHE_TITEL)}>
          <span className="tb-mzp-ikon"><StartIcon name={netzOffen ? "uhr" : "kreishaken"} groesse={28} /></span>
          <div className="tb-mzp-ruhe-text">
            <h3>{tt(netzOffen ? MZ_OFFEN_TITEL : MZP_RUHE_TITEL)}</h3>
            <p>{tt(netzOffen ? MZ_OFFEN_SATZ : MZP_RUHE_SATZ)}</p>
            {hatVertretung ? null : <p className="tb-mz-meta" data-anker="mein-zwilling.vertretung">{tt(MZP_VERTRETUNG_LEER)}</p>}
          </div>
          {hatVertretung ? (
            <div className="tb-mzp-ruhe-vertretung" data-anker="mein-zwilling.vertretung">
              <VertretungListe ichVertrete={ichVertrete} michVertreten={michVertreten} heute={tag} />
            </div>
          ) : null}
        </section>
        {extra}
      </div>
    );
  }

  const leer = [];
  if (!hatSchritte && !netzOffen) leer.push(tt("keine offenen Schritte"));
  if (!auftraege.length) leer.push(tt("keine Aufträge"));
  if (!signale.length) leer.push(tt("keine Signale"));
  if (!hatVertretung) leer.push(tt("keine Vertretung in den nächsten 14 Tagen"));

  return (
    <div {...WURZEL}>
      {kopf}
      {hinweis}
      <div className="tb-mzp-raster">
        {hatSchritte ? (
          <Karte titel="Meine Schritte" anzahl={schritteFehlen ? 0 : schritte.length} anker="mein-zwilling.schritte" aktion={!schritteFehlen}>
            {schritteFehlen ? <p className="tb-fehler">{tt("Abläufe nicht gelesen.")}</p> : (
              <ul className="tb-mzp-liste">
                {schritte.map((z) => (
                  <li key={z.aufgabe_id} className="tb-mzp-eintrag" data-aufgabe={z.aufgabe_id}>
                    <span className="tb-mz-meta">{z.name} · {tt("Schritt")} {z.nr} {tt("von")} {z.anzahl}</span>
                    <strong className="tb-mzp-titel">{z.titel}</strong>
                    <span className="tb-mz-meta">{z.funktion}{viaText(z)}{z.frist ? ` · ${tt("Frist")} ${datumDe(z.frist)}` : ""}</span>
                    <div className="tb-mzp-aktion">
                      <button type="button" className="tb-knopf" disabled={laeuft} data-geste="erledigt" onClick={() => melden(z, false)}>{tt(ERLEDIGT_LABEL)}</button>
                      {z.naechster ? (
                        <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} data-geste="weitergeben" onClick={() => melden(z, true)}>
                          {weitergebenText({ funktion_name: z.naechster.name, funktion_id: z.naechster.funktion_id })}
                        </button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Karte>
        ) : null}
        {auftraege.length ? (
          <Karte titel="Meine Aufträge" anzahl={auftraege.length} anker="mein-zwilling.auftraege" aktion={offeneAuftraege > 0}>
            <ul className="tb-mzp-liste">
              {auftraege.map((a) => {
                const quittiert = !!(a.empfang && a.empfang.art);
                return (
                  <li key={a.id} className={quittiert ? "tb-mzp-eintrag tb-mzp-eintrag--erledigt" : "tb-mzp-eintrag"} data-auftrag={a.id}>
                    <strong className="tb-mzp-titel">{a.titel || tt("Auftrag")}</strong>
                    <span className="tb-mz-meta">{a.funktion}{a.als === "vertretung" ? ` · ${tt("in Vertretung")}` : ""}{a.ueber_funktion ? ` · ${tt("über deine Funktion")}` : ""}{a.frist ? ` · ${tt("Frist")} ${datumDe(a.frist)}` : ""}</span>
                    <div className="tb-mzp-aktion">
                      {quittiert ? <span className="tb-mz-meta">{a.empfang.von_mir ? tt("Von dir übernommen") : tt("Übernommen")}</span>
                        : a.nur_traeger ? <span className="tb-mz-meta" data-anker="mein-zwilling.nur-traeger">{tt("Übernehmen nur durch Träger der Funktion")}</span> : <button type="button" className="tb-knopf" disabled={laeuft} data-geste="uebernehmen" onClick={() => quittieren(a)}>{tt("Übernehmen")}</button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Karte>
        ) : null}
        {signale.length ? (
          <Karte titel="Meine Signale" anzahl={signale.length} anker="mein-zwilling.signale">
            <ul className="tb-mzp-zeilen">
              {signale.map((g) => (
                <li key={g.typ} className="tb-mzp-zeile" data-signal={g.typ}>
                  <span className="tb-mzp-name">{tt(g.text)}</span><span className="tb-mz-meta">{g.funktion}</span>
                </li>
              ))}
            </ul>
          </Karte>
        ) : null}
        {hatVertretung ? (
          <Karte titel="Meine Vertretung" anzahl={0} anker="mein-zwilling.vertretung">
            <VertretungListe ichVertrete={ichVertrete} michVertreten={michVertreten} heute={tag} />
          </Karte>
        ) : null}
      </div>
      {leer.length ? <p className="tb-mzp-ruhig" data-anker="mein-zwilling.ruhig">{tt("Ruhig:")} {leer.join(" · ")}</p> : null}
      {extra}
    </div>
  );
}
