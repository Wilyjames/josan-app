// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « SELBSTSTÄNDIGKEIT » PREMIUM (clé zwilling:regler_premium_1213).
//   · En tête : la répartition des lignes du catalogue sur les cinq niveaux (une barre), et combien sont prêtes à monter.
//   · Chaque ligne : une ÉCHELLE de 5 marches lisible (atteint / actuel / suivante / verrouillé) et, en clair, ce qui manque
//     pour monter d'un niveau (règles du serveur : 3 = ≥ 10 exécutions, ≤ 10 % corrigées ; 4 = ≥ 30, ≤ 5 %, aucune erreur).
//   · La Geschäftsführung règle en touchant une marche ; les mêmes refus qu'aujourd'hui (5, au-dessus de la limite, sans
//     historique : jamais cliquables). Filtres segmentés et recherche ; aucune liste déroulante.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { STUFEN, refusText } from "../etape7/stand.js";
import { Held, Teil, Marke, Leer, Skelett, Filter, Suche } from "../premium/leitstandBausteine.jsx";
import { ReglerHuelle } from "./ZielePremium.jsx";
import { useNetzStufen, NETZ_TEXT, QUELLE_TEXT } from "../leitstand/NetzStufe.jsx";   // fix2 : une seule échelle (zwilling:leitstand_voll_1213 ; AUS : null)
import { naechsteStufe, stufenVerteilung } from "./modell.js"; import { einstellungNachlesen } from "../leitstand/einstellungSofort1225.js"; import SchwellenZahlen from "../selbst/SchwellenZahlen.jsx";   // zwilling:schwellen_admin_1224 (AUS : rien)
import { Stufe5Zeile } from "../stufe5/Stufe5Zeile.jsx"; import { useStufe5, stufe5Frei } from "../stufe5/useStufe5.js"; import { STUFE5_MARKE } from "../stufe5/stand.js"; import { chiffresReglerAn, verlaufNichtGemessen, autonomieHeld, stufe5LegendeKlar } from "../../../lib/hotfixChiffresRegler1215.js"; import NurAnsehen from "../NurAnsehen.jsx";   // hotfix:chiffres_regler_1215 (AUS : rien) ; Z1 A5 (13.12) : zwilling:stufe5_1213 (AUS : la marche 5 verrouillée comme hier)

const SEITE = 30;
const norm = (s) => String(s || "").toLocaleLowerCase("de").normalize("NFD").replace(/[̀-ͯ]/g, "");
const KURZ = { 1: "Melden", 2: "Vorschlagen", 3: "Nach Ja", 4: "Selbst", 5: "Lernt" };
// Z1 A5 (13.12) : clé zwilling:stufe5_1213 allumée — la légende du niveau 5 dit la vérité (AUS : « Lernt selbst · Noch nicht verfügbar. » comme hier)
const stufe5Legende = (s5, zeilen) => {
  const moeglich = Object.keys(s5.je).length, auf5 = zeilen.filter((x) => x.stufe === 5).length;
  return chiffresReglerAn() ? `${tt("passt eigene Schwellen an")} (${tt(stufe5LegendeKlar(moeglich, zeilen.filter((x) => stufe5Frei(s5, x)).length, auf5))})` : `${tt("passt eigene Schwellen an")} (${moeglich} ${tt(moeglich === 1 ? "Zeile möglich" : "Zeilen möglich")}, ${auf5} ${tt("auf Stufe 5")})`;   // hotfix:chiffres_regler_1215 : « davon jetzt freigebbar »
};

