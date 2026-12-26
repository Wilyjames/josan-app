// SMART · KETTE (JUMEAU-2, 26.12.2026, clé smart:kette_klar_1226) — la carte « Ketten » : ce qui m'attend, avec le geste qui fait repartir la chaîne ;
//  puis qui d'autre bloque, depuis quand, avec « Erinnern ». Les données : `kettenLage` (lib/ketten/ketteKompass.js). Les gestes : modules/ketten/ketteGesten1226.js et KetteJa.
import { useState } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx";
import { tt } from "../../../i18n.js"; import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { anzeigeTag, isoJahr, isoWeek } from "../../../lib/dates.js"; import { DROLE_LABEL } from "../../../lib/roles.js";
import { SCHRITT_WORT } from "../../ketten/wortlaut.js"; import { WARTET } from "../../../lib/ketten/ketteKlar1226.js";
import { KUNDE_FRAGE, KUNDE_JA, KUNDE_NEIN } from "../../ketten/naechster1224.js"; import { pfadOeffnen } from "../fallOeffnen1224.js"; import "../loesen1224.css"; import "../ketten1226.css";

const KetteJa = faul(() => import("../../zwillingNeu/ablaeufe/KetteJa.jsx"), { warte: (p) => (p.gescheitert === undefined ? <p className="sx-leer">{tt("Wird geladen …")}</p> : null) });   // audit2 F2 : un morceau qui ne vient pas laisse la carte debout
const gesten = () => import("../../ketten/ketteGesten1226.js");
const KETTE_NAME = Object.freeze({ abwesenheit: "Ersatz", baustellenende: "Abschluss der Baustelle", neuer_auftrag: "Neuer Auftrag", aufnahme: "Aufnahme", audit_probe: "Audit-Probe", erneuerung_nachweis: "Nachweis erneuern",
  erneuerung_tuev: "TÜV", erneuerung_fuehrerschein: "Führerschein", erneuerung_material: "Material", ersatz_schichten: "Ersatz für Schichten" });
const PLAN = "plan_ersetzen", KUNDE = "kundeninformation", A = WARTET, ohneStunde = 864e5;
const profil = (r) => tt(DROLE_LABEL[r] || r), wort = (w) => tt(SCHRITT_WORT["kette.schritt." + w.schritt] || w.schritt);
const seit = (iso, jetzt = Date.now()) => { const t = Date.parse(iso || ""); if (!Number.isFinite(t)) return ""; const n = Math.floor((jetzt - t) / ohneStunde); return `seit ${anzeigeTag(iso)}${n > 0 ? ` (${n} ${n === 1 ? "Tag" : "Tage"})` : ""}`; };
/** L'adresse du Wochenplan à la semaine de ce jour ; sans jour connu : le Wochenplan. */
const planPfad = (tag) => { const d = new Date(`${String(tag || "").slice(0, 10)}T12:00:00`); return Number.isNaN(d.getTime()) ? "/plan" : `/plan/kw${isoWeek(d)}-${isoJahr(d)}`; };

function wasWartet(w) {
  if (w.art === A.JA) return "wartet auf dein Ja";
  if (w.art === A.FEHLER) return "ging nicht";
  if (w.art === A.ZUSAGE) return w.wartetPerson ? `${w.wartetPerson} hat noch nicht zugesagt` : "Der Ersatz hat noch nicht zugesagt";
  if (w.art === A.STEHT) return "blockiert";
  if (w.art === A.FEHLT) return "die Aufgabe dazu fehlt";
  if (w.art === A.VORBEI) return "Die Schicht ist vorbei";
  return "wartet auf deine Aufgabe";
}
const kopf = (w) => [`${KETTE_NAME[w.kette] || "Kette"}${w.name ? `: ${w.name}` : ""}`, w.von ? `Schritt ${w.nr} von ${w.von}` : ""].filter(Boolean).join(" · ");

