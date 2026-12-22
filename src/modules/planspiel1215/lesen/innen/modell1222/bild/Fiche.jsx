// C2-PS-INTERIEURS-3 · 22.12.2026 — LA FICHE d'un objet ou d'une pièce : ce qui l'arrête (cause, responsable, délai, heures), ce qu'on peut
// faire dans son ÉTAT, les cinq questions ; en second (dépliable) : son propre chemin, ses conditions, ses liens, les listes. Au téléphone, la
// fiche est repliée : le nom, la cause, le responsable et l'action principale, à portée du pouce ; « Mehr zeigen » la déplie.
import { useState } from "react";
const ZEICHEN = { ok: "✓", offen: "○", blockiert: "!", ohne: "?" };
const WORT = { ok: "in Ordnung", offen: "offen", blockiert: "fehlt", ohne: "ohne Stand" };
const FUENF = [["geplant", "Was ist geplant?"], ["getan", "Was ist erledigt?"], ["beweise", "Welche Nachweise gibt es?"], ["fehlt", "Was fehlt?"]];

/** Les contenus d'aujourd'hui d'une pièce, par sorte. */
const INHALTE = [["ablauf", "Abläufe in diesem Raum"], ["signal", "Signale in diesem Raum"], ["geste", "Was man hier tun kann"], ["haus", "Was hier arbeitet"], ["sonst", "Weitere Angaben"]];
const GRUPPE = { ablauf: "ablauf", signal: "signal", geste: "geste", haus: "haus" };
const pfadVon = (g) => { if (g.pfad) return g.pfad; const m = /[?&]ort=([^&]+)/.exec(g.ziel || ""); return m ? decodeURIComponent(m[1]) : g.ziel; };
/** Un geste : le vrai écran, sans recharger ; sans le droit de l'ouvrir, le nom de celui qui le tient. `ziel` = le lien « /?ort=… ». */
function Gesten({ gesten, vorher, oeffnen }) {
  const tun = (e, g) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; vorher(); if (oeffnen(pfadVon(g))) e.preventDefault(); };
  return gesten.map((g) => (g.ziel ? <a key={g.id + g.name} className="el-geste" href={g.ziel} onClick={(e) => tun(e, g)}>{g.name}<span aria-hidden="true">→</span></a>
    : <p key={g.id + g.name} className="el-wer">{`${g.name}: macht ${g.wer}. Dein Profil öffnet diesen Bildschirm nicht.`}</p>));
}

/** Des personnes sous un titre, les premières d'abord ; toucher l'une d'elles la montre. */
function Leute({ titel, l, max = 6, kann, hin }) {
  const [alle, setAlle] = useState(false); if (!l.length) return null;
  const text = (p) => <><b>{p.name}</b><span>{p.text}</span></>;
  return <><h5>{titel}</h5><ul className="el-wahl">{(alle ? l : l.slice(0, max)).map((p) => <li key={p.id}>{kann(p) ? <button type="button" onClick={() => hin(p)}>{text(p)}</button> : <p>{text(p)}</p>}</li>)}</ul>
    {!alle && l.length > max && <button type="button" className="gb-gestern" onClick={() => setAlle(true)}>{`Alle ${l.length.toLocaleString("de-DE")} zeigen`}</button>}</>;
}
/** Chercher un remplaçant depuis la Schicht : qui peut tout de suite, qui après une clarification ; ce que chacun a répondu ; ce qui manque encore. */
function Ersatz({ F, je, suchen, onWahl, onZiel }) {
  const [stand, setStand] = useState(null), E = F.ersatz;   // null | "sucht" | { posten } | "ng"
  const los = () => { setStand("sucht"); Promise.resolve().then(() => suchen(F)).then((r) => setStand(r && r.posten.some((p) => p.gelesen) ? r : "ng"), () => setStand("ng")); };
  const auf = stand !== null, hin = (p) => (je.has(p.id) ? onWahl(p.id) : onZiel(p.id)), kann = (p) => je.has(p.id) || typeof onZiel === "function";
  const rest = F.bedingungen.filter((b) => (b.zustand === "blockiert" || b.zustand === "offen") && !["ersatz", "besetzt", "anwesend", "doppelt"].includes(b.id));   // ce que le remplaçant règle n'est plus ouvert après lui
  if (!auf) return <button type="button" className="el-geste" data-ersatz={E.noetig ? "noetig" : ""} data-neben={E.noetig ? undefined : ""} onClick={() => (suchen ? los() : setStand("ng"))}>Ersatz suchen</button>;
  return <section className="el-ersatz" aria-live="polite"><h4>Wer kann einspringen?</h4>
    {stand === "sucht" ? <p>Wird gesucht …</p> : stand === "ng" ? (E.frei ? <><Leute hin={hin} kann={kann} titel={E.frei.length ? `Laut Plan frei: ${E.frei.length.toLocaleString("de-DE")}` : ""} l={E.frei} />{!E.frei.length && <p>Laut Plan ist an diesem Tag niemand frei.</p>}<p className="el-wer">Papiere und Ruhezeit prüft der Wochenplan beim Einteilen.</p></> : <p>Die möglichen Personen sind hier nicht gelesen. Der Wochenplan zeigt sie beim Einteilen.</p>)
      : stand.posten.map((p) => <div key={p.nr}><p><b>{p.funktion}</b><br />{p.text}</p><Leute hin={hin} kann={kann} titel="Sofort möglich" l={p.sofort.map((x) => ({ ...x, text: "in Regel und frei" }))} /><Leute hin={hin} kann={kann} titel="Nach Klärung" l={p.klaeren.map((x) => ({ ...x, text: x.grund }))} max={3} /></div>)}
    <h4>Bisherige Antworten</h4>{E.antworten.length ? <ul className="el-bed">{E.antworten.map((a, i) => <li key={a.id || i} data-z={a.zustand}><i aria-hidden="true">{ZEICHEN[a.zustand]}</i><b>{a.name}</b><span>{a.text}</span></li>)}</ul> : <p>Niemand ist eingeteilt, also ist noch niemand gefragt.</p>}
    <h4>Danach noch offen</h4>{rest.length ? <ul className="el-bed">{rest.map((b) => <li key={b.id} data-z={b.zustand}><i aria-hidden="true">{ZEICHEN[b.zustand]}</i><b>{b.titel || b.name}</b>{b.text && <span>{b.text}{b.wer ? ` · ${b.wer}` : ""}</span>}</li>)}</ul> : <p>Sonst ist nichts offen.</p>}
  </section>;
}
/** Le second niveau : fermé, avec son nombre ; ouvert d'office s'il est court. */
const Mehr = ({ titel, auf = false, children }) => <details className="gb-mehr" open={auf}><summary>{titel}</summary>{children}</details>;

