// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — DER SCHLANKE MA-EINSTIEG (Schalter
//  `ma_schlank`, lib/maSchlank.js ; Weiche in AuthGate, EXT-27).
//
//  Befund (scripts/r355/ma-boot-bank.mjs, 390, CPU ×4, Slow 4G) : der
//  Mitarbeiter wartet kalt 14,4 s, davon 9,3 s auf den Chunk `geteilt`
//  (1,2 MB gz), den legacy/App.jsx statisch zieht.
//
//  Was dieser Einstieg tut : er zeigt SOFORT die sieben Reiter des
//  Mitarbeiters (dieselben IDs, Namen und Anker wie App.jsx l.19915) und
//  lädt im selben Augenblick die volle App nach. Inhalte zeigt er KEINE
//  eigenen : jeder Reiter und jede Aktion ist die volle App wie heute.
//    · Reiter gewählt → Adresse /ma/<reiter> (lib/navigation/adresse.js,
//      `maAdresseLesen`), dann App ; App öffnet genau diesen Reiter.
//    · App geladen → App übernimmt mit den vier Props, wie ohne Schalter.
//    · zusätzliche Rolle (droles) → sofort App, ohne Schale.
//    · K3-MA : unbekannte Route, ?Suche oder #Anker (Deep-Link) → sofort App.
//  Sichtbar ist damit nichts, was der Mitarbeiter nicht heute sieht : sein
//  Name und die Namen seiner Reiter. Keine Lesung, kein Recht.
//
//  IMPORTE NUR AUS DEM START-CHUNK (react, i18n, FaulerBildschirm, tokens) und
//  ./maSchale.js (nur hier importiert, bleibt im eigenen Chunk) : jedes
//  weitere Modul aus src/ landet in `geteilt` und zöge 1,2 MB nach.
//  Bank : src/__tests__/r355-ma-schlank-einstieg.test.js
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { faul } from "../components/FaulerBildschirm.jsx";
import { C } from "../styles/tokens.js";
import { MA_REITER, MA_START_REITER, schaleFuer, heuteKarteLesen, heuteBlockAn, heuteSofortAn, appHatEtwas, bildZuerstAn, nachDemBild, REITER_BILD, GLOCKE_BILD, BILD_CSS, anzeigeHier, namenHier, kopfWorte, SCHALE_HOECHSTENS_MS } from "./maSchale.js";   // MSK.A : la Heute-Karte et sa clé (ma:heute_block_1219), même chunk

const ladeAppRoh = () => import("../legacy/App.jsx");
const ladeApp = () => ladeAppRoh().then((m) => (bildZuerstAn() ? new Promise((da) => nachDemBild(() => da(m))) : m));   // MA-TELEFON 25.12 : sous la clé, l'écran de la Schicht est peint avant que l'app ne se dessine
const App = faul(ladeAppRoh);

