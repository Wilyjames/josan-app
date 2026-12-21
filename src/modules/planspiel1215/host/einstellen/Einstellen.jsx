// ============================================================
//  Planspiel 1215 · O5 EINSTELLEN — l'onglet « Einstellen » d'une fiche (aspect validé de la maquette V23 : liste,
//  « Heute / Startwert », −/+ ou choix, Probe, puis « Ja », Verlauf avec « Zurücknehmen »).
//  <Einstellen element={…} profil={…} rechte={…} porten={…} />  — voir README.md.
//  La logique est dans steuerung.js (pure) ; ici seulement l'affichage. Crème et or, aucune liste déroulante, aucun champ date ou heure.
// ============================================================
import { useState } from "react";
import { zeilenFuer, probeMachen, jaMachen, zuruecknehmen, wertText, schrittWert, TEXT, GRUND_MIN, GRUND_MAX } from "./steuerung.js";

// VISUEL 1219 (PLANSPIEL-3, audit du téléphone) + arbitrage COORD 07:07 : même crème et or ; gris, grauText et or foncé passent
// AA 4,5:1 sur le fond réel — grau #665e50 : 5,93 crème · 5,43 crème2 · 4,87 grauHell (zeileGrau/aus) ; grauText #6b6252 (ZUGANG-C1,
// compte 2) : 5,57 · 5,10 · 4,57 ; goldTief #735716 : 6,27 · 5,75 · 5,14 (avant : grau 2,88, goldTief 4,67/4,28).
const F = Object.freeze({ creme: "#fbf6ea", creme2: "#f4ecd8", gold: "#b8913a", goldTief: "#735716", tinte: "#3b3122", grau: "#665e50", grauText: "#6b6252", grauHell: "#e6e0d3", rot: "#9b3b2a", gruen: "#4c6b3a" });