function Leiter({ z, darf, laeuft, setze, s5 = null }) {
  const n = naechsteStufe(z);
  return (
    <ol className="zpl-leiter" aria-label={tt("Stufe")}>
      {[1, 2, 3, 4, 5].map((s) => {
        const zustand = s < z.stufe ? "erreicht" : s === z.stufe ? "aktuell" : s > z.grenze || (s === 5 && !stufe5Frei(s5, z)) ? "gesperrt" : s === n.stufe && n.zustand === "bereit" ? "naechste" : "offen";
        const gesperrt = s === 5 ? !stufe5Frei(s5, z) : s > z.grenze || (s > 2 && s > z.stufe && s > ((z.verlauf && z.verlauf.erlaubt) || 2));
        const titel = s === 5 ? tt(stufe5Frei(s5, z) || (s5 && z.stufe === 5) ? STUFE5_MARKE : s5 && s5.je[z.id] ? "Erst Stufe 4 mit ausreichend Verlauf, dann die Grenzen festlegen." : "Stufe 5 kommt später.") : s > z.grenze ? tt("Für diese Zeile ist die Obergrenze erreicht.") : gesperrt ? tt("Erst nach ausreichend Verlauf auf der Stufe darunter.") : tt(STUFEN[s - 1].rolle);
        const inhalt = <><b>{s}</b><span>{tt(s === 5 && s5 && s5.je[z.id] ? "Schwellen" : KURZ[s])}</span></>;
        return (
          <li key={s}>
            {darf ? (
              <button type="button" className="zpl-stufe" data-zustand={zustand} aria-pressed={z.stufe === s} disabled={laeuft || gesperrt || s === z.stufe} title={titel} onClick={() => setze(z, s)}>{inhalt}</button>
            ) : <span className="zpl-stufe" data-zustand={zustand} title={titel}>{inhalt}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function AutonomiePremium({ P, melden, start = null }) {
  const [d, setD] = useState(start);
  const [suche, setSuche] = useState("");
  const [filter, setFilter] = useState("alle");
  const [anzahl, setAnzahl] = useState(SEITE);
  const [laeuft, setLaeuft] = useState(null);
  const netz = useNetzStufen();
  const s5 = useStufe5();   // Z1 A5 (13.12) : zwilling:stufe5_1213 (AUS : null, rien n'est lu)
  const holen = useCallback(async () => setD(await P.autonomieLesen()), [P]);
  useEffect(() => {
    if (start || !P || typeof P.autonomieLesen !== "function") return undefined;
    let lebt = true;
    Promise.resolve(P.autonomieLesen()).then((r) => { if (lebt) setD(r); }, () => { if (lebt) setD({ fehler: true, code: "" }); });
    return () => { lebt = false; };
  }, [start, P]); useEffect(() => (start || !P || typeof P.autonomieLesen !== "function" ? undefined : einstellungNachlesen(() => P.autonomieLesen(), setD)), [start, P]);   // REGLER-100 (25.12.) : réglé ailleurs → relu ici
  const zeilen = useMemo(() => (d && !d.fehler ? d.zeilen || [] : []), [d]);
  const vert = useMemo(() => stufenVerteilung(zeilen), [zeilen]);
  const gefiltert = useMemo(() => {
    const q = norm(suche).trim();
    return zeilen.filter((z) => (filter === "alle" || (filter === "bereit" ? (() => { const n = naechsteStufe(z); return n.zustand === "bereit" && n.stufe > 2; })() : z.stufe === Number(filter)))
      && (!q || norm(`${z.e} ${z.b} ${z.m}`).includes(q)));
  }, [zeilen, suche, filter]);
  if (!d) return <ReglerHuelle anker="zwilling.regler.premium.autonomie"><Skelett zeilen={4} /></ReglerHuelle>;
  if (d.fehler) return <ReglerHuelle anker="zwilling.regler.premium.autonomie"><Leer ton="fehler" ikon="fehler" role="alert" titel={tt("Die Selbstständigkeit konnte nicht gelesen werden")} text={tt(refusText(d))} aktion={<button type="button" className="zpl-knopf" onClick={holen}>{tt("Erneut laden")}</button>} /></ReglerHuelle>;
  const darf = d.darf_autonomie === true;
  const setze = async (z, n) => {
    setLaeuft(z.id);
    try { const r = await P.autonomieSetzen({ id: z.id, stufe: n }); melden(r, `Stufe ${n}: ${z.e}`); if (!r.fehler) await holen(); } finally { setLaeuft(null); }
  };
  const breite = (n) => `${vert.gesamt ? (vert.je[n] / vert.gesamt) * 100 : 0}%`; const klar = chiffresReglerAn(), held = klar ? autonomieHeld(vert, zeilen, zeilen.filter((x) => { const n = naechsteStufe(x); return n.zustand === "bereit" && n.stufe <= 2; }).length) : null, ohneMessung = klar ? verlaufNichtGemessen(zeilen) : null;   // hotfix:chiffres_regler_1215 : « nicht gemessen » au lieu de faux zéros (AUS : null)
  return (
    <ReglerHuelle anker="zwilling.regler.premium.autonomie">
      <Held auge="Selbstständigkeit" satz={tt("Wie viel der Zwilling allein tun darf — Zeile für Zeile.")}
        text={tt("Alles beginnt bei Stufe 1 oder 2. Höher geht es erst mit gemessenem Verlauf; Lohn bleibt bei 1. Nichts läuft von allein ohne diese Einstellung.")}
        zahl={held ? tt(held.zahl) : String(vert.bereit)} zahlText={tt(held ? held.zahlText : vert.bereit === 1 ? "Zeile bereit für mehr" : "Zeilen bereit für mehr")} zahlFuss={held ? tt(held.zahlFuss) : `${vert.gesamt} ${tt("Zeilen im Katalog")}`} />
      <section className="zpl-karte" aria-label={tt("Verteilung")}>
        <Teil auge="Verteilung" titel={tt("Die fünf Stufen")} /><NurAnsehen darf={darf} />
        <div className="zr-verteilung" role="img" aria-label={[1, 2, 3, 4].map((n) => `${tt("Stufe")} ${n}: ${vert.je[n]}`).join(", ")}>
          {[1, 2, 3, 4].map((n) => (vert.je[n] ? <i key={n} className={`zr-v${n}`} style={{ width: breite(n) }} /> : null))}
        </div>
        <ul className="zr-stufen-leg">
          {STUFEN.map((s) => (
            <li key={s.n} data-stufe={s.n}><b>{s.n < 5 ? <i className={`zr-v${s.n}`} /> : <i style={{ border: "1px dashed var(--tbd-line)" }} />}{s.n} · {tt(s.n === 5 && s5 ? "Beobachter" : s.name)}</b>
              <small>{s.n < 5 ? `${vert.je[s.n]} ${tt(vert.je[s.n] === 1 ? "Zeile" : "Zeilen")} · ` : ""}{s.n === 5 && s5 ? stufe5Legende(s5, zeilen) : tt(s.rolle)}</small></li>
          ))}
        </ul>
      </section>
      <SchwellenZahlen rpc={(P && P.schwellenRpc) || undefined} nurLesen={!!(P && P.uebung)} melden={melden} nachher={holen} />
      <section className="zpl-karte" aria-label={tt("Zeilen")}>
        <Teil auge="Katalog" titel={tt("Jede Zeile und was ihr zur nächsten Stufe fehlt")} rechts={<span className="zpl-leise">{gefiltert.length} {tt("von")} {zeilen.length}</span>} />
        <Suche wert={suche} setzen={(x) => { setSuche(x); setAnzahl(SEITE); }} platzhalter="Suchen: Eintrag, Bildschirm, Modul …" />
        <Filter label="Filter" wert={filter} setzen={(x) => { setFilter(x); setAnzahl(SEITE); }}
          optionen={[["alle", "Alle", zeilen.length], ["bereit", "Bereit für mehr", vert.bereit], ["1", "Stufe 1", vert.je[1]], ["2", "Stufe 2", vert.je[2]], ["3", "Stufe 3", vert.je[3]], ["4", "Stufe 4", vert.je[4]], ...(s5 ? [["5", "Stufe 5", zeilen.filter((x) => x.stufe === 5).length]] : [])]} />
        {gefiltert.length ? (
          <ul className="zr-auto">
            {gefiltert.slice(0, anzahl).map((z) => {
              const n = naechsteStufe(z);
              return (
                <li key={z.id} data-autonomie={z.id}>
                  <div>
                    <h4>{z.e}</h4>
                    <div className="zr-auto-meta">
                      <Marke ton="info">{s5 && z.stufe === 5 ? tt(STUFE5_MARKE) : <>{tt("Stufe")} {z.stufe} · {tt(STUFEN[z.stufe - 1].name)}</>}</Marke>
                      {z.grenze < 4 ? <Marke ton="warn">{tt("Obergrenze")} {z.grenze}</Marke> : null}
                      {netz && netz[z.id] ? <Marke data-netz={netz[z.id].netz == null ? "" : String(netz[z.id].netz)}>{tt("Gilt")}: {tt("Stufe")} {netz[z.id].stufe} · {tt(QUELLE_TEXT[netz[z.id].quelle] || netz[z.id].quelle)}{netz[z.id].netz != null ? ` · ${tt("Netz")} „${tt(NETZ_TEXT[netz[z.id].netz] || "")}“` : ""}</Marke> : null}
                      <span>{z.m}{z.b ? ` · ${z.b}` : ""}</span>
                    </div>
                  </div>
                  <div className="zr-auto-rechts">
                    <Leiter z={z} darf={darf} laeuft={laeuft === z.id} setze={setze} s5={s5} />
                    <span className="zr-fehlt" data-zustand={n.zustand === "bereit" && n.stufe <= 2 ? "frei" : n.zustand}>{tt(s5 && s5.je[z.id] && z.stufe >= 4 ? (z.stufe === 5 ? "Passt die eigene Schwelle an — nur innerhalb der Grenzen." : "Stufe 5 möglich: Grenzen festlegen, dann einschalten.") : n.zustand === "bereit" && n.stufe <= 2 ? `Stufe ${n.stufe} jederzeit möglich.` : n.text)}</span>
                    <span className="zpl-leise">{ohneMessung ? tt(ohneMessung) : <>{tt("Verlauf 4 Wochen")}: {z.verlauf.ausgefuehrt} {tt("ausgeführt")} · {z.verlauf.korrigiert} {tt("korrigiert")} · {z.verlauf.fehler} {tt("Fehler")}</>}</span>
                  </div>
                  <Stufe5Zeile z={z} s5={s5} melden={melden} nachher={holen} nurLesen={!!(P && P.uebung)} />
                </li>
              );
            })}
          </ul>
        ) : <Leer ikon="leer" titel={tt("Keine Zeile passt")} text={tt("Suche oder Filter lockern — zum Beispiel „Alle“ wählen.")} aktion={<button type="button" className="zpl-knopf" onClick={() => { setSuche(""); setFilter("alle"); }}>{tt("Filter zurücksetzen")}</button>} />}
        {gefiltert.length > anzahl ? <div className="zpl-reihe" style={{ justifyContent: "center" }}><button type="button" className="zpl-knopf" onClick={() => setAnzahl(anzahl + SEITE)}>{tt("Weitere Zeilen zeigen")} ({gefiltert.length - anzahl})</button></div> : null}
      </section>
    </ReglerHuelle>
  );
}
