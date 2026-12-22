// PLANSPIEL · PLAN 1222 · profile/KopfBlatt.jsx — le détail d'un indicateur de l'ouverture (Kopf.jsx), posé en tête du panneau « Überblick » de la
// ville. Chaque chiffre descend jusqu'à ses Schichten ; le lieu s'ouvre dans la ville, une mesure s'applique par la main commune (hand/).
import { Teil, Liste, Zeile, Knopf, Gesten } from "../design/Bauteile.jsx";
import { std } from "../ville-chiffres/zeit.js";
import { useModell } from "./ansicht.js";
import { fensterVon, zelleAus, personAus } from "./quellen1222.js";
import { datumText, zahlText } from "./daten.js";
import { objektVon } from "./regelkreis.js";
import Massnahmen from "./Massnahmen.jsx";
import OrgBaum from "./OrgBaum.jsx";
import PlanBStil from "./PlanBStil.jsx";

const MAX = 8;
const REGEL = { unbestaetigt: "schicht_unbestaetigt", unbesetzt: "schicht_problem", person_regel: "nachweis_laeuft_ab", einweisung: "einweisung_fehlt", unterkunft: "unterkunft_fehlt", fahrzeug: "fahrzeug_bedarf", fahrt: "fahrt_nach_planaenderung", material: "material_nicht_bereit" };
/** La mesure la plus utile : celle de la liste de la direction qui touche ce cas ; sinon le geste existant de la main commune sur ses Schichten. */
function hilfe(b, massnahmen, k) {
  const da = (massnahmen || []).find((x) => b.regeln.includes(x.regel) || x.faelle.some((f) => b.schichten.some((s) => String(s.id) === String(f.objekt && f.objekt.id)))); if (da) return da;
  const regel = b.ursache ? REGEL[b.ursache] : b.nr === 5 ? "ln_fehlt" : null; if (!regel || !b.schichten.length) return null;
  const w = k.app && k.app._q && k.app._q.leitstand && k.app._q.leitstand.weeks, wege = { zelle: zelleAus(w), person: personAus };
  const faelle = b.schichten.map((x) => ({ id: `kopf.${x.id}`, text: x.name, tag: null, ...objektVon({ id: x.id, regel, sid: x.id, baustelle: x.s.baustelle, tag: x.s.datum }, wege) })), direkt = faelle.find((x) => x.geste);
  return { id: `kopf.${regel}`, regel, text: direkt ? direkt.geste : "Aufgabe zuweisen", fall: b.titel, anzahlText: faelle.length === 1 ? "1 Schicht" : `${zahlText(faelle.length)} Schichten`, stundenText: std(b.minuten), geschaetzt: false, wo: null, grund: null, direkt: !!direkt, faelle: direkt ? faelle.filter((x) => x.geste) : faelle, ziel: null };
}
const oeffne = (id) => { const S = window.PL_SEITE; if (S && id) S.oeffne(id); };
const wenn = () => { const S = window.PL_SEITE; if (S) S.frage("wenn", true); };
const Mehr = ({ von, bis }) => (von > bis ? <p className="psd-quelle">{`${zahlText(bis)} von ${zahlText(von)} gezeigt. Die Summe zählt alle.`}</p> : null);
const Anteile = ({ name, l, rest = [] }) => <Liste name={name}>{l.map((x) => <Zeile key={x.id || x.name} name={x.name} neben={x.schichten ? `${zahlText(x.schichten)} ${x.schichten === 1 ? "Schicht" : "Schichten"}` : null} wert={std(x.minuten)} />)}
  {rest.map((x) => <Zeile key={`r-${x.name}`} data-rest="" zustand="neutral" name={x.name === "nicht zuordenbar" ? "Keiner Schicht zugeordnet" : x.name} neben="Rest, zählt in der Summe mit" wert={std(x.minuten)} />)}</Liste>;

