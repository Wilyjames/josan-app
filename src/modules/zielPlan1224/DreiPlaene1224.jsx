// ============================================================
//  ZIEL → PLAN · zielPlan1224/DreiPlaene1224.jsx (ZWILLING-SMART-4, 24.12.2026) — T4 : la page calme « Ein Ziel, drei Pläne ».
//  Clé zwilling:ziel_drei_plaene_1224 (AUS : rend null, rien n'est calculé). Direction : prets/ZWILLING-RUHE-1224.md —
//  le but en une ligne, A, B, C côte à côte (l'un sous l'autre au téléphone), un chiffre fort par plan, le reste replié,
//  un seul bouton plein. Le calcul (dreiPlaene.js) se fait après l'affichage, un plan par tour : rien ne fige l'écran.
//  Les noms viennent de la liste des Mitarbeiter déjà chargée par l'app (`stand.sd`) ; le calcul lui-même n'en porte aucun.
//  Les montants : la ligne « Kosten » n'existe que pour qui a le droit de les voir. Rien n'est écrit ici : « übernehmen »
//  remet le plan choisi à `onUebernehmen` (la carte « Ja » de Wily, lot 3) ; sans cette porte, le bouton n'existe pas.
//  Tailles en rem (1px pour les traits seulement), aucune liste déroulante.
// ============================================================
import { dossierWahl } from "../../lib/zwilling/dossier1225.js"; import { beweisNach, beweisWeg, dossierMarke, vomDossierGeloest, zielAusDossier } from "./dossierZiel.js"; import { schritteVor, schritteNach, offenDazu, wartetZeile, auftragOhne, OHNE } from "./nachJa.js"; import { nachsehen, wartetSatz } from "./wartet1225.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { V2Stil } from "../v2/ansicht/Teile.jsx";
import { dreiPlaeneAn, dreiPlaeneSchritte } from "./dreiPlaene.js";
import { schritteImHintergrund } from "./hintergrund.js";
import { plusTage, isoWoche } from "../v2/kern/index.js";

const TAG_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
import { ZP_CSS, namenAus, nachweisText, unterschiedZeilen } from "./dreiPlaeneSicht.js";
import "./dreiPlaene1224.css"; import VorschlagMarke from "../gemeinsam/VorschlagMarke1226.jsx";
import { offeneZiele, wochenFehlen, zielAusOffen, TAGE_VORAUS } from "./offeneZiele.js"; import { uhrVon } from "./uhr.js";
import { auftragAus, wocheBild, ZP_TUER } from "./uebernehmen.js"; import { useLehrenVorschlag } from "../erfahrung/lehrenVorschlag1224.js"; import { usePlanErfahrung } from "./planErfahrung1225.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Ce qu'un plan écrirait : qui, quel jour, dans quelle fonction. Deux calculs qui rendent la même image proposent le même plan. */
const planBild = (p) => (p ? JSON.stringify([p.art, p.tage.map((t) => [t.tag, t.besetzt, t.personen.map((x) => [x.extern ? "" : x.id, x.rolle])])]) : "");

function Plan({ p, anders, namen, gewaehlt, onWahl }) {
  const eigene = p.tage.flatMap((t) => (t.besetzt ? t.personen.filter((x) => !x.extern) : [])), alleOffen = eigene.length > 0 && eigene.every((x) => x.nachweis !== "gueltig");   // alle offen : das sagt schon die Zeile « Nachweise », nicht noch einmal je Person
  return (
    <article className="zp-plan" data-plan={p.buchstabe} data-art={p.art} data-gewaehlt={gewaehlt ? "" : undefined} data-vorschlag="" aria-label={`${tt("Plan")} ${p.buchstabe}: ${tt(p.titel)}`}>
      <header><span className="zp-buchstabe" aria-hidden="true">{p.buchstabe}</span><span className="zp-titel"><b>{tt(p.titel)}</b><small>{tt(p.bevorzugt)}</small></span></header>
      <p className="zp-zahl"><b data-plan-stunden="">{p.stunden}</b>{tt("möglich")} · {p.schichten} {tt("von")} {p.schichtenGefragt} {tt("Schichten mit ganzem Team")}</p>
      {anders ? <p className="zp-anders" data-unterschied="">{tt(anders)}</p> : null}
      <dl className="zp-zeilen">
        <div><dt>{tt("Personen")}</dt><dd>{p.personen} {tt("eigene")}{p.externPosten ? ` · ${p.externPosten} ${tt("Posten extern")}` : ""}</dd></div>
        <div><dt>{tt("Nachweise")}</dt><dd data-zustand={p.nachweisOffen ? "zu_bestaetigen" : "bereit"}>{nachweisText(p, tt)}{p.nachweisAbgelaufen ? <small data-abgelaufen="">{tt(p.nachweisAbgelaufen.text)}</small> : null}{p.nachweisUngelesen ? <small data-abgelaufen="">{tt(p.nachweisUngelesen.text)}</small> : null}</dd></div>
        {p.mittel.every((m) => !m.gelesen) ? <div data-mittel="alle"><dt>{p.mittel.map((m) => tt(m.name)).join(", ")}</dt><dd>{tt("nicht gelesen")}</dd></div>
          : p.mittel.map((m) => <div key={m.art} data-mittel={m.art}><dt>{tt(m.name)}</dt><dd data-zustand={m.zustand || undefined}>{tt(m.text.slice(m.name.length + 2))}</dd></div>)}
        <div data-anfahrt=""><dt>{tt("Anfahrt")}</dt><dd>{((l) => <>{tt(l[0])}{l.slice(1).map((x) => <small key={x}>{tt(x)}</small>)}</>)((p.anfahrt ? p.anfahrt.text : "nicht gelesen").split(" · "))}{!p.betraegeVerborgen && p.anfahrt && p.anfahrt.sprit ? <small data-sprit="">{tt(p.anfahrt.sprit.text)}</small> : null}</dd></div>
        {p.betraegeVerborgen ? null : <div data-kosten=""><dt>{tt("Kosten")}</dt><dd>{tt(p.kosten || "nicht gemessen")}</dd></div>}
      </dl>
      <details data-plan-tage="">
        <summary>{tt("Wer an welchem Tag")}</summary>
        {p.tage.map((t) => (
          <div key={t.tag} className="zp-tag" data-tag={t.tag}>
            <span>{tt(t.name).slice(0, 2)} {t.datum.slice(0, 6)}</span>
            <span className="zp-leute">{t.besetzt ? t.personen.map((x, i) => (
              <span key={`${x.id || "x"}${i}`} data-extern={x.extern ? "" : undefined}>
                <span>{x.extern ? tt("Externe Verstärkung") : namen.get(x.id) || tt("eine Person")} <small>{x.rolle}</small></span>
                <small>{x.ruheDavor != null ? `${tt("Ruhe")} ${x.ruheText.split(": ")[1]}` : ""}{!x.extern && (x.abgelaufen || (!alleOffen && x.nachweis !== "gueltig")) ? <>{" "}<span data-offen="" title={x.abgelaufen ? tt("Erinnerung, kein Sperrgrund: bitte erneuern") : undefined}>{tt(x.abgelaufen ? "Nachweis abgelaufen" : "Nachweis offen")}</span></> : null}</small>
              </span>
            )) : <span data-offen="">{tt("kein ganzes Team")}</span>}</span>
          </div>
        ))}
      </details>
      <button type="button" className="v2e-knopf" data-klein="" aria-pressed={gewaehlt} data-plan-wahl={p.buchstabe} onClick={() => onWahl(p.buchstabe)}>{gewaehlt ? `${tt("Plan")} ${p.buchstabe} ${tt("gewählt")}` : `${tt("Plan")} ${p.buchstabe} ${tt("wählen")}`}</button>
    </article>
  );
}

