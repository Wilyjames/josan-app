// ============================================================
//  L14 P-V2-PRAEFERENZEN · 21.12.2026 — la partie « Vorlieben (nur bei Gleichstand) » du bloc « Team, Posten, Ressourcen » sous
//  « Quartiere » (clé planspiel:v2_praeferenzen_1221 AN seulement ; AUS : jamais rendue). Lit la saisie du bureau (RPC du lot 22,
//  par sa porte ansicht/inverse/praeferenzenTor1220.js), l'affiche, et l'écrit par les RPC EXISTANTES du lot 22
//  (v2_praeferenz_setzen / v2_praeferenz_loeschen ; le serveur vérifie la clé concept:v2_praeferenzen_1220 et le droit
//  schreiben.plan). Une préférence ne départage que deux solutions équivalentes : jamais une contrainte. Projekt : refusé.
//  Rem et var(--fs-*), 1px seulement ; aucune liste déroulante (boutons).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { appSupabase } from "../../kern/appTor.js";
import { praeferenzenRpcLesen } from "../inverse/praeferenzenTor1220.js";
import { PLANSPIEL_ARTEN, ART_WORT, PRAEF_REGEL, V2_PRAEFERENZEN, praeferenzenAn, kandidatenFiltern, mitNamen, praeferenzenZeilen,
  fehlerText, setzenParameter, SETZEN_RPC, LOESCHEN_RPC } from "./praeferenzen.js";

export const TEXT = Object.freeze({
  titel: "Vorlieben (nur bei Gleichstand)",
  was: "Was das Büro bevorzugt: ein Fahrzeug, ein Material oder eine Person für einen Posten. Der Zwilling nimmt die Vorliebe nur, wenn zwei Lösungen sonst gleich gut sind. Ohne Vorliebe ändert sich nichts.",
  gespeichert: "Gespeicherte Vorlieben",
  keine: "Keine Vorliebe gespeichert.",
  neu: "Neue Vorliebe",
  art: "Art",
  suche: "Suchen",
  ressource: "Wer oder was",
  bereich: "Wo",
  ueberall: "überall",
  merken: "Als Vorliebe merken",
  fehlt: "Wähle Art und Wer oder was.",
  entfernen: "Entfernen",
  gemerkt: "Gespeichert. Der Zwilling nimmt sie nur bei Gleichstand.",
  entfernt: "Entfernt.",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
  verweigert: "Nicht freigegeben: dein Profil sieht den Wochenplan nicht.",
  nichtGelesen: (w) => `${w}: nicht gelesen (die App hat sie noch nicht geladen).`,
  mehr: (n) => `+${n} weitere — Suche verfeinern.`,
});

export async function praefRpc(client, name, args) {
  try {
    const sb = typeof client === "function" ? client() : null;
    if (!sb || typeof sb.rpc !== "function") return { fehler: "ohne_client" };
    const { data, error } = (await sb.rpc(name, args)) || {};
    return error ? { fehler: String(error.code || "") } : { data };
  } catch (e) { return { fehler: String((e && e.code) || "") }; }
}