const S = {
  kopf: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", fontWeight: 600, fontFamily: "var(--jf)" },
  // H6 · W2-k 36-10 (Audit 30.10.2026) — LA MÊME BARRE QUE L'APP, ET AUCUN SAUT QUAND ELLE PREND LA SUITE.
  // styles.js l.803-806 dit : « la barre d'onglets appartient au cadre de l'app — aucune grammaire de
  // module ne la redéfinit », et la coque porte bien className="tabbar". Mais la feuille styles.js NE SE
  // CHARGE QU'AVEC L'APP (son en-tête le dit) : pendant la coque, `.tabbar` n'existe pas encore, et ces
  // styles en ligne sont donc la SEULE barre que le salarié voit. Ils reprennent la géométrie de .tabbar
  // à l'identique (en bas, fixe, centrée, 520 px au plus, z-index 30, safe-area) au lieu d'une barre qui
  // roulait de côté, coupait « Profil » et tenait sous 48 px. Quand l'App arrive, .tabbar prend la suite
  // sans que rien bouge. Le symbole est une place VIDE de même taille (les symboles vivent dans App.jsx).
  // UN SEUL ÉCART, VOULU : le mot inactif garde C.slate, et non le C.slate2 de « .tabbar button ».
  // slate2 sur fond clair tient autour de 2,3:1 — je ne pose pas une coque sous le contraste. La
  // couleur de .tabbar elle-même appartient au couloir A11Y, pas à PERF : c'est donc la seule chose
  // qui peut encore bouger quand l'App prend la suite, et elle est dite ici. (Aucun code de couleur
  // en clair dans ce fichier : le banc r355-ma-schlank-einstieg ① l'interdit, et il a raison.)
  nav: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 520, display: "flex",
    background: "rgba(255,255,255,.92)", borderTop: `1px solid ${C.line}`, zIndex: 30, paddingBottom: "env(safe-area-inset-bottom)", fontFamily: "var(--jf)" },
  knopf: { flex: "1 1 0", minWidth: 0, minHeight: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "9px 0 8px",
    border: 0, background: "none", font: "inherit", fontSize: "var(--fs-xxs)", fontWeight: 800, color: C.slate, cursor: "pointer", overflow: "hidden" },
  symbol: { width: 22, height: 22, flex: "0 0 auto" },
  wort: { maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  an: { color: C.prim },   // comme .tabbar button.on
  davor: { position: "fixed", inset: 0, zIndex: 8900, overflowY: "auto", background: C.paper },   // Z4 : devant l'app qui s'écrit
  laedt: { margin: 0, padding: "12px 16px", color: C.muted, fontFamily: "var(--jf)" },   // 01-B12 : la coque dit qu'elle charge
  // QCM MSK.A (19.12, clé ma:heute_block_1219, AUS : rien de ceci n'est rendu) — « Heute » und die nächste Schicht.
  // Inline, sans classe neuve (design.klassen-existieren) ; tailles en rem et var(--fs-*), couleurs des jetons C.
  karte: { margin: "0 1rem", padding: "1rem", border: `1px solid ${C.line}`, borderRadius: ".75rem", fontFamily: "var(--jf)", color: C.ink },
  kTitel: { fontSize: "var(--fs-sm)", color: C.muted, marginBottom: ".25rem" },
  kOrt: { fontWeight: 600, fontSize: "var(--fs-lg)", overflowWrap: "anywhere" },
  kZeit: { fontVariantNumeric: "tabular-nums" },
  kNaechste: { marginTop: ".875rem", paddingTop: ".75rem", borderTop: `1px solid ${C.line}` },
};

