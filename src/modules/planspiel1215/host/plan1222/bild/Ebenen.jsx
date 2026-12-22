// PLANSPIEL 1222 · bild/ — les niveaux de zoom par défaut (konzept §4). Un morceau inscrit pour la place (projekt, profil, schicht) les remplace.
import { PROFIL_NAME, std, wert, uhr, tag, zustandVon, zustandWort, NICHT } from "./modell.js";
import { GLIEDER, BEDINGUNGEN } from "../stunde/_vertrag.js";
import { Lampe } from "./Karte.jsx";

export function ProjektStreifen({ k, stand }) {
  const L = stand && Array.isArray(stand.projekte) ? stand.projekte : null;
  return <section className="p22-block"><h3 className="p22-ebene">Projekte<small>Die Verluste aller Projekte ergeben zusammen den Verlust des Unternehmens.</small></h3>
    {!L ? <p className="p22-leer">Projekte: {NICHT}</p> : !L.length ? <p className="p22-leer">Diese Woche läuft kein Projekt.</p> : <ul className="p22-projekte">{[...L].sort((a, b) => (b.verlustStunden || 0) - (a.verlustStunden || 0)).map((p) => {
      const max = p.stunden || 0; return <li key={p.id}><button type="button" className="p22-proj" onClick={() => k.zoomen("projekt", p.id)}><span>{p.name}</span>
        <span className="p22-mini" aria-hidden="true">{p.glieder.map((g) => <i key={g.nr} className={g.messung.ist == null ? "nix" : ""} style={{ height: `${max && g.messung.ist != null ? Math.max(6, (g.messung.ist / max) * 100) : 100}%` }} />)}</span>
        <b className={p.verlustStunden > 0 ? "rot" : ""}>{p.verlustStunden > 0 ? `−${std(p.verlustStunden)}` : "kein Verlust"}</b><small>von {std(p.stunden)}{p.offenStunden ? ` · ${std(p.offenStunden)} offen` : ""}</small></button></li>; })}</ul>}
    {L && L.length && stand.summe && stand.summe.projekte && stand.summe.projekte.rest ? <p className="p22-leer">Ohne Projekt: {stand.summe.projekte.gruende.map((g) => `${g.text} ${std(g.stunden)}`).join(" · ")}</p> : null}</section>;
}

function SchichtListe({ k, liste, titel }) {
  if (!liste.length) return null;
  return <section className="p22-block"><h3 className="p22-ebene">{titel}<small>{liste.length}</small></h3><ul className="p22-schichten">{liste.map((s) => {
    const g = GLIEDER.find((x) => x.nr === (s.verlorenAn || s.offenAn)), bed = BEDINGUNGEN.filter((b) => s.bedingungen && s.bedingungen[b.key] === "blockiert"), z = s.verlorenAn ? "rot" : s.offenAn ? "achtung" : "gut";
    return <li key={s.id}><button type="button" className={`p22-sch z-${z}`} onClick={() => k.zoomen("schicht", s.id)}><Lampe z={z} /><span><b>{s.baustelle}</b><small>{tag(s.datum)} · {std(s.stunden)}</small></span>
      <em>{s.verlorenAn ? `verloren bei „${g.label}“` : s.offenAn ? `wartet auf „${g.label}“` : "läuft"}{bed.length ? ` · ${bed.map((b) => b.label).join(", ")}` : ""}</em></button></li>; })}</ul></section>;
}
const rang = (s) => (s.verlorenAn ? 0 : s.offenAn ? 1 : 2);
export function ProjektEbene({ k, modell }) { return <SchichtListe k={k} titel="Schichten dieses Projekts" liste={[...modell.schichten].sort((a, b) => rang(a) - rang(b) || String(a.datum).localeCompare(b.datum))} />; }