function Rueckstand({ d, k }) {
  return <>
    <p className="psd-satz">{d.minuten ? `${std(d.minuten)} waren fällig und haben ihren Bahnhof nicht erreicht (${d.fenster}). Jede Stunde zählt einmal.` : `Alles, was fällig war, ist angekommen (${d.fenster}).`}</p>
    {d.minuten ? <><Teil titel="Je Baustelle"><Anteile name="Je Baustelle" l={d.projekte} rest={d.projektRest} /></Teil>
      <Teil titel="Je Ursache"><Anteile name="Je Ursache" l={d.ursachen} rest={d.schichtRest} /></Teil>
      <Teil titel="Je Schicht"><Liste name="Je Schicht">{d.schichten.slice(0, MAX).map((x) => <Zeile key={x.id} data-schicht={x.id} zustand="spaet" name={x.name} neben={[x.lage, x.ursache, x.wer].filter(Boolean).join(" · ")} wert={std(x.minuten)} />)}</Liste><Mehr von={d.schichten.length} bis={MAX} /></Teil>
      <OrgBaum k={k} /></> : null}
    <Teil titel="Nicht mitgezählt"><Liste name="Nicht mitgezählt">
      <Zeile name="Unterwegs" neben="fällig, die Antwort steht noch aus" wert={std(d.offen)} />
      <Zeile name="Bedroht in den nächsten Tagen" neben={d.vorUnsNichtGelesen.length ? `Nicht gelesen: ${d.vorUnsNichtGelesen.join(", ")}` : "noch nicht verloren"} wert={d.vorUns == null ? "nicht gelesen" : std(d.vorUns)} />
    </Liste></Teil></>;
}
function Blockade({ b, massnahmen, darf, k }) {
  if (b.art === "keine") return <p className="psd-satz">Kein Hindernis hält gerade Stunden auf.</p>;
  const m = hilfe(b, massnahmen, k);
  return <>
    <p className="psd-satz"><strong>{b.titel}</strong>. {b.warum}</p>
    <Liste name="Blockade"><Zeile name="Zuständig" wert={b.wer || "nicht gelesen"} />
      <Zeile name="Was es ausmacht" wert={b.minuten == null ? "keine Stunden, sofort handeln" : std(b.minuten)} /><Zeile name="Beleg" wert={b.beleg || "nicht gelesen"} /></Liste>
    <Teil titel="Was am meisten hilft">{m ? <Massnahmen liste={[m]} darf={darf} /> : <p className="psd-satz">{b.art === "alarm" ? "Zuerst die Menschen vor Ort sichern, dann den Fall öffnen." : "Für dieses Hindernis steht noch keine geprüfte Lösung bereit. Prüfe hier, was möglich ist."}</p>}
      <Gesten>{b.ort ? <Knopf data-kopf-ort={b.ort} onClick={() => oeffne(b.ort)}>In der Stadt öffnen</Knopf> : null}{b.art === "alarm" ? null : <Knopf onClick={wenn}>Lösungen durchspielen</Knopf>}</Gesten></Teil>
    {b.schichten.length ? <Teil titel="Diese Schichten hängen daran"><Liste name="Schichten">{b.schichten.slice(0, MAX).map((x) => <Zeile key={x.id} data-schicht={x.id} name={x.name} wert={std(x.minuten)} />)}</Liste><Mehr von={b.schichten.length} bis={MAX} /></Teil> : null}</>;
}
function Dringend({ d, k }) {
  return <>
    <p className="psd-satz">{d.liste.length ? "Ein Vorfall zählt einmal, auch wenn er mehrere Büros trifft. Rot: Frist vorbei oder in den nächsten 24 Stunden." : d.fehlt.length ? "Kein Vorfall gelesen." : "Kein Vorfall ist offen."}</p>
    {d.fehlt.length ? <p className="psd-quelle">Nicht gelesen: {d.fehlt.join(", ")}</p> : null}
    {d.liste.length ? <Liste name="Vorfälle">{d.liste.slice(0, MAX).map((x) => <Zeile key={x.id} data-vorfall={x.id} zustand={x.rot ? "blockiert" : "spaet"} name={x.titel} neben={[x.wo, x.fristText, x.handelt ? `${x.handelt} handelt` : null, x.profile.length > 1 ? `betrifft ${x.profile.length} Büros` : null].filter(Boolean).join(" · ")} wert={x.einsaetze ? `${zahlText(x.einsaetze)} ${x.einsaetze === 1 ? "Einsatz" : "Einsätze"}` : null} onClick={x.alarm ? undefined : () => k.vorfall(x.id)} />)}</Liste> : null}
    <Mehr von={d.liste.length} bis={MAX} /></>;
}
const warum = (x) => ((x.fragen.find((f) => f.frage === "Warum?") || {}).antwort || []).join(" ");
const Taten = ({ name, l }) => <><Liste name={name}>{l.slice(0, 5).map((x) => <Zeile key={x.id} zustand={x.zustand} name={x.unter} neben={[x.titel, x.kurz, warum(x)].filter(Boolean).join(" · ")} />)}</Liste><Mehr von={l.length} bis={5} /></>;
function Automatik({ a, bestaetigt, haus }) {
  const zeigen = haus ? haus.objekte.filter((x) => x.stufe !== "stufe") : [], ausnahme = zeigen.filter((x) => x.zustand === "blockiert" || x.stufe === "korrektur"), getan = zeigen.filter((x) => !ausnahme.includes(x));
  return <>
    <p className="psd-satz">Was der Zwilling in 28 Tagen selbst bearbeitet hat. Gezählt werden Aktionen, keine Stunden.</p>
    <Liste name="Automatik"><Zeile zustand="ok" name="Abgeschlossen" neben={a.aussteht ? `davon ${zahlText(a.aussteht)} noch ohne Ergebnis` : null} wert={zahlText(a.getan)} /><Zeile zustand="spaet" name="Wartet" neben="auf ein Ja oder das Ende der Frist" wert={zahlText(a.wartet)} />
      <Zeile zustand="neutral" name="Von Menschen korrigiert" wert={zahlText(a.korrigiert)} /><Zeile zustand={a.fehler ? "blockiert" : "neutral"} name="Blockiert" neben="ging nicht, ein Mensch muss ran" wert={zahlText(a.fehler)} /></Liste>
    <p className="psd-quelle">Bestätigte Stunden stehen für sich: {bestaetigt == null ? "nicht gelesen" : std(bestaetigt)}. Eine Aktion ist noch keine bestätigte Stunde.</p>
    {ausnahme.length ? <Teil titel="Ausnahmen"><Taten name="Ausnahmen" l={ausnahme} /></Teil> : null}
    {getan.length ? <Teil titel="Verlauf und Regel"><Taten name="Verlauf" l={getan} /></Teil> : null}
    <Gesten><Knopf data-kopf-ort="org.haende" onClick={() => oeffne("org.haende")}>Ganzen Verlauf öffnen</Knopf></Gesten></>;
}
function Zuerst({ z }) {
  return <>
    <p className="psd-satz">{z.art === "bedroht" ? `${z.stundenText}. Die erste Schicht beginnt am ${z.frist}, bis dahin ist noch etwas zu retten.` : `${z.stundenText}, ${z.text}.`}{z.weitere ? ` Danach ${z.weitere === 1 ? "kommt eine weitere Baustelle" : `kommen ${zahlText(z.weitere)} weitere Baustellen`}.` : ""}</p>
    {z.schichten.length ? <Teil titel="Diese Schichten"><Liste name="Schichten">{z.schichten.slice(0, MAX).map((x) => <Zeile key={x.id} data-schicht={x.id} zustand="spaet" name={x.name} neben={x.ursachen.join(" · ")} wert={std(x.minuten)} />)}</Liste><Mehr von={z.schichten.length} bis={MAX} /></Teil> : null}
    {z.fehlt && z.fehlt.length ? <p className="psd-quelle">Nicht gelesen: {[...new Set(z.fehlt)].join(", ")}. Es kann also noch mehr bedroht sein.</p> : null}
    <Gesten><Knopf art="haupt" onClick={wenn}>Lösungen durchspielen</Knopf></Gesten></>;
}
const TITEL = { zuerst: "Zuerst", rueckstand: "Rückstand", blockade: "Blockade", dringend: "Dringend", automatik: "Automatik" };
export default function KopfBlatt({ k, id }) {
  const { m: P } = useModell(k), m = k.kopf; if (!m || !TITEL[id]) return null;
  const x = id === "zuerst" ? m.zuerst : m[id], zeit = k.stand && k.stand.gelesenAm;
  return <section className="p22b" data-eingebettet="" data-kopf-blatt={id} aria-label={TITEL[id]}><PlanBStil />
    <h3 className="p22b-titel">{TITEL[id]}{id === "zuerst" && x && x.name ? `: ${x.name}` : ""}</h3>
    {!x ? <p className="psd-satz">Diese Quelle ist nicht gelesen. Das heißt nicht „alles in Ordnung“.</p>
      : id === "rueckstand" ? <Rueckstand d={x} k={k} /> : id === "blockade" ? <Blockade b={x} k={k} massnahmen={P.mein && P.mein.massnahmen} darf={fensterVon(k.profil)} /> : id === "dringend" ? <Dringend d={x} k={k} />
        : id === "automatik" ? <Automatik a={x} bestaetigt={m.bestaetigt} haus={m.automatikHaus} /> : <Zuerst z={x} />}
    {id === "automatik" || !zeit ? null : <p className="psd-quelle">Quelle: Wochenplan und Meldungen der App · Stand {datumText(zeit.slice(0, 10))}, {new Date(zeit).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr</p>}
  </section>;
}
