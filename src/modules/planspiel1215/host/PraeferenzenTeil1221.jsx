// ============================================================
//  L14 P-V2-PRAEFERENZEN · 21.12.2026 — la partie « Vorlieben (nur bei Gleichstand) » du bloc « Team, Posten, Ressourcen » sous
//  « Quartiere » (clé planspiel:v2_praeferenzen_1221 AN seulement ; AUS : jamais rendue).
//  CORRECTIF K-PS-QUART2 (21.12) : BLOQUÉ. Lire, ajouter et retirer une préférence passent par les fonctions serveur du lot 22
//  (v2_praeferenzen_lesen, v2_praeferenz_setzen, v2_praeferenz_loeschen). Deux gardes ferment toute voie :
//   · garde zeit V2_HOSTS (liste inchangée, COORD2 n°146) : la porte V2 de ces appels (kern/appTor, ansicht/inverse) n'a pas d'hôte ;
//   · garde planspiel-1215 H4 ③ (garde-serveur) : le Planspiel n'appelle aucune fonction serveur absente du relevé 6346443653
//     et n'écrit rien — ces trois fonctions n'y sont pas.
//  La partie dit donc « Hier nicht verfügbar. » ; aucun appel serveur, aucune écriture. Projekt : refusé (domaine manuel).
//  Rem et var(--fs-*), 1px seulement ; aucune liste déroulante.
//  DÉBLOCAGE (21.12, autorisation du Chef 21.12, L14 §7.3 ; décision de l'utilisateur : « seul le concept est plus grand… il n'y a pas
//  d'interdit ») : sous la NOUVELLE clé fix:planspiel_l14_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) la partie réelle revient
//  (version d'avant le correctif 6f0ebb6e84) : lire, ajouter, retirer par les trois fonctions du lot 22, inscrites au nachtrag 21.12 de
//  la garde H4 ③. Aucun import de la V2 (pas d'entrée V2_HOSTS). Fonctions absentes du serveur → « nicht gelesen » / erreur dite en
//  allemand (fehlerText). Clé AUS : le rendu ci-dessous à l'octet, aucun appel. Projekt : refusé (domaine manuel), inchangé.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { PLANSPIEL_ARTEN, ART_WORT, PRAEF_REGEL, V2_PRAEFERENZEN, praeferenzenAn, kandidatenFiltern, mitNamen, praeferenzenZeilen,
  fehlerText, setzenParameter, SETZEN_RPC, LOESCHEN_RPC } from "./praeferenzen1221.js";
import { MONTAGE_LESER } from "./innenMotor.jsx";

/** HÔTES (autorisation du Chef 21.12, L14 §7.3 ; décision de l'utilisateur : « seul le concept est plus grand ») : la clé de la partie réelle.
 *  AUS = la partie d'hier à l'octet (« Hier nicht verfügbar. »), rien chargé, aucun appel. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l14_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
/** Les trois fonctions serveur du lot 22, noms littéraux (garde H4 ③, nachtrag 21.12). */
export const RPC_LESEN = "v2_praeferenzen_lesen", RPC_SETZEN = "v2_praeferenz_setzen", RPC_LOESCHEN = "v2_praeferenz_loeschen";

export const TEXT = Object.freeze({
  titel: "Vorlieben (nur bei Gleichstand)",
  was: "Was das Büro bevorzugt: ein Fahrzeug, ein Material oder eine Person für einen Posten. Der Zwilling nimmt die Vorliebe nur, wenn zwei Lösungen sonst gleich gut sind. Ohne Vorliebe ändert sich nichts.",
  nichtVerfuegbar: "Hier nicht verfügbar.",
  verweigert: "Nicht freigegeben: dein Profil sieht den Wochenplan nicht.",
});