/** Une ligne, et son geste jusqu'au bout. */
function Zeile({ w, drole, name, halten, los }) {
  const [ja, setJa] = useState(false), [laeuft, setLaeuft] = useState(false), [erg, setErg] = useState(null);
  const tun = async (f) => { if (laeuft) return; halten(); setLaeuft(true); try { setErg(await f(await gesten())); } catch (e) { console.warn("[kette]", e); setErg({ ok: false, text: "Das hat nicht geklappt." }); } finally { setLaeuft(false); } };
  const zurueck = () => tun(async () => { await erg.zurueck(); return { ok: true, text: "Zurückgenommen." }; });
  const meine = (w.aufgaben || []).filter((a) => a.rolle === drole), fertig = !!(erg && erg.ok);
  const K = (text, onClick, art = "loes-ja", mehr = {}) => <button type="button" className={art} aria-busy={laeuft || undefined} disabled={laeuft} onClick={onClick} {...mehr}>{tt(text)}</button>;
  const kunde = w.schritt === KUNDE && w.art === A.JA && !ja;
  const knopf = w.art === A.VORBEI ? (ja ? <>{K("Ja, schließen", () => tun((g) => g.schliessen({ ketteId: w.ketteId, wer: name, rolle: drole })), "loes-ja", { "data-geste": "kette-schliessen-ja" })}{K("Später", () => setJa(false), "loes-weg")}</> : K("Kette schließen", () => setJa(true), "loes-ja", { "data-geste": "kette-schliessen" })) : w.art === A.ZUSAGE || (w.schritt === PLAN && w.art !== A.FEHLT) ? K("Im Plan öffnen", () => pfadOeffnen(planPfad(w.datum)), "loes-ja", { "data-geste": "kette-plan" })
    : w.art === A.JA || w.art === A.FEHLER ? (ja ? null : K(w.art === A.FEHLER ? "Schritt wiederholen" : kunde ? KUNDE_JA : "Ja geben", () => { halten(); setJa(true); }, "loes-ja", { "data-geste": "kette-ja" }))
      : w.art === A.FEHLT ? K("Aufgabe neu geben", () => tun((g) => g.aufgabeNeuGeben({ ketteId: w.ketteId, schritt: w.schritt, aufgabe: w.aufgabe, wer: name })), "loes-ja", { "data-geste": "kette-aufgabe-neu" })
        : meine.length ? K("Erledigt", () => tun((g) => g.aufgabeErledigt({ id: meine[0].id, wer: name, rolle: drole })), "loes-ja", { "data-geste": "kette-aufgabe-erledigt" })
          : K("Erinnern", () => tun((g) => g.erinnern(w)), "loes-ja", { "data-geste": "kette-erinnern" });
  return (
    <li className="kk-z" data-anker="lage.ketten.zeile" data-kette={w.kette} data-schritt={w.schritt} data-art={w.art}>
      <div className="kk-t">
        <b>{kunde ? tt(KUNDE_FRAGE) : wort(w)}</b>
        <span>{kopf(w)}</span>
        <span className={w.art === A.JA || w.art === A.AUFGABE ? "" : "kk-warn"}>{tt(wasWartet(w))}{w.art === A.STEHT ? ` ${tt("bei")} ${(w.bei || []).filter((r) => r !== drole).map(profil).join(", ") || tt("dir")}` : ""}{w.seit ? <span data-anker="lage.ketten.seit">, {seit(w.seit)}</span> : null}</span>
        {w.grund ? <span className="kk-warn" data-anker="lage.ketten.grund">{tt("Grund")}: {tt(w.grund)}</span> : null}
        {w.nebenbei ? <span data-anker="lage.ketten.nebenbei">{w.nebenbei.person || tt("Der Ersatz")} {tt("hat noch nicht zugesagt")}{w.nebenbei.seit ? `, ${seit(w.nebenbei.seit)}` : ""}</span> : null}
      </div>
      <div className="loes-r kk-g">{erg ? <span className={"loes-w" + (erg.ok ? "" : " nein")} role="status">{tt(erg.text)}</span> : null}
        {fertig ? (erg.zurueck ? K("Rückgängig", zurueck, "loes-z") : null) : <span className="loes"><span className="loes-haupt">{knopf}{kunde ? K(KUNDE_NEIN, () => tun((g) => g.kundeNein({ ketteId: w.ketteId, wer: name, rolle: drole })), "loes-weg", { "data-geste": "kette-kunde-nein" }) : null}</span></span>}</div>
      {ja && w.art === A.VORBEI ? (erg ? null : <p className="kk-ja sx-leer">{tt("Was schon gemacht ist, bleibt. Eine geschlossene Kette lässt sich nicht wieder öffnen.")}</p>) : ja ? <div className="kk-ja"><KetteJa kette={{ id: w.ketteId, schritt: w.schritt }} onZu={() => { setJa(false); los(); }} /></div> : null}
    </li>);
}

