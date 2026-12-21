// ============================================================
//  Z1 · D1 (13.12.2026) — « MEIN DIGITALER ZWILLING » (vue Büro hors Fokus) EN PREMIUM (clé zwilling:premium_ueberall_1213 ;
//  AUS : MeinZwillingPremium / le rendu d'hier). « Was bei dir liegt » (MeinZwillingFokus) reste à HOTFIX 2 : sous sa clé,
//  il passe avant ce rendu. Même lecture (tagesbericht_mein_zwilling_lesen), mêmes gestes (melden, quittieren).
//  Hier : quatre cartes de même poids en grille (trous), « Kein … » ×3 pour les cartes vides, deux boutons par Schritt.
//  Ici : un chiffre fort par rubrique, UNE action principale (le premier Schritt), les rubriques vides repliées en une
//  ligne, la Vertretung en deux listes nettes ; chargement, vide, échec soignés ; un « nicht gelesen » n'est jamais un 0.
// ============================================================
import { tt } from "../../../i18n.js";
import { ERLEDIGT_LABEL, weitergebenText } from "../../tagesbericht/ablauf.js";
import { viaText } from "../../tagesbericht/meinZwillingTag.js"; import { lesbarAn } from "../../../lib/lesbarErledigt1215.js"; import { profileZeile } from "../../../lib/fixProfileAlle1217.js";   // C7 17.12 : fix:profile_alle_1217 (AUS : "")
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpAktion, ZpListe, ZpZeile, ZpStatus, ZpAbschnitt, ZpLeer, ZpFehler, ZpMeldung, ZpChips, ZpChip, ZpFuss } from "./Teile.jsx";
import { ausfuehrerAn } from "../../../lib/vernetzung/leser.js"; import ZwillingAuftraege from "../vernetzung/ZwillingAuftraege.jsx"; import { ausfuehrungDazu } from "../../v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx"; import { entscheidungDazu } from "../../v2/ansicht/entscheidung/EntscheidungAnlegen.jsx";   // VERNETZUNG V5 (17.12) : clé vernetzung:ausfuehrer_1217 — AUS : rien monté · LOT E (18.12) : concept:v2_ausfuehrung_1218 — AUS : null

const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const liste = (v) => (Array.isArray(v) ? v : []);
const fristStand = (frist, heute) => (!frist ? "offen" : frist < heute ? "gefahr" : frist === heute ? "warn" : "offen");

function Kopf({ titel, satz, funktionen = [], zahl = null }) {
  return (
    <>
      <ZpKopf marke={tt(titel === "Mein digitaler Zwilling" ? "Zwilling · deine Funktionen heute" : "Mein digitaler Zwilling")} titel={tt(titel)} satz={tt(satz) + profileZeile()} zahl={zahl} />
      {funktionen.length ? (
        <ZpChips label={tt("Meine Funktionen heute")}>
          {funktionen.map((f) => <ZpChip key={f.funktion_id} ton={f.als === "vertretung" ? "akzent" : undefined} data-funktion={f.funktion_id}>{f.name}{f.als === "vertretung" ? ` · ${tt("Vertretung")}` : ""}</ZpChip>)}
        </ZpChips>
      ) : null}
    </>
  );
}

/** Le cadre pour « wird geladen » et « nicht gelesen ». */
export function MeinZwillingD1Hinweis({ titel, satz, fehler = false, onErneut = null, laeuft = false, text = "" }) {
  return (
    <Zp anker="mein-zwilling">
      <ZpKarte held>
        <Kopf titel={titel} satz={satz} />
        {fehler ? <ZpFehler titel="Mein digitaler Zwilling konnte nicht gelesen werden." text={text || tt("Es wird nichts angezeigt, was nicht gelesen ist.")} onErneut={onErneut} laeuft={laeuft} anker="mein-zwilling.nicht-gelesen" />
          : <ZpLeer neutral titel={tt("Wird geladen …")} />}
      </ZpKarte>
    </Zp>
  );
}

/* Revue d'intégration 13.12 : les cartes ajoutées sous Mein Zwilling (Regler & Simulation, Verteilung, « Vom Netz gestartete
   Schritte ») sont du kit du module (zrg-, tb-) et ne vivent que des jetons --tbd-*, posés par .tb-modul[data-design]. Dans le
   kit .zp, sans ce cadre, elles perdaient fond, bord et bouton. Un cadre neutre (ni largeur bornée, ni marge) les leur rend. */
const ZUSATZ_RAHMEN = Object.freeze({ maxWidth: "none", marginInline: 0, paddingInline: 0 });
function ZusatzRahmen({ children }) {
  const da = Array.isArray(children) ? children.some(Boolean) : !!children;
  return da ? <div className="tb-modul" data-design="ja" data-anker="mein-zwilling.zusatz" style={ZUSATZ_RAHMEN}>{children}</div> : null;
}