const S = {
  box: { background: F.creme, color: F.tinte, border: `1px solid ${F.grauHell}`, borderRadius: "0.75rem", padding: "1rem", display: "grid", gap: "0.75rem", fontSize: "var(--fs-lg)" },
  titel: { fontWeight: 700, fontSize: "var(--fs-xl)", margin: "0rem" },
  hinweis: { color: F.goldTief, fontSize: "var(--fs-md)", margin: "0rem" },
  zeile: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", width: "100%", textAlign: "left", background: F.creme2, color: F.tinte, border: `1px solid ${F.grauHell}`, borderRadius: "0.5rem", padding: "0.6rem 0.75rem", cursor: "pointer", font: "inherit" },
  zeileGrau: { background: F.grauHell, color: F.grau, cursor: "not-allowed" },
  punkt: (c) => ({ display: "inline-block", width: "0.6rem", height: "0.6rem", borderRadius: "50%", background: c, marginRight: "0.5rem", flex: "none" }),
  klein: { fontSize: "var(--fs-md)", color: F.grauText },   // ZUGANG-C1 : #6b6252 = 5.10:1 sur creme2, 5.57:1 sur creme (AA 4.5:1)
  zahlen: { display: "flex", gap: "1rem", flexWrap: "wrap" },
  knopf: { background: F.creme2, color: F.tinte, border: `1px solid ${F.gold}`, borderRadius: "0.5rem", padding: "0.5rem 0.9rem", cursor: "pointer", font: "inherit" },
  haupt: { background: F.gold, color: F.creme, border: `1px solid ${F.goldTief}`, borderRadius: "0.5rem", padding: "0.55rem 1rem", cursor: "pointer", font: "inherit", fontWeight: 700 },
  aus: { background: F.grauHell, color: F.grau, border: `1px solid ${F.grauHell}`, cursor: "not-allowed" },
  an: { background: F.gold, color: F.creme },
  reihe: { display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" },
  nein: { color: F.rot, margin: "0rem" },
  ja: { color: F.gruen, margin: "0rem" },
  probe: { background: F.creme2, borderLeft: `0.25rem solid ${F.gold}`, padding: "0.5rem 0.75rem", margin: "0rem" },
  eingabe: { font: "inherit", color: F.tinte, background: "#fffdf7", border: `1px solid ${F.gold}`, borderRadius: "0.4rem", padding: "0.45rem 0.6rem", width: "100%", boxSizing: "border-box" },
};

const knopf = (aktiv, haupt = false, gedrueckt = false) => (aktiv ? { ...(haupt ? S.haupt : S.knopf), ...(gedrueckt ? S.an : null) } : { ...(haupt ? S.haupt : S.knopf), ...S.aus });

function Punkt({ z }) {
  const c = z.stand === "grau" ? F.grau : z.stand === "nicht" ? F.grauHell : z.darf ? F.gold : F.grau;
  return <i aria-hidden="true" style={S.punkt(c)} />;
}

/** Une ligne de la liste. Grise (Lohn, Machbarkeit, Lexoffice) : jamais cliquable.
 *  VISUEL 1219 : le nom passe à la ligne, « Schloss » / la valeur ne se tasse plus (débordait de 6–9 px à 360). */
function Zeile({ z, onWahl }) {
  const zu = z.stand === "grau";
  return (
    <button type="button" data-key={z.key} data-stand={z.stand} disabled={zu} aria-disabled={zu} title={zu ? z.warum : undefined}
      style={zu ? { ...S.zeile, ...S.zeileGrau } : S.zeile} onClick={zu ? undefined : () => onWahl(z.key)}>
      <span style={{ display: "flex", alignItems: "center", minWidth: "0%", overflowWrap: "anywhere" }}><Punkt z={z} />{z.name}</span>
      <small style={{ ...S.klein, flex: "none" }}>{zu ? "Schloss" : z.stand === "nicht" ? "in der App" : wertText(z, z.heute)}</small>
    </button>
  );
}

/** Le réglage de la valeur : −/+ (zahl), boutons (stufe, wahl, schalter). Tout gris si lecture seule. */
// PLANSPIEL A3 17.12. : une ligne « netz.signal.<regel> » choisit sa Stufe ici (les autres lignes du Netz : le brouillon de l'hôte)
const netzWahl = (z) => !!z && z.gesteId === "netz" && /^netz\.signal\./.test(z.key);

function Regler({ z, wert, aktiv, setWert }) {
  if (z.gesteId === "netz" && !netzWahl(z)) return null;
  if (z.art === "zahl") {
    const v = wert != null ? wert : z.heute;
    return (
      <div style={S.reihe} role="group" aria-label="Wert">
        <button type="button" aria-label="weniger" disabled={!aktiv} style={knopf(aktiv)} onClick={() => setWert(schrittWert(z, v, -1))}>−</button>
        <b data-wert>{wertText(z, v)}</b>
        <button type="button" aria-label="mehr" disabled={!aktiv} style={knopf(aktiv)} onClick={() => setWert(schrittWert(z, v, 1))}>+</button>
      </div>
    );
  }
  const opt = z.art === "schalter" && !z.optionen.length ? [{ w: true, n: "an" }, { w: false, n: "aus" }] : z.optionen;
  if (!opt.length) return <p style={S.klein}>Die Auswahl kommt aus den Daten des Tages.</p>;
  return (
    <div style={S.reihe} role="group" aria-label="Auswahl">
      {opt.map((o) => {
        const frei = aktiv && !o.zu, an = String(wert != null ? wert : z.heute) === String(o.w);
        return <button key={String(o.w)} type="button" aria-pressed={an} disabled={!frei} title={frei ? "" : o.zu ? "Gesperrt" : "Gerade nicht einstellbar"} style={knopf(frei, false, an)} onClick={() => setWert(o.w)}>{o.n}{o.zu ? " · Schloss" : ""}</button>;
      })}
    </div>
  );
}

export default function Einstellen({ element = {}, profil = "", rechte = {}, porten = {}, offen = null }) {
  const zeilen = zeilenFuer(element, profil, rechte, { wert: porten && typeof porten.wert === "function" ? porten.wert : null });
  const [key, setKey] = useState(offen);
  const [wert, setWertRoh] = useState(null);
  const [grund, setGrund] = useState("");
  const [probe, setProbe] = useState(null);
  const [frage, setFrage] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [verlauf, setVerlauf] = useState([]);
  const [laeuft, setLaeuft] = useState(false);
  const z = key ? zeilen.find((x) => x.key === key) || null : null;
  const netz = !!z && z.gesteId === "netz";
  const aktiv = !!z && z.stand === "geste" && (z.darf || z.probeDarf) && !laeuft;   // Probe : Admin/GF même sans droit lu (REPRISE 16.12.)

  const zuruecksetzen = () => { setWertRoh(null); setProbe(null); setFrage(false); setMeldung(null); setGrund(""); };
  const setWert = (v) => { setWertRoh(v); setProbe(null); setFrage(false); setMeldung(null); };
  const waehle = (k) => { setKey(k); zuruecksetzen(); };

  async function probeKlick() {
    if (!aktiv) return;
    setLaeuft(true); setFrage(false); setMeldung(null);
    const r = await probeMachen(z, netz && !netzWahl(z) ? (porten.netzEntwurf ?? null) : wert, { grund, porten });
    setProbe(r); setLaeuft(false);
  }
  async function jaKlick() {
    if (!aktiv || z.darf !== true) return;   // « Ja » : seulement avec le droit serveur, lu et vrai
    setLaeuft(true);
    const r = await jaMachen(z, probe, { profil, rechte, porten, grund });
    setLaeuft(false); setFrage(false);
    setMeldung({ ok: r.ok, text: r.text });
    if (r.ok) { setProbe(null); setWertRoh(null); if (r.eintrag) setVerlauf((l) => [{ ...r.eintrag, nr: (l[0] ? l[0].nr : 0) + 1 }, ...l]); }
  }
  async function zurueckKlick(e) {
    if (!aktiv || z.darf !== true) return;
    setLaeuft(true);
    const r = await zuruecknehmen(e, { profil, rechte, porten });
    setLaeuft(false); setMeldung({ ok: r.ok, text: r.text });
    if (r.ok) setVerlauf((l) => l.filter((x) => x !== e));
  }

  const name = element.name || element.id || "";
  if (!z) {
    return (
      <section style={S.box} aria-label="Einstellen" data-einstellen>
        <p style={S.titel}>Einstellen{name ? ` · ${name}` : ""}</p>
        {zeilen.length ? (
          <>
            {element.textFix ? <p style={S.hinweis}>{zeilen.length === 1 ? "Eine Einstellung" : `${zeilen.length} Einstellungen`} an diesem Element. Erst die Probe, dann „Ja“: die App schreibt es in den Verlauf.</p>
              : <p style={S.hinweis}>Hier gestellt · {zeilen.length}. Erst die Probe, dann „Ja“: die App schreibt es in den Verlauf.</p>}{/* FIX TEXTE 1219 : textFix posé par la ville seulement clé AN */}
            {zeilen.map((x) => <Zeile key={x.key} z={x} onWahl={waehle} />)}
          </>
        ) : <p style={S.klein}>An diesem Element gibt es keine eigene Einstellung.</p>}
      </section>
    );
  }

  const kannProbe = aktiv && (netz ? String(grund).trim().length >= GRUND_MIN && (!netzWahl(z) || wert != null) : wert != null);
  const kannJa = aktiv && z.darf === true && !!probe && probe.ok;   // « Ja » : le droit serveur, lu et vrai
  const eigene = verlauf.filter((e) => e.key === z.key);
  return (
    <section style={S.box} aria-label="Einstellen" data-einstellen data-key={z.key}>
      <button type="button" style={{ ...S.knopf, justifySelf: "start" }} onClick={() => waehle(null)}>← Alle Einstellungen</button>
      <p style={S.titel}>{z.name}</p>
      {z.stand === "geste" && (!netz || netzWahl(z)) ? (
        <p style={S.zahlen}>
          <span>Heute in der App <b>{wertText(z, z.heute)}</b></span>
          <span>Startwert <b>{z.start == null ? "—" : wertText(z, z.start)}</b></span>
        </p>
      ) : null}
      {z.warum ? <p style={S.hinweis} data-warum>{z.warum}</p> : null}
      {z.stand === "geste" ? <Regler z={z} wert={wert} aktiv={aktiv} setWert={setWert} /> : null}
      {z.regeln.slice(0, 3).map((r) => <p key={r} style={S.klein}>{r}</p>)}
      {z.stand === "geste" ? (
        <>
          {netz ? (
            <label style={{ display: "grid", gap: "0.3rem" }}>
              <span>Grund (nötig, {GRUND_MIN} bis {GRUND_MAX} Zeichen)</span>
              <input type="text" maxLength={GRUND_MAX} autoComplete="off" disabled={!aktiv} value={grund} style={aktiv ? S.eingabe : { ...S.eingabe, ...S.aus }}
                onChange={(ev) => { setGrund(ev.target.value); setProbe(null); setFrage(false); }} />
            </label>
          ) : null}
          <div style={S.reihe}>
            <button type="button" data-probe disabled={!kannProbe} title={kannProbe ? "" : !aktiv ? "Gerade nicht einstellbar" : netz ? `Erst einen Grund schreiben (mindestens ${GRUND_MIN} Zeichen) und einen Wert wählen` : "Erst einen Wert wählen"} style={knopf(kannProbe)} onClick={probeKlick}>{netz ? "Simulieren" : "Probe"}</button>
            {frage ? null : (
              <button type="button" data-ja disabled={!kannJa} title={kannJa ? "" : !aktiv ? "Gerade nicht einstellbar" : z.darf !== true ? "Dafür fehlt dein Recht in der App" : netz ? "Erst simulieren" : "Erst die Probe machen"} style={knopf(kannJa, true)} onClick={() => { if (kannJa) setFrage(true); }}>{netz ? "Übernehmen" : "Ja, so einstellen"}</button>
            )}
          </div>
          {!z.darf && z.probeDarf ? <p style={S.klein} data-nur-probe>Die Probe geht. „Ja“ braucht dein Recht in der App: noch nicht gelesen oder nicht erteilt.</p> : null}
          {probe ? <p style={probe.ok ? S.probe : S.nein} data-probe-satz>{probe.satz || (probe.ok ? "Probe · nichts wird gespeichert." : TEXT.nichtGespeichert)}</p> : null}
          {frage && kannJa ? (
            <div style={{ ...S.probe, display: "grid", gap: "0.5rem" }} role="alertdialog" aria-label="Bestätigen">
              <span>Wirklich in der App einstellen? Es gilt sofort und steht im Verlauf.</span>
              <div style={S.reihe}>
                <button type="button" data-bestaetigen style={knopf(true, true)} onClick={jaKlick}>{netz ? "Ja, übernehmen" : "Ja, in der App einstellen"}</button>
                <button type="button" style={knopf(true)} onClick={() => setFrage(false)}>Abbrechen</button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
      {meldung ? <p style={meldung.ok ? S.ja : S.nein} role="status">{meldung.text}</p> : null}
      {eigene.length ? (
        <div style={{ display: "grid", gap: "0.4rem" }}>
          <b>Eben eingestellt</b>
          {eigene.map((e) => (
            <div key={e.nr} style={S.reihe}>
              <span style={S.klein}>{e.name} · {e.vorher === undefined ? "" : `vorher ${wertText(z, e.vorher)}`}</span>
              {e.rueck ? <button type="button" data-zurueck disabled={!aktiv} title={aktiv ? "" : "Gerade nicht möglich"} style={knopf(aktiv)} onClick={() => zurueckKlick(e)}>Zurücknehmen</button> : null}
            </div>
          ))}
        </div>
      ) : null}
      {z.fenster ? <p style={S.klein}>In der App: {z.fenster}</p> : null}
    </section>
  );
}
