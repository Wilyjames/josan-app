// ============================================================
//  HOTFIX PLANSPERRE (11.11.2026) — L'ÉCRAN « PLANSPERRE — JE FUNKTION ».
//
//  Demande du propriétaire : « il doit avoir un ecran oú on peut einstellen
//  les paramettre du sperre fonction par fonctions ». On choisit une Funktion
//  (100 … 425, Helfer compris) ; la liste dit, pour chaque Dokumenttyp, ce
//  qu'il fait à cette fonction, et chaque case se règle (aus / Hinweis /
//  sperrt / sperrt auch wenn fehlt). La règle est celle de
//  `plansperreFunktion.js` ; l'écriture passe par `vw.dokumentTypSpeichern`
//  (le chemin du registre : journal, miroir serveur de la liste « sperrt »).
//
//  Interrupteur `plansperre.je_funktion` AUS : l'écran se LIT (c'est le
//  diagnostic : on voit que Helfer n'a rien qui bloque), il ne s'écrit pas.
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { FolgenBueroTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js";
import { useMemo, useRef, useState } from "react";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M40-BV2 (04.12, porte visuelle) : les icônes du design system au lieu des emoji isolés   // Wortlaut 459 : pas de liste native (src/__tests__/wortlaut-459-keine-nativen-listen.test.js)
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { dokumentRegel } from "../logic.js";
import { lageFuerFunktion } from "../plansperreLage.js";
import { medizinStand } from "../medizinUrteil.js";   // M10-B4 (04.12) : la Lage suit la réponse du serveur médical
import { useSchreibWache } from "./schreibWache.js"; import PlansperreHaupt from "./PlansperreHaupt.jsx";   // 23.12.2026 : l'interrupteur général et sa phrase
import {
  STUFE, STUFE_LABEL, stufeVon, waehlbareStufen, typMitStufe, plansperreJeFunktionAn, PLANSPERRE_SCHALTER, zelleAufStandAn,
} from "../plansperreFunktion.js";

// M10-B4 (04.12) : le retour d'écriture de DokumentTypen (VerwaltungBereich.jsx, stempelNehmen / zurueckgehalten / sagErfolg).
import { ausstehendeSchreibungen } from "../../../lib/storage.js";
import { haltGrundSatz, ausstandStempel, neuZurueckgehalten } from "../../../lib/kollisionsText.js";
import { wartetInSchlange, WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js";
import { VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
const AUSSTAND = [VERWALTUNG_KEY, PERSONALAKTE_KEY];
const NICHT_GESENDET = "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus.";   // même phrase que VerwaltungBereich.jsx

// M40-BV2 (04.12, porte visuelle) : icône de ligne alignée sur le texte (styles du composant seulement, CSS commun intouché).
const Ic = ({ name, size }) => <span aria-hidden="true" style={{ display: "inline-flex", verticalAlign: "-0.15em", marginRight: "var(--sp-1)" }}><LinienIcon name={name} size={size} /></span>;
const CHIP = { aus: "grau", hinweis: "blau", sperrt: "orange", streng: "rot", pflicht: "rot", ausgenommen: "grau" };

export default function PlansperreJeFunktion({ vw: vwRoh = null, mitarbeiter = [], toast, einstellungen = null, akteur, rolle = "" }) {
  const vw = vwRoh && typeof vwRoh === "object" ? vwRoh : {};   // rendu hors ligne (audit-schirm-rendu) : sans magasin, l'écran se peint vide
  const an = plansperreJeFunktionAn();
  const wacheFehler = useSchreibWache("verwaltung", "dokumentTypSpeichern");
  const [code, setCode] = useState("200");
  const laeuft = useRef(false);
  const typen = useMemo(() => (Array.isArray(vw.dokumentTypen) ? vw.dokumentTypen : []), [vw.dokumentTypen]);
  const regel = dokumentRegel(einstellungen), typenFehlen = !!useLeseFehler(VERWALTUNG_KEY) && !typen.length;

  const zaehler = useMemo(() => Object.fromEntries(FUNKTIONS_KATALOG.map((f) => {
    const st = typen.map((t) => stufeVon(t, f.code));
    return [f.code, { sperrt: st.filter((s) => s === STUFE.SPERRT || s === STUFE.STRENG || s === STUFE.PFLICHT).length,
      hinweis: st.filter((s) => s === STUFE.HINWEIS).length }];
  })), [typen]);

  // M10-B4 (04.12) : la réponse du serveur médical (planbar_medizinisch) refait le compte, comme medTakt
  // dans VerwaltungBereich.jsx (B2) — sinon « N gesperrt » d'avant la réponse restait affiché (banc b4-plansperre-lage-medizin-browser).
  const medTakt = medizinStand();
  const lage = useMemo(() => { void medTakt; return lageFuerFunktion({ code, mitarbeiter, maDokumente: vw.maDokumente,
    dokumentTypen: typen, maFunktionen: vw.maFunktionen, einstellungen }); }, [code, mitarbeiter, vw.maDokumente, typen, vw.maFunktionen, einstellungen, medTakt]);

  const f = FUNKTIONS_KATALOG.find((x) => x.code === code) || { code, kuerzel: "" };

  const setzen = async (t, stufe) => {
    if (!an || wacheFehler || laeuft.current || typeof vw.dokumentTypSpeichern !== "function") return;
    let neu;
    try { neu = typMitStufe(t, code, stufe); } catch (e) { toast && toast(tt(e.message), "err"); return; }
    // Une case qui FERME plus qu'avant le dit avant d'écrire, avec le nombre de personnes touchées.
    const vorher = lageFuerFunktion({ code, mitarbeiter, maDokumente: vw.maDokumente, dokumentTypen: typen, maFunktionen: vw.maFunktionen, einstellungen });
    const nachher = lageFuerFunktion({ code, mitarbeiter, maDokumente: vw.maDokumente,
      dokumentTypen: typen.map((x) => (x.id === t.id ? neu : x)), maFunktionen: vw.maFunktionen, einstellungen });
    const neuGesperrt = nachher.gesperrt.filter((n) => !vorher.gesperrt.includes(n));
    if (neuGesperrt.length) {
      const a = await frage({ titel: tt("Sperre verschärfen?"),
        text: `${f.code} ${f.kuerzel} · ${t.name} → ${tt(STUFE_LABEL[stufe])}`,
        details: <>{folgenVorGesteAn() ? `${neuGesperrt.length === 1 ? tt("1 Person wird für diese Funktion gesperrt") : `${neuGesperrt.length} ${tt("Personen werden für diese Funktion gesperrt")}`}: ${neuGesperrt.slice(0, 12).join(", ")}${neuGesperrt.length > 12 ? " …" : ""}` : `${neuGesperrt.length} ${tt("Person(en) werden für diese Funktion gesperrt")}: ${neuGesperrt.slice(0, 12).join(", ")}${neuGesperrt.length > 12 ? " …" : ""}`}<FolgenBueroTor geste="typ" daten={{ typId: t.id, nachher: neu, funktion: code }} /></>,
        gefahr: true, okLabel: tt("Sperre setzen") });
      if (a !== true) return;   // `frage` sans saisie rend un booléen (lib/frage.js)
    } else if (folgenVorGesteAn()) {   // 25.12 (A6) : auch wer lockert, sieht vorher, welche Schichten dadurch frei werden
      const frei = vorher.gesperrt.filter((n) => !nachher.gesperrt.includes(n)); if (frei.length && !(await frage({ titel: tt("Sperre lockern?"), text: `${f.code} ${f.kuerzel} · ${t.name} → ${tt(STUFE_LABEL[stufe])}`, details: <FolgenBueroTor geste="typ" daten={{ typId: t.id, nachher: neu, funktion: code }} />, okLabel: tt("Lockern"), gefahr: false }))) return;
    }
    laeuft.current = true;
    const stempel = ausstandStempel(ausstehendeSchreibungen(), AUSSTAND);   // M10-B4 (04.12) : comme DokumentTypen (ehrlichMelden, R29A-7 / P096-09)
    try {
      await vw.dokumentTypSpeichern({ ...neu, akteur: akteur || tt("Verwaltung"), plansperreZelle: { funktion: code, stufe, ...(zelleAufStandAn() ? { nurZelle: true } : {}) } });   // F-PLAN-01 (clé AUS) : sous AN, le magasin pose CETTE case sur son type
      // M10-B4 (04.12) : le magasin ne lève pas quand l'écriture est retenue ou reste dans la file hors ligne —
      // « ✓ » ne se dit que si elle est partie (banc b4-plansperre-ehrlich-browser).
      const e = neuZurueckgehalten(ausstehendeSchreibungen(), AUSSTAND, stempel);
      if (e) { toast && toast("⛔ " + (e.grund === "sitzung" ? tt(NICHT_GESENDET) : haltGrundSatz(e.grund)), "err"); return; }
      if ((typeof navigator !== "undefined" && navigator.onLine === false) || wartetInSchlange(AUSSTAND)) { toast && toast("⚠ " + tt(WARTET_TEXT), "warn"); return; }
      toast && toast("✓ " + tt("Plansperre gespeichert"));
    } catch (e) { toast && toast(tt(e.message), "err"); } finally { laeuft.current = false; }
  };

  return (
    <section className="sec" data-anker="verwaltung.plansperre-je-funktion" data-testid="plansperre-je-funktion">
      <div className="sec-h"><span className="sec-n">{secIkone("🚦")}</span>
        <span className="sec-t">{tt("PLANSPERRE — JE FUNKTION")}</span></div>
      <div className="sec-b">
        <PlansperreHaupt typen={typen} mitarbeiter={mitarbeiter} maDokumente={vw.maDokumente} maFunktionen={vw.maFunktionen} einstellungen={einstellungen} rolle={rolle} toast={toast} />
        {/* BA-06 (11.11.2026) : la phrase ne montre plus la clé de l'interrupteur au lecteur — elle reste dans title/data-schalter (diagnostic). */}
        {!an && <div className="hint orange" role="status" data-testid="plansperre-schalter-aus" data-schalter={PLANSPERRE_SCHALTER} title={PLANSPERRE_SCHALTER}>
          🔒 {tt("Diese Einstellung ist noch nicht freigeschaltet: nur lesbar — die Sperre arbeitet wie bisher.")}</div>}
        {an && wacheFehler && <div className="hint orange" role="status">🔒 {wacheFehler}</div>}
        <div className="hint">{tt("Je Funktion: welche Dokumente verlangt werden und ob sie sperren oder nur einen Hinweis geben.")}{" "}
          {regel === "auch_fehlend"
            ? tt("Hausregel: fehlende UND abgelaufene Nachweise sperren.")
            : tt("Hausregel: nur abgelaufene Nachweise sperren — „sperrt auch wenn fehlt“ verschärft das für eine Funktion.")}</div>
        {typenFehlen ? <LeseFehlerHinweis quelle={VERWALTUNG_KEY} className="hint" /> : <>{/* C4 23.12 : ohne gelesene Typen weder « 0 » noch « läuft durch keinen Filter » */}
        {/* M40-BV2 (04.12, porte visuelle) : le sélecteur des Funktionen est une rangée de puces de filtre du Planungsassistant
            (.fp-typ / .fp-typ-on, jetons --sp-*) — plus de bouton actif en 700 à bordure double ; graisses de la carte : 400/600. */}
        <div className="reihe fp-typ psp-funktionen" role="tablist">
          {FUNKTIONS_KATALOG.map((x) => {
            const z = zaehler[x.code] || { sperrt: 0, hinweis: 0 };
            return (
              <button key={x.code} type="button" role="tab" aria-selected={x.code === code}
                className={"btn-ghost sm" + (x.code === code ? " fp-typ-on" : "")}
                data-testid={"plansperre-fn-" + x.code} onClick={() => setCode(x.code)}>
                {x.code} {x.kuerzel}{" "}
                <span className={"kf-chip " + (z.sperrt ? "orange" : "rot")} title={tt("sperrende Dokumente")}><Ic name={z.sperrt ? "schloss" : "alert"} size={12} />{z.sperrt || 0}</span>
                {!!z.hinweis && <span className="kf-chip blau" style={{ marginLeft: "var(--sp-1)" }}>ℹ{z.hinweis}</span>}
              </button>);
          })}
        </div>
        {!zaehler[code]?.sperrt && <div className="hint orange" style={{ marginTop: "var(--sp-2)" }} data-testid="plansperre-ohne-filter">
          ⚠ {f.code} {f.kuerzel}: {tt("kein Dokument sperrt diese Funktion — sie läuft durch keinen Filter.")}</div>}
        <div className="fns" style={{ marginTop: "var(--sp-2)" }} data-testid="plansperre-lage">
          {f.code} {f.kuerzel}: {lage.gesperrt.length} {tt("gesperrt")} · {lage.hinweis.length} {tt("mit Hinweis")}</div>
        <div className="table-scroll ts-karten" style={{ marginTop: "var(--sp-2)" }}>
          <table className={"tbl" + karten(typen.length) + " vw-tbl"}><thead><tr>
            <th>{tt("Dokumenttyp")}</th><th>{tt("Für")} {f.code} {f.kuerzel}</th>
          </tr></thead><tbody>
            {typen.map((t) => {
              const s = stufeVon(t, code);
              const wahl = waehlbareStufen(t);
              return (
                <tr key={t.id} data-testid={"plansperre-zeile-" + t.id}>
                  <td className="b" style={{ overflowWrap: "anywhere", fontSize: "var(--fs-md)", fontWeight: "var(--fw-text)" }} data-lbl={tt("Dokumenttyp")}><Ic name="doc" size={14} />{t.name}</td>{/* M40-BV2 : titre de ligne SOUS le titre de carte (règle 1 : était --fs-lg/800) */}
                  <td data-lbl={`${tt("Für")} ${f.code} ${f.kuerzel}`}>
                    {wahl.length && an && !wacheFehler
                      ? <JosanWahl className="inp" value={s} data-testid={"plansperre-stufe-" + t.id} style={{ maxWidth: "22rem" }}
                        aria-label={`${t.name} — ${f.code} ${f.kuerzel}`}
                        onChange={(e) => setzen(t, e.target.value)}>
                        {wahl.map((w) => <option key={w} value={w}>{tt(STUFE_LABEL[w])}</option>)}
                      </JosanWahl>
                      : <span className={"kf-chip " + CHIP[s]} data-testid={"plansperre-stufe-" + t.id}>{tt(STUFE_LABEL[s])}</span>}
                  </td>
                </tr>);
            })}
            {!typen.length && <tr><td colSpan={2} className="fns">{tt("Noch kein Dokumenttyp — mit ＋ Typ anlegen.")}</td></tr>}
          </tbody></table>
        </div>
        </>}
      </div>
    </section>
  );
}
import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";