export function Fiche({ F, je, wahlRaum = null, raumName = null, klappbar = false, ersatzSuchen = null, onWahl, onZiel, zu, vorher, oeffnen, kopfRef, zusatz = null }) {
  const [lang, setLang] = useState(false), kurz = klappbar && !lang;
  const punkte = F.punkte && F.punkte.length ? F.punkte : F.raum ? [] : (F.zustand !== "ok" && F.grund ? [{ id: "grund", titel: F.grund, zustaendig: F.verantwortlich || (F.tuer && F.tuer.wer) || null, tuer: F.tuer && F.tuer.name, frist: F.frist, stunden: F.stunden, schwere: F.zustand }] : []);
  const fragen = F.fragen || FUENF.map(([k, frage]) => ({ frage, antwort: [F.fuenf && F.fuenf[k] || "nicht gelesen"] }));
  const links = F.links.map((id) => je.get(id)).filter(Boolean), sucht = !!(F.ersatz && F.ersatz.noetig), p0 = punkte[0];
  const erfuellt = F.bedingungen.filter((b) => b.zustand === "ok"), fehlen = F.bedingungen.filter((b) => b.zustand !== "ok");
  const bed = (l) => <ul className="el-bed">{l.map((b) => <li key={b.id} data-z={b.zustand}><i aria-hidden="true">{ZEICHEN[b.zustand]}</i><b>{b.titel || b.name}<span className="el-sr">{`: ${WORT[b.zustand]}`}</span></b>{b.text && <span>{`${b.text} · ${b.wer}`}</span>}</li>)}</ul>;
  const G = kurz ? F.gesten.slice(0, sucht ? 0 : 1) : F.gesten;
  const klapp = klappbar && <button type="button" className="el-klapp" aria-expanded={lang} onClick={() => setLang(!lang)}>{lang ? "Weniger zeigen" : "Mehr zeigen"}</button>;
  return (
    <aside className="el-fiche" aria-label={`Ausgewählt: ${F.titel || F.name}`} data-el-fiche={F.id} data-kurz={kurz ? "" : undefined}>
      <div className="el-fk"><div><h3 ref={kopfRef} tabIndex={-1}>{F.titel || F.name}</h3><p>{F.unter || F.kurz}</p>{raumName && !kurz && <p className="el-wo">{`Steht im Raum „${raumName}“`}</p>}</div><button type="button" className="el-zu" aria-label="Schließen" onClick={zu}>×</button></div>
      {kurz ? <p className="el-kurz" data-schwere={p0 ? p0.schwere : undefined}>{p0 ? [p0.titel, p0.zustaendig ? `Zuständig: ${p0.zustaendig}` : null, p0.frist ? `Frist: ${p0.frist}` : null, typeof p0.stunden === "number" ? `${p0.stunden.toLocaleString("de-DE")} Std.` : null].filter(Boolean).map((t) => t.replace(/\.$/, "")).join(". ") + "." : F.raum ? F.kurz : [F.grund, raumName ? `Raum: ${raumName}` : null].filter(Boolean).map((t) => t.replace(/\.$/, "")).join(". ") || "in Ordnung"}</p>
        : <>{punkte.map((p) => <section key={p.id} className="el-bef" data-schwere={p.schwere}><h4>{p.titel}</h4>{p.ursache && <p>{p.ursache}</p>}
          <dl>{p.zustaendig && <><dt>{F.raum ? "Öffnet" : "Zuständig"}</dt><dd>{p.zustaendig}</dd></>}{p.tuer && <><dt>Steht vor</dt><dd>{p.tuer}</dd></>}{p.frist && <><dt>Frist</dt><dd>{p.frist}</dd></>}
            {(typeof p.stunden === "number" || p.stundenNg) && <><dt>Stunden</dt><dd>{typeof p.stunden === "number" ? `${p.stunden.toLocaleString("de-DE")} Std. hängen daran` : "nicht berechenbar, die Uhrzeit fehlt"}</dd></>}</dl>
          {p.ding && je.has(p.ding) && <button type="button" className="el-hin" onClick={() => onWahl(p.ding)}>Dorthin</button>}</section>)}
          {F.mehr > 0 && <p className="el-wer">{`${F.mehr} weitere stehen ebenfalls vor der Tür.`}</p>}</>}
      {!F.raum && !kurz && <h4>Was bringt es voran?</h4>}
      {sucht && <Ersatz key={F.id} F={F} je={je} suchen={ersatzSuchen} onWahl={onWahl} onZiel={onZiel} />}
      <div className="el-gesten">
        {zusatz}
        {G.length ? <Gesten gesten={G} vorher={vorher} oeffnen={oeffnen} /> : !F.raum && !kurz && !sucht && <p className="el-wer">{F.zustand === "ok" || F.zustand === "ohne" || !links.length ? "Gerade ist nichts zu tun." : "Öffne den Eintrag unter „Gehört dazu“."}</p>}
        {!kurz && !sucht && F.ersatz && typeof ersatzSuchen === "function" && <Ersatz key={F.id} F={F} je={je} suchen={ersatzSuchen} onWahl={onWahl} onZiel={onZiel} />}
        {wahlRaum && <button type="button" className="el-geste" data-neben="" onClick={wahlRaum.um}>{wahlRaum.offen ? "Raum wieder schließen" : "Raum ganz öffnen"}</button>}
        {!kurz && F.innen && typeof onZiel === "function" && <button type="button" className="el-geste" data-neben="" onClick={() => { vorher(); onZiel(F.innen.ziel); }}>{F.innen.titel}<span aria-hidden="true">→</span></button>}
      </div>
      {klapp}
      {!kurz && <>
      <dl>{fragen.map((f) => <div key={f.frage} className="el-frage"><dt>{f.frage}</dt>{f.antwort.map((a, i) => <dd key={i}>{a}</dd>)}</div>)}</dl>
      {F.bedingungen.length > 0 && <><h4>Voraussetzungen</h4>{bed(fehlen)}{erfuellt.length > 0 && <Mehr titel={`${erfuellt.length} erfüllt`} auf={!fehlen.length}>{bed(erfuellt)}</Mehr>}</>}
      {F.weg && <Mehr titel="Sein Weg"><ol className="gb-weglein">{F.weg.map((s) => <li key={s.name} data-z={s.zustand}><b>{s.name}</b><span>{s.text}</span></li>)}</ol></Mehr>}
      {F.vierDaten && F.vierDaten.length > 0 && <><h4>Vier Daten je Fakt</h4><dl data-el-vier-daten="">{F.vierDaten.map((f) => <div key={f.name} className="el-frage"><dt>{f.name}</dt>{f.zeilen.map((z) => <dd key={z.name}>{`${z.name}: ${z.text}`}</dd>)}</div>)}</dl></>}
      {(F.inhalte || []).length > 0 && INHALTE.map(([art, titel]) => { const l = F.inhalte.filter((x) => (GRUPPE[x.art] || "sonst") === art);  return l.length ? <details key={art} className="gb-mehr" open={l.length <= 6}><summary>{`${titel} (${l.length.toLocaleString("de-DE")})`}</summary><ul className="gb-inhalte">{l.map((x) => <li key={x.id}>{x.ziel ? <a href={x.ziel} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; vorher(); if (oeffnen(pfadVon(x))) e.preventDefault(); }}>{x.name}<span aria-hidden="true">→</span></a> : <b>{x.name}</b>}
        {(typeof x.anzahl === "number" || x.stand) && <span>{[typeof x.anzahl === "number" ? `${x.anzahl.toLocaleString("de-DE")}${art === "ablauf" ? " laufen" : " offen"}` : null, x.stand].filter(Boolean).join(" · ")}</span>}</li>)}</ul></details> : null; })}
      {links.length > 0 && <details className="gb-mehr" open={links.length <= 8}><summary>{`${F.raum ? "In diesem Raum" : "Gehört dazu"} (${links.length.toLocaleString("de-DE")})`}</summary><div className="el-links">{links.map((l) => <button key={l.id} type="button" onClick={() => onWahl(l.id)}>{l.name}{l.art === "schicht" && l.unter ? `, ${l.unter.split(",")[1].split(" · ")[0].trim()}` : ""}</button>)}</div></details>}
      </>}
    </aside>
  );
}
Fiche.Gesten = Gesten;
