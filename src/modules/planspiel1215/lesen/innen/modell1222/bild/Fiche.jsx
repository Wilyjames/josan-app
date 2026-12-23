// C2-PS-INTERIEURS-3 · 22.12.2026 — LA FICHE d'un objet ou d'une pièce : ce qui l'arrête (cause, responsable, délai, heures), ce qu'on peut
// faire dans son ÉTAT, son propre chemin (fait, ici, à venir), ses conditions une par une, les cinq questions, ses liens.
import { Suspense } from "react"; import { faul } from "../../../../../../components/FaulerBildschirm.jsx";
import { handAn } from "../../../../host/plan1222/hand/fenster.js";
const Hand = faul(() => import("../../../../host/plan1222/hand/HandInnen.jsx"), { still: true });   // planspiel:plan_konzept_1222 : les gestes sur place
import { SORTEN } from "../domaenen/_herkunft1222.js";   // C2-NICHT-GELESEN P12 : sans `sorten`, `wissen`, `staende`, la fiche d'hier
import { Sechs } from "./Sechs.jsx";
import { sechsHier } from "../../../../host/ficheSechs1222.js";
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

export function Fiche({ F, kw = null, je, wahlRaum = null, onWahl, onZiel, zu, vorher, oeffnen, kopfRef, zusatz = null, sechs: vonHost, ort = null }) {
  const punkte = F.punkte || (F.zustand !== "ok" && F.grund ? [{ id: "grund", titel: F.grund, zustaendig: F.verantwortlich || (F.tuer && F.tuer.wer) || null, tuer: F.tuer && F.tuer.name, frist: F.frist, stunden: F.stunden, schwere: F.zustand }] : []);
  const fragen = F.fragen || FUENF.map(([k, frage]) => ({ frage, antwort: [F.fuenf && F.fuenf[k] || "nicht gelesen"] }));
  const links = F.links.map((id) => je.get(id)).filter(Boolean);
  const antworten = <dl>{fragen.map((f) => <div key={f.frage} className="el-frage"><dt>{f.frage}</dt>{f.antwort.map((a, i) => <dd key={i}>{a}</dd>)}</div>)}</dl>;
  const sechs = vonHost === undefined ? sechsHier() : vonHost, eins = !!sechs && !F.raum;   // clé planspiel:fiche_sechs_gesten_1222 : les cinq réponses d'abord, puis les six gestes ; AUS : la fiche d'hier
  return (
    <aside className="el-fiche" aria-label={`Ausgewählt: ${F.titel || F.name}`} data-el-fiche={F.id}>
      <div className="el-fk"><div><h3 ref={kopfRef} tabIndex={-1}>{F.titel || F.name}</h3><p>{F.unter || F.kurz}</p></div><button type="button" className="el-zu" aria-label="Schließen" onClick={zu}>×</button></div>
      {punkte.map((p) => <section key={p.id} className="el-bef" data-schwere={p.schwere}><h4>{p.titel}</h4>{p.ursache && <p>{p.ursache}</p>}
        <dl>{p.zustaendig && <><dt>Zuständig</dt><dd>{p.zustaendig}</dd></>}{p.tuer && <><dt>Steht vor</dt><dd>{p.tuer}</dd></>}{p.frist && <><dt>Frist</dt><dd>{p.frist}</dd></>}
          {(typeof p.stunden === "number" || p.stundenNg) && <><dt>Stunden</dt><dd>{typeof p.stunden === "number" ? `${p.stunden.toLocaleString("de-DE")} Std. hängen daran` : "nicht berechenbar, die Uhrzeit fehlt"}</dd></>}</dl></section>)}
      {!F.raum && <h4>Was bringt es voran?</h4>}
      {!F.raum && handAn() && <Suspense fallback={null}><Hand F={F} kw={kw || ""} /></Suspense>}
      <div className="el-gesten">
        {zusatz}
        {F.gesten.length ? <Gesten gesten={F.gesten} vorher={vorher} oeffnen={oeffnen} /> : !F.raum && <p className="el-wer">{F.zustand === "ok" || F.zustand === "ohne" || !links.length ? "Gerade ist nichts zu tun." : "Öffne den Eintrag unter „Gehört dazu“."}</p>}
        {wahlRaum && <button type="button" className="el-geste" data-neben="" onClick={wahlRaum.um}>{wahlRaum.offen ? "Raum wieder schließen" : "Raum ganz öffnen"}</button>}
        {F.innen && typeof onZiel === "function" && <button type="button" className="el-geste" data-neben="" onClick={() => { vorher(); onZiel(F.innen.ziel); }}>{F.innen.titel}<span aria-hidden="true">→</span></button>}
      </div>
      {eins && antworten}
      {eins && <Sechs key={F.id} F={F} je={je} sechs={sechs} ort={ort} kw={kw} onWahl={onWahl} vorher={vorher} oeffnen={oeffnen} />}
      {F.weg && <><h4>Sein Weg</h4><ol className="gb-weglein">{F.weg.map((s) => <li key={s.name} data-z={s.zustand}><b>{s.name}</b><span>{s.text}</span></li>)}</ol></>}
      {F.bedingungen.length > 0 && <><h4>Voraussetzungen</h4><ul className="el-bed">{F.bedingungen.map((b) => <li key={b.id} data-z={b.zustand}><i aria-hidden="true">{ZEICHEN[b.zustand]}</i><b>{b.titel || b.name}<span className="el-sr">{`: ${WORT[b.zustand]}`}</span></b>{b.text && <span>{`${b.text} · ${b.wer}`}</span>}</li>)}</ul></>}
      {F.sorten && F.sorten.length > 0 && <><h4>Worauf beruht das?</h4><ul className="el-bed" data-el-sorten="">{F.sorten.map((x) => <li key={x.name + x.sorte} data-sorte={x.sorte}><i aria-hidden="true">{SORTEN[x.sorte].zeichen}</i><b>{`${x.name}: ${SORTEN[x.sorte].wort}`}</b>{x.text && <span>{x.text}</span>}</li>)}</ul></>}
      {!eins && antworten}
      {F.vierDaten && F.vierDaten.length > 0 && <><h4>Vier Daten je Fakt</h4><dl data-el-vier-daten="">{F.vierDaten.map((f) => <div key={f.name} className="el-frage"><dt>{f.name}</dt>{f.zeilen.map((z) => <dd key={z.name}>{`${z.name}: ${z.text}`}</dd>)}</div>)}</dl></>}
      {[["wissen", "Was war wann bekannt?"], ["staende", "Zwei Stände"]].map(([k, titel]) => (F[k] && F[k].length > 0 ? <div key={k} data-el-wissen={k}><h4>{titel}</h4><dl>{F[k].map((f) => <div key={f.name} className="el-frage"><dt>{f.name}</dt>{f.zeilen.map((z, i) => <dd key={i}>{z}</dd>)}</div>)}</dl></div> : null))}
      {(F.inhalte || []).length > 0 && INHALTE.map(([art, titel]) => { const l = F.inhalte.filter((x) => (GRUPPE[x.art] || "sonst") === art); const kurz = l.length <= 12; return l.length ? <details key={art} className="gb-mehr" open={kurz}><summary>{`${titel} (${l.length.toLocaleString("de-DE")})`}</summary><ul className="gb-inhalte">{l.map((x) => <li key={x.id}>{x.ziel ? <a href={x.ziel} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; vorher(); if (oeffnen(pfadVon(x))) e.preventDefault(); }}>{x.name}<span aria-hidden="true">→</span></a> : <b>{x.name}</b>}
        {(typeof x.anzahl === "number" || x.stand) && <span>{[typeof x.anzahl === "number" ? `${x.anzahl.toLocaleString("de-DE")}${art === "ablauf" ? " laufen" : " offen"}` : null, x.stand].filter(Boolean).join(" · ")}</span>}</li>)}</ul></details> : null; })}
      {links.length > 0 && <details className="gb-mehr" open={links.length <= 12}><summary>{`${F.raum ? "In diesem Raum" : "Gehört dazu"} (${links.length.toLocaleString("de-DE")})`}</summary><div className="el-links">{links.map((l) => <button key={l.id} type="button" onClick={() => onWahl(l.id)}>{l.name}{l.art === "schicht" && l.unter ? `, ${l.unter.split(",")[1].split(" · ")[0].trim()}` : ""}</button>)}</div></details>}
    </aside>
  );
}
Fiche.Gesten = Gesten;