// MSK.A — le jour d'aujourd'hui, calculé ici : ce fichier n'importe rien de `src/` (F4). Même calcul que
// `lib/dates.js#isoDay`, sur l'horloge du téléphone (MSP.2 : les téléphones sont à l'heure allemande).
const heuteIso = (d = new Date()) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const jetztUhr = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagKurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${WT[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()]} ${m[3]}.${m[2]}.` : ""; };

/** MSK.A — le bloc. `karte` = heuteKarteLesen(…) : la carte de CE compte pour AUJOURD'HUI, ou null (absente, d'un autre
 *  compte, d'hier, illisible, ou ma:heute_karte AUS côté App) → « nicht gelesen », jamais un faux ni un 0. Aucun nom :
 *  la Schicht est celle du Mitarbeiter lui-même (« Deine »), avec son lieu (exception D2). */
function HeuteBlock({ karte }) {
  return (
    <section style={S.karte} data-testid="ma-schlank-heute" aria-label={tt("Deine Schichten")}>
      <div style={S.kTitel}>{tt("Heute")}</div>
      {!karte ? <div>{tt("nicht gelesen")}</div>
        : karte.heute ? (
          <div data-testid="ma-schlank-heute-zeile">
            <div style={S.kOrt}>{karte.heute.ort}</div>
            {karte.heute.zeit ? <div style={S.kZeit}>{karte.heute.zeit}</div> : null}
          </div>
        ) : <div>{karte.unklar ? tt("nicht gelesen") : tt("Heute kein Einsatz.")}</div>}
      {karte && karte.naechste ? (
        <div style={S.kNaechste} data-testid="ma-schlank-naechste">
          <div style={S.kTitel}>{tt("Nächste Schicht")}</div>
          <div style={S.kOrt}>{karte.naechste.ort}</div>
          <div style={S.kZeit}>{tagKurz(karte.naechste.tag)}{karte.naechste.zeit ? " · " + karte.naechste.zeit : ""}</div>
        </div>
      ) : null}
    </section>
  );
}

/** MA-TELEFON 25.12 (clé perf:ma_erstes_bild_1225, AUS : jamais rendu) — le premier écran : la tête et la barre de l'app, et la Schicht gardée au milieu.
 *  La vraie semaine se dessine derrière et prend sa place. Rien d'inventé : sans carte, une seule ligne dit « Wird geladen … ». */
const Bild = ({ d, g = 22 }) => <svg width={g} height={g} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const zeitWort = (z) => String(z || "").replace(/^(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})$/, "$1 – $2");
function Tag({ z, heute = false }) {
  const [wt, dat] = tagKurz(z.tag || heuteIso()).split(" ");
  return <div className="masb-z"><div className={"masb-d" + (heute ? " heute" : "")}><small>{wt}</small><b>{(dat || "").slice(0, 2)}</b></div><div className={"masb-c" + (heute ? " heute" : "")}><b>{zeitWort(z.zeit)}</b><span>{z.ort}</span></div></div>;
}
function BildSchale({ name, karte, jetzt, waehlen, gewaehlt, innen, davor }) {
  const [a] = useState(() => anzeigeHier()), k = kopfWorte(name), titel = (MA_REITER.find(([id]) => id === jetzt) || MA_REITER[1])[1], zeigt = karte && !gewaehlt;
  return (
    <div className={"ma-schlank masb" + (a.dunkel ? " dunkel" : "")} data-anker="ma-schlank" ref={innen} style={{ "--m": a.mal, ...(davor ? { position: "fixed", inset: 0, zIndex: 8900, overflowY: "auto" } : {}) }}>
      <style>{BILD_CSS}</style>
      <header className="masb-k">
        <div className="masb-h"><small>{tt(k.wort)}{k.vorname ? <>, <i>{k.vorname}</i></> : null}</small><small>{k.datum}</small><b>{tt(titel)}</b></div>
        <span className="masb-r" aria-hidden="true"><Bild d={GLOCKE_BILD} g={18} /></span><span className="masb-a" aria-hidden="true">{k.kurz}</span>
      </header>
      <main className="masb-i">
        {zeigt ? <section aria-label={tt("Deine Schichten")} data-testid="ma-schlank-heute">
          {karte.heute ? <Tag z={karte.heute} heute /> : null}
          {karte.naechste ? <><p className="masb-w">{tt("Nächste Schicht")}</p><Tag z={karte.naechste} /></> : null}
        </section> : null}
        <p role="status" aria-live="polite" className="masb-s">{gewaehlt ? tt("Wird geöffnet …") : tt("Wird geladen …")}</p>
      </main>
      <nav className="masb-n" data-anker="ma-tabbar">
        {MA_REITER.map(([id, wort]) => <button key={id} type="button" data-anker={"ma-tab-" + id} className={jetzt === id ? "on" : ""} aria-current={jetzt === id ? "page" : undefined} onClick={() => waehlen(id)}><Bild d={REITER_BILD[id]} /><span>{tt(wort)}</span></button>)}
      </nav>
    </div>
  );
}

export default function MaSchlank(props) {
  const { account } = props;
  const schale = schaleFuer(account, typeof window !== "undefined" ? window.location : null);   // K3-MA : unbekannte Route → App
  const [voll, setVoll] = useState(!schale), [bildZuerst] = useState(() => !!schale && bildZuerstAn());
  // H7 · K3 04-16 (constat du 30.10.2026) — UN TAP SUR UN ONGLET NE DOIT PAS VIDER L'ÉCRAN.
  // `waehlen` posait `setVoll(true)` au tap : la coque disparaissait aussitôt et
  // rendait <App/>, dont le code n'est pas forcément là — l'écran restait vide
  // jusqu'à ce qu'il arrive. On retient donc seulement l'onglet choisi : la coque
  // RESTE, l'onglet se marque, sa ligne d'état dit qu'il s'ouvre, et l'effet
  // ci-dessous passe à l'App dès que `ladeApp()` a rendu — pas plus tard qu'avant.
  const [gewaehlt, setGewaehlt] = useState(null);
  useEffect(() => {
    if (!schale) return undefined;
    let aus = false;
    ladeApp().then(() => { if (!aus) setVoll(true); }, () => { if (!aus) setVoll(true); });
    return () => { aus = true; };
  }, [schale]);

  // Z4 (perf:ma_heute_sofort_1223, AUS : rien de ceci) — aucune carte de CE compte pour AUJOURD'HUI sur ce téléphone, ou une carte sans Schicht
  // aujourd'hui (l'app y oublie, 6 h après son début, une Schicht du jour) : on la demande au serveur ; pas de réponse → « nicht gelesen ».
  const [sofort, setSofort] = useState(() => (schale && heuteBlockAn() && heuteSofortAn() && !(heuteKarteLesen({ konto: account && account.id, heute: heuteIso(), uhr: jetztUhr() }) || {}).heute ? { laeuft: true } : null));
  const fragt = !!(sofort && sofort.laeuft), kontoId = account && account.id, maId = account && account.mitarbeiter_id;
  useEffect(() => {
    if (!fragt) return undefined;
    let aus = false; const da = (karte) => { if (!aus) setSofort({ karte }); };
    import("./heuteSofort.js").then((m) => m.heuteSofortLesen({ konto: kontoId, maId })).then(da, () => da(null));
    return () => { aus = true; };
  }, [fragt, kontoId, maId]);

  // Même clé : l'app est là mais n'a encore rien écrit → la coque reste devant elle, un onglet touché passe à l'app (elle écoute `popstate`).
  const [vorhang] = useState(() => !!schale && heuteBlockAn() && (heuteSofortAn() || bildZuerst)), [davor, setDavor] = useState(vorhang); const schaleRef = useRef(null);
  useEffect(() => {
    if (!voll || !davor) return undefined;
    const bis = Date.now() + SCHALE_HOECHSTENS_MS, uhr = setInterval(() => { if (Date.now() >= bis || appHatEtwas(schaleRef.current)) setDavor(false); }, 80);
    return () => clearInterval(uhr);
  }, [voll, davor]);

  if (!vorhang) {
    if (voll) return <App {...props} />;
  }

  const waehlen = (id) => {
    try { if (typeof window !== "undefined" && window.history) { window.history.pushState(null, "", "/ma/" + id); if (voll) window.dispatchEvent(new PopStateEvent("popstate")); } } catch { /* Adresse gesperrt : App öffnet den Start-Reiter (plan) */ }
    setGewaehlt(id);   // 04-16 : l'App vient par l'effet, quand son code est là
  };
  const jetzt = gewaehlt || (typeof window !== "undefined" && /^\/ma\/([a-z]+)/.exec(window.location.pathname || "")?.[1]) || MA_START_REITER;
  const name = (account && (account.name || account.anzeigename)) || "";
  // MSK.A : clé AUS → null, la coque d'hier à l'octet ; AN → la carte de CE compte pour AUJOURD'HUI (téléphone partagé).
  const gemerkt = heuteBlockAn() ? heuteKarteLesen({ konto: account && account.id, heute: heuteIso(), uhr: jetztUhr() }) : null;
  const heuteBlock = heuteBlockAn() && !fragt ? <HeuteBlock karte={(sofort && sofort.karte) || (sofort && gemerkt ? { ...gemerkt, unklar: true } : gemerkt)} /> : null;   // fragt : « Wird geladen … » steht darunter, noch kein Urteil
  const karteJetzt = (sofort && sofort.karte) || (gemerkt && (gemerkt.heute || !sofort) ? gemerkt : null);   // une carte sans la Schicht d'aujourd'hui, pendant qu'on la redemande : pas encore de réponse
  const schirm = bildZuerst ? <BildSchale name={name || namenHier(maId)} karte={fragt ? null : karteJetzt} jetzt={jetzt} waehlen={waehlen} gewaehlt={gewaehlt} innen={schaleRef} davor={voll} /> : (
    <div className="ma-schlank" data-anker="ma-schlank" ref={schaleRef} style={voll ? S.davor : undefined}>
      <header style={S.kopf}><span>JOSAN</span>{name ? <span style={{ fontWeight: 400 }}>{name}</span> : null}</header>
      <nav className="tabbar" data-anker="ma-tabbar" style={S.nav}>
        {MA_REITER.map(([id, wort]) => (
          <button key={id} type="button" data-anker={"ma-tab-" + id} className={jetzt === id ? "on" : ""}
            style={jetzt === id ? { ...S.knopf, ...S.an } : S.knopf} onClick={() => waehlen(id)}><span aria-hidden="true" style={S.symbol} /><span style={S.wort}>{tt(wort)}</span></button>
        ))}
      </nav>
      {/* 04-16 : UNE SEULE ligne d'état est rendue — jamais deux régions aria-live,
          qui s'annonceraient l'une après l'autre. Les deux formes sont écrites en
          entier plutôt que par une variable, parce que le banc de 01-B12
          (src/__tests__/k3/ma-start-rest.test.js ③) cite le texte littéral
          « role="status" …>{tt("Wird geladen …")} » : son fait est intact, et je
          n'ai touché à aucune de ses assertions. */}
      {heuteBlock}
      {gewaehlt
        ? <p role="status" aria-live="polite" style={S.laedt}>{tt("Wird geöffnet …")}</p>
        : <p role="status" aria-live="polite" style={S.laedt}>{tt("Wird geladen …")}</p>}
    </div>
  );
  return voll ? <>{davor ? schirm : null}<App {...props} /></> : schirm;   // vorhang : la même place pour l'app, avant et après — elle n'est jamais remontée
}