/** Le but, modifiable : chantier, semaine, jours, équipe. Seulement des boutons et un champ de texte. */
//  Le volet reste ouvert pendant un nouveau calcul : ce qui a été touché à la main (`hand`) se lit tout de suite, deux clics rapides comptent deux fois.
function ZielWahl({ k, hand = {}, setZiel, heute, adresse = null }) {
  const montag = hand.montag || k.woche.montag, postenK = k.funktionen.map((f) => ({ funktion: f, anzahl: (k.team.find((p) => p.funktion === f) || { anzahl: 0 }).anzahl })), zahl = (f) => ((hand.posten || postenK).find((p) => p.funktion === f) || { anzahl: 0 }).anzahl;
  const mitHand = (z, h) => ({ ...z, hand: { ...z.hand, ...h } }), tageK = k.tage.map((t) => t.index);
  const posten = (f, d) => setZiel((z) => { const l = ((z.hand && z.hand.posten) || postenK).map((x) => (x.funktion === f ? { ...x, anzahl: Math.max(0, x.anzahl + d) } : x)); return mitHand({ ...z, anzahl: undefined, posten: l }, { posten: l }); });
  const da = new Set(hand.tage || tageK);
  const tag = (d) => setZiel((z) => { const s = new Set((z.hand && z.hand.tage) || tageK); if (s.has(d)) s.delete(d); else s.add(d); const l = [...s].sort((a, b) => a - b); return mitHand({ ...z, tage: l }, { tage: l }); });
  const woche = (n) => setZiel((z) => { const m = plusTage((z.hand && z.hand.montag) || k.woche.montag, 7 * n); return mitHand({ ...z, kw: undefined, jahr: undefined, montag: m }, { montag: m }); });
  const [name, setName] = useState(k.baustelle);
  const [adr, setAdr] = useState(adresse || "");
  //  pris une demi-seconde après la dernière lettre, à Entrée, ou en quittant le champ : attendre seulement la sortie du champ faisait perdre le clic sur « Plan B wählen » (25.12)
  const nameNehmen = () => { if (txt(name) && txt(name) !== k.baustelle) setZiel((z) => (txt(z.baustelle) === txt(name) ? z : { ...z, baustelle: txt(name) })); };
  useEffect(() => { if (!txt(name) || txt(name) === k.baustelle) return undefined; const uhr = setTimeout(nameNehmen, 600); return () => clearTimeout(uhr); }, [name]);   // eslint-disable-line react-hooks/exhaustive-deps
  const adrNehmen = () => { if (adresse !== null && txt(adr) !== txt(adresse)) setZiel((z) => (txt(z.adresse) === txt(adr) ? z : { ...z, adresse: txt(adr) })); };
  useEffect(() => { if (adresse === null || txt(adr) === txt(adresse)) return undefined; const uhr = setTimeout(adrNehmen, 900); return () => clearTimeout(uhr); }, [adr]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="zp-ziel" data-ziel-wahl="">
      <label>{tt("Baustelle")}<input type="text" value={name} data-ziel-baustelle="" onChange={(e) => setName(e.target.value)} onBlur={nameNehmen} onKeyDown={(e) => { if (e.key === "Enter") nameNehmen(); }} /></label>
      {adresse === null ? null : <label>{tt("Adresse der Baustelle (für die Anfahrt)")}<input type="text" value={adr} data-ziel-adresse="" onChange={(e) => setAdr(e.target.value)} onBlur={adrNehmen} onKeyDown={(e) => { if (e.key === "Enter") adrNehmen(); }} /></label>}
      <div className="zp-gruppe"><span>{tt("Woche")}</span><b>{k.woche.text}</b>
        <span className="v2e-wahl"><button type="button" data-ziel-woche="-" disabled={montag <= isoWoche(heute).montag} title={montag <= isoWoche(heute).montag ? tt("Vor der laufenden Woche wird nicht geplant.") : undefined} onClick={() => woche(-1)}>{tt("eine Woche früher")}</button><button type="button" data-ziel-woche="+" onClick={() => woche(1)}>{tt("eine Woche später")}</button></span></div>
      <div className="zp-gruppe"><span>{tt("Tage")}</span><span className="v2e-wahl" role="group" aria-label={tt("Tage")}>{TAG_KURZ.map((n, d) => <button key={n} type="button" disabled={plusTage(montag, d) < heute} title={plusTage(montag, d) < heute ? tt("Dieser Tag ist vorbei.") : undefined} aria-pressed={da.has(d) && plusTage(montag, d) >= heute} data-ziel-tag={d} onClick={() => tag(d)}>{tt(n)}</button>)}</span></div>
      {k.funktionen.map((f) => (
        <div key={f} className="zp-gruppe" role="group" aria-label={`${tt("Funktion")} ${f}`} data-ziel-funktion={f}><span><b>{zahl(f)}</b> × {f}</span>
          <span className="v2e-wahl"><button type="button" disabled={zahl(f) < 1} title={zahl(f) < 1 ? tt("Niemand mehr zum Abziehen.") : undefined} onClick={() => posten(f, -1)}>{tt("eine weniger")}</button><button type="button" onClick={() => posten(f, 1)}>{tt("eine mehr")}</button></span></div>
      ))}
      {k.annahmen.filter((a) => !a.gelernt).map((a) => <p key={a.feld} className="v2e-leise" data-annahme={a.feld}>{tt(a.text)}</p>)}
    </div>
  );
}

