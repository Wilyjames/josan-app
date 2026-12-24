// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 3 — les cartes « à faire » en tête d'un
//  fil du chat MA (team.html#ma, .tcard + .ph-big). Les règles sont dans
//  todoKarten.js (pur) ; ici : lire les sources existantes, montrer, et
//  passer chaque geste à SA porte existante.
//  - Anforderungen : anforderungenRepository.fuerDich / antworten
//    (team_fuer_dich_lesen, team_anforderung_antworten — le serveur juge).
//  - Erklärungen : nichtkonformitaetenRepository.liste + erklaerungenFuer
//    (lecture ; la réponse se donne dans MaNkErklaerungen, onglet Anträge).
//  - Material à rendre (P106) : materialRepository.uebersicht, seulement dans le fil Material.
//  Sans lecture (démo, hors ligne, refus) : rien n'est montré, rien inventé.
//  nurLesen (= viewAs) : aucune carte — les lectures sont celles du compte connecté.
//  onVorlage : met un début de message dans le champ du fil (« Bitte abholen ») ;
//  l'envoi reste celui du fil, avec ses gardes (nurLesen, archiviert).
// ============================================================
import { useEffect, useState } from "react";
import { tt as ttStd } from "../../../i18n.js"; import { glockeFrischAn, useFrischeLesung } from "../../../lib/glockeFrisch.js";   // Lot 1061-b
import { anforderungenRepository } from "../../anforderungen/index.js";
import { nichtkonformitaetenRepository, erklaerungenFuer } from "../../../lib/audit/nichtkonformitaeten.js";
import { anforderungKarte, erklaerungKarte, kartenFuerFaden, checklisteKnopf } from "./todoKarten.js"; import { materialKartenLesen } from "./materialKarten.js";   // P106 : le matériel à rendre

const STIL_ID = "ma-todo-karten-stil";
const CSS = `
.mtd{display:flex;flex-direction:column;gap:10px;margin:0 0 12px;min-width:0}
.mtd-karte{border:1px solid var(--linie);border-left:4px solid var(--st-warn,var(--tinte));border-radius:14px;background:var(--flaeche);padding:10px 12px;min-width:0;overflow-wrap:anywhere}
.mtd-karte.dringend{border-left-color:var(--st-gefahr,var(--tinte))}
.mtd-kopf{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap}
.mtd-kopf b{flex:1 1 auto;min-width:0}
.mtd-frist{flex:0 0 auto;font-size:var(--t-klein,13px);font-weight:var(--fw-stark,700);padding:2px 8px;border-radius:999px;background:var(--flaeche-tief);color:var(--tx-muted)}
.mtd-karte.dringend .mtd-frist{color:var(--st-gefahr,var(--tinte))}
.mtd-zeile{color:var(--tx-muted);font-size:var(--t-klein,13px)}
.mtd-chk{display:flex;flex-direction:column;gap:6px;margin:8px 0 0;padding:0;list-style:none}
.mtd-chk label{display:flex;align-items:center;gap:10px;min-height:var(--tap,44px)}
.mtd-chk input{width:20px;height:20px;flex:0 0 auto}
.mtd-knoepfe{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.mtd-knoepfe button{flex:1 1 140px;min-height:var(--tap,44px);white-space:normal}
`;
function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

