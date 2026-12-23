// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « VERGLEICH » PREMIUM (clé zwilling:regler_premium_1213 ; AUS : VergleichTab de fix2).
//   ① Deux scénarios côte à côte (A | B), chacun dans sa carte : sorte, puis ce qui tombe (fonction et nombre, chantier,
//      profils absents) ou un scénario enregistré — des pastilles, jamais un <select>.
//   ② Une action évidente « Beide durchspielen » ; gelée, elle dit pourquoi en clair.
//   ③ Le résultat : un verdict en une phrase, puis chaque mesure Heute | A | B avec l'écart à aujourd'hui ; le meilleur
//      des deux marqué. Simuler ne change jamais rien.
//  Même calcul que VergleichTab (simulieren, vorschauZeilen, vergleichen, P.vorschau) ; rien n'est écrit.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinTag, dayDate, isoDay } from "../../../lib/dates.js";
import { BUERO_PROFILE } from "../stand.js";
import { ketteVoll } from "../leitstand/kette.js";
import { useLeitstandDaten, leitstandPorten } from "../leitstand/laden.js";
import { SIM_ARTEN, simulieren, vorschauZeilen, vergleichen, UEBUNG_SATZ } from "../leitstand/simulator.js"; import { simModus, alsUebung } from "../leitstand/uebungswelt.js";
import { zeitraumFenster } from "../leitstand/ausnahmen.js";
import { Held, Teil, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { ZpStatus } from "../premium/Teile.jsx";
import { NF, signiert } from "../premium/zahlen.js";
import { ReglerHuelle } from "./ZielePremium.jsx";
import { vergleichUrteil } from "./modellVoll.js";
import { q2An } from "../q2/schalter.js";   // Q2 (13.12) : « Neue Baustelle » sous zwilling:q2_konzept_1213 (AUS : les trois sortes d'hier)
import { NEUE_BAUSTELLE, neueBaustelleSimulieren } from "../q2/neueBaustelle.js"; import { paarText } from "../q2/neueBaustellePaar.js";
import { q6An } from "../q6/schalter.js";   // Q6 l.136/143 : « Einstellung testen » dans le même simulateur (AUS : rien)
import { SIM_ARTEN_Q6, EINSTELLUNG_ELEMENTE, einstellungZeilen, simulierenGemischt, PLAN_ARTEN, planAktionen, EREIGNIS_ARTEN, EREIGNIS_START, ereignisZeilen } from "../leitstand/simulator.js";
import { FRISTEN_KATALOG } from "../leitstand/fristenWirken.js"; import { einheitWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : « Std. », « Werktage », « Tage » ; AUS : « h », « WT », « T » */ import { simulierenDarf } from "../../../lib/planspielRecht1223.js";

const ARTEN_HIER = ["ausfall_personal", "plan_baustelle", "vertretung"];
const artenHier = () => [...(q2An() ? [...SIM_ARTEN.filter((a) => ARTEN_HIER.includes(a.key)), NEUE_BAUSTELLE] : SIM_ARTEN.filter((a) => ARTEN_HIER.includes(a.key))), ...(q6An() ? [...SIM_ARTEN_Q6.filter((a) => a.key === "einstellung"), GEMISCHT, EREIGNIS] : [])];
// Q6 l.159 : la Kette qu'un événement lancerait (serveur, rien n'est écrit)
const EREIGNIS = Object.freeze({ key: "ereignis", label: "Ereignis", satz: "Welche Kette ein Ereignis starten würde — Schritte, Fristen, Ende; und ob sie selbst startet oder auf ein Ja wartet." });
// Q6 l.148 : un scénario mêlé — plan, logement, trajets et Fristen sur la même copie
const GEMISCHT = Object.freeze({ key: "gemischt", label: "Gemischt", satz: "Mehreres zugleich auf derselben Kopie: Personal, Baustelle, Unterkunft und eine Frist — mit Folgen für Übernachtungen und tägliche Fahrten." });
const gemischtSchritte = (w) => [
  ...(w.funktion && w.anzahl ? [{ art: "ausfall_personal", funktion: w.funktion, anzahl: w.anzahl }] : []),
  ...(w.baustelle ? [{ art: "plan_baustelle", baustelle: w.baustelle }] : []),
  ...(w.unterkunft ? [{ art: "unterkunft_weg", unterkunft: w.unterkunft }] : []),
  ...(w.element && w.wert != null ? [{ art: "einstellung" }] : []),
];
const SCHRAUBEN = FRISTEN_KATALOG.filter((f) => f.art === "objektiv" && EINSTELLUNG_ELEMENTE.includes(f.element));   // HF3 : les Stellschrauben que zwilling_hebel_rejeu rejoue (un seul moteur)
const schraube = (el) => SCHRAUBEN.find((f) => f.element === el) || null;
const FEHLER_GRUND = Object.freeze({   // Q6 : jamais un résultat muet — la raison en clair
  nur_traeger: "Nur Geschäftsführung oder Lohnbüro sehen die Vorschuss-Anträge.",
  messung_aus: "Die Messung der Vorschüsse ist gerade ausgeschaltet.",
  keine_regel_in_der_file: "Diese Stellschraube hat noch keine Quelle auf dem Server.",
  nicht_gelesen: "Der Server konnte das Szenario gerade nicht durchspielen.",
  ohne_ablauf: "Für dieses Ereignis gibt es keine Kette im Katalog — es startet nichts.",
  ohne_modell: "Die Kette dieses Ereignisses ist archiviert oder fehlt — es startet nichts.",
  n3_fehlt: "Der Start durch Ereignisse ist auf dem Server noch nicht eingerichtet.",
});
// Q6 l.148 : ce qu'un scénario mêlé n'a pas pu lire — dit en clair, sans refuser tout le côté
const teilHinweis = (f) => (f === "unterkunft" ? "Unterkünfte oder Personen nicht gelesen: Übernachtungen und tägliche Fahrten fehlen."
  : f.startsWith("einstellung:") ? `Frist: ${FEHLER_GRUND[f.slice(12)] || FEHLER_GRUND.nicht_gelesen}` : null);
const LEER_UK = Object.freeze([]);
const werteFuer = (f) => (f && f.einheit === "stunden" ? [24, 48, 72, 96] : [1, 2, 3, 5]);
const zahl = (x) => (x == null ? "—" : NF.format(x));
const bereit = (w) => (w.art === "ausfall_personal" ? !!w.funktion && !!w.anzahl : w.art === "plan_baustelle" ? !!w.baustelle : w.art === "vertretung" ? (w.abwesend || []).length > 0 : w.art === "neue_baustelle" ? !!w.personen && !!w.tage : w.art === "gespeichert" ? !!w.id : w.art === "einstellung" ? !!w.element && w.wert != null : w.art === "gemischt" ? gemischtSchritte(w).length > 0 : w.art === "ereignis" ? !!w.ereignis : false);

function Chips({ label, children }) {
  return <ul className="zrv-chips" aria-label={tt(label)}>{children}</ul>;
}
const Chip = ({ an, onClick, children }) => <li><button type="button" className="zrv-chip" aria-pressed={an} onClick={onClick}>{children}</button></li>;

function Seite({ name, w, setW, optionen, gespeichert }) {
  const art = w.art;
  const satz = (artenHier().find((a) => a.key === art) || { satz: art === "gespeichert" ? "Ein gespeichertes Szenario mit seinem Ergebnis." : "" }).satz;
  return (
    <section className="zr-sz zrv-seite" data-szenario-seite={name} {...(bereit(w) ? { "data-wahl": "" } : {})}>
      <span className="zr-sz-buchstabe">{name}</span>
      <div>
        <h4>{tt("Szenario")} {name}</h4>
        <Chips label="Sorte">
          {artenHier().map((a) => <Chip key={a.key} an={art === a.key} onClick={() => setW({ art: a.key })}>{tt(a.label)}</Chip>)}
          {gespeichert.length ? <Chip an={art === "gespeichert"} onClick={() => setW({ art: "gespeichert" })}>{tt("Gespeichert")}</Chip> : null}
        </Chips>
        {satz ? <p className="zpl-leise">{tt(satz)}</p> : null}
        {art === "ausfall_personal" ? (
          <>
            <span className="zrv-feldname">{tt("Funktion")}</span>
            {optionen.funktionen.length ? <Chips label="Funktion">{optionen.funktionen.map((f) => <Chip key={f} an={w.funktion === f} onClick={() => setW({ ...w, funktion: f })}>{f}</Chip>)}</Chips>
              : <p className="zpl-leise">{tt("Im Plan der nächsten Woche ist noch niemand eingeteilt.")}</p>}
            <span className="zrv-feldname">{tt("Wie viele fallen aus?")}</span>
            <Chips label="Anzahl">{[1, 2, 3, 4, 5].map((k) => <Chip key={k} an={w.anzahl === k} onClick={() => setW({ ...w, anzahl: k })}>{k}</Chip>)}</Chips>
          </>
        ) : null}
        {art === "plan_baustelle" ? (
          <>
            <span className="zrv-feldname">{tt("Baustelle")}</span>
            {optionen.baustellen.length ? <Chips label="Baustelle">{optionen.baustellen.map((b) => <Chip key={b} an={w.baustelle === b} onClick={() => setW({ ...w, baustelle: b })}>{b}</Chip>)}</Chips>
              : <p className="zpl-leise">{tt("Im Plan der nächsten Woche steht noch keine Baustelle.")}</p>}
          </>
        ) : null}
        {art === "vertretung" ? (
          <>
            <span className="zrv-feldname">{tt("Wer fehlt im Büro?")}</span>
            <Chips label="Abwesend">{BUERO_PROFILE.map((p) => <Chip key={p} an={(w.abwesend || []).includes(p)} onClick={() => setW({ ...w, abwesend: (w.abwesend || []).includes(p) ? w.abwesend.filter((x) => x !== p) : [...(w.abwesend || []), p] })}>{tt(DROLE_LABEL[p] || p)}</Chip>)}</Chips>
          </>
        ) : null}
        {art === "neue_baustelle" ? (
          <>
            <span className="zrv-feldname">{tt("Wie viele Personen braucht sie?")}</span>
            <Chips label="Personen">{[2, 4, 6, 8, 10].map((k) => <Chip key={k} an={w.personen === k} onClick={() => setW({ ...w, personen: k })}>{k}</Chip>)}</Chips>
            <span className="zrv-feldname">{tt("An wie vielen Tagen?")}</span>
            <Chips label="Tage">{[1, 2, 3, 4, 5].map((k) => <Chip key={k} an={w.tage === k} onClick={() => setW({ ...w, tage: k })}>{k}</Chip>)}</Chips>
            {optionen.funktionen.length ? (
              <>
                <span className="zrv-feldname">{tt("Welche Funktion? (frei lassen: alle)")}</span>
                <Chips label="Funktion">{optionen.funktionen.map((f) => <Chip key={f} an={w.funktion === f} onClick={() => setW({ ...w, funktion: w.funktion === f ? "" : f })}>{f}</Chip>)}</Chips>
              </>
            ) : null}
          </>
        ) : null}
        {art === "ereignis" ? (
          <>
            <span className="zrv-feldname">{tt("Welches Ereignis?")}</span>
            <Chips label="Ereignis">{EREIGNIS_ARTEN.map(([k, l]) => <Chip key={k} an={w.ereignis === k} onClick={() => setW({ art, ereignis: k })}>{tt(l)}</Chip>)}</Chips>
          </>
        ) : null}
        {art === "gemischt" ? (
          <>
            <span className="zrv-feldname">{tt("Personal: welche Funktion fällt aus? (frei lassen: keine)")}</span>
            {optionen.funktionen.length ? <Chips label="Funktion">{optionen.funktionen.map((f) => <Chip key={f} an={w.funktion === f} onClick={() => setW({ ...w, funktion: w.funktion === f ? "" : f, anzahl: w.anzahl || 1 })}>{f}</Chip>)}</Chips>
              : <p className="zpl-leise">{tt("Im Plan der nächsten Woche ist noch niemand eingeteilt.")}</p>}
            {w.funktion ? <Chips label="Anzahl">{[1, 2, 3, 4, 5].map((k) => <Chip key={k} an={w.anzahl === k} onClick={() => setW({ ...w, anzahl: k })}>{k}</Chip>)}</Chips> : null}
            <span className="zrv-feldname">{tt("Baustelle: welche fällt aus? (frei lassen: keine)")}</span>
            {optionen.baustellen.length ? <Chips label="Baustelle">{optionen.baustellen.map((b) => <Chip key={b} an={w.baustelle === b} onClick={() => setW({ ...w, baustelle: w.baustelle === b ? "" : b })}>{b}</Chip>)}</Chips>
              : <p className="zpl-leise">{tt("Im Plan der nächsten Woche steht noch keine Baustelle.")}</p>}
            <span className="zrv-feldname">{tt("Unterkunft: welche fällt weg? (frei lassen: keine)")}</span>
            {optionen.unterkuenfte.length ? <Chips label="Unterkunft">{optionen.unterkuenfte.map((u) => <Chip key={u.id} an={w.unterkunft === u.id} onClick={() => setW({ ...w, unterkunft: w.unterkunft === u.id ? "" : u.id })}>{u.name}</Chip>)}</Chips>
              : <p className="zpl-leise">{tt(optionen.unterkuenfte === LEER_UK ? "Die Unterkünfte werden gelesen …" : "Keine Unterkunft eingetragen.")}</p>}
            <span className="zrv-feldname">{tt("Frist: welche Stellschraube? (frei lassen: keine)")}</span>
            <Chips label="Stellschraube">{SCHRAUBEN.map((f) => <Chip key={f.element} an={w.element === f.element} onClick={() => setW({ ...w, element: w.element === f.element ? "" : f.element, wert: null })}>{tt(f.wo)}</Chip>)}</Chips>
            {w.element ? (
              <>
                <span className="zrv-feldname">{tt("Welcher Wert?")} <small>{tt("heute")}: {schraube(w.element).hier} {tt(einheitWort(schraube(w.element).einheit === "stunden" ? "h" : schraube(w.element).einheit === "werktage" ? "WT" : "T"))}</small></span>
                <Chips label="Wert">{werteFuer(schraube(w.element)).map((k) => <Chip key={k} an={w.wert === k} onClick={() => setW({ ...w, wert: k })}>{k}</Chip>)}</Chips>
              </>
            ) : null}
          </>
        ) : null}
        {art === "einstellung" ? (
          <>
            <span className="zrv-feldname">{tt("Welche Stellschraube?")}</span>
            <Chips label="Stellschraube">{SCHRAUBEN.map((f) => <Chip key={f.element} an={w.element === f.element} onClick={() => setW({ art, element: f.element })}>{tt(f.wo)}</Chip>)}</Chips>
            {w.element ? (
              <>
                <span className="zrv-feldname">{tt("Welcher Wert?")} <small>{tt("heute")}: {schraube(w.element).hier} {tt(einheitWort(schraube(w.element).einheit === "stunden" ? "h" : schraube(w.element).einheit === "werktage" ? "WT" : "T"))}</small></span>
                <Chips label="Wert">{werteFuer(schraube(w.element)).map((k) => <Chip key={k} an={w.wert === k} onClick={() => setW({ ...w, wert: k })}>{k}</Chip>)}</Chips>
              </>
            ) : null}
          </>
        ) : null}
        {art === "gespeichert" ? <Chips label="Szenario">{gespeichert.map((s) => <Chip key={s.id} an={w.id === s.id} onClick={() => setW({ ...w, id: s.id })}>{s.titel}</Chip>)}</Chips> : null}
      </div>
    </section>
  );
}

function Wert({ z, k }) {
  const v = z[k];
  const d = v != null && z.heute != null ? v - z.heute : null;
  const ton = z.besser === k ? "gut" : z.besser && z.besser !== k ? "schlecht" : null;
  return (
    <span className="zrv-v-wert" data-spalte={k} {...(ton ? { "data-ton": ton } : {})}>
      <b>{zahl(v)}</b>
      <small>{ton === "gut" ? <i className="zrv-besser">{tt("besser")}</i> : null}{d == null ? "" : Math.abs(d) < 0.05 ? tt("wie heute") : signiert(d)}</small>
    </span>
  );
}

export default function VergleichPremium({ daten, P, lesen = null, neu = null }) {
  const heute = berlinTag(new Date());
  const { daten: ls } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const [a, setA] = useState({ art: "ausfall_personal", anzahl: 3 });
  const [b, setB] = useState({ art: "ausfall_personal", anzahl: 1 });
  const [erg, setErg] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [fehlt, setFehlt] = useState([]);
  const [hinweise, setHinweise] = useState([]);
  const [roh, setRoh] = useState({});   // Q6 l.166 : le résultat de chaque côté, pour l'enregistrer tel quel
  const [gespeichertText, setGespeichertText] = useState(null);
  const gespeichert = (daten && Array.isArray(daten.szenarien) ? daten.szenarien : []).filter((s) => s.ergebnis && (s.art === "vertretung" || s.art === "frist"));
  const naechste = useMemo(() => {
    const f = zeitraumFenster("naechste", heute);
    return ls && Array.isArray(ls.weeks) ? ls.weeks.find((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === f.montag; }) || null : null;
  }, [ls, heute]);
  const planOptionen = useMemo(() => {
    if (!naechste) return { funktionen: [], baustellen: [] };
    const v = ketteVoll([naechste], { vorschau: true });
    const f = [...new Set(v.einsaetze.filter((x) => x.geplant).map((x) => String(x.e.funktion || "")).filter(Boolean))].sort();
    const bs = [...new Set(v.einsaetze.map((x) => x.baustelle).filter((x) => x && x !== "—"))].sort().slice(0, 16);
    return { funktionen: f, baustellen: bs };
  }, [naechste]);
  // Q6 l.148 : les Unterkünfte, les personnes et les règles — lus seulement si la clé est allumée (AUS : rien n'est lu)
  const [ukQuelle, setUkQuelle] = useState(null);
  useEffect(() => {
    if (!q6An()) return undefined;
    let aus = false;
    (async () => {
      try {
        const { sGet } = await import("../../../lib/storage.js");
        const [u, sd, rg] = await Promise.all([sGet("state:unterkunft", null), sGet("app:stammdaten", null), sGet("state:unterkunft_regeln", null)]);
        if (!aus) setUkQuelle({ unterkuenfte: u && Array.isArray(u.unterkuenfte) ? u.unterkuenfte : null, mitarbeiter: sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null,
          baustellenAdr: sd && sd.baustellenAdr && typeof sd.baustellenAdr === "object" ? sd.baustellenAdr : {}, regeln: rg && typeof rg === "object" ? rg : null });
      } catch { if (!aus) setUkQuelle({ unterkuenfte: null, mitarbeiter: null }); }
    })();
    return () => { aus = true; };
  }, []);
  const optionen = useMemo(() => ({ ...planOptionen, unterkuenfte: !ukQuelle ? LEER_UK : (ukQuelle.unterkuenfte || []).filter((u) => u && u.id).map((u) => ({ id: u.id, name: String(u.name || u.adresse || u.id) })).slice(0, 16) }), [planOptionen, ukQuelle]);
  const rechnen = async (w) => alsUebung(await rechnenRoh(w));   // Q10 : Übungswelt du tutoriel → Übung (simulator.js#mitModus) ; AUS : inchangé
  const rechnenRoh = async (w) => {
    if (w.art === "gespeichert") { const s = gespeichert.find((x) => x.id === w.id); return s ? vorschauZeilen(s.art, s.ergebnis) : null; }
    if (w.art === "vertretung") return vorschauZeilen("vertretung", await P.vorschau("vertretung", { abwesend: w.abwesend || [], vertretung: {} }));
    if (w.art === "neue_baustelle") return neueBaustelleSimulieren(w, { week: naechste });
    if (w.art === "gemischt") {
      const sch = gemischtSchritte(w);
      const einstellung = w.element && w.wert != null ? await (P && P.hebelRejeu ? P : leitstandPorten()).hebelRejeu(w.element, w.wert, 28) : null;
      return simulierenGemischt(sch, { week: naechste, ...(ukQuelle || {}), einstellung });
    }
    if (w.art === "ereignis") return ereignisZeilen(await P.vorschau("ereignis", { art: w.ereignis }));
    if (w.art === "einstellung") return einstellungZeilen(await (P && P.hebelRejeu ? P : leitstandPorten()).hebelRejeu(w.element, w.wert, 28));
    return simulieren(w.art, w, { week: naechste });
  };
  const beide = async () => { setLaeuft(true); try { const ra = await rechnen(a), rb = await rechnen(b); setErg(vergleichen(ra, rb)); setRoh({ A: ra, B: rb }); setGespeichertText(null); setFehlt([["A", ra], ["B", rb]].filter(([, x]) => x && x.fehler && FEHLER_GRUND[x.fehler]).map(([n, x]) => `${n}: ${tt(FEHLER_GRUND[x.fehler])}`));
      setHinweise([["A", ra], ["B", rb]].flatMap(([n, x]) => [...(x && Array.isArray(x.fehlt) ? x.fehlt.map(teilHinweis).filter(Boolean).map((t) => `${n}: ${tt(t)}`) : []), ...(x && x.paar ? [`${n}: ${paarText(x.paar)}`] : [])])); } finally { setLaeuft(false); } };
  // Q6 l.166 : un Personal- ou Baustelle-Ausfall durchgespielt → « Entwurf » avec ses Aktionen (les cases exactes, sans nom)
  const darfPlan = q6An() && daten && daten.darf_regeln === true && simulierenDarf(true) && P && typeof P.speichern === "function";
  const planSpeichern = async (name, w) => {
    const r = roh[name];
    if (w.art === "neue_baustelle") { await neuSpeichern(name, w, r); return; }   // Q6 l.166, reste
    const aktionen = planAktionen(w.art, w, naechste);
    if (!r || r.fehler || !aktionen.length || !naechste) { setGespeichertText(`${name}: ${tt("In der nächsten Woche gibt es dafür keine Schicht mit Person.")}`); return; }
    setLaeuft(true);
    try {
      const titel = w.art === "plan_baustelle" ? `${tt("Baustelle fällt aus")}: ${w.baustelle}` : `${tt("Personal fällt aus")}: ${w.funktion} × ${w.anzahl}`;
      const eingaben = { woche: naechste.tag, aktionen, zeilen: (r.zeilen || []).slice(0, 12).map((z) => ({ key: z.key, heute: z.heute, simuliert: z.simuliert })),
        ...(w.art === "plan_baustelle" ? { baustelle: w.baustelle } : { funktion: w.funktion, anzahl: w.anzahl }) };
      const s = await P.speichern({ titel, art: w.art, modus: "entwurf", eingaben });
      setGespeichertText(s.fehler ? `${name}: ${tt("Nicht gespeichert — bitte erneut versuchen.")}` : `${name}: ${tt("Als Entwurf gespeichert — im Reiter Szenarien „Im Plan übernehmen“.")}`);
      if (!s.fehler && neu) await neu();
    } finally { setLaeuft(false); }
  };
  // Q6 l.166, reste : « Neue Baustelle » → Entwurf ; übernommen, il ouvre le formulaire « Neues Projekt » (la personne enregistre)
  const neuSpeichern = async (name, w, r) => {
    if (!r || r.fehler || !naechste) { setGespeichertText(`${name}: ${tt("Der Plan der nächsten Woche ist nicht gelesen.")}`); return; }
    setLaeuft(true);
    try {
      const eingaben = { woche: naechste.tag, personen: Number(w.personen), tage: Number(w.tage), stunden_je_tag: Number(w.stundenJeTag) || 8,
        ...(w.funktion ? { funktion: String(w.funktion) } : {}), zeilen: (r.zeilen || []).slice(0, 12).map((z) => ({ key: z.key, heute: z.heute, simuliert: z.simuliert })) };
      const s = await P.speichern({ titel: `${tt("Neue Baustelle")}: ${w.personen} × ${w.tage} ${tt(Number(w.tage) === 1 ? "Tag" : "Tage")}`, art: "neue_baustelle", modus: "entwurf", eingaben });
      setGespeichertText(s.fehler ? `${name}: ${tt("Nicht gespeichert — bitte erneut versuchen.")}` : `${name}: ${tt("Als Entwurf gespeichert — im Reiter Szenarien „Als Projekt anlegen“.")}`);
      if (!s.fehler && neu) await neu();
    } finally { setLaeuft(false); }
  };
  const speicherbar = (w) => PLAN_ARTEN.includes(w.art) || w.art === "neue_baustelle";
  const planNoetig = (w) => w.art !== "vertretung" && w.art !== "gespeichert" && w.art !== "einstellung" && w.art !== "ereignis" && !(w.art === "gemischt" && gemischtSchritte(w).every((x) => x.art === "einstellung"));
  const grund = !naechste && (planNoetig(a) || planNoetig(b)) ? "Der Plan der nächsten Woche ist nicht gelesen." : !bereit(a) || !bereit(b) ? "Zuerst beide Szenarien vollständig wählen." : null;
  if (!ls) return <ReglerHuelle anker="zwilling.regler.premium.vergleich"><Skelett zeilen={4} /></ReglerHuelle>;
  const u0 = erg ? vergleichUrteil(erg) : null;
  // Q6 : une seule colonne durchgespielt (l'autre refusée) — jamais « gleich stark » ; la raison est dite sous le titre
  const nur = fehlt.length === 1 ? (fehlt[0].startsWith("A") ? "B" : "A") : null;
  const mitEreignis = a.art === "ereignis" || b.art === "ereignis";   // Q6 l.159 : deux Ketten se montrent, elles ne se classent pas
  const u1 = u0 && nur ? { ...u0, satz: nur === "A" ? "Nur Szenario A ließ sich durchspielen." : "Nur Szenario B ließ sich durchspielen." } : u0;
  const u = u1 && mitEreignis && !nur && fehlt.length < 2 ? { ...u1, a: 0, b: 0, satz: "Welche Kette jedes Ereignis starten würde.", ohneRang: true } : u1;
  const mitEinstellung = a.art === "einstellung" || b.art === "einstellung" || (a.art === "gemischt" && !!a.element) || (b.art === "gemischt" && !!b.element);
  return (
    <ReglerHuelle anker="zwilling.regler.premium.vergleich">
      <Held auge="Vergleich" anker="zwilling.regler.vergleich.held"
        satz={u && fehlt.length > 1 ? tt("Keines der Szenarien ließ sich durchspielen.") : u ? tt(u.satz) : tt("Zwei Szenarien nebeneinander — welches kostet weniger Stunden?")}
        text={tt(simModus() ? UEBUNG_SATZ : mitEreignis ? "Ketten aus dem Katalog, ab heute in Werktagen gerechnet. Durchspielen ändert nichts — es startet nichts." : mitEinstellung ? "Plan der nächsten Woche, Stellschrauben auf den echten Fällen der letzten 4 Wochen. Durchspielen ändert nichts — weder Plan noch Fristen." : "Auf dem Plan der nächsten Woche gerechnet. Durchspielen ändert nichts — weder Plan noch Fristen.")}
        zahl={u && !fehlt.length && !u.ohneRang ? `${u.a} : ${u.b}` : null} zahlText={u && !fehlt.length && !u.ohneRang ? tt("Messgrößen besser, A : B") : null} />
      <section className="zpl-karte" aria-label={tt("Szenarien wählen")} data-anker="zwilling.regler.vergleich">
        <Teil auge="Szenarien" titel={tt("A und B wählen")} />
        {!naechste ? <Leer ikon="fehler" titel={tt("Der Plan der nächsten Woche ist noch nicht gelesen")} text={tt("Ausfall und Baustelle brauchen ihn. Büro-Vertretung und gespeicherte Szenarien gehen auch so.")} /> : null}
        <div className="zr-ab">
          <Seite name="A" w={a} setW={(x) => { setA(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
          <Seite name="B" w={b} setW={(x) => { setB(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
        </div>
        <div className="zrv-aktionen" data-mitte="">
          <button type="button" className="zpl-knopf" data-haupt="" data-geste="vergleich-rechnen" disabled={laeuft || !!grund} title={laeuft ? tt("Wird gerechnet …") : grund ? tt(grund) : ""} onClick={beide}>{tt(laeuft ? "Wird gerechnet …" : "Beide durchspielen")}</button>
        </div>
        {grund && !laeuft ? <p className="zpl-leise zrv-grund" data-mitte="" role="note">{tt(grund)}</p> : null}
      </section>
      {erg ? (
        <section className="zpl-karte" aria-label={tt("Ergebnis nebeneinander")} data-anker="zwilling.regler.vergleich.ergebnis">
          <Teil auge="Ergebnis" titel={tt("Jede Messgröße: heute, mit A, mit B")}
            rechts={u.ohneRang ? null : nur ? <ZpStatus stand="info">{tt(nur === "A" ? "nur A" : "nur B")}</ZpStatus> : fehlt.length > 1 ? null : u.a !== u.b ? <ZpStatus stand="ok">{tt(u.a > u.b ? "A hält mehr" : "B hält mehr")}</ZpStatus> : <ZpStatus stand="info">{tt("gleichauf")}</ZpStatus>} />
          {darfPlan && [["A", a], ["B", b]].some(([, w]) => speicherbar(w)) ? (
            <div className="zrv-aktionen" data-anker="zwilling.regler.vergleich.plan">
              {[["A", a], ["B", b]].filter(([, w]) => speicherbar(w)).map(([n, w]) => (
                <button key={n} type="button" className="zpl-knopf" data-geste="vergleich-plan-speichern" disabled={laeuft} onClick={() => planSpeichern(n, w)}>{tt(`${n} als Entwurf speichern`)}</button>
              ))}
              {gespeichertText ? <p className="zpl-leise" role="status">{gespeichertText}</p> : null}
            </div>
          ) : null}
          {[["A", roh.A], ["B", roh.B]].some(([, x]) => x && x.art === "ereignis" && !x.fehler) ? (
            <ul className="zpl-leise" data-anker="zwilling.regler.vergleich.ereignis">
              {[["A", roh.A], ["B", roh.B]].filter(([, x]) => x && x.art === "ereignis" && !x.fehler).map(([n, x]) => (
                <li key={n}>{n}: „{x.name}“ · {tt(EREIGNIS_START[x.start] || x.start)}{x.schon ? ` · ${tt("für dieses Objekt schon gestartet")}` : ""}
                  {x.roh && x.roh.schritte ? ` · ${x.roh.schritte.map((s) => `${s.nr}. ${s.titel} (${s.faellig ? new Date(`${s.faellig}T00:00:00Z`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "UTC" }) : "—"})`).join(" → ")}` : ""}</li>
              ))}
            </ul>
          ) : null}
          {fehlt.length || hinweise.length ? <p className="zpl-leise" role="note" data-anker="zwilling.regler.vergleich.grund">{[...fehlt, ...hinweise].join(" · ")}</p> : null}
          {erg.length ? (
            <div className="zrv-vtab" role="table" aria-label={tt("Ergebnis nebeneinander")}>
              <div className="zrv-vzeile zrv-vkopf" role="row">{["Messgröße", "Heute", "A", "B"].map((x) => <span key={x} role="columnheader">{tt(x)}</span>)}</div>
              {erg.map((z) => (
                <div key={z.key} className="zrv-vzeile" role="row">
                  <span role="cell" className="zrv-v-name">{tt(z.profil ? DROLE_LABEL[z.label] || z.label : z.label)}{z.einheit === "h" ? <small>{tt("in Stunden")}</small> : z.einheit === "%" ? <small>{tt("in Prozent")}</small> : null}</span>
                  <span role="cell" className="zrv-v-wert" data-spalte="heute"><b>{zahl(z.heute)}</b></span>
                  <span role="cell"><Wert z={z} k="a" /></span>
                  <span role="cell"><Wert z={z} k="b" /></span>
                </div>
              ))}
            </div>
          ) : <Leer ikon="leer" titel={tt("Keine Messgröße zu vergleichen")} text={tt("Diese Szenarien verändern nichts Messbares in der nächsten Woche.")} />}
        </section>
      ) : (
        <section className="zpl-karte" aria-label={tt("Ergebnis nebeneinander")} data-anker="zwilling.regler.vergleich.ergebnis">
          <Teil auge="Ergebnis" titel={tt("Jede Messgröße: heute, mit A, mit B")} />
          <Leer ikon="ziel" titel={tt(laeuft ? "Wird gerechnet …" : "Noch nicht durchgespielt")}
            text={tt("Nach „Beide durchspielen“ steht hier jede Messgröße nebeneinander — geplante und bestätigte Stunden, Schichten mit und ohne Person — und welches Szenario mehr hält.")} />
        </section>
      )}
    </ReglerHuelle>
  );
}