/** « Was passiert nach dem Ja? » : cinq lignes, avant ce qui va se faire, après ce qui s'est fait. */
const STAND_WORT = { macht: "wird gemacht", teil: "zum Teil", offen: "bleibt offen", nichts: "nichts zu tun", fertig: "gemacht" };
function NachJa({ schritte, titel }) {
  return <div className="zp-nachja" data-nach-ja=""><p className="zp-nachja-titel">{tt(titel)}</p>
    <ol>{schritte.map((s) => <li key={s.id} data-schritt={s.id} data-stand={s.stand}><span aria-hidden="true" /><b>{tt(s.name)}</b><small>{tt(s.wort || STAND_WORT[s.stand])}</small><p>{tt(s.text)}</p></li>)}</ol></div>;
}
/** « Was fehlt in den nächsten 7 Tagen » : un bouton par chantier ; un appui, et les trois plans se calculent pour ces places-là. */
const OFFEN_OBEN = 6;
function OffeneWahl({ liste, fehlen, aktiv, onWahl, aus, danach }) {
  const [alle, setAlle] = useState(false), i = liste.findIndex((o) => o.schluessel === aktiv), sicht = alle || liste.length <= OFFEN_OBEN ? liste : liste.filter((_, n) => n < OFFEN_OBEN || n === i);
  return (
    <div className="zp-offen" data-offene-ziele={liste.length}>
      <p className="zp-nachja-titel">{liste.length ? tt(danach ? "Weiter mit einem anderen Ziel" : `Was fehlt in den nächsten ${TAGE_VORAUS} Tagen`) : tt(fehlen.length ? "Im gelesenen Plan fehlt niemand." : `In den nächsten ${TAGE_VORAUS} Tagen fehlt niemand.`)}</p>
      {fehlen.length ? <p className="v2e-leise" data-offen-fehlt="">{`${tt("Nicht im Plan gelesen")}: ${fehlen.map((m) => `KW ${isoWoche(m).kw}`).join(", ")}`}</p> : null}
      {danach ? <p className="v2e-leise">{tt("Danach geht „Rückgängig“ hier nicht mehr.")}</p> : null}
      <div className="zp-offen-liste" role="group" aria-label={tt("Ziel wählen")}>
        {sicht.map((o) => <button key={o.schluessel} type="button" data-offen-ziel={o.schluessel} aria-pressed={o.schluessel === aktiv} disabled={aus} title={aus ? tt("Einen Moment: Es wird gerade eingetragen.") : undefined} onClick={() => onWahl(o)}><b>{o.baustelle}</b><small>{`${o.tage.map((t) => tt(t)).join(", ")} · ${o.uhrzeit.replace("-", "–") || tt("ohne Uhrzeit")} · ${o.posten} ${tt(o.posten === 1 ? "offener Posten" : "offene Posten")}`}</small></button>)}
        <button type="button" data-offen-ziel="neu" aria-pressed={!aktiv} disabled={aus} title={aus ? tt("Einen Moment: Es wird gerade eingetragen.") : undefined} onClick={() => onWahl(null)}><b>{tt("Neue Baustelle")}</b><small>{tt("Name, Woche und Team selbst wählen")}</small></button>
      </div>
      {liste.length > OFFEN_OBEN ? <button type="button" className="v2e-link" data-offen-alle="" onClick={() => setAlle((x) => !x)}>{alle ? tt("Weniger zeigen") : `${tt("Alle")} ${liste.length} ${tt("zeigen")}`}</button> : null}
    </div>
  );
}
const NACHJA_ZEILEN = new Set(["Im Plan", "Material", "Unterkunft", "Fahrten", "Team informieren"]);