export default function MaTodoKarten({ konvId = null, abteilung = null, me = null, name = "", onZiel = null, onVorlage = null, toast = null,
  nurLesen = false, tt = ttStd, repo = anforderungenRepository, nkRepo = nichtkonformitaetenRepository, anfang = null }) {
  const [kartenS, setKarten] = useState(anfang);   // Lot 1061-b : `karten` se lit plus bas (AUS : cet état, comme hier)
  const [haken, setHaken] = useState({});
  const [laeuft, setLaeuft] = useState("");
  const [nachlauf, setNachlauf] = useState(0); const [frisch] = useState(glockeFrischAn);   // Lot 1061-b : après les états d'hier
  const meId = (me && me.id) || null;
  const meName = (me && me.name) || name || "";
  const matLesen = () => materialKartenLesen({ abteilung, name: meName, id: meId });
  const fq = useFrischeLesung({ an: frisch, aktiv: !nurLesen, schluessel: ["anforderungen", "todo-karten", meId || "", meName, ...(abteilung === "material" ? ["material"] : [])], nachlauf, lesen: () => {   // Lot 1061-b : AN = useQuery (geste, focus, 30 s), même lecture que l'effet
    const a = Promise.resolve().then(() => repo.fuerDich()).then((l) => (Array.isArray(l && l.offen) ? l.offen.map(anforderungKarte) : []), () => []);
    const n = Promise.resolve().then(() => nkRepo.liste()).then((alle) => (erklaerungenFuer(alle, { name: meName, maId: meId || "" }) || []).map(erklaerungKarte), () => []);
    return Promise.all([a, n, matLesen()]).then(([x, y, z]) => [...x, ...y, ...z].filter(Boolean)); } });

  useEffect(() => {
    stilEinsetzen();
    if (nurLesen || frisch) return undefined;   // rien à lire au nom d'un autre
    let tot = false;
    const a = Promise.resolve().then(() => repo.fuerDich())
      .then((l) => (Array.isArray(l && l.offen) ? l.offen.map(anforderungKarte) : []), () => []);
    const n = Promise.resolve().then(() => nkRepo.liste())
      .then((alle) => (erklaerungenFuer(alle, { name: meName, maId: meId || "" }) || []).map(erklaerungKarte), () => []);
    Promise.all([a, n, matLesen()]).then(([x, y, z]) => { if (!tot) setKarten([...x, ...y, ...z].filter(Boolean)); });
    return () => { tot = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo, nkRepo, abteilung, meId, meName, nachlauf, nurLesen, frisch]); const karten = frisch ? (fq.data !== undefined ? fq.data : anfang) : kartenS;

  const hier = kartenFuerFaden(karten, { konvId, abteilung });
  // Nur-Ansicht (= viewAs) : team_fuer_dich_lesen lit le compte CONNECTÉ, pas le
  // Mitarbeiter regardé — ses cartes ne sont pas celles de ce Mitarbeiter.
  if (nurLesen || !hier.length) return null;

  const antworten = async (k, a) => {
    if (nurLesen || laeuft) return;
    setLaeuft(k.id);
    try { await repo.antworten(k.id, a); if (toast) toast(tt("Gesendet")); setNachlauf((z) => z + 1); }
    catch (e) { if (toast) toast(e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.") : tt("Das hat nicht geklappt — bitte erneut versuchen."), "err"); }
    finally { setLaeuft(""); }
  };
  const gesetzt = (k) => haken[k.id] || k.erledigtePunkte;
  const umschalten = (k, i) => setHaken((h) => { const v = new Set(h[k.id] || k.erledigtePunkte); if (v.has(i)) v.delete(i); else v.add(i); return { ...h, [k.id]: [...v] }; });

  return (
    <div className="mtd" data-anker="team.ma.todo-karten">
      {hier.map((k) => {
        const cb = k.punkte.length ? checklisteKnopf(k, gesetzt(k)) : null;
        return (
          <div key={k.id} className={"mtd-karte" + (k.dringend ? " dringend" : "")} data-anker="team.ma.todo-karte" data-art={k.art}>
            <div className="mtd-kopf"><b>{tt(k.titel)}</b>{k.frist && <span className="mtd-frist">{tt(k.frist)}</span>}</div>
            {k.zeilen.map((z, i) => <div key={i} className="mtd-zeile">{z}</div>)}
            {k.erinnert && <div className="mtd-zeile">🔔 {tt("Die Disposition hat erinnert")}</div>}
            {k.punkte.length > 0 && <ul className="mtd-chk">{k.punkte.map((p, i) => (
              <li key={i}><label><input type="checkbox" checked={gesetzt(k).includes(i)} disabled={nurLesen}
                onChange={() => umschalten(k, i)} />{p}</label></li>))}</ul>}
            {!nurLesen && <div className="mtd-knoepfe">
              {cb && <button type="button" className={cb.pri ? "btn-prim" : "btn-ghost"} disabled={laeuft === k.id}
                data-anker="team.ma.todo.checkliste" onClick={() => antworten(k, { punkte: [...new Set(gesetzt(k))].sort((x, y) => x - y) })}>{tt(cb.label)}</button>}
              {k.knoepfe.map((b) => (
                <button key={b.label} type="button" className={b.pri ? "btn-prim" : "btn-ghost"} disabled={laeuft === k.id}
                  data-anker="team.ma.todo.knopf"
                  onClick={() => (b.antwort ? antworten(k, b.antwort) : b.vorlage ? onVorlage && onVorlage(b.vorlage) : onZiel && onZiel(b.ziel))}>{tt(b.label)}</button>))}
            </div>}
          </div>);
      })}
    </div>
  );
}