export default function MeinZwillingD1({ daten, heute, titel, satz, leerText, meldung = null, laeuft = false, melden, quittieren, signalText = (t) => t, zusatz = null, extra = null, netzStand = null }) {
  const funktionen = liste(daten.funktionen), schritte = liste(daten.schritte), auftraege = liste(daten.auftraege), signale = liste(daten.signale);
  const v = daten.vertretung || {};
  const ichVertrete = liste(v.ich_vertrete), michVertreten = liste(v.mich_vertreten);
  const schritteGelesen = daten.schritte_gelesen !== false;
  const offeneAuftraege = auftraege.filter((a) => !(a.empfang && a.empfang.art));
  if (!funktionen.length && !schritte.length) {
    return (
      <Zp anker="mein-zwilling" data-leer="ja">
        <ZpKarte><Kopf titel={titel} satz={satz} /><ZpLeer neutral titel={tt("Heute nichts für dich")} text={tt(leerText)} anker="mein-zwilling.leer" /></ZpKarte>
        <ZusatzRahmen>{zusatz}{extra}{entscheidungDazu()}{ausfuehrerAn() ? <ZwillingAuftraege /> : null}{ausfuehrungDazu()}</ZusatzRahmen>
      </Zp>
    );
  }
  const [erst, ...weitere] = schritteGelesen ? schritte : [];
  const ruhig = [!offeneAuftraege.length && !auftraege.length ? tt("Aufträge") : null, !signale.length ? tt("Signale") : null].filter(Boolean);
  const offen = (schritteGelesen ? schritte.length : 0) + offeneAuftraege.length;
  const schrittZeile = (z, ist) => (
    <ZpZeile key={z.aufgabe_id} erst={ist} data-aufgabe={z.aufgabe_id} vorne={<ZpStatus stand={fristStand(z.frist, heute)} />}
      titel={z.titel} meta={`${z.name} · ${tt("Schritt")} ${z.nr} ${tt("von")} ${z.anzahl} · ${z.funktion}${viaText(z)}${z.frist ? ` · ${tt("Frist")} ${datumDe(z.frist)}` : ""}`}
      mehr={(
        <div className="zp-chips">
          {z.naechster ? <ZpAktion art={ist ? "prim" : "sek"} disabled={laeuft} data-geste="weitergeben" onClick={() => melden(z, true)}>{weitergebenText({ funktion_name: z.naechster.name, funktion_id: z.naechster.funktion_id })}</ZpAktion> : null}
          <ZpAktion art={ist && !z.naechster ? "prim" : "leise"} disabled={laeuft} data-geste="erledigt" onClick={() => melden(z, false)}>{tt(ERLEDIGT_LABEL)}</ZpAktion>
        </div>
      )} />
  );
  return (
    <Zp anker="mein-zwilling">
      <ZpKarte held ton={schritte.some((z) => z.frist && z.frist < heute) ? "gefahr" : undefined}>
        <Kopf titel={titel} satz={satz} funktionen={funktionen}
          zahl={schritteGelesen ? { wert: String(offen), label: tt(offen === 1 ? "liegt bei dir" : "liegen bei dir"), ton: offen ? "warn" : "ok" } : { wert: null }} />
        <ZpZahlen label={tt("Überblick")}>
          <ZpZahl label={tt("Schritte")} wert={schritteGelesen ? String(schritte.length) : null} ton={schritte.length ? "warn" : "ok"} anker="mein-zwilling.zahl.schritte" />
          <ZpZahl label={tt("Aufträge offen")} wert={String(offeneAuftraege.length)} ton={offeneAuftraege.length ? "warn" : "ok"} />
          <ZpZahl label={tt("Signale")} wert={String(signale.length)} ton={signale.length ? "akzent" : "ok"} />
          <ZpZahl label={tt("Ich vertrete")} wert={String(ichVertrete.length)} ton={ichVertrete.length ? "akzent" : undefined} fuss={tt("nächste 14 Tage")} />
        </ZpZahlen>
        {meldung ? <ZpMeldung fehler={meldung.fehler}>{meldung.text}</ZpMeldung> : null}
        {!schritteGelesen ? <ZpLeer ungemessen titel={tt("Abläufe nicht gelesen.")} text={tt("Deine Schritte erscheinen, sobald die Abläufe gelesen sind.")} /> : null}
        {erst ? (
          <ZpAbschnitt titel={tt("Meine Schritte")} zahl={schritte.length} anker="mein-zwilling.schritte">
            <ZpListe>{[schrittZeile(erst, true), ...weitere.map((z) => schrittZeile(z, false))]}</ZpListe>
          </ZpAbschnitt>
        ) : schritteGelesen && !(lesbarAn() && (netzStand === "laedt" || netzStand === "fehler")) ? <ZpLeer titel={tt("Kein offener Schritt.")} anker="mein-zwilling.schritte" /> : null}
        {auftraege.length ? (
          <ZpAbschnitt titel={tt("Meine Aufträge")} zahl={auftraege.length} anker="mein-zwilling.auftraege">
            <ZpListe>
              {auftraege.map((a) => {
                const quittiert = !!(a.empfang && a.empfang.art);
                return (
                  <ZpZeile key={a.id} data-auftrag={a.id} titel={a.titel || tt("Auftrag")}
                    meta={`${a.funktion}${a.als === "vertretung" ? ` · ${tt("in Vertretung")}` : ""}${a.ueber_funktion ? ` · ${tt("über deine Funktion")}` : ""}${a.frist ? ` · ${tt("Frist")} ${datumDe(a.frist)}` : ""}`}
                    rechts={quittiert ? <ZpStatus stand="ok">{a.empfang.von_mir ? tt("Von dir übernommen") : tt("Übernommen")}</ZpStatus>
                      : a.nur_traeger ? <ZpStatus stand="info">{tt("Übernehmen nur durch Träger der Funktion")}</ZpStatus> : <ZpAktion art="sek" disabled={laeuft} data-geste="uebernehmen" onClick={() => quittieren(a)}>{tt("Übernehmen")}</ZpAktion>} />
                );
              })}
            </ZpListe>
          </ZpAbschnitt>
        ) : null}
        {signale.length ? (
          <ZpAbschnitt titel={tt("Meine Signale")} zahl={signale.length} anker="mein-zwilling.signale">
            <ZpListe>{signale.map((g) => <ZpZeile key={g.typ} data-signal={g.typ} vorne={<ZpStatus stand="info" />} titel={tt(signalText(g))} meta={g.funktion} />)}</ZpListe>
          </ZpAbschnitt>
        ) : null}
        <ZpAbschnitt titel={tt("Meine Vertretung")} anker="mein-zwilling.vertretung">
          <div className="zp-raster">
            <ZpListe label={tt("Ich vertrete")}>
              {ichVertrete.length ? ichVertrete.map((x) => (
                <ZpZeile key={`${x.funktion_id}:${x.datum}`} data-vertrete={x.funktion_id} titel={`${tt("Ich vertrete")}: ${x.funktion}`} meta={x.titular ? `${tt("für")} ${x.titular}` : ""}
                  rechts={<ZpStatus stand={x.datum === daten.heute ? "warn" : "info"}>{x.datum === daten.heute ? tt("heute") : datumDe(x.datum)}</ZpStatus>} />
              )) : <ZpZeile titel={tt("Ich vertrete niemanden")} meta={tt("in den nächsten 14 Tagen")} rechts={<ZpStatus stand="ok">{tt("frei")}</ZpStatus>} />}
            </ZpListe>
            <ZpListe label={tt("Mich vertreten")}>
              {michVertreten.length ? michVertreten.map((x) => (
                <ZpZeile key={`${x.funktion_id}:${x.rang}:${x.name}`} data-vertreter={x.funktion_id} titel={`${tt("Mich vertritt")}: ${x.name}`}
                  meta={`${x.funktion}${x.rang != null ? ` · ${tt("Rang")} ${x.rang}` : ""}`} rechts={x.heute ? <ZpStatus stand="warn">{tt("heute")}</ZpStatus> : null} />
              )) : <ZpZeile titel={tt("Keine Vertretung eingetragen")} meta={tt("für deine Funktionen")} rechts={<ZpStatus stand="ungemessen">{tt("offen")}</ZpStatus>} />}
            </ZpListe>
          </div>
        </ZpAbschnitt>
        {ruhig.length ? <ZpFuss><ZpStatus stand="ok">{tt("Ruhig")}</ZpStatus> {ruhig.join(" · ")}: {tt("nichts für deine Funktionen.")}</ZpFuss> : null}
      </ZpKarte>
      <ZusatzRahmen>{zusatz}{extra}{entscheidungDazu()}{ausfuehrerAn() ? <ZwillingAuftraege /> : null}{ausfuehrungDazu()}</ZusatzRahmen>
    </Zp>
  );
}

/** La porte : chargement, échec (relire), puis l'écran. `istFehler` : celui de la maison (repository.js). */
export function MeinZwillingD1Tor({ daten, istFehler, laden, setLaeuft, ...p }) {
  if (!daten) return <MeinZwillingD1Hinweis titel={p.titel} satz={p.satz} />;
  if (istFehler(daten)) return <MeinZwillingD1Hinweis titel={p.titel} satz={p.satz} fehler laeuft={p.laeuft} onErneut={async () => { setLaeuft(true); try { await laden(); } finally { setLaeuft(false); } }} />;
  return <MeinZwillingD1 daten={daten} {...p} />;
}