function Karte({ dossierHand = null, offene = false, stand, heute, rolle, zielVon, onUebernehmen, onWocheLaden, onNeuLesen = null, tueren, wer, anfahrtVon, bettenVon }) {
  const lehren = useLehrenVorschlag(), [dossier, setDossier] = useState(() => (dossierHand && !zielVon ? dossierHand.lesen() : null)), [ziel, setZiel] = useState(() => ({ baustelle: "Neue Baustelle", ...(zielVon || zielAusDossier(dossier) || {}) }));
  //  « Ziel suchen » : sans dossier en main, le but de départ est la première Schicht où il manque quelqu'un ; dès que la personne choisit ou change, la page ne choisit plus
  const offenListe = useMemo(() => (offene && !dossier && !zielVon ? offeneZiele(stand, { heute, uhrJetzt: uhrVon(heute) }) : null), [offene, dossier, zielVon, stand, heute]), selbst = useRef(false);
  useEffect(() => { if (!offenListe || !offenListe.length || selbst.current) return; selbst.current = true; setZiel({ baustelle: "Neue Baustelle", ...zielAusOffen(offenListe[0]) }); }, [offenListe]);
  //  7 jours touchent souvent deux semaines : celle qui n'est pas en mémoire se relit une fois ; elle reste nommée si elle ne se lit pas
  const fehlen = useMemo(() => (offenListe ? wochenFehlen(stand, { heute }) : []), [offenListe, stand, heute]), geholt = useRef(new Set());
  useEffect(() => { if (onWocheLaden) for (const m of fehlen) if (!geholt.current.has(m)) { geholt.current.add(m); Promise.resolve().then(() => onWocheLaden(m)).catch(() => {}); } }, [fehlen, onWocheLaden]);
  //  le résultat et le choix ne valent que pour le but qui les a produits : un but changé les efface sans attendre
  const erfahrung = usePlanErfahrung(ziel.baustelle, heute);
  const marke = useMemo(() => ({}), [stand, heute, ziel, rolle, anfahrtVon, lehren, erfahrung]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  L'app relit son plan pendant que la page est ouverte (surtout devant la ville) : tant que le but, le jour et le droit sur les montants sont les mêmes, le dernier résultat
  //  complet reste à l'écran pendant le nouveau calcul, et le choix reste si le même plan en ressort. L'écriture relit la semaine de toute façon (args.gesehen).
  const frage = useMemo(() => ({}), [heute, ziel, rolle]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [erg, setErg] = useState({ marke: null, frage: null, r: null, k: null });   // k : le dernier but lu, il tient le volet « Ziel ändern » pendant le calcul suivant
  const [gew, setGew] = useState({ frage: null, b: null, bild: "" });
  const r = erg.marke === marke || (erg.frage === frage && erg.r && erg.r.fertig) ? erg.r : null, planVon = (b) => ((r && r.plaene) || []).find((p) => p.buchstabe === b) || null;
  const wahl = gew.frage === frage && gew.b && planBild(planVon(gew.b)) === gew.bild ? gew.b : null;
  //  un but changé garde la hauteur de la carte pendant le calcul : le volet ne saute pas sous le doigt
  const mitte = useRef(null), [hoch, setHoch] = useState(0);
  const zielSetzen = (f) => { selbst.current = true; setHoch(mitte.current ? mitte.current.offsetHeight : 0); setZiel((z) => f(vomDossierGeloest(z, erg.k))); };
  const offenWahl = (o) => { selbst.current = true; setHoch(mitte.current ? mitte.current.offsetHeight : 0); setGetan(null); setFehler(""); setNeuGerechnet(false); setVor({ frage: null, b: null, bild: "", a: null }); setGew({ frage: null, b: null, bild: "" }); setErg((e) => ({ ...e, k: null })); setZiel({ baustelle: "Neue Baustelle", ...(o ? zielAusOffen(o) : {}) }); };
  const vorgemerkt = useRef("");
  const setWahl = (f) => { const b = f(wahl); if (dossier) vorgemerkt.current = dossier.id; setGew({ frage, b, bild: planBild(planVon(b)) }); if (dossier && ziel.kaesten) dossierHand.aendern(dossier.id, (d) => dossierWahl(d, { variante: b })); };
  //  la variante choisie avant (ici, dans la ville, chez Wily) est déjà marquée au retour ; seulement marquée : rien n'est préparé ni écrit
  const schonWahl = dossier && ziel.kaesten && r && r.fertig && !gew.b && dossier.variante && planVon(dossier.variante) ? dossier.variante : null;
  useEffect(() => { if (!schonWahl || vorgemerkt.current === dossier.id) return; vorgemerkt.current = dossier.id; setGew({ frage, b: schonWahl, bild: planBild(planVon(schonWahl)) }); }, [schonWahl]);   // eslint-disable-line react-hooks/exhaustive-deps
  const namen = useMemo(() => namenAus(stand && stand.sd), [stand]);
  //  le oui et le retour : `vor` = ce qui sera écrit, montré avant le oui ; `getan` = ce qui a été écrit (il survit à la relecture du plan)
  const [vorS, setVor] = useState({ frage: null, b: null, bild: "", a: null });
  const [getan, setGetan] = useState(null);
  const [laeuft, setLaeuftBild] = useState(false), schreibt = useRef(false), setLaeuft = (x) => { schreibt.current = x; setLaeuftBild(x); };   // `schreibt` : vu tout de suite, un deuxième appui avant le rendu ne repart pas
  const [fehler, setFehler0] = useState(""), [fehlt, setFehlt] = useState(null), setFehler = (t, schritt = null) => { setFehler0(t); setFehlt(schritt); }, [neuGerechnet, setNeuGerechnet] = useState(false);
  //  la semaine du but pas encore en mémoire : la page la fait relire elle-même, une fois par semaine demandée
  const [lade, setLade] = useState({ montag: null, text: "", stand: "" }), [versuch, setVersuch] = useState(0), gefragt = useRef(null);
  const fehltMontag = r && r.gelesen === false && r.fehlt ? r.fehlt[0] : null;
  const ladeText = lade.montag === fehltMontag ? lade.text : "", ladeStand = lade.montag === fehltMontag && lade.stand ? lade.stand : "laeuft";
  useEffect(() => {
    const k = `${fehltMontag}|${versuch}`;
    if (!fehltMontag || !onWocheLaden || gefragt.current === k) return;
    gefragt.current = k;
    const nein = (x) => setLade({ montag: fehltMontag, text: (x && x.text) || "Der Wochenplan dieser Woche ist gerade nicht lesbar.", stand: x && x.fehlt ? "fehlt" : "fehler" });
    Promise.resolve().then(() => onWocheLaden(fehltMontag)).then((x) => { if (!(x && x.ok)) nein(x); }, () => nein(null));
  }, [fehltMontag, onWocheLaden, versuch]);
  const wocheJetzt = useMemo(() => { const w = vorS.a && vorS.a.ok && stand && Array.isArray(stand.weeks) ? stand.weeks.find((x) => x && txt(x.tag) === vorS.a.args.weekTag) : null; return w ? wocheBild(w) : null; }, [stand, vorS]);
  //  ce qui a été montré avant le oui ne vaut que pour ce plan, et tant que la semaine est encore celle qui a été lue
  const vor = vorS.a && vorS.frage === frage && vorS.b === wahl && vorS.bild === gew.bild && (!vorS.a.ok || wocheJetzt === vorS.a.args.gesehen) ? vorS.a : null, eingetragen = !!getan && getan.status === "eingetragen";
  //  ce qui sera écrit, lits compris (betten.js) : lu au moment du clic, montré avant le oui
  const [vorbereitet, setVorbereitet] = useState(false);
  const probe = ziel.probe === true;   // Probe, aperçu, passé : on regarde, on n'écrit pas (contrat : dossierLoesen rend null)
  const vorbereiten = async () => {
    setFehler(""); setNeuGerechnet(false); const a = auftragAus(gewaehlt, r, stand, { adresse: txt(ziel && ziel.adresse) });
    const merken = (x) => setVor({ frage, b: wahl, bild: gew.bild, a: x });
    if (!bettenVon || !a.ok) { merken(a); return; }
    setVorbereitet(true); let x; try { x = await bettenVon(a, stand); } catch { x = { ...a, offen: ["Die Unterkünfte sind nicht gelesen: kein Bett wird reserviert.", ...a.offen] }; }
    setVorbereitet(false); merken(x);
  };
  const VOR = vor;
  const ja = async (ohne = null) => {
    if (!VOR || !VOR.ok || laeuft || schreibt.current) return; const vor = ohne ? auftragOhne(VOR, ohne) : VOR; if (ohne) setVor((v) => ({ ...v, a: vor })); setLaeuft(true); setFehler("");
    let x; try { x = await tueren[ZP_TUER.NEHMEN]({ ...vor.args, von: wer }); } catch { x = { ok: false, refus: { text: "Der Plan wurde nicht gespeichert." } }; }
    setLaeuft(false);
    //  le plan a changé depuis le calcul : rien n'est écrit ; la semaine se relit et les trois plans se refont d'eux-mêmes
    if (x && x.ok === false && x.refus && x.refus.code === "geaendert" && onNeuLesen && schritteVor(vor)) {
      setLaeuft(true); const g = await Promise.resolve().then(() => onNeuLesen(r.ziel.woche.montag)).catch(() => null); setLaeuft(false);
      if (g && g.ok) { setVor({ frage: null, b: null, bild: "", a: null }); setGew({ frage: null, b: null, bild: "" }); setNeuGerechnet(true); return; }
    }
    if (!x || x.ok === false) { setFehler((x && x.refus && x.refus.text) || "Der Plan wurde nicht gespeichert.", x && x.schritt && !x.teil && OHNE[x.schritt] ? x.schritt : null); return; }
    const am = new Date().toISOString(); let imDossier = null;
    if (dossier && dossierHand) { const w = stand.weeks.find((y) => y && txt(y.tag) === vor.args.weekTag); if (dossierHand.aendern(dossier.id, (d) => beweisNach(d, w, x, am))) imDossier = { id: dossier.id, am }; }
    setGetan({ status: "eingetragen", args: vor.args, zeilen: vor.zeilen, ergebnis: x, hinweisDazu: txt(txt(x.hinweis).replace(wartetSatz(x.wartet), "")), schritteVorher: schritteVor(vor), schritte: schritteNach(schritteVor(vor), x), imDossier });
  };
  //  un service n'a pas répondu : l'écriture attend sur l'appareil. On regarde jusqu'à ce qu'elle soit partie, puis la ligne dit ce que le serveur a.
  const wartend = !!(getan && getan.status === "eingetragen" && !laeuft && Object.values(getan.ergebnis.wartet || {}).includes("wartet"));
  useEffect(() => {
    if (!wartend) return undefined; let lebt = true, uhr = null; const e0 = getan.ergebnis;
    const schauen = async () => { const e = await nachsehen(e0).catch(() => null); if (!lebt) return; if (e) setGetan((g) => (g && g.ergebnis === e0 ? { ...g, ergebnis: e, schritte: schritteNach(g.schritteVorher, e) } : g)); else uhr = setTimeout(schauen, 3000); };
    uhr = setTimeout(schauen, 3000); return () => { lebt = false; clearTimeout(uhr); };
  }, [wartend, getan]);
  const zurueck = async () => {
    if (!getan || laeuft || schreibt.current) return; setLaeuft(true); setFehler("");
    let x; try { x = await tueren[ZP_TUER.ZURUECK]({ weekTag: getan.args.weekTag, baustelle: getan.args.baustelle, ergebnis: getan.ergebnis, von: wer }); } catch { x = { ok: false, refus: { text: "Es wurde nichts zurückgenommen." } }; }
    setLaeuft(false);
    if (!x || x.ok === false) { setFehler((x && x.refus && x.refus.text) || "Es wurde nichts zurückgenommen."); return; }
    if (getan.imDossier) dossierHand.aendern(getan.imDossier.id, (d) => beweisWeg(d, getan.imDossier.am));
    setGetan({ ...getan, status: "zurueck", hinweis: x.hinweis || null });
  };
  //  un autre dossier, ou d'autres choses cochées, pendant que la page est ouverte : le but suit. Un plan écrit dont le « Rückgängig » attend reste à l'écran ; il suit après.
  const [ruf, setRuf] = useState(0), fest = !!getan || laeuft;
  useEffect(() => (dossierHand && !zielVon ? dossierHand.abonnieren(() => setRuf((n) => n + 1)) : undefined), [dossierHand, zielVon]);
  useEffect(() => { if (!ruf || fest) return undefined;
    const uhr = setTimeout(() => { const d = dossierHand.lesen(), z = zielAusDossier(d); if (!z || dossierMarke(d) === dossierMarke(dossier)) return; vorgemerkt.current = ""; setDossier(d); setVor({ frage: null, b: null, bild: "", a: null }); setGew({ frage: null, b: null, bild: "" }); setZiel({ baustelle: "Neue Baustelle", ...z }); }, 0);
    return () => clearTimeout(uhr); }, [ruf, fest]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  un plan par tour : le premier affichage n'attend pas la recherche, et un but changé arrête le calcul d'avant
  useEffect(() => {
    if (eingetragen) return undefined;   // le plan est pris : rien à recalculer tant qu'il n'est pas repris
    let lebt = true, uhr = null; const o = { heute, ziel, rolle, anfahrt: anfahrtVon ? anfahrtVon(ziel) : null, lehren, erfahrung };
    const zeigen = (x) => setErg((e) => (e.frage === frage && e.r && e.r.fertig && x.gelesen && !x.fertig ? e : { marke, frage, r: x, k: x.ziel || e.k }));
    //  dans un Worker : l'écran reste vivant ; sans Worker, le même calcul ici, un plan par tour
    const aufDerSeite = (st, op) => {
      const g = dreiPlaeneSchritte(st, op);
      const schritt = () => { if (!lebt) return; let x; try { x = g.next(); } catch { x = { done: true }; } if (x.done) return; zeigen(x.value); if (!x.value.fertig) uhr = setTimeout(schritt, 0); };
      uhr = setTimeout(schritt, 0);
    };
    const halt = schritteImHintergrund(stand, o, (x) => { if (lebt) zeigen(x); }, (st, op) => { if (lebt) aufDerSeite(st, op); });
    return () => { lebt = false; halt(); if (uhr) clearTimeout(uhr); };
  }, [stand, heute, ziel, rolle, marke, frage, eingetragen, anfahrtVon, lehren, erfahrung]);

  const k = r && r.ziel, plaene = (r && r.plaene) || [], gewaehlt = plaene.find((p) => p.buchstabe === wahl) || null;
  const unterschiede = unterschiedZeilen(plaene, namen);
  const titel = k ? `${k.baustelle} · KW ${k.woche.kw} · ${k.personenJeSchicht} ${tt(k.personenJeSchicht === 1 ? "Person je Schicht" : "Personen je Schicht")}` : txt(ziel.baustelle);
  const offenWahlTeil = offenListe ? <OffeneWahl liste={getan && getan.status === "eingetragen" ? offenListe.filter((o) => o.schluessel !== ziel.schluessel) : offenListe} fehlen={fehlen} aktiv={ziel.kaesten ? ziel.schluessel : ""} aus={laeuft} danach={!!getan && getan.status === "eingetragen"} onWahl={offenWahl} /> : null;
  return (
    <section className="v2e zp" data-anker="v2.ziel.drei_plaene" data-drei-plaene="" aria-label={tt("Ein Ziel, drei Pläne")}>
      <V2Stil /><style>{ZP_CSS}</style>
      <div className="v2e-karte" aria-busy={!r || !r.fertig}>
        <p className="v2e-ueber">{tt("Ein Ziel · drei Pläne · echter Plan")}</p>
        {getan && getan.status === "eingetragen" ? null : offenWahlTeil}
        <div className="zp-kopf"><h3 data-ziel-titel="">{titel}</h3>{k ? <span className="v2e-leise">{[k.woche.text.split(" (")[1].replace(")", ""), k.tage.map((t) => tt(TAG_KURZ[t.index])).join(", "), k.schicht.text].filter(Boolean).join(" · ")}</span> : null}</div>
        <div className="zp-mitte" ref={mitte} style={hoch && !getan && (!r || (r.gelesen && !r.fertig)) ? { minHeight: hoch } : undefined}>
        {getan ? (
          <div className="zp-getan" data-getan={getan.status} role="status">
            <p className="v2e-satz">{getan.status === "eingetragen" ? `${tt("Eingetragen")}: ${getan.args.baustelle}, ${tt("Plan")} ${getan.args.plan}.` : `${tt("Zurückgenommen")}: ${getan.args.baustelle} ${tt(getan.ergebnis.neu == null ? "hat die Posten wieder offen." : "steht nicht mehr im Wochenplan.")}`}</p>
            {getan.status === "eingetragen" ? <dl className="zp-zeilen">{getan.zeilen.filter(([a]) => !getan.schritte || !NACHJA_ZEILEN.has(a)).map(([a, b]) => <div key={a} data-getan-zeile={a}><dt>{tt(a)}</dt><dd>{(wartetZeile(getan.ergebnis, { Unterkunft: "unterkunft", Fahrten: "fahrten" }[a], b) || { text: b }).text}</dd></div>)}</dl> : null}
            {getan.status === "eingetragen" && getan.schritte ? <NachJa schritte={getan.schritte} titel="Was gemacht ist" /> : null}
            {getan.status === "eingetragen" && getan.hinweisDazu && !(getan.schritte && /^Team informieren:/.test(getan.hinweisDazu)) ? <p className="v2e-leise">{tt(getan.hinweisDazu)}</p> : null}
            {getan.status === "zurueck" && getan.hinweis ? <p className="v2e-leise" data-zurueck-hinweis="">{tt(getan.hinweis)}</p> : null}
            {fehler ? <p className="zp-fehler" role="alert" data-fehler="">{tt(fehler)}</p> : null}
            <div className="zp-fuss">
              <p>{getan.status === "eingetragen" && getan.schritte ? tt("„Rückgängig“ nimmt alles zusammen zurück, und das Team bekommt Bescheid.") : getan.status === "eingetragen" ? tt("Die Personen erfahren es erst mit „Plan senden“.") : tt("Der Wochenplan ist wieder wie vorher.")}</p>
              {getan.status === "eingetragen" ? <button type="button" className="v2e-knopf" data-zurueck="" disabled={laeuft} onClick={zurueck}>{laeuft ? tt("Wird zurückgenommen …") : tt("Rückgängig")}</button>
                : <button type="button" className="v2e-knopf" data-neu-rechnen="" onClick={() => { setGetan(null); setFehler(""); setVor({ frage: null, b: null, bild: "", a: null }); setGew({ frage: null, b: null, bild: "" }); }}>{tt("Neu rechnen")}</button>}
            </div>
          </div>
        ) : !r ? <p className="v2e-satz" data-rechnet="">{tt("Der Zwilling rechnet drei Pläne …")}</p>
          : !r.gelesen ? (
            <div className="zp-fuss" data-nicht-geladen="" data-laden={ladeStand}>
              <p>{onWocheLaden && r.fehlt && !ladeText ? `${tt("Der Wochenplan der")} ${r.woche.text} ${tt("wird geladen …")}` : ladeText ? tt(ladeText) : r.woche ? `${tt("Der Wochenplan der")} ${r.woche.text} ${tt("ist noch nicht geladen.")}` : tt("Der Wochenplan ist noch nicht geladen.")}</p>
              {onWocheLaden && r.fehlt && ladeStand === "fehler" ? <button type="button" className="v2e-knopf" data-woche-laden="" onClick={() => { setLade({ montag: null, text: "", stand: "" }); setVersuch((n) => n + 1); }}>{tt("Noch einmal")}</button> : null}</div>
          ) : (
            <>
              {neuGerechnet ? <p className="zp-neu" role="status" data-neu-gerechnet="">{tt("Der Plan hat sich inzwischen geändert. Es wurde nichts eingetragen. Diese Pläne sind neu gerechnet: Wähle bitte noch einmal.")}</p> : null}
              {r.satz ? <p className="v2e-satz" data-ziel-satz="">{tt(r.satz)}</p> : null}
              {k && k.dossier && k.dossier.satz ? <p className="zp-da" data-dossier="">{tt(k.dossier.satz)}</p> : null}
              {k && k.schonDa ? <p className="zp-da" data-schon-da="">{tt(k.schonDa.satz)} <button type="button" className="v2e-link" data-zusaetzlich="" onClick={() => zielSetzen((z) => ({ ...z, zusaetzlich: !k.schonDa.zusaetzlich }))}>{tt(k.schonDa.zusaetzlich ? "Personen, die schon da sind, mitzählen" : `Stattdessen ${k.personenJeSchicht} zusätzliche einplanen`)}</button></p> : null}
              {k && k.gelernt && k.gelernt.length ? <div className="zp-gelernt" data-gelernt-zeilen="">{k.gelernt.map((g) => <p key={g.feld} data-gelernt-zeile={g.feld}>{tt(g.text)}</p>)}</div> : null}
              {plaene.length ? <VorschlagMarke /> : null}
              {plaene.length || !r.fertig ? (
                <div className="zp-drei" data-plaene={plaene.length}>
                  {plaene.map((p, i) => <Plan key={p.buchstabe} p={p} anders={unterschiede[i]} namen={namen} gewaehlt={wahl === p.buchstabe} onWahl={(b) => setWahl((w) => (w === b ? null : b))} />)}
                  {!r.fertig ? <div className="zp-wartet" data-wartet="" role="status">{`${tt("Plan")} ${["A", "B", "C"][plaene.length]} ${tt("wird gerechnet …")}`}</div> : null}
                </div>
              ) : null}
              {gewaehlt && vor ? (
                <div className="zp-vor" data-vor="" role="group" aria-label={tt("Vor dem Eintragen")}>
                  <p><b>{vor.ok ? tt(vor.text) : tt(vor.halt)}</b></p>
                  {vor.ok ? <dl className="zp-zeilen">{vor.zeilen.filter(([a]) => !schritteVor(vor) || !NACHJA_ZEILEN.has(a)).map(([a, b]) => <div key={a}><dt>{tt(a)}</dt><dd>{b}</dd></div>)}</dl> : null}
                  {schritteVor(vor) ? <NachJa schritte={schritteVor(vor)} titel="Was passiert nach dem Ja?" /> : null}
                  {vor.ok ? (schritteVor(vor) ? offenDazu(vor) : vor.offen).map((o) => <p key={o} className="v2e-leise" data-offen-hinweis="">{tt(o)}</p>) : null}
                  {fehler ? <p className="zp-fehler" role="alert" data-fehler="">{tt(fehler)}</p> : null}
                  <div className="zp-fuss"><p>{vor.ok ? tt(schritteVor(vor) ? "Ein Druck genügt. Ein „Rückgängig“ nimmt alles zusammen zurück, und das Team bekommt Bescheid." : "Es wird erst mit deinem Ja eingetragen.") : ""}</p>
                    <span className="zp-knoepfe"><button type="button" className="v2e-knopf" data-nein="" disabled={laeuft} onClick={() => { setVor({ frage: null, b: null, bild: "", a: null }); setFehler(""); }}>{tt("Abbrechen")}</button>
                      {vor.ok && fehlt ? <button type="button" className="v2e-knopf" data-ohne={fehlt} disabled={laeuft} onClick={() => ja(fehlt)}>{tt(OHNE[fehlt].knopf)}</button> : null}
                      {vor.ok ? <button type="button" className="v2e-knopf" data-haupt="" data-ja="" disabled={laeuft} onClick={() => ja()}>{laeuft ? tt("Wird eingetragen …") : tt(fehlt ? "Noch einmal versuchen" : schritteVor(vor) ? "Einsetzen und alles mitregeln" : "Ja, eintragen")}</button> : null}</span></div>
                </div>
              ) : gewaehlt ? (
                <div className="zp-fuss" data-gewaehlt-fuss="">
                  <p><b>{`${tt("Plan")} ${gewaehlt.buchstabe} · ${tt(gewaehlt.titel)}`}</b>: {tt(gewaehlt.satz)}</p>
                  {probe ? <p className="v2e-leise" data-probe="">{tt("Das ist eine Probe: Hier wird nichts eingetragen.")}</p> : tueren ? <button type="button" className="v2e-knopf" data-haupt="" data-plan-uebernehmen={gewaehlt.buchstabe} disabled={vorbereitet} title={vorbereitet ? tt("Dieser Plan ist schon vorbereitet.") : undefined} onClick={vorbereiten}>{`${tt("Plan")} ${gewaehlt.buchstabe} ${tt("übernehmen")}`}</button>
                    : onUebernehmen ? <button type="button" className="v2e-knopf" data-haupt="" data-plan-uebernehmen={gewaehlt.buchstabe} onClick={() => onUebernehmen(gewaehlt, r)}>{`${tt("Plan")} ${gewaehlt.buchstabe} ${tt("übernehmen")}`}</button> : null}
                </div>
              ) : null}
            </>
          )}
        </div>
        {getan && getan.status === "eingetragen" ? offenWahlTeil : null}
        {erg.k && !getan ? <details data-ziel-aendern=""><summary>{tt("Ziel ändern")}</summary><ZielWahl k={erg.k} hand={ziel.hand} setZiel={zielSetzen} heute={heute} adresse={anfahrtVon ? txt(ziel.adresse) : null} /></details> : null}
        {r && r.nachweis && !getan ? <p className="v2e-leise" data-ziel-nachweis="">{tt(r.nachweis)}</p> : null}
        {r && r.gelesen && !getan && (r.nacht || (r.hinweise && r.hinweise.length) || r.grenzen) ? (
          <details data-ziel-mehr=""><summary>{tt("Wie gerechnet wurde")}</summary>
            {r.nacht ? <p className="v2e-leise">{tt(r.nacht.text)}</p> : null}
            {(r.hinweise || []).map((h) => <p key={h} className="v2e-leise">{tt(h)}</p>)}
            {(r.grenzen || []).map((g) => <p key={g} className="v2e-leise">{tt(g)}</p>)}
            {r.quellenFehlen && r.quellenFehlen.length ? <p className="v2e-leise" data-fehlt="">{tt("nicht gelesen")}: {r.quellenFehlen.map((q) => tt(q)).join(", ")}</p> : null}
          </details>
        ) : null}
      </div>
    </section>
  );
}

/**
 * La carte. Clé AUS : null (aucun crochet n'est appelé, rien n'est calculé).
 * @param dossierHand    le dossier en main (dossierHand.js { lesen, abonnieren, aendern }) : il donne le but, reçoit la variante choisie et la preuve ; `ziel` donné : il n'est pas lu
 * @param ziel           le but de départ { baustelle, anzahl, kw … } (Wily le remplit depuis la phrase)
 * @param tueren         les deux portes de uebernehmen.js (`zielPlanTueren()`) : la carte demande elle-même le « Ja », écrit, puis offre « Rückgängig » ;
 *                       l'hôte ne les donne qu'à qui a le droit d'écrire le plan. Absent : `onUebernehmen`.
 * @param bettenVon      (ordre, stand) → l'ordre avec les lits à réserver (betten.js `mitBetten`) ; absent : le plan seul, comme avant
 * @param onUebernehmen  (plan, ergebnis) → la carte « Ja » de Wily ; les deux absents : pas de bouton
 * @param onWocheLaden   (montag) → faire charger la semaine du but ; absent : pas de bouton
 * @param onNeuLesen     (montag) → relire la semaine quand le plan a changé entre le calcul et le oui ; absent : la phrase seule
 */
export function DreiPlaene({ dossierHand = null, offene = false, stand, heute, rolle = null, ziel = null, onUebernehmen = null, onWocheLaden = null, onNeuLesen = null, tueren = null, wer = "", an = dreiPlaeneAn, anfahrtVon = null, bettenVon = null }) {
  if (!an()) return null;
  return <Karte dossierHand={dossierHand} offene={offene} stand={stand} heute={heute} rolle={rolle} zielVon={ziel} onUebernehmen={onUebernehmen} onWocheLaden={onWocheLaden} onNeuLesen={onNeuLesen} tueren={tueren} wer={wer} anfahrtVon={anfahrtVon} bettenVon={bettenVon} />;
}