export function ProfilEbene({ k, stand }) {
  const p = ((stand && stand.profile) || []).find((x) => x.key === k.zoom.id); if (!p) return <p className="p22-leer">Profil: {NICHT}</p>;
  const m = p.messung || {}, z = zustandVon(m), je = stand.summe && stand.summe.organisation ? (stand.summe.organisation.je || []).find((x) => x.profil === p.key) : null;
  const liste = (stand.schichten || []).filter((s) => (p.bedingung && s.bedingungen && s.bedingungen[p.bedingung] === "blockiert") || (s.verlorenAn && (p.glieder || []).includes(s.verlorenAn)));
  return <><section className="p22-block p22-profilkreis"><h3 className="p22-ebene">Regelkreis {PROFIL_NAME[p.key] || p.label}<small>{zustandWort(z)}</small></h3>
    <dl><div><dt>Soll</dt><dd>{m.soll == null ? "ohne Soll" : wert(m.soll, m.einheit)}</dd><small>{m.sollHerkunft ? m.sollHerkunft.text : ""}</small></div><div><dt>Ist</dt><dd className={m.ist == null ? "nix" : ""}>{wert(m.ist, m.einheit)}</dd><small>{m.ist == null ? m.nichtGelesen : `${m.istQuelle}${uhr(m.istZeit) ? ` · ${uhr(m.istZeit)} Uhr` : ""}${m.geschaetzt ? " · geschätzt" : ""}`}</small></div>
      <div><dt>Verlust hier</dt><dd>{std(je ? je.stunden : stand.summe && stand.summe.verlust != null ? 0 : null)}</dd><small>{p.gewicht ? `${Math.round(p.gewicht * 100)} % vom Verlust des Unternehmens` : ""}</small></div><div><dt>Offene Fälle</dt><dd className={p.faelle == null ? "nix" : ""}>{p.faelle == null ? NICHT : p.faelle}</dd></div></dl></section>
    {p.ziele && p.ziele.length ? <section className="p22-block"><h3 className="p22-ebene">Ziele</h3><ul className="p22-ziele">{p.ziele.map((x, i) => <li key={x.id || i}>{typeof x === "string" ? x : x.text}</li>)}</ul></section> : null}
    <SchichtListe k={k} titel="Schichten, die hier hängen" liste={liste} /></>;
}

export function SchichtEbene({ k, stand }) {
  const s = ((stand && stand.schichten) || []).find((x) => x.id === k.zoom.id); if (!s) return <p className="p22-leer">Schicht: {NICHT}</p>;
  const W = { ja: ["gut", "ja"], offen: ["achtung", "offen"], nein: ["rot", "nein"] }, B = { frei: ["gut", "frei"], blockiert: ["rot", "blockiert"] };
  return <section className="p22-block"><h3 className="p22-ebene">{s.baustelle}<small>{tag(s.datum)} · {std(s.stunden)} · {s.besetzt ? "besetzt" : "nicht besetzt"}</small></h3>
    <h4>Weg dieser Stunde</h4><ol className="p22-weg">{GLIEDER.map((g) => { const [z, t] = W[s.stufen[g.nr]] || [null, s.verlorenAn && g.nr > s.verlorenAn ? "nicht erreicht" : NICHT]; return <li key={g.nr} className={`z-${z || "nix"}`}><Lampe z={z} /><b>{g.label}</b><span>{t}</span></li>; })}</ol>
    <h4>Bedingungen</h4><ul className="p22-weg acht">{BEDINGUNGEN.map((b) => { const [z, t] = B[s.bedingungen[b.key]] || [null, NICHT]; return <li key={b.key} className={`z-${z || "nix"}`}><button type="button" onClick={() => k.oeffnen(`bed.${b.key}`)}><Lampe z={z} /><b>{b.label}</b><span>{t}</span></button></li>; })}</ul></section>;
}

/** La bascule « Abhängigkeiten » : les relations du point choisi, en mots ; la carte trace les mêmes. */
export function Verbindungen({ k, modell }) {
  const name = (id) => (modell.glieder.find((g) => g.id === id) || modell.bedingungen.find((b) => b.id === id) || {}).label || (modell.kreis.find((e) => e.id === id) || {}).name || PROFIL_NAME[String(id).replace(/^prof\./, "")] || id;
  return <section className="p22-block"><h3 className="p22-ebene">Abhängigkeiten{k.wahl ? <small>{name(k.wahl)}</small> : null}</h3>
    {!k.wahl ? <p className="p22-leer">Tippe einen Punkt an. Die Karte zeigt dann, wovon er abhängt und was von ihm abhängt.</p> : <ul className="p22-bez">{k.linien.map((l, i) => <li key={i}><b>{name(l.von)}</b><span>{l.text || "wirkt auf"} →</span><b>{name(l.nach)}</b></li>)}</ul>}</section>;
}
