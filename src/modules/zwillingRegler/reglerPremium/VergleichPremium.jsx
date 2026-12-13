// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « VERGLEICH » PREMIUM (clé zwilling:regler_premium_1213 ; AUS : VergleichTab de fix2).
//   ① Deux scénarios côte à côte (A | B), chacun dans sa carte : sorte, puis ce qui tombe (fonction et nombre, chantier,
//      profils absents) ou un scénario enregistré — des pastilles, jamais un <select>.
//   ② Une action évidente « Beide durchspielen » ; gelée, elle dit pourquoi en clair.
//   ③ Le résultat : un verdict en une phrase, puis chaque mesure Heute | A | B avec l'écart à aujourd'hui ; le meilleur
//      des deux marqué. Simuler ne change jamais rien.
//  Même calcul que VergleichTab (simulieren, vorschauZeilen, vergleichen, P.vorschau) ; rien n'est écrit.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinTag, dayDate, isoDay } from "../../../lib/dates.js";
import { BUERO_PROFILE } from "../stand.js";
import { ketteVoll } from "../leitstand/kette.js";
import { useLeitstandDaten } from "../leitstand/laden.js";
import { SIM_ARTEN, simulieren, vorschauZeilen, vergleichen } from "../leitstand/simulator.js"; import { simModus } from "../leitstand/uebung.js";
import { zeitraumFenster } from "../leitstand/ausnahmen.js";
import { Held, Teil, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { ZpStatus } from "../premium/Teile.jsx";
import { NF, signiert } from "../premium/zahlen.js";
import { ReglerHuelle } from "./ZielePremium.jsx";
import { vergleichUrteil } from "./modellVoll.js";
import { q2An } from "../q2/schalter.js";   // Q2 (13.12) : « Neue Baustelle » sous zwilling:q2_konzept_1213 (AUS : les trois sortes d'hier)
import { NEUE_BAUSTELLE, neueBaustelleSimulieren } from "../q2/neueBaustelle.js";

const ARTEN_HIER = ["ausfall_personal", "plan_baustelle", "vertretung"];
const artenHier = () => (q2An() ? [...SIM_ARTEN.filter((a) => ARTEN_HIER.includes(a.key)), NEUE_BAUSTELLE] : SIM_ARTEN.filter((a) => ARTEN_HIER.includes(a.key)));
const zahl = (x) => (x == null ? "—" : NF.format(x));
const bereit = (w) => (w.art === "ausfall_personal" ? !!w.funktion && !!w.anzahl : w.art === "plan_baustelle" ? !!w.baustelle : w.art === "vertretung" ? (w.abwesend || []).length > 0 : w.art === "neue_baustelle" ? !!w.personen && !!w.tage : w.art === "gespeichert" ? !!w.id : false);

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

export default function VergleichPremium({ daten, P, lesen = null }) {
  const heute = berlinTag(new Date());
  const { daten: ls } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const [a, setA] = useState({ art: "ausfall_personal", anzahl: 3 });
  const [b, setB] = useState({ art: "ausfall_personal", anzahl: 1 });
  const [erg, setErg] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const gespeichert = (daten && Array.isArray(daten.szenarien) ? daten.szenarien : []).filter((s) => s.ergebnis && (s.art === "vertretung" || s.art === "frist"));
  const naechste = useMemo(() => {
    const f = zeitraumFenster("naechste", heute);
    return ls && Array.isArray(ls.weeks) ? ls.weeks.find((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === f.montag; }) || null : null;
  }, [ls, heute]);
  const optionen = useMemo(() => {
    if (!naechste) return { funktionen: [], baustellen: [] };
    const v = ketteVoll([naechste], { vorschau: true });
    const f = [...new Set(v.einsaetze.filter((x) => x.geplant).map((x) => String(x.e.funktion || "")).filter(Boolean))].sort();
    const bs = [...new Set(v.einsaetze.map((x) => x.baustelle).filter((x) => x && x !== "—"))].sort().slice(0, 16);
    return { funktionen: f, baustellen: bs };
  }, [naechste]);
  const rechnen = async (w) => {
    if (w.art === "gespeichert") { const s = gespeichert.find((x) => x.id === w.id); return s ? vorschauZeilen(s.art, s.ergebnis) : null; }
    if (w.art === "vertretung") return vorschauZeilen("vertretung", await P.vorschau("vertretung", { abwesend: w.abwesend || [], vertretung: {} }), simModus());
    if (w.art === "neue_baustelle") return neueBaustelleSimulieren(w, { week: naechste });
    { const m = simModus(); return simulieren(w.art, w, m ? { week: naechste, modus: m } : { week: naechste }); }
  };
  const beide = async () => { setLaeuft(true); try { setErg(vergleichen(await rechnen(a), await rechnen(b))); } finally { setLaeuft(false); } };
  const planNoetig = (w) => w.art !== "vertretung" && w.art !== "gespeichert";
  const grund = !naechste && (planNoetig(a) || planNoetig(b)) ? "Der Plan der nächsten Woche ist nicht gelesen." : !bereit(a) || !bereit(b) ? "Zuerst beide Szenarien vollständig wählen." : null;
  if (!ls) return <ReglerHuelle anker="zwilling.regler.premium.vergleich"><Skelett zeilen={4} /></ReglerHuelle>;
  const u = erg ? vergleichUrteil(erg) : null;
  return (
    <ReglerHuelle anker="zwilling.regler.premium.vergleich">
      <Held auge="Vergleich" anker="zwilling.regler.vergleich.held"
        satz={u ? tt(u.satz) : tt("Zwei Szenarien nebeneinander — welches kostet weniger Stunden?")}
        text={tt(simModus() ? "Übung auf dem Plan der nächsten Woche. Eine Übung ändert nichts und lässt sich nicht übernehmen." : "Auf dem Plan der nächsten Woche gerechnet. Durchspielen ändert nichts — weder Plan noch Fristen.")}
        zahl={u ? `${u.a} : ${u.b}` : null} zahlText={u ? tt("Messgrößen besser, A : B") : null} />
      <section className="zpl-karte" aria-label={tt("Szenarien wählen")} data-anker="zwilling.regler.vergleich">
        <Teil auge="Szenarien" titel={tt("A und B wählen")} />
        {!naechste ? <Leer ikon="fehler" titel={tt("Der Plan der nächsten Woche ist noch nicht gelesen")} text={tt("Ausfall und Baustelle brauchen ihn. Büro-Vertretung und gespeicherte Szenarien gehen auch so.")} /> : null}
        <div className="zr-ab">
          <Seite name="A" w={a} setW={(x) => { setA(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
          <Seite name="B" w={b} setW={(x) => { setB(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
        </div>
        <div className="zrv-aktionen" data-mitte="">
          <button type="button" className="zpl-knopf" data-haupt="" data-geste="vergleich-rechnen" disabled={laeuft || !!grund} onClick={beide}>{tt(laeuft ? "Wird gerechnet …" : "Beide durchspielen")}</button>
        </div>
        {grund && !laeuft ? <p className="zpl-leise zrv-grund" data-mitte="" role="note">{tt(grund)}</p> : null}
      </section>
      {erg ? (
        <section className="zpl-karte" aria-label={tt("Ergebnis nebeneinander")} data-anker="zwilling.regler.vergleich.ergebnis">
          <Teil auge="Ergebnis" titel={tt("Jede Messgröße: heute, mit A, mit B")}
            rechts={u.a !== u.b ? <ZpStatus stand="ok">{tt(u.a > u.b ? "A hält mehr" : "B hält mehr")}</ZpStatus> : <ZpStatus stand="info">{tt("gleichauf")}</ZpStatus>} />
          {erg.length ? (
            <div className="zrv-vtab" role="table" aria-label={tt("Ergebnis nebeneinander")}>
              <div className="zrv-vzeile zrv-vkopf" role="row">{["Messgröße", "Heute", "A", "B"].map((x) => <span key={x} role="columnheader">{tt(x)}</span>)}</div>
              {erg.map((z) => (
                <div key={z.key} className="zrv-vzeile" role="row">
                  <span role="cell" className="zrv-v-name">{tt(z.profil ? DROLE_LABEL[z.label] || z.label : z.label)}{z.einheit === "h" ? <small>{tt("in Stunden")}</small> : null}</span>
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