/** Chez les autres : qui, depuis quand, et la cloche. */
function Andere({ w }) {
  const [erg, setErg] = useState(null), [laeuft, setLaeuft] = useState(false), geht = w.art !== A.ZUSAGE && (w.bei && w.bei.length ? w.bei : w.fuer).length > 0;
  const bei = (w.bei && w.bei.length ? w.bei : w.fuer).map(profil).join(" oder ") || tt("niemand zuständig");
  const los = async () => { setLaeuft(true); try { setErg(await (await gesten()).erinnern(w)); } catch { setErg({ ok: false, text: "Die Erinnerung ging nicht raus." }); } finally { setLaeuft(false); } };
  return (
    <li className="kk-z" data-anker="lage.ketten.andere-zeile" data-kette={w.kette} data-schritt={w.schritt} data-art={w.art}>
      <div className="kk-t"><b>{bei}</b><span>{wort(w)} · {tt(w.art === A.JA ? "das Ja fehlt" : w.art === A.ZUSAGE ? wasWartet(w) : w.art === A.AUFGABE ? "Aufgabe offen" : wasWartet(w))}{w.seit ? `, ${seit(w.seit)}` : ""}</span><span>{kopf(w)}</span>{w.grund ? <span className="kk-warn">{tt("Grund")}: {tt(w.grund)}</span> : null}</div>
      <div className="loes-r kk-g">{erg ? <span className={"loes-w" + (erg.ok ? "" : " nein")} role="status">{tt(erg.text)}</span> : null}
        {geht && !(erg && erg.ok) ? <button type="button" className="loes-z" disabled={laeuft} onClick={los} data-geste="kette-erinnern">{tt("Erinnern")}</button> : null}</div>
    </li>);
}

const schluessel = (w) => `${w.id}:${w.art}:${w.aufgabe || ""}`;
const alt = (x, y) => (x.seit || "~").localeCompare(y.seit || "~");
export default function KettenKlar({ ketten: k, drole = null, name = "", oeffnen = null }) {
  // une ligne sur laquelle on agit reste à sa place, même quand la chaîne a déjà avancé : sinon le résultat et « Rückgängig » partiraient avec elle
  const [fest, setFest] = useState([]), halten = (w) => setFest((l) => (l.some((x) => schluessel(x) === schluessel(w)) ? l : [...l, w])), los = (w) => setFest((l) => l.filter((x) => schluessel(x) !== schluessel(w)));
  if (!k) return <p className="sx-leer" data-anker="lage.ketten.ungelesen">{tt("Die Ketten sind nicht gelesen.")}</p>;   // rien reçu : ni chute, ni faux 0
  const mir = [...fest, ...k.wartetAufDich.filter((w) => !fest.some((x) => schluessel(x) === schluessel(w)))].sort(alt), andere = [...k.andere].filter((x) => !x.ungelesen).sort(alt), je = (l) => new Set(l.map((x) => x.ketteId)).size;
  return (
    <section className="lage-ketten sx-karte" data-anker="lage.ketten" aria-labelledby="lage-ketten-t">
      <div className="sx-karte-kopf"><h3 className="sx-h" id="lage-ketten-t">{tt("Ketten")}</h3>
        <span className="sx-zaehler" data-anker="lage.ketten.laeuft">{zahlOderStrich(k.laeuft)} {tt(k.laeuft === 1 ? "läuft" : "laufen")}{k.vorbereitet ? ` · ${k.vorbereitet} ${tt("vorbereitet")}` : ""}{k.ablaeufe ? <span data-anker="lage.ketten.ablaeufe">· {k.ablaeufe} {tt(k.ablaeufe === 1 ? "Ablauf im Leitwerk" : "Abläufe im Leitwerk")}</span> : null}</span></div>
      {mir.length ? <ul className="kk" data-anker="lage.ketten.wartet">{mir.map((w) => <Zeile key={schluessel(w)} w={w} drole={drole} name={name} halten={() => halten(w)} los={() => los(w)} />)}</ul>
        : <p className="sx-leer" data-anker="lage.ketten.leer">{tt(leerSatz("Keine Kette wartet auf dich."))}</p>}
      {andere.length ? <details className="kk-a" data-anker="lage.ketten.andere" open>
        <summary>{je(andere)} {tt(je(andere) === 1 ? "Kette wartet auf ein anderes Profil." : "Ketten warten auf andere Profile.")}</summary>
        <ul className="kk">{andere.map((w) => <Andere key={`${w.id}:${w.art}`} w={w} />)}</ul></details> : null}
      {k.nichtGelesen ? <p className="sx-leer" data-anker="lage.ketten.ungelesen">{k.nichtGelesen} {tt(k.nichtGelesen === 1 ? "Kette ist nicht vollständig gelesen: Ob sie wartet, ist offen." : "Ketten sind nicht vollständig gelesen: Ob sie warten, ist offen.")}</p> : null}
      {oeffnen ? <button type="button" className="sx-alle-knopf" data-anker="lage.ketten.oeffnen" onClick={oeffnen}>{tt("Ketten öffnen")}</button> : null}
    </section>);
}