/** `m` : modell.team1221.praeferenzen (./praeferenzen1221.js praeferenzenModell, droit Plan du profil). */
export function PraeferenzenTeil({ m = null, schalter = schalterAn, ...echt }) {
  if (ecransV2An(schalter)) return <PraeferenzenEcht m={m} {...echt} />;
  if (m && m.verweigert) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;
  return (
    <>
      <p>{TEXT.was}</p>
      <p className="pq-aus" role="note" data-nicht-verfuegbar="praeferenzen">{TEXT.nichtVerfuegbar}</p>
    </>
  );
}

/** Le client de l'app (src/supabase.js), chargé une fois ; avant : null (« keine Verbindung »). */
let CLIENT = null, CLIENT_LADEN = null;
export function clientLaden(laden = () => import("../../../supabase.js")) {
  if (!CLIENT_LADEN) CLIENT_LADEN = Promise.resolve().then(laden).then((m) => { CLIENT = m && m.supabase ? m.supabase : null; return CLIENT; }, () => { CLIENT_LADEN = null; return null; });
  return CLIENT_LADEN;
}
export const appClient = () => CLIENT;
/** L'état déjà chargé de l'app (appStand), par le lecteur des Quartiere ; avant : null (identifiants, jamais de nom inventé). */
let STAND = null, STAND_LADEN = null;
export function standLaden(leser = MONTAGE_LESER) {
  if (!STAND_LADEN) STAND_LADEN = Promise.resolve().then(() => leser.quartiere()).then((L) => { STAND = L && typeof L.stand === "function" ? L.stand : null; }, () => { STAND_LADEN = null; });
  return STAND_LADEN;
}
const standApp = () => { try { return STAND ? STAND() : null; } catch { return null; } };
/** La lecture de la saisie : la même RPC que v2/ansicht/inverse/praeferenzenTor1220.js ; null = non lue. Ne lève jamais. */
export async function praeferenzenRpcLesen({ client = appClient } = {}) {
  try {
    const sb = typeof client === "function" ? (client() || (client === appClient ? await clientLaden() : null)) : null;
    if (!sb || typeof sb.rpc !== "function") return null;
    const { data, error } = (await sb.rpc(RPC_LESEN)) || {};
    return !error && Array.isArray(data) ? data : null;
  } catch { return null; }
}

