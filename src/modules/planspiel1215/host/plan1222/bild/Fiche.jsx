// PLANSPIEL 1222 · bild/ — la tête de la fiche du point choisi : les mesures de l'état commun (les mêmes que sur la carte), puis les
// morceaux inscrits pour la place « fiche », puis la fiche de la ville (réglages, liens). Aucun calcul de mesure ici.
import { PROFIL_NAME, std, wert, uhr, tag, zustandVon, zustandWort, NICHT } from "./modell.js";
import { Lampe } from "./Karte.jsx";

const innenDa = (app, id) => { try { const w = app.innen && app.innen.was(id); return !!w && w.art === "innen"; } catch { return false; } };

export default function Fiche({ k, modell, schliessen, children }) {
  const id = k.wahl, p = /^prof\./.test(id) ? id.slice(5) : null, g = modell.glieder.find((x) => x.id === id), b = modell.bedingungen.find((x) => x.id === id), e = modell.kreis.find((x) => x.id === id);
  const prof = p ? ((k.stand && k.stand.profile) || []).find((x) => x.key === p) : null, x = g || b || prof, m = x && x.messung, z = g || b || e ? (g || b || e).zustand : zustandVon(m);
  const art = g ? "Glied der Kette" : b ? "Bedingung" : p ? "Profil" : "Regelkreis", name = g ? g.label : b ? b.label : p ? PROFIL_NAME[p] || p : e ? e.name : id;
  const betroffen = g ? modell.schichten.filter((s) => s.verlorenAn === g.nr) : b ? modell.schichten.filter((s) => b.schichten.includes(s.id)) : [];
  const E = k.stand && k.stand.engpass, ursachen = g && g.engpass && !modell.P && E ? E.ursachen || [] : [];
  return <><header className="p22-fh"><div><small>{art}</small><h2><Lampe z={z} />{name}</h2></div><button type="button" className="p22-zu" aria-label="Schließen" onClick={schliessen}>×</button></header>
    {m ? <dl className="p22-mess">
      <div><dt>Soll</dt><dd className={m.soll == null ? "nix" : ""}>{m.soll == null ? "noch keins" : wert(m.soll, m.einheit)}</dd><small>{m.sollHerkunft ? m.sollHerkunft.text : ""}</small></div>
      <div><dt>Ist{m.geschaetzt ? " (geschätzt)" : ""}</dt><dd className={m.ist == null ? "nix" : ""}>{wert(m.ist, m.einheit)}</dd><small>{m.ist == null ? m.nichtGelesen : `${m.istQuelle}${uhr(m.istZeit) ? ` · ${uhr(m.istZeit)} Uhr` : ""}`}</small></div>
      <div><dt>Abstand</dt><dd className={m.abstandStunden == null && m.abstand == null ? "nix" : z === "rot" ? "rot" : ""}>{wert(m.abstandStunden != null ? m.abstandStunden : m.abstand, m.einheit)}</dd><small>{zustandWort(z)}</small></div>
      {g && g.verlustStunden ? <div><dt>Hier verloren</dt><dd className="rot">{std(g.verlustStunden)}</dd></div> : null}{g && g.offenStunden ? <div><dt>Noch unterwegs</dt><dd>{std(g.offenStunden)}</dd></div> : null}
      {x.totzeit ? <div><dt>Bis zur Messung</dt><dd>{std(x.totzeit.medianStunden)}</dd><small>{x.totzeit.text}</small></div> : null}</dl>
      : e ? <p className="p22-ewert"><b className={e.wert === NICHT ? "nix" : ""}>{e.wert}</b> {e.text}</p> : null}
    {ursachen.length ? <section><h3 className="p22-ebene">Ursachen</h3><ul className="p22-urs">{ursachen.map((u) => <li key={u.text}><span>{u.text}<small>{PROFIL_NAME[u.profil] || u.profil}</small></span><b>{std(u.stunden)}</b></li>)}</ul></section> : null}
    {betroffen.length ? <section><h3 className="p22-ebene">Betroffene Schichten<small>{betroffen.length}</small></h3><ul className="p22-urs">{betroffen.slice(0, 5).map((s) => <li key={s.id}><button type="button" onClick={() => k.zoomen("schicht", s.id)}><span>{s.baustelle}<small>{tag(s.datum)}</small></span><b>{std(s.stunden)}</b></button></li>)}</ul></section> : null}
    {prof || innenDa(k.app, id) ? <div className="p22-fk">{prof ? <button type="button" className="p22-tu haupt" onClick={() => k.zoomen("profil", p)}>Regelkreis öffnen</button> : null}{innenDa(k.app, id) ? <button type="button" className="p22-tu" onClick={() => k.innen(id)}>Hineingehen</button> : null}</div> : null}
    {children}</>;
}
