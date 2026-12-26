// ============================================================
//  MATERIAL JE BAUSTELLE — Ausgabe und Rückgabe Baustelle für Baustelle
//  (Inhaber-Auftrag 30.10.2026, ~22:55 Paris).
//
//  Die Hauptansicht des Material-Moduls gruppiert nach Baustelle: je
//  Baustelle, was dort ist (ausgegeben, noch nicht zurück), mit Menge,
//  Person, QR-Einheiten und Alter in Tagen; offene und überfällige
//  Rückgaben sind gezählt. Je Baustelle eine SAMMEL-RÜCKGABE (alle oder
//  ausgewählte Positionen, Mengen, Teilrückgabe, Zustand ok/defekt/fehlt)
//  und eine SAMMEL-AUSGABE (mehrere Artikel in einem Schritt).
//
//  Beide Gesten schreiben über die BESTEHENDE Tür `bewegungBuchen`
//  dieselben Einzelbuchungen wie heute (baustellenSicht.js) — additiv,
//  nichts migriert. Die Einzelbuchungen bleiben im Journal das Detail.
//
//  Such- und Filterleiste: die gemeinsame Komponente `ModulNavigation`
//  (K1-NAVI, feat/modul-navigation, RENDU #43 6534548131) — Suche
//  (Artikel, Nummer/QR, Baustelle, Person), Filter (Baustelle, Status,
//  Kategorie, Zeitraum mit KW-Schalter), Gruppierung je Baustelle. Die
//  Regel selbst ist `baustellenFiltern` (baustellenSicht.js); ein Prop
//  `filter` ersetzt den Zustand der Leiste (Bänke).
// ============================================================
import { oderLuecke, leerSatz, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import ModulNavigation from "../../gemeinsam/ModulNavigation.jsx";
import { useModulNavigation } from "../../gemeinsam/useModulNavigation.js"; import { useBerlinJetzt } from "../hooks.js";
import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { tt } from "../../../i18n.js";   // A4 25.12 : die Folge vor jeder Geste
import { clean } from "../../../lib/format.js";
import { berlinDatum, berlinTagPlus } from "../../../lib/dates.js";
import { artikelStand, matKategorieLabel, normName } from "../logic.js";
import {
  baustellenGruppen, baustellenZaehler, baustellenFiltern, navFilter,
  sammelRueckgabePlan, sammelAusgabePlan, sammelAusfuehren,
} from "../baustellenSicht.js";
// HOTFIX material-artikelweise (Inhaber 02.11.) — je Baustelle die geplanten Artikel, Ausgabe und Rückgabe Artikel für Artikel ; der QR gilt nur dem Artikel.
import { planListeJeBaustelle, planListeFuer } from "../radarPlan.js";
import { ausgabeListe, ausgabeStand, baustellenMitPlan, scanZiel, baustelleBilanz } from "../baustelleArtikelweise.js";
import { offeneMeldungen } from "../nichterhalten.js";
import AusgabeArtWahl from "./AusgabeArtWahl.jsx"; import { ausgabeAblageFotoAn, uebergabeFelder, ablageFehler } from "../ausgabeArt.js"; import { prepFile, saveFile } from "../../../lib/files.js";   // HOTFIX ausgabe-art (Inhaber 13.11.)
import { materialLehrenAn } from "../lehrenAmOrt.js"; import LehrenNebenan from "../../zwillingRegler/r36/LehrenNebenan.jsx";   /* N4 13.12 · ligne 130 (zwilling:material_lehren_1213, AUS : rien) */ import MaterialScan from "./MaterialScan.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // 11.11 · revue c-material : « 5,5 » d'un article au mètre devenait 55 dans un champ numérique natif (AUD-D09-301, M1C-03)
import { seitTageText } from "../verfolgungWorte.js";   // 22.11 : « seit 40 Tagen » (datif) ; « älteste: 40 Tage » garde tageText

const zahlDe = (x) => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString("de-DE");
const tageText = (t) => (t == null ? "—" : t === 0 ? tt("heute") : t === 1 ? "1 " + tt("Tag") : `${t} ${tt("Tage")}`);
// 11.11.2026 · BUGS-947 · S169-4/6 (fenêtre c-material) — « 4 Position(en) offen · 77 »
// additionnait les quantités d'une Baustelle À TRAVERS LES UNITÉS : 20 Stück,
// 50 Meter et 7 Rollen devenaient « 77 », un nombre que personne n'a mesuré et
// qui se lisait comme des pièces. Chaque unité se dit pour elle-même
// (`mengenJeEinheit`, baustellenSicht.js) ; un groupe construit à la main sans
// ce champ garde la somme brute d'aujourd'hui, telle quelle.
const mengenWort = (g) => {
  const t = (g && g.mengenJeEinheit) || null;
  if (t && t.length) return t.map((x) => `${zahlDe(x.menge)} ${x.einheit}`).join(" · ");
  return g && g.mengeOffen != null ? zahlDe(g.mengeOffen) : "";
};

export default function MaterialBaustellen({ mat, inventar = [], bewegungen = [], rueckgaben = [], verbrauch = null, weeks = [],
  mitarbeiter = [], wer = null, toast = null, darfSchreiben = false, baustellen = [], geplanteAuf = () => [],
  filter = null, sprung = null, wocheVon = "" }) {
  // 11.11 · revue : l'heure est une dépendance (useBerlinJetzt, hooks.js, S174-7) —
  // sans elle « überfällig » et « seit X Tage » gèlent dans une session ouverte toute la journée.
  const jetzt = useBerlinJetzt();
  const gruppenAlle = useMemo(() => baustellenGruppen({ inventar, bewegungen, rueckgaben, weeks, now: jetzt }),
    [inventar, bewegungen, rueckgaben, weeks, jetzt]);
  const nav = useModulNavigation("material", { standard: { gruppe: "baustelle", filter: { baustelle: [], status: "", kategorie: "", zeitraum: "" } } });
  const wirkFilter = useMemo(() => { const f = filter || navFilter(nav); return wocheVon && !f.zeitraum ? { ...f, von: wocheVon, bis: berlinTagPlus(wocheVon, 6) } : f; }, [filter, nav, wocheVon]);   // 25.12 (Chef) : die Woche oben, solange kein eigener Zeitraum gewählt ist
  // r3638 · K1-BAU-MATUX — eine KPI-Kachel der QR-Verfolgung springt hierher :
  // sie setzt den Status-Filter (offen | ueberfaellig) und bringt die Liste ins Bild.
  // Einmal je Sprung (`n`), nie im Leerlauf.
  const selbstRef = useRef(null);
  const sprungN = sprung && sprung.n;
  useEffect(() => {
    if (!sprung || !sprung.status) return;
    nav.setFilter("status", sprung.status);
    const el = selbstRef.current;
    if (el) { try { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.focus({ preventScroll: true }); } catch { /* alter Browser */ } }
  }, [sprungN]); // eslint-disable-line react-hooks/exhaustive-deps -- nur ein neuer Sprung setzt den Filter
  const planListe = useMemo(() => planListeJeBaustelle(weeks, inventar, bewegungen), [weeks, inventar, bewegungen]);
  const gruppen = useMemo(() => baustellenMitPlan(baustellenFiltern(gruppenAlle, wirkFilter), planListe, baustellen, wirkFilter),
    [gruppenAlle, wirkFilter, planListe, baustellen]);
  const navFilterDefs = useMemo(() => {
    const kat = new Map();
    for (const g of gruppenAlle) for (const z of [...g.positionen, ...g.zurueck]) if (z.kategorie) kat.set(z.kategorie, (kat.get(z.kategorie) || 0) + 1);
    return [
      { id: "baustelle", label: "Baustelle", mehrfach: true, optionen: gruppenAlle.map((g) => ({ wert: g.baustelle, label: g.baustelle, anzahl: g.positionenOffen })) },
      { id: "status", label: "Status", optionen: [{ wert: "offen", label: tt("offen"), anzahl: zaehlerAlle(gruppenAlle, "positionen") }, { wert: "zurueck", label: tt("zurück"), anzahl: zaehlerAlle(gruppenAlle, "zurueck") }, { wert: "ueberfaellig", label: tt("überfällig"), anzahl: gruppenAlle.reduce((s, g) => s + (g.ueberfaellig || 0), 0) }] },
      { id: "kategorie", label: "Kategorie", optionen: [...kat.entries()].sort((a, b) => a[0].localeCompare(b[0], "de")).map(([wert, anzahl]) => ({ wert, label: tt(matKategorieLabel(wert)), anzahl })) },
      { id: "zeitraum", label: "Zeitraum", optionen: [{ wert: "kw", label: tt("gewählte KW") }, { wert: "7", label: tt("letzte 7 Tage") }, { wert: "30", label: tt("letzte 30 Tage") }] },
    ];
  }, [gruppenAlle]);
  const treffer = gruppen.reduce((s, g) => s + g.positionen.length + g.zurueck.length, 0);
  const gesamt = zaehlerAlle(gruppenAlle, "positionen") + zaehlerAlle(gruppenAlle, "zurueck");
  const zaehler = useMemo(() => baustellenZaehler(gruppenAlle), [gruppenAlle]);
  const [auf, setAuf] = useState(null);           // offene Baustelle (normName)
  const [modus, setModus] = useState(null);       // { bs, art: "rueckgabe" | "ausgabe" }
  const [rw, setRw] = useState({});               // artikelId → { ok, defekt, fehlt, defektNr }
  const [aw, setAw] = useState({});               // artikelId → menge
  const [empf, setEmpf] = useState({ name: "", grund: "" });
  const [neuBs, setNeuBs] = useState("");
  const [busy, setBusy] = useState(false);
  const [extraJe, setExtraJe] = useState({});      // normName(Baustelle) → [artikelId] nicht geplant, aber gewählt/gescannt
  const [fokus, setFokus] = useState(null);         // zuletzt gescannter Artikel (Zeile hervorgehoben)
  const [scan, setScan] = useState(false); const [blick, setBlick] = useState(null);   // blick : die Zeile, an der gerade getippt wird (ihre Folge steht unter der Liste)
  const [zusatz, setZusatz] = useState("");
  const [artWahl, setArtWahl] = useState(null);     // HOTFIX ausgabe-art : { bs, z, stufe: "wahl"|"abgelegt", ort, foto }

  const lager = useMemo(() => (inventar || []).map((a) => ({ a, frei: artikelStand(a, bewegungen, { verbrauch }).imLager }))
    .filter((x) => x.frei > 0).sort((x, y) => String(x.a.name).localeCompare(String(y.a.name), "de")), [inventar, bewegungen, verbrauch]);
  const freiJe = useMemo(() => new Map(lager.map(({ a, frei }) => [a.id, frei])), [lager]);
  const meldungen = useMemo(() => offeneMeldungen(mat && mat.nichtErhalten, bewegungen, { inventar, now: jetzt }) || [], [mat, bewegungen, inventar, jetzt]);
  const bilanzVon = (bs) => baustelleBilanz({ baustelle: bs, ausgabe: ausgabeVon(bs), gruppe: gruppeVon(bs), bewegungen, meldungen, inventar });
  const gruppeVon = (bs) => gruppenAlle.find((g) => normName(g.baustelle) === normName(bs)) || null;
  const ausgabeVon = (bs) => ausgabeListe({ planZeilen: planListeFuer(planListe, bs), gruppe: gruppeVon(bs), frei: freiJe,
    inventar, extra: extraJe[normName(bs)] || [] });

  const oeffne = (bs, art) => {
    setModus(art ? { bs, art } : null); setAuf(normName(bs)); setRw({}); setAw({}); setEmpf({ name: "", grund: "" }); setFokus(null); setZusatz(""); setBlick(null);
  };

  // AUD-D09-304 (04.11.2026) : après un refus, la sortie suivante était en base mais seul le toast
  // « 0 Ausgabe(n) gebucht · 1 abgelehnt » restait lisible pendant l'appel (> 2 s). Le nouveau geste
  // s'annonce AUSSITÔT (« wird gebucht … »), et le résultat accorde son nombre (« 1 Ausgabe gebucht »).
  const wortFuer = (wort, n) => (wort === "Ausgabe(n) gebucht" ? (n === 1 ? "Ausgabe gebucht" : "Ausgaben gebucht")
    : wort === "Rückgabe(n) gebucht" ? (n === 1 ? "Rückgabe gebucht" : "Rückgaben gebucht") : wort);
  const ergebnisMelden = (r, wortRoh) => {
    const n = r.gebucht.length, f = r.abgelehnt.length;
    const wort = wortFuer(wortRoh, n);
    if (!toast) return;
    if (!f) toast("✓ " + n + " " + tt(wort));
    else toast("◐ " + n + " " + tt(wort) + " · " + f + " " + tt("abgelehnt") + ": "
      + r.abgelehnt.map((x) => tt(x.fehler)).join(" · "), n ? "warn" : "err");
  };

  // Artikel für Artikel (Inhaber 02.11.) : EINE Position dieser Baustelle, über dieselbe Tür.
  const rueckgabeArtikel = async (g, p, fo = null) => {
    const w = rw[p.artikelId];
    const v = w || { ok: p.frei };
    const defektNr = String((w && w.defektNr) || "").split(/[ ,;]+/).map(Number).filter((n) => p.einheiten.includes(n));
    const auswahl = { [p.artikelId]: { ok: v.ok ?? 0, defekt: v.defekt ?? 0, fehlt: v.fehlt ?? 0,
      einheiten: defektNr.length ? [...p.einheiten.filter((n) => !defektNr.includes(n)), ...defektNr] : undefined } };
    const plan = sammelRueckgabePlan({ ...g, positionen: [p] }, auswahl, { wer });
    if (plan.fehler.length) { toast && toast(plan.fehler.map((x) => tt(x)).join(" · "), "err"); return; }
    if (!plan.buchungen.length) { toast && toast(tt("Nichts zurückzubuchen"), "warn"); return; }
    setBusy(true); toast && toast("⏳ " + tt("Rückgabe wird gebucht …"));
    try {
      const r = await sammelAusfuehren(mat, plan);
      ergebnisMelden(r, "Rückgabe(n) gebucht");
      if (!r.abgelehnt.length) setRw((x) => { const n = { ...x }; delete n[p.artikelId]; return n; }); if (r.gebucht.length && !r.abgelehnt.length) folgeTun(fo);
    } finally { setBusy(false); }
  };

  // HOTFIX ausgabe-art (Inhaber 13.11.) — `art` null : wie heute (Schalter AUS). « persoenlich » / « abgelegt » :
  // die Felder der Übergabeart ; bei « abgelegt » wird das Foto ERST nach der Prüfung des Plans gespeichert.
  const ausgabeArtikel = async (bs, z, art = null, ablage = null, fo = null) => {
    const geplant = geplanteAuf(bs) || [];
    const name = clean(empf.name);
    const ma = (mitarbeiter || []).find((m) => normName(m.name) === normName(name));
    const menge = aw[z.artikelId] ?? z.vorschlag;
    const opts = { wer, empfaenger: name, empfaengerId: (ma && ma.id) || null,
      empfaengerGeplant: name ? geplant.some((n) => normName(n) === normName(name)) : null,
      abweichungGrund: empf.grund, gueltigeBaustellen: baustellen && baustellen.length ? baustellen : null, inventar };
    let plan = sammelAusgabePlan(bs, [{ artikelId: z.artikelId, menge }], opts);
    if (plan.fehler.length) { toast && toast(plan.fehler.map((x) => tt(x)).join(" · "), "err"); return false; }
    if (art === "abgelegt") {
      const f = ablageFehler({ ort: ablage && ablage.ort, foto: ablage && ablage.foto, empfaengerId: opts.empfaengerId });
      if (f) { toast && toast(tt(f), "err"); return false; }
    }
    setBusy(true); toast && toast("⏳ " + tt("Ausgabe wird gebucht …"));
    try {
      if (art === "abgelegt") {
        const pf = await prepFile(ablage.foto, 1600);
        const fotoId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "matablage-" + Date.now();
        await saveFile(fotoId, pf);
        plan = sammelAusgabePlan(bs, [{ artikelId: z.artikelId, menge }], { ...opts, uebergabe: uebergabeFelder("abgelegt", { ort: ablage.ort, fotoId, fotoName: pf.name }) });
      } else if (art === "persoenlich") plan = sammelAusgabePlan(bs, [{ artikelId: z.artikelId, menge }], { ...opts, uebergabe: uebergabeFelder("persoenlich") });
      const r = await sammelAusfuehren(mat, plan);
      ergebnisMelden(r, "Ausgabe(n) gebucht");
      if (!r.abgelehnt.length) setAw((x) => { const n = { ...x }; delete n[z.artikelId]; return n; }); if (r.gebucht.length && !r.abgelehnt.length) folgeTun(fo);
      return !r.abgelehnt.length;
    } catch (e) { toast && toast(tt((e && e.message) || "Foto konnte nicht gespeichert werden"), "err"); return false; }
    finally { setBusy(false); }
  };
  // Schalter AUS : « Ausgeben » bucht sofort (wie heute). EIN : erst die Wahl der Übergabeart.
  // Die Prüfung des Plans (Empfänger, Grund, Menge) kommt VOR der Wahl : man wählt nicht, um danach abgewiesen zu werden.
  const ausgabeKlick = (bs, z, fo = null) => (ausgabeAblageFotoAn() ? artWahlOeffnen(bs, z, fo) : ausgabeArtikel(bs, z, null, null, fo));
  const artWahlOeffnen = (bs, z, fo = null) => {
    const geplant = geplanteAuf(bs) || [], name = clean(empf.name);
    const vorab = sammelAusgabePlan(bs, [{ artikelId: z.artikelId, menge: aw[z.artikelId] ?? z.vorschlag }], { wer, empfaenger: name,
      empfaengerGeplant: name ? geplant.some((n) => normName(n) === normName(name)) : null, abweichungGrund: empf.grund, inventar });
    if (vorab.fehler.length) { toast && toast(vorab.fehler.map((x) => tt(x)).join(" · "), "err"); return; }
    setArtWahl({ bs, z, stufe: "wahl", ort: "", foto: null, fo });
    setTimeout(() => { try { const el = document.querySelector('[data-anker="material-ausgabe-art"]'); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* ohne DOM */ } }, 50);   // nav37b …db0w : « start », sinon le bas de la carte d'au-dessus reste coupé dans la liste qui défile (390)
  };
  const artWahlSchirm = (bs) => {
    const w = artWahl;
    if (!w || normName(w.bs) !== normName(bs)) return null;
    const ma = (mitarbeiter || []).find((m) => normName(m.name) === normName(clean(empf.name)));
    const fertig = async (art, ablage) => { if (await ausgabeArtikel(w.bs, w.z, art, ablage, w.fo)) setArtWahl(null); };
    return (
      <AusgabeArtWahl artikelName={w.z.name} menge={aw[w.z.artikelId] ?? w.z.vorschlag} einheit={w.z.einheit || ""} stufe={w.stufe}
        ort={w.ort} fotoName={w.foto ? w.foto.name : null} busy={busy}
        fehler={w.stufe === "abgelegt" ? ablageFehler({ ort: w.ort, foto: w.foto, empfaengerId: (ma && ma.id) || null }) : null}
        onPersoenlich={() => fertig("persoenlich")}
        onAbgelegt={() => setArtWahl((x) => (x ? { ...x, stufe: "abgelegt" } : x))}
        onOrt={(ort) => setArtWahl((x) => (x ? { ...x, ort } : x))}
        onFoto={(foto) => setArtWahl((x) => (x ? { ...x, foto } : x))}
        onBuchen={() => fertig("abgelegt", { ort: w.ort, foto: w.foto })}
        onZurueck={() => setArtWahl((x) => (x ? { ...x, stufe: "wahl" } : x))}
        onAbbrechen={() => setArtWahl(null)} />);
  };

  // Der QR gilt dem ARTIKEL : gescannt, wird er in der Liste DIESER Baustelle gesucht.
  const gescannt = (artikelId) => {
    setScan(false);
    if (!modus) return;
    const k = normName(modus.bs);
    const ziel = scanZiel(artikelId, { ausgabe: ausgabeVon(modus.bs), gruppe: gruppeVon(modus.bs) });
    const a = (inventar || []).find((x) => x.id === artikelId);
    if (modus.art === "rueckgabe" && !ziel.draussen) {
      toast && toast(`${(a && a.name) || tt("Artikel")}: ${tt("ist nicht auf dieser Baustelle draußen")}`, "warn"); return;
    }
    if (modus.art === "ausgabe" && !ziel.imPlan) {
      setExtraJe((x) => ({ ...x, [k]: [...new Set([...(x[k] || []), artikelId])] }));
      toast && toast(`${(a && a.name) || tt("Artikel")}: ${tt("nicht für diese Baustelle geplant — zur Liste hinzugefügt")}`, "warn");
    }
    setFokus(artikelId);
    setTimeout(() => { try { const el = document.querySelector(`[data-artikel-zeile="${artikelId}"]`); el && el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* ohne DOM */ } }, 50);
  };

  const setzeRw = (id, feld, wert) => { setBlick(id); return setRw((x) => ({ ...x, [id]: { ...(x[id] || {}), [feld]: wert } })); };

  // Die Folge der Zeile, an der man ist : getippt, gescannt, sonst die erste offene.
  const dran = (l) => l.find((x) => x.artikelId && x.artikelId === blick) || l.find((x) => x.artikelId && x.artikelId === fokus);
  const folgeAusgabe = (bs, liste) => {
    const l = liste.filter((z) => z.imBestand && z.imLager > 0), z = dran(l) || l.find((x) => x.noch > 0); if (!z) return null;
    return <FolgenTor geste="haus" folge={folgeFuer("mat_ausgabe", { artikelId: z.artikelId, menge: aw[z.artikelId] ?? z.vorschlag, baustelle: bs, person: clean(empf.name) }, "Ausgeben")} onTun={(fo) => { if (busy || !clean(empf.name)) return false; ausgabeKlick(bs, z, fo); return true; }} />;
  };
  const folgeRueckgabe = (g) => {
    const l = (g.positionen || []).filter((p) => p.frei > 0), p = dran(l) || l[0]; if (!p) return null; const w = rw[p.artikelId] || {}, n = (v) => Number(String(v ?? 0).replace(",", ".")) || 0;
    return <FolgenTor geste="haus" folge={folgeFuer("mat_rueckgabe", { artikelId: p.artikelId, menge: n(w.ok ?? p.frei) + n(w.defekt), baustelle: g.baustelle, zustand: n(w.defekt) > 0 && !n(w.ok ?? p.frei) ? "defekt" : "einsatzbereit" }, "Zurückbuchen")} onTun={(fo) => { if (busy) return false; rueckgabeArtikel(g, p, fo); return true; }} />;
  };
  const scanKnopf = () => (
    <button className="btn-ghost sm no-print" data-anker="material-baustelle-artikel-scannen" onClick={() => setScan(true)}>
      {zeichen("📷")} {tt("Artikel-QR scannen")}</button>);

  const ausgabeFormular = (bs) => {
    const geplant = geplanteAuf(bs) || [];
    const nichtGeplant = clean(empf.name) && !geplant.some((n) => normName(n) === normName(empf.name));
    const liste = ausgabeVon(bs);
    const st = ausgabeStand(liste);
    const k = normName(bs);
    return (
      <div className="kf-item blau" data-anker="material-sammel-ausgabe-formular" style={{ marginTop: 8 }}>
        <div className="kf-item-h" style={{ flexWrap: "wrap", gap: 6 }}><b className="kf-item-t">{zeichen("↗")} {tt("Ausgabe auf")} {bs}</b>
          {st.artikel > 0 && <span className={"kf-chip " + (st.fehlen ? "orange" : "gruen")} data-anker="material-ausgabe-stand">
            {st.fehlen ? `${st.fehlen} ${tt("von")} ${st.artikel} ${tt("Artikeln fehlen noch")}` : `✓ ${tt("alle geplanten Artikel draußen")}`}</span>}
          <span className="grow" />{scanKnopf()}</div>
        <div className="hint">{tt("Alle Artikel, die laut Planung auf diese Baustelle müssen. Artikel für Artikel ausgeben — den Artikel-QR scannen oder in der Liste wählen.")}</div>{materialLehrenAn() ? <LehrenNebenan an ort="material-ausgabe" baustelle={bs} wochen={weeks} /> : null}
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          <label className="lbl">{tt("Empfänger")}
            <JosanWahl className="inp sm w-kurz" value={empf.name} onChange={(e) => setEmpf((x) => ({ ...x, name: e.target.value }))}>
              <option value="">{tt("— Empfänger (Pflicht) —")}</option>
              {geplant.map((n) => <option key={"g" + n} value={n}>{"✓ " + n}</option>)}
              {(mitarbeiter || []).filter((m) => !geplant.some((n) => normName(n) === normName(m.name)))
                .map((m) => <option key={m.id || m.name} value={m.name}>{m.name + " · " + tt("nicht eingeplant")}</option>)}
            </JosanWahl></label>
          {nichtGeplant && (
            <label className="lbl">{tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
              <input className="inp sm w-text" value={empf.grund} onChange={(e) => setEmpf((x) => ({ ...x, grund: e.target.value }))} /></label>)}
        </div>
        <div className="table-scroll tbl-karten" style={{ marginTop: 8 }}>
          <table className="tbl"><thead><tr>
            <th>{tt("Material")}</th><th className="r">{tt("geplant")}</th><th className="r">{tt("draußen")}</th>
            <th className="r">{tt("noch")}</th><th className="r">{tt("im Lager")}</th><th className="r">{tt("Menge")}</th><th />
          </tr></thead><tbody>
            {liste.map((z) => (
              <tr key={z.artikelId || "n:" + z.name} data-artikel-zeile={z.artikelId || undefined}
                className={fokus && fokus === z.artikelId ? "zeile-fokus" : undefined} style={fokus && fokus === z.artikelId ? { outline: "2px solid var(--jf-gold, currentColor)" } : undefined}>
                <td className="b" data-l={tt("Material")}>{zeichen("📦")} {z.name}{!z.geplantJa && <span className="kf-chip grau" style={{ marginLeft: 6 }}>{tt("nicht geplant")}</span>}
                  {!z.imBestand && <div className="fns">{tt("nicht im Lagerbestand — erst im Lager anlegen")}</div>}</td>
                <td className="r tnum" data-l={tt("geplant")}>{zahlDe(z.geplant)} {z.einheit}</td>
                <td className="r tnum" data-l={tt("draußen")}>{zahlDe(z.draussen)}</td>
                <td className="r tnum" data-l={tt("noch")}>{z.noch > 0 ? <b>{zahlDe(z.noch)}</b> : (z.geplantJa ? "✓" : "—")}</td>
                <td className="r tnum" data-l={tt("im Lager")}>{zahlDe(z.imLager)}</td>
                <td className="r" data-l={tt("Menge")}>
                  {z.imBestand && <ZahlFeld className="inp sm w-menge" min="0" max={z.imLager} value={aw[z.artikelId] ?? (z.vorschlag || "")}
                    aria-label={tt("Menge") + " " + z.name}
                    onChange={(e) => { setBlick(z.artikelId); setAw((x) => ({ ...x, [z.artikelId]: e.target.value })); }} />}</td>
                <td data-l="">{z.imBestand && (
                  <button className="btn-prim sm" data-anker="material-artikel-ausgeben" disabled={busy || !(z.imLager > 0)}
                    title={!(z.imLager > 0) ? tt("Nichts davon im Lager — nicht ausgebbar") : ""}
                    onClick={() => ausgabeKlick(bs, z)}>↗ {tt("Ausgeben")}</button>)}</td>
              </tr>))}
            {!liste.length && <tr><td colSpan={7} className="fns">{tt(leerSatz("Für diese Baustelle ist kein Material geplant. Artikel-QR scannen oder unten einen Artikel wählen.", QUELLE.material))}</td></tr>}
          </tbody></table>
        </div>
        {artWahl ? null : folgeAusgabe(bs, liste)}{artWahlSchirm(bs)}
        <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
          <JosanWahl className="inp sm w-text" value={zusatz} aria-label={tt("Weiteren Artikel hinzufügen")} onChange={(e) => {
            const id = e.target.value; setZusatz("");
            if (id) { setExtraJe((x) => ({ ...x, [k]: [...new Set([...(x[k] || []), id])] })); setFokus(id); }
          }}>
            <option value="">{tt("+ Weiteren Artikel (nicht geplant) hinzufügen …")}</option>
            {lager.filter(({ a }) => !liste.some((z) => z.artikelId === a.id)).map(({ a, frei }) => <option key={a.id} value={a.id}>{a.name} ({zahlDe(frei)})</option>)}
          </JosanWahl>
          <button className="btn-ghost" onClick={() => { setModus(null); setArtWahl(null); }}>{tt("Schließen")}</button>
        </div>
      </div>);
  };

  return (
    <section className="sec" data-anker="material-je-baustelle" ref={selbstRef} tabIndex={-1}>
      <div className="sec-h"><span className="sec-n">{secIkone("🏗")}</span>
        <span className="sec-t">{tt("Material je Baustelle")} ({gruppen.length}{(() => { const mit = gruppen.filter((g) => (g.mengeOffen || 0) > 0).length; return mit !== gruppen.length ? ` · ${mit} ${tt("mit Material draußen")}` : ""; })()})</span>{/* AUD-D09-303 (04.11.2026) : « 12 Baustellen mit Material » en tête, « (20) » ici — les 20 comptent aussi les Baustellen seulement planifiées ou soldées ; le titre dit désormais les deux */}
        <span className="grow" />
        <span className={"kf-chip " + (zaehler.positionenOffen ? "orange" : "gruen")} data-anker="material-offene-rueckgaben-zaehler">
          {zeichen("↩")} {zaehler.positionenOffen} {tt("offen")}</span>
        {zaehler.ueberfaellig > 0 && <span className="kf-chip rot" style={{ marginLeft: 6 }}>{zeichen("⚠")} {zaehler.ueberfaellig} {tt("überfällig")}</span>}
        {zaehler.aeltesteTage != null && <span className="kf-chip grau" style={{ marginLeft: 6 }}>{tt("älteste")}: {tageText(zaehler.aeltesteTage)}</span>}
      </div>
      <div className="sec-b">
        {!filter && <ModulNavigation nav={nav} suche="Artikel, Nummer/QR, Baustelle, Person suchen" filter={navFilterDefs}
          gruppen={[{ id: "baustelle", label: "Baustelle" }]} kw={wirkFilter.zeitraum === "kw"}
          zaehler={{ treffer, gesamt, einheit: ["Position", "Positionen"] }} leer={oderLuecke("Kein Material in dieser Auswahl.", ["state:material"])} />}
        <div className="hint">{tt("Je Baustelle: was dort ist (ausgegeben, noch nicht zurück), wie viel, bei wem und seit wie vielen Tagen. Ausgabe und Rückgabe gehen Baustelle für Baustelle in einem Schritt; jede Position bleibt im Journal einzeln sichtbar.")}</div>
        {darfSchreiben && (
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <JosanWahl className="inp sm w-text" value={neuBs} onChange={(e) => { const b = e.target.value; setNeuBs(""); if (b) oeffne(b, "ausgabe"); }}>
              <option value="">{tt("Ausgabe: Baustelle wählen …")}</option>
              {(baustellen || []).map((b) => <option key={b} value={b}>{b}</option>)}
            </JosanWahl>
          </div>)}
        {modus && modus.art === "ausgabe" && !gruppen.some((g) => normName(g.baustelle) === normName(modus.bs)) && ausgabeFormular(modus.bs)}
        {!gruppen.length
          ? (gruppenAlle.length ? null : <div className={nichtAllesGeladen(QUELLE.material) ? "hint" : "okrow"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.material) ? null : "✓ "}<span>{tt(leerSatz("Kein Material auf einer Baustelle.", QUELLE.material))}</span></div>)
          : <div className={"kf-liste" + (modus ? " ganz" : "")} style={{ marginTop: 10 }}>
            {gruppen.map((g) => {
              const k = normName(g.baustelle);
              const istAuf = auf === k;
              const rueck = modus && modus.art === "rueckgabe" && normName(modus.bs) === k;
              const ausg = modus && modus.art === "ausgabe" && normName(modus.bs) === k;
              const bil = bilanzVon(g.baustelle);
              return (
                <div key={k} className={"kf-item " + (g.ueberfaellig ? "rot" : g.positionenOffen ? "orange" : "gruen")} data-anker="material-baustelle-gruppe" data-baustelle={g.baustelle}>
                  <div className="kf-item-h" style={{ flexWrap: "wrap", gap: 6 }}>
                    <button className="linkbtn" aria-expanded={istAuf} onClick={() => setAuf(istAuf ? null : k)}>
                      {istAuf ? "▾" : "▸"} <b className="kf-item-t">{zeichen("🏗")} {g.baustelle}</b></button>
                    {g.nurPlan
                      ? <span className="kf-chip grau" data-anker="material-baustelle-nur-plan">{planListeFuer(planListe, g.baustelle).length} {tt("Artikel geplant · noch nichts draußen")}</span>
                      : <span className={"kf-chip " + (g.positionenOffen ? "orange" : "gruen")} data-anker="material-baustelle-offen-mengen"
                        title={((g.mengenJeEinheit || []).length > 1) ? tt("Mehrere Einheiten — jede für sich; eine Summe wäre erfunden") : undefined}>
                        {g.positionenOffen} {tt(g.positionenOffen === 1 ? "Position offen" : "Positionen offen")}{mengenWort(g) ? ` · ${mengenWort(g)}` : ""}</span>}
                    {g.ueberfaellig > 0 && <span className="kf-chip rot">{zeichen("⚠")} {g.ueberfaellig} {tt("überfällig")}</span>}
                    <span data-anker="material-baustelle-bilanz-chips" style={{ display: "contents" }}>
                      {bil.zaehler.zuGeben > 0 && <span className="kf-chip blau">{zeichen("↗")} {bil.zaehler.zuGeben} {tt("zu geben")}</span>}
                      {bil.zaehler.fehlt > 0 && <span className="kf-chip rot">✖ {bil.zaehler.fehlt} {tt("fehlt")}</span>}
                      {bil.zaehler.defekt > 0 && <span className="kf-chip orange">{zeichen("🔧")} {bil.zaehler.defekt} {tt("defekt")}</span>}
                      {bil.zaehler.probleme > 0 && <span className="kf-chip orange">{zeichen("❗")} {bil.zaehler.probleme} {tt(bil.zaehler.probleme === 1 ? "Problem" : "Probleme")}</span>}
                    </span>
                    {g.aeltesteTage != null && <span className="kf-chip grau">{tt("seit")} {seitTageText(g.aeltesteTage)}</span>}
                    {g.personen.length > 0 && <span className="fns">👷 {g.personen.join(", ")}</span>}
                    <span className="grow" /><span className="kf-lt-akt no-print">
                    {darfSchreiben && g.positionenOffen > 0 && (
                      <button className="btn-ghost sm no-print" data-anker="material-sammel-rueckgabe-baustelle"
                        onClick={() => (rueck ? setModus(null) : oeffne(g.baustelle, "rueckgabe"))}>↩ {tt("Rückgabe")}</button>)}
                    {darfSchreiben && (
                      <button className="btn-ghost sm no-print" data-anker="material-sammel-ausgabe-baustelle"
                        onClick={() => (ausg ? setModus(null) : oeffne(g.baustelle, "ausgabe"))}>↗ {tt("Ausgabe")}</button>)}</span>
                  </div>
                  {istAuf && (bil.fehlt.length + bil.defekt.length + bil.probleme.length > 0) && (
                    <div className="kf-item rot" data-anker="material-baustelle-bilanz" style={{ marginTop: 6 }}>
                      <div className="kf-item-h"><b className="kf-item-t">{tt("Was auf dieser Baustelle nicht stimmt")}</b></div>
                      {[["✖", "Fehlt", bil.fehlt], ["🔧", "Defekt", bil.defekt], ["❗", "Probleme", bil.probleme]].filter(([, , l]) => l.length).map(([ic, titel, l]) => (
                        <div key={titel} style={{ marginTop: 4 }}><b>{ic} {tt(titel)} ({l.length})</b>
                          <ul className="fns" style={{ margin: "2px 0 0 18px" }}>
                            {l.slice(0, 12).map((x, i) => <li key={i}>{x.name}{x.menge ? ` · ${zahlDe(x.menge)}` : ""} — {tt(x.text)}{x.ts ? ` · ${berlinDatum(x.ts)}` : ""}</li>)}
                            {l.length > 12 && <li>… {l.length - 12} {tt("weitere")}</li>}
                          </ul></div>))}
                    </div>)}
                  {(istAuf || rueck) && g.positionen.length > 0 && (
                    <div className="table-scroll tbl-karten" style={{ marginTop: 6 }}>
                      <table className="tbl"><thead><tr>
                        <th>{tt("Material")}</th><th className="r">{tt("Menge")}</th><th>{tt("bei")}</th>
                        <th>{tt("QR-Einheiten")}</th><th>{tt("seit")}</th>
                        {rueck && <><th className="r">{tt("ok")}</th><th className="r">{tt("defekt")}</th><th className="r">{tt("fehlt")}</th><th /></>}
                      </tr></thead><tbody>
                        {g.positionen.map((p) => {
                          const w = rw[p.artikelId] || {};
                          return (
                            <tr key={p.artikelId} data-artikel-zeile={p.artikelId}
                              style={rueck && fokus === p.artikelId ? { outline: "2px solid var(--jf-gold, currentColor)" } : undefined}>
                              <td className="b" data-l={tt("Material")}>{zeichen("📦")} {p.name}{p.code ? <span className="fns"> · {p.code}</span> : null}</td>
                              <td className="r tnum" data-l={tt("Menge")}>{zahlDe(p.menge)} {p.einheit}{p.inPruefung > 0 ? <div className="fns">{zahlDe(p.inPruefung)} {tt("in Prüfung")}</div> : null}</td>
                              <td data-l={tt("bei")}>{p.traeger.map((t) => `${t.name} (${zahlDe(t.menge)})`).join(", ") || "—"}</td>
                              <td className="fns" data-l={tt("QR-Einheiten")}>{p.einheiten.length ? p.einheiten.map((n) => "#" + n).join(" ") : "—"}</td>
                              <td data-l={tt("seit")}><span className={"kf-chip " + (p.ueberfaellig ? "rot" : "grau")}>{seitTageText(p.alterTage)}</span>
                                {p.seit ? <div className="fns">{berlinDatum(p.seit)}</div> : null}</td>
                              {rueck && <>
                                <td className="r" data-l={tt("ok")}><ZahlFeld className="inp sm w-menge" min="0" max={p.frei}
                                  aria-label={tt("ok") + " " + p.name} value={w.ok ?? p.frei} onChange={(e) => setzeRw(p.artikelId, "ok", e.target.value)} /></td>
                                <td className="r" data-l={tt("defekt")}><ZahlFeld className="inp sm w-menge" min="0" max={p.frei}
                                  aria-label={tt("defekt") + " " + p.name} value={w.defekt ?? ""} onChange={(e) => setzeRw(p.artikelId, "defekt", e.target.value)} />
                                  {p.einheiten.length > 0 && Number(w.defekt) > 0 && (
                                    <input className="inp sm w-kurz" placeholder={tt("Nr. defekt")} aria-label={tt("Nr. defekt") + " " + p.name}
                                      value={w.defektNr || ""} onChange={(e) => setzeRw(p.artikelId, "defektNr", e.target.value)} />)}</td>
                                <td className="r" data-l={tt("fehlt")}><ZahlFeld className="inp sm w-menge" min="0" max={p.frei}
                                  aria-label={tt("fehlt") + " " + p.name} value={w.fehlt ?? ""} onChange={(e) => setzeRw(p.artikelId, "fehlt", e.target.value)} /></td>
                                <td data-l=""><button className="btn-prim sm" data-anker="material-artikel-zurueck" disabled={busy}
                                  onClick={() => rueckgabeArtikel(g, p)}>↩ {tt("Zurück")}</button></td>
                              </>}
                            </tr>);
                        })}
                      </tbody></table>
                    </div>)}
                  {rueck && folgeRueckgabe(g)}{rueck && (
                    <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap" }}>
                      <div className="hint">{tt("Alle Artikel, die auf dieser Baustelle draußen sind. Artikel für Artikel zurückbuchen — den Artikel-QR scannen oder in der Liste wählen. Vorgabe: alles ok; nur abtragen, was defekt ist oder fehlt (was fehlt, bleibt offen).")}</div>
                      {scanKnopf()}
                      <button className="btn-ghost" onClick={() => setModus(null)}>{tt("Schließen")}</button>
                    </div>)}
                  {ausg && ausgabeFormular(g.baustelle)}
                  {istAuf && g.zurueck.length > 0 && (
                    <div className="fns" style={{ marginTop: 6 }}>
                      {zeichen("↩")} {tt("Zurückgebucht")} ({g.zurueck.length}): {g.zurueck.slice(0, 8).map((z) =>
                        `${z.name} ${zahlDe(z.menge)}${z.einheitNr != null ? " #" + z.einheitNr : ""}${z.zustand === "defekt" ? " (" + tt("defekt") + ")" : ""}${z.ts ? " · " + berlinDatum(z.ts) : ""}`).join(" · ")}
                    </div>)}
                </div>);
            })}
          </div>}
        {scan && <MaterialScan inventar={inventar} toast={toast} onErkannt={(id) => gescannt(id)} onClose={() => setScan(false)} />}
      </div>
    </section>
  );
}

function zaehlerAlle(gruppen, feld) { return gruppen.reduce((s, g) => s + g[feld].length, 0); }