export const TEXT_ECHT = Object.freeze({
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

/** Les deux écritures du lot 22, chacune par son nom littéral (garde H4 ③ : un nom calculé n'est jamais appelé). */
const SCHREIBEN = Object.freeze({
  [SETZEN_RPC]: (sb, args) => sb.rpc(RPC_SETZEN, args),
  [LOESCHEN_RPC]: (sb, args) => sb.rpc(RPC_LOESCHEN, args),
});
export async function praefRpc(client, name, args) {
  try {
    const sb = typeof client === "function" ? (client() || (client === appClient ? await clientLaden() : null)) : null;
    if (!sb || typeof sb.rpc !== "function") return { fehler: "ohne_client" };
    if (!Object.prototype.hasOwnProperty.call(SCHREIBEN, name)) return { fehler: "ohne_client" };
    const { data, error } = (await SCHREIBEN[name](sb, args)) || {};
    return error ? { fehler: String(error.code || "") } : { data };
  } catch (e) { return { fehler: String((e && e.code) || "") }; }
}

/** `m` : modell.team1221.praeferenzen (./praeferenzen1221.js praeferenzenModell, droit Plan du profil) ; portes des bancs. */
export function PraeferenzenEcht({ m = null, stand = undefined, an = praeferenzenAn, client = appClient, lesen = praeferenzenRpcLesen, anfang = undefined }) {
  let k = false; try { k = an() === true; } catch { k = false; }
  const darf = !!(m && !m.verweigert);
  const [standJetzt, setStandJetzt] = useState(() => (stand === undefined ? standApp() : stand));
  useEffect(() => { if (stand === undefined && k && darf) { standLaden().then(() => setStandJetzt(standApp())); if (client === appClient) clientLaden(); } }, [k, darf]);   // eslint-disable-line react-hooks/exhaustive-deps
  const kand = useMemo(() => mitNamen((m && m.kandidaten) || {}, standJetzt), [m, standJetzt]), baustellen = m && Array.isArray(m.baustellen) ? m.baustellen : null;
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
  if (!k) return <><style>{PRAEF_CSS}</style><p className="pq-aus" role="note" data-aus={V2_PRAEFERENZEN}>{TEXT_ECHT.aus(V2_PRAEFERENZEN)}</p></>;
  if (!darf) return <p className="pq-aus" role="note">{TEXT_ECHT.verweigert}</p>;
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
      <p>{TEXT_ECHT.was}</p>
      <p className="pq-aus">{PRAEF_REGEL}</p>
      <h3>{TEXT_ECHT.gespeichert}</h3>
      {!zeilen.gelesen ? <p className="pq-aus" role="status">{roh === undefined ? "Wird gelesen …" : zeilen.text}</p>
        : zeilen.zeilen.length ? (
          <ul className="pq-liste" data-pq-praef="">
            {zeilen.zeilen.map((z, i) => (
              <li key={`${i}${z.id}`} className="pq-zeile"><b>{z.wort}: {z.ressource}</b><span>{z.bereich} · nur bei Gleichstand</span>
                {z.id != null ? <span><button type="button" className="pq-knopf" disabled={laeuft} data-geste="planspiel-praeferenz-loeschen" onClick={() => schreiben(LOESCHEN_RPC, { p_id: z.id }, TEXT_ECHT.entfernt)}>{TEXT_ECHT.entfernen}</button></span> : null}
              </li>
            ))}
          </ul>
        ) : <p data-pq-praef="">{TEXT_ECHT.keine}</p>}
      {zeilen.projektOhneWirkung ? <p className="pq-aus">{zeilen.projektOhneWirkung}</p> : null}
      <h3>{TEXT_ECHT.neu}</h3>
      <p>{TEXT_ECHT.art}</p>
      <div className="pq-reihe">{PLANSPIEL_ARTEN.map((a) => <button key={a} type="button" className="pq-knopf" aria-pressed={art === a} data-art={a} onClick={() => { setArt(a); setWahl(null); setSuche(""); }}>{ART_WORT[a]}</button>)}</div>
      {art ? (
        <>
          <label className="pq-feldname" htmlFor="pq-praef-suche">{TEXT_ECHT.suche}</label>
          <input id="pq-praef-suche" className="pq-eingabe" type="text" value={suche} onChange={(e) => setSuche(e.target.value)} autoComplete="off" />
          <p>{TEXT_ECHT.ressource}</p>
          {gefiltert.liste === null ? <p className="pq-aus" role="status">{TEXT_ECHT.nichtGelesen(ART_WORT[art])}</p> : (
            <div className="pq-reihe" data-pq-kandidaten="">
              {gefiltert.liste.map((x) => <button key={x.id} type="button" className="pq-knopf" aria-pressed={wahl === x.id} onClick={() => setWahl(x.id)}>{x.name}</button>)}
              {gefiltert.mehr ? <span>{TEXT_ECHT.mehr(gefiltert.mehr)}</span> : null}
            </div>
          )}
          <p>{TEXT_ECHT.bereich}</p>
          <div className="pq-reihe" data-pq-bereich="">
            <button type="button" className="pq-knopf" aria-pressed={bereich === null} onClick={() => setBereich(null)}>{TEXT_ECHT.ueberall}</button>
            {(baustellen || []).map((b) => <button key={b} type="button" className="pq-knopf" aria-pressed={bereich === b} onClick={() => setBereich(b)}>{b}</button>)}
          </div>
        </>
      ) : null}
      <button type="button" className="pq-knopf" data-geste="planspiel-praeferenz-merken" disabled={!p || laeuft} title={p ? undefined : TEXT_ECHT.fehlt} onClick={() => p && schreiben(SETZEN_RPC, p, TEXT_ECHT.gemerkt)}>{TEXT_ECHT.merken}</button>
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