/** `m` : modell.team1221.praeferenzen (./praeferenzen.js praeferenzenModell) ; `L` : le lecteur des droits ; portes des bancs. */
export function PraeferenzenTeil({ m = null, L = null, stand = null, an = praeferenzenAn, client = appSupabase, lesen = praeferenzenRpcLesen, anfang = undefined }) {
  let k = false; try { k = an() === true; } catch { k = false; }
  const darf = !!(L && L.darf && L.darf.plan === true) && !(m && m.verweigert);
  const kand = useMemo(() => mitNamen((m && m.kandidaten) || {}, stand), [m, stand]), baustellen = m && Array.isArray(m.baustellen) ? m.baustellen : null;
  const [roh, setRoh] = useState(anfang === undefined ? undefined : anfang);
  const [art, setArt] = useState(null);
  const [suche, setSuche] = useState("");
  const [wahl, setWahl] = useState(null);
  const [bereich, setBereich] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const neuLesen = () => Promise.resolve().then(() => lesen({ client })).then((r) => setRoh(Array.isArray(r) ? r : null), () => setRoh(null));
  useEffect(() => { if (k && darf && anfang === undefined) neuLesen(); }, [k, darf]);   // eslint-disable-line react-hooks/exhaustive-deps
  const zeilen = useMemo(() => praeferenzenZeilen(roh === undefined ? null : roh, kand), [roh, kand]);
  if (!k) return <><style>{PRAEF_CSS}</style><p className="pq-aus" role="note" data-aus={V2_PRAEFERENZEN}>{TEXT.aus(V2_PRAEFERENZEN)}</p></>;
  if (!darf) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;
  const gefiltert = art ? kandidatenFiltern(kand[art], suche) : { liste: null, mehr: 0 };
  const p = setzenParameter({ art, ressourceId: wahl, baustelle: bereich });
  const schreiben = async (name, args, ok) => {
    setLaeuft(true); setMeldung(null);
    const r = await praefRpc(client, name, args);
    setLaeuft(false);
    if (r.fehler != null) { setMeldung({ ton: "fehler", text: fehlerText(r.fehler) }); return; }
    setMeldung({ ton: "ok", text: ok }); setWahl(null);
    await neuLesen();
  };
  return (
    <>
      <style>{PRAEF_CSS}</style>
      <p>{TEXT.was}</p>
      <p className="pq-aus">{PRAEF_REGEL}</p>
      <h3>{TEXT.gespeichert}</h3>
      {!zeilen.gelesen ? <p className="pq-aus" role="status">{roh === undefined ? "Wird gelesen …" : zeilen.text}</p>
        : zeilen.zeilen.length ? (
          <ul className="pq-liste" data-pq-praef="">
            {zeilen.zeilen.map((z, i) => (
              <li key={`${i}${z.id}`} className="pq-zeile"><b>{z.wort}: {z.ressource}</b><span>{z.bereich} · nur bei Gleichstand</span>
                {z.id != null ? <span><button type="button" className="pq-knopf" disabled={laeuft} data-geste="planspiel-praeferenz-loeschen" onClick={() => schreiben(LOESCHEN_RPC, { p_id: z.id }, TEXT.entfernt)}>{TEXT.entfernen}</button></span> : null}
              </li>
            ))}
          </ul>
        ) : <p data-pq-praef="">{TEXT.keine}</p>}
      {zeilen.projektOhneWirkung ? <p className="pq-aus">{zeilen.projektOhneWirkung}</p> : null}
      <h3>{TEXT.neu}</h3>
      <p>{TEXT.art}</p>
      <div className="pq-reihe">{PLANSPIEL_ARTEN.map((a) => <button key={a} type="button" className="pq-knopf" aria-pressed={art === a} data-art={a} onClick={() => { setArt(a); setWahl(null); setSuche(""); }}>{ART_WORT[a]}</button>)}</div>
      {art ? (
        <>
          <label className="pq-feldname" htmlFor="pq-praef-suche">{TEXT.suche}</label>
          <input id="pq-praef-suche" className="pq-eingabe" type="text" value={suche} onChange={(e) => setSuche(e.target.value)} autoComplete="off" />
          <p>{TEXT.ressource}</p>
          {gefiltert.liste === null ? <p className="pq-aus" role="status">{TEXT.nichtGelesen(ART_WORT[art])}</p> : (
            <div className="pq-reihe" data-pq-kandidaten="">
              {gefiltert.liste.map((x) => <button key={x.id} type="button" className="pq-knopf" aria-pressed={wahl === x.id} onClick={() => setWahl(x.id)}>{x.name}</button>)}
              {gefiltert.mehr ? <span>{TEXT.mehr(gefiltert.mehr)}</span> : null}
            </div>
          )}
          <p>{TEXT.bereich}</p>
          <div className="pq-reihe" data-pq-bereich="">
            <button type="button" className="pq-knopf" aria-pressed={bereich === null} onClick={() => setBereich(null)}>{TEXT.ueberall}</button>
            {(baustellen || []).map((b) => <button key={b} type="button" className="pq-knopf" aria-pressed={bereich === b} onClick={() => setBereich(b)}>{b}</button>)}
          </div>
        </>
      ) : null}
      <button type="button" className="pq-knopf" data-geste="planspiel-praeferenz-merken" disabled={!p || laeuft} title={p ? undefined : TEXT.fehlt} onClick={() => p && schreiben(SETZEN_RPC, p, TEXT.gemerkt)}>{TEXT.merken}</button>
      {meldung ? <p role="status" data-ton={meldung.ton}>{meldung.text}</p> : null}
    </>
  );
}

export const PRAEF_CSS = `
.ps1215 .pq-reihe{display:flex;flex-wrap:wrap;gap:.375rem}
.ps1215 .pq-knopf{min-height:2.75rem;padding:.375rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-sm);cursor:pointer;text-align:left}
.ps1215 .pq-knopf[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#E8F1F7)}
.ps1215 .pq-knopf:disabled{opacity:.55;cursor:not-allowed}
.ps1215 .pq-feldname{font-size:var(--fs-sm)}
.ps1215 .pq-eingabe{min-height:2.75rem;padding:.5rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.625rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-md);min-width:0}
.ps1215 .pq-team [data-ton="fehler"]{color:var(--pi-gefahr,#F08A7E)}
.ps1215 .pq-team [data-ton="ok"]{color:var(--pi-ok,#7BD389)}
`;
