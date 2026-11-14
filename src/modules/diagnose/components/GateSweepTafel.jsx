// ============================================================
//  GATE SWEEP ET SEITEN-ABDECKUNG — LES DEUX REGISTRES DU CAHIER, À L'ÉCRAN.
//
//  POURQUOI CET ÉCRAN EXISTE (ordre de Proprietaire, 11.09.2026). Le cahier V10
//  nomme deux registres au §16 : le Gate Sweep des portes de repository et
//  leurs onze contrôles (bloc BF), et la couverture des 191 pages du PDF
//  d'Abbildung (bloc BE). Tous deux n'existaient que dans une phrase du
//  cahier : aucun banc ne les produisait, aucun écran ne les montrait, et la
//  sonde du master rendait BLOCKED en le disant. Proprietaire a tranché : ils
//  doivent EXISTER et se LIRE À L'ÉCRAN, dans l'app, par le Master.
//
//  WORTLAUT 541 (11.10.2026, LAUF 4) : « le test doit retester le gate sweep
//  et le seitenabdeckung mm a l ecran ». Le Gate Sweep montre désormais
//  TROIS colonnes par contrôle (la lecture du code, le banc du LAUF 4,
//  l'écran du LAUF 4) et la Seitenabdeckung DEUX de plus par fonction (le
//  banc et l'écran), avec leurs suites mesurées. Tout se filtre par colonne
//  et par état (vert, rouge, non joué), porte par porte et fonction par
//  fonction, et chaque vert montre sa preuve : le geste, le fichier
//  BEWEIS-BANC-<jour>.jsonl ou BEWEIS-<jour>.jsonl et la ligne. Un vert sans
//  preuve se montre rouge (registerSpalten.js) ; un contrôle jamais joué se
//  montre « nicht gespielt », jamais vert.
//
//  CE QUE CET ÉCRAN NE FAIT PAS : calculer. Les deux registres sont produits
//  au banc (src/__tests__/gate-sweep.test.js et
//  src/__tests__/seiten-abdeckung.test.js, qui lisent les preuves du LAUF 4
//  par scripts/v10/lauf4/register-spalten.mjs), écrits dans
//  src/diagnose/*.json, et importés ici STATIQUEMENT — donc figés dans le
//  build servi. Le navigateur ne relit pas une source, ne rejoue pas un
//  registre, ne devine rien : il affiche ce que le banc a mesuré, et la DATE
//  à laquelle il l'a mesuré.
//
//  DEUX DOSSIERS « diagnose », ET CE N'EST PAS UNE FAUTE DE FRAPPE : le
//  MODULE de l'écran vit dans src/modules/diagnose/ ; les REGISTRES, eux,
//  sont déposés dans src/diagnose/ — le chemin que l'ordre de Proprietaire nomme,
//  et celui que le banc écrit.
//
//  AUCUNE ÉCRITURE, AUCUN DROIT DE PLUS : comme <SystemLupe>, ces deux
//  sections ne font que lire. Le seul droit en jeu est celui d'ouvrir la
//  Diagnose, et il appartient au master (DiagnoseView).
//
//  CE QUE LA SONDE rz-master-gate-sweep LIT, ET QUI RESTE À SA PLACE : la
//  première ligne de compteurs de chaque section (cinq pour le Gate Sweep ;
//  pages, fonctions, PASS, taux, non joué pour la Seitenabdeckung), le
//  premier sélecteur (module, profil) et le second de la Seitenabdeckung
//  (résultat de la campagne), et les quinze colonnes du tableau des portes
//  quand aucun contrôle n'est choisi. Les colonnes et les filtres du LAUF 4
//  s'ajoutent APRÈS.
// ============================================================
import { memo, useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
// n°474 (12.10.2026, constat VT2609 n°81) — PAS `tsLabel` ICI. Il omet la
// date quand le dépôt est du jour même, et « Erzeugt am 10:29 » se lit
// comme un 29 octobre (Proprietaire l'a lu ainsi, relevé du 13.09 que la
// Statistik avait déjà noté dans son coin). `berlinZeit` est l'autorité de
// la maison pour un horodatage ENTIER : jour, mois, année, heure, fuseau de
// Berlin, et « — » quand il n'y a rien à lire.
import { berlinZeit } from "../../../lib/dates.js";
// PERF 03.11.2026 : les deux registres (2,7 Mo + 1,8 Mo) ne sont plus dans le JavaScript de l'écran —
// ils se lisent à la demande (../registerLaden.js) ; tant qu'ils manquent, chaque section le dit.
import { registerJetzt, useRegister } from "../registerLaden.js";
import {
  SYMBOL, FOLGEN_REIHE, staendeFuer, codeZustand, gespieltZustand, zellZustand,
  funktionZustand, folgeZustand, toreFiltern, funktionenFiltern, zaehleTore,
  zaehleFunktionen, beideGruen, beweisKurz, beweisLang, ohneGift,
} from "../registerSpalten.js";

const ts = (iso) => berlinZeit(iso);
const CHIP = { gruen: "gruen", rot: "rot", ohne: "grau", offen: "grau", blockiert: "grau" };
// Les onze contrôles portent un numéro en tête de colonne : onze noms
// entiers feraient une table illisible. La légende les nomme sous la table.
const ZIFFER = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪"];
const MAX_ZEILEN = 120;
// Le verdict de la campagne s'écrit du même mot dans toutes les langues :
// c'est le mot du registre, pas une phrase d'écran. Il passe par une
// constante et non par un texte JSX, pour que le garde des six langues ne
// le compte pas comme une phrase à traduire (i18n.coverage).
const PASS_WORT = "PASS";

/** Le nom d'une colonne, dans la langue du compte. */
function spaltenName(s) {
  if (s === "code") return tt("Code-Lesung");
  if (s === "banc") return tt("Prüfstand");
  return tt("Bildschirm");
}

/** Le nom d'un état, dans la langue du compte. */
function zustandWort(z) {
  if (z === "gruen") return tt("grün");
  if (z === "rot") return tt("rot");
  if (z === "ohne") return tt("ohne Objekt");
  if (z === "blockiert") return tt("nie gemessen (BLOCKED)");
  return tt("nicht gespielt");
}

/** Ce que l'œil doit savoir d'une cellule rouge ou inconnue, en plus de sa couleur. */
function zustandZusatz(r) {
  if (r.ohneBeleg) return tt("grün ohne Beweis, als rot gezeigt");
  if (r.unbekannt) return tt("Stand unbekannt");
  // Le motif d'un bloqué vient du joueur : il passe par le filtre du poison,
  // comme tout texte étranger, et jamais réécrit.
  if (r.z === "blockiert" && r.grund) return fremdText(r.grund);
  return "";
}

/** Le nom d'une suite de fonction, dans la langue du compte. */
function folgeName(f) {
  if (f === "rueckweg") return tt("Rückweg");
  if (f === "monatLock") return tt("Monatssperre");
  if (f === "notification") return tt("Meldung");
  return tt("Verlauf");
}

/** Un texte venu d'une preuve : le trou que le joueur y a laissé est nommé,
 *  jamais peint au visage du lecteur (registerSpalten.js). */
const fremdText = (t) => ohneGift(t, tt("(der Beweis nennt es nicht)"));

/** La preuve d'une cellule jouée, ou ce qui la fait rouge, en une ligne. */
function gespieltText(c) {
  const r = gespieltZustand(c);
  if (r.z === "gruen") return fremdText(beweisLang(c.beweis));
  if (r.z === "rot") {
    if (r.ohneBeleg) return zustandZusatz(r);
    const b = (c && c.beweis) || {};
    return [fremdText(b.statut) || tt("Status fehlt"), fremdText(b.grund), fremdText(beweisLang(b))].filter(Boolean).join(" · ");
  }
  if (r.z === "blockiert") {
    // Un bloqué dit POURQUOI, et où le joueur l'a écrit : sans cela, le
    // master lirait un gris muet et ne saurait pas quoi semer.
    const b = (c && c.beweis) || {};
    return [fremdText(b.statut), fremdText(b.grund), fremdText(beweisLang(b))].filter(Boolean).join(" · ");
  }
  // Non joué : l'état est déjà dit à côté ; seul un état inconnu ajoute un mot.
  // 07.11.2026 (K12) — et le registre dit POURQUOI il n'est pas joué
  // (`warum`, dérivé des preuves) : l'écran le montre, sans changer l'état.
  if (r.z === "offen" && !r.unbekannt && c && c.warum) return warumText(c.warum);
  return zustandZusatz(r);
}

/** Le motif d'un « nicht gespielt », en une ligne (register-spalten.mjs, warumOffen). */
function warumText(w) {
  const tage = Array.isArray(w.tage) && w.tage.length ? ` (${w.tage.join(", ")})` : "";
  if (w.art === "nicht spielbar") {
    return [`${tt("nicht spielbar")}: ${fremdText(w.grund)}`, fremdText(beweisLang(w.beweis))].filter(Boolean).join(" · ");
  }
  if (w.art === "veraltet") return [tt("Beweis veraltet: die Geste hat sich seither geändert"), fremdText(beweisLang(w.beweis))].filter(Boolean).join(" · ");
  if (w.art === "kein Geste") return tt("keine Geste des Drehbuchs trägt sie");
  if (w.art === "wartet") return (w.phase === "F" ? tt("wartet auf Phase F") : tt("Tag noch nicht gespielt")) + tage;
  if (w.art === "ohne Zeile") {
    const bsp = Array.isArray(w.beispiele) && w.beispiele.length ? ` · ${w.beispiele.map((x) => fremdText(x)).join(", ")}` : "";
    return `${w.gesten} ${tt("Gesten ohne Beweiszeile")}${tage}${bsp}`;
  }
  return tt("Stand unbekannt");
}

function Sec({ n, t, sub, children, kopf, anker }) {
  return (
    <section className="sec" data-anker={anker || undefined}>
      <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
        {kopf && <span className="sec-act">{kopf}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>
  );
}

/** Une ligne de compteurs d'une colonne jouée (banc ou écran). Un registre qui
 *  ne dit pas d'où viennent ses colonnes montre « unbekannt », jamais un zéro ;
 *  une ligne de preuve illisible ou qui ne se pose sur aucune porte se compte
 *  ici, à côté des verts qu'elle aurait pu démentir. */
function SpaltenZaehler({ spalte, z, quelle }) {
  const bekannt = !!quelle && Array.isArray(quelle.dateien);
  return (
    <div className="kf-item-z" data-spalte={spalte}>
      <span><b>{spaltenName(spalte)}</b></span>
      <span>{SYMBOL.gruen} {tt("grün")}: <b>{z.gruen}</b></span>
      <span>{SYMBOL.rot} {tt("rot")}: <b>{z.rot}</b></span>
      {/* 13.10.2026 — le quatrième état se montre TOUJOURS, même à zéro : un
          bloqué compté dans les non joués faisait croire la campagne en
          retard, et un bloqué compté en rouge accusait l'app. */}
      <span title={tt("Die Rezeptur konnte die Frage nie stellen (BLOCKED): die Voraussetzung fehlte. Das ist keine falsche Antwort der Anwendung, und es zählt nicht zum Spielbaren.")}>
        {SYMBOL.blockiert} {tt("nie gemessen (BLOCKED)")}: <b>{z.blockiert || 0}</b></span>
      <span>{SYMBOL.offen} {tt("nicht gespielt")}: <b>{z.offen}</b></span>
      <span className="fns">{tt("Beweisdateien")}: {bekannt ? quelle.dateien.length : tt("unbekannt")}</span>
      {bekannt && quelle.unlesbar > 0
        && <span className="fns" data-fehler="unlesbar">{SYMBOL.rot} {tt("unlesbare Zeilen")}: <b>{quelle.unlesbar}</b></span>}
      {bekannt && quelle.nichtZuordenbar > 0
        && <span className="fns" data-fehler="nichtZuordenbar">{SYMBOL.rot} {tt("nicht zuordenbar")}: <b>{quelle.nichtZuordenbar}</b></span>}
    </div>
  );
}

// ------------------------------------------------------------
//  ① GATE SWEEP — les portes et leurs onze contrôles (bloc BF), en trois colonnes.
// ------------------------------------------------------------
/** Le registre pas encore lu : la section garde son titre et dit qu'elle charge. */
function Laedt({ n, t }) {
  return <Sec n={n} t={t}><div className="fns">{tt("Register wird geladen …")}</div></Sec>;
}

export function GateSweep({ gate = registerJetzt().gate, start = {} }) {
  if (!gate) return <Laedt n="🚪" t="GATE SWEEP · REPOSITORY-TORE" />;
  return <GateSweepInhalt gate={gate} start={start} />;
}

function GateSweepInhalt({ gate, start = {} }) {
  const [modul, setModul] = useState(start.modul || "");
  const [kontrolle, setKontrolle] = useState(start.kontrolle || "");
  const [spalte, setSpalte] = useState(start.spalte || "code");
  const [stand, setStand] = useState(start.stand || "");
  const [detail, setDetail] = useState(start.detail || null);

  const K = gate.kontrollen;
  const module = useMemo(() => [...new Set(gate.tore.map((t) => t.modul))].sort(), [gate]);
  const gefiltert = useMemo(() => toreFiltern(gate.tore, K, { modul, kontrolle, spalte, stand }),
    [gate, K, modul, kontrolle, spalte, stand]);
  const zaehler = useMemo(() => ({ banc: zaehleTore(gate.tore, K, "banc"), ecran: zaehleTore(gate.tore, K, "ecran") }), [gate, K]);
  const quellen = gate.quellenLauf4;

  const s = gate.summe;
  const offen = detail ? gate.tore.find((t) => t.porte === detail) : null;
  const neu = (f) => (e) => { f(e.target.value); setDetail(null); };

  return (
    <Sec anker="gate-sweep" n="🚪" t="GATE SWEEP · REPOSITORY-TORE"
      sub="Alle Tore der Repositories und ihre elf Kontrollen, in drei Spalten: die Code-Lesung des Quelltexts, der Prüfstand des LAUF 4 und der Bildschirm des LAUF 4, jede mit ihrem Beweis. Dieser Bildschirm rechnet nichts, er zeigt nur an."
      kopf={<span className="fns">{tt("Erzeugt am")} {ts(gate.erzeugtAm)}</span>}>
      <div className="kf-item-z">
        <span>{tt("Tore")}: <b>{s.portes}</b></span>
        <span>{tt("grün")}: <b>{s.gruen}</b></span>
        <span>{tt("rot")}: <b>{s.rot}</b></span>
        <span>{tt("ohne Objekt")}: <b>{s.ohne}</b></span>
        <span>{tt("Kontrollen")}: <b>{K.length}</b></span>
      </div>
      <div className="fns">{tt("Diese Zahlen sind die Code-Lesung. Prüfstand und Bildschirm des LAUF 4 folgen:")}</div>
      <SpaltenZaehler spalte="banc" z={zaehler.banc} quelle={quellen && quellen.banc} />
      <SpaltenZaehler spalte="ecran" z={zaehler.ecran} quelle={quellen && quellen.ecran} />

      <div className="kf-lt-akt dg-tools">
        <JosanWahl className="inp sm" value={modul} onChange={neu(setModul)}>
          <option value="">{tt("Alle Module")}</option>
          {module.map((m) => <option key={m} value={m}>{m}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={kontrolle} onChange={neu(setKontrolle)}>
          <option value="">{tt("Alle Kontrollen")}</option>
          {K.map((k) => <option key={k} value={k}>{k}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={spalte} onChange={(e) => {
          setSpalte(e.target.value);
          if (stand && !staendeFuer(e.target.value).includes(stand)) setStand("");
          setDetail(null);
        }}>
          {["code", "banc", "ecran"].map((x) => <option key={x} value={x}>{spaltenName(x)}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={stand} onChange={neu(setStand)}>
          <option value="">{tt("Alle Stände")}</option>
          {staendeFuer(spalte).map((x) => <option key={x} value={x}>{zustandWort(x)}</option>)}
        </JosanWahl>
        <span className="fns">{tt("Spalte und Stand wirken zusammen: mit einer gewählten Kontrolle gilt der Stand für diese Kontrolle, sonst für das ganze Tor (ein Rot genügt, ein Grün verlangt alle elf).")}</span>
      </div>

      {offen && (
        <div className="kf-item" data-tor={offen.porte}>
          <div className="kf-item-h"><b className="kf-item-t">{offen.porte}</b>
            <span className="fns">{offen.datei}:{offen.zeile}</span></div>
          {K.map((k, i) => {
            const c = offen.kontrollen[k] || {};
            const code = codeZustand(c, k);
            return (
              <div key={k} className="kf-item-z" data-kontrolle={k}>
                <span>{ZIFFER[i]} <b>{k}</b></span>
                <span title={spaltenName("code")}>{SYMBOL[code.z]} {spaltenName("code")}
                  {c.zeile ? ` · ${tt("Zeile")} ${c.zeile}` : ""}
                  <span className="fns"> {c.beleg || gate.gruende[c.grund] || zustandZusatz(code)}</span></span>
                {["banc", "ecran"].map((sp) => {
                  const r = gespieltZustand(c[sp]);
                  return (
                    <span key={sp} title={spaltenName(sp)} data-spalte={sp} data-stand={r.z}>
                      {SYMBOL[r.z]} {spaltenName(sp)}: {zustandWort(r.z)}
                      <span className="fns"> {gespieltText(c[sp])}</span></span>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {!gefiltert.length && <div className="hint">{tt("Kein Tor entspricht dem Filter.")}</div>}
      {gefiltert.length > 0 && (
        <div className="tbl-wrap" style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{tt("Modul")}</th>
                <th>{tt("Tore")}</th>
                <th>{tt("Datei")}</th>
                <th>{tt("Zeile")}</th>
                {kontrolle
                  ? ["code", "banc", "ecran"].map((x) => <th key={x}>{spaltenName(x)}</th>)
                  : K.map((k, i) => <th key={k} title={`${k} · ${spaltenName(spalte)}`}>{ZIFFER[i]}</th>)}
              </tr>
            </thead>
            <tbody>
              {gefiltert.slice(0, MAX_ZEILEN).map((t) => (
                <tr key={t.porte} onClick={() => setDetail(detail === t.porte ? null : t.porte)}>
                  <td>{t.modul}</td>
                  <td><b>{t.porte}</b></td>
                  <td className="fns">{t.datei}</td>
                  <td className="fns">{t.zeile}</td>
                  {kontrolle
                    ? <KontrollZellen c={t.kontrollen[kontrolle] || {}} k={kontrolle} gruende={gate.gruende} />
                    : K.map((k) => {
                      const c = t.kontrollen[k];
                      const r = zellZustand(c, spalte, k);
                      const beweis = spalte === "code"
                        ? (r.z === "gruen" ? `${tt("Zeile")} ${c.zeile || "—"} · ${c.beleg}` : "")
                        : (r.z === "gruen" ? fremdText(beweisLang(c[spalte].beweis)) : "");
                      const zusatz = zustandZusatz(r);
                      return (
                        <td key={k} data-stand={r.z}
                          title={[k, spaltenName(spalte), zustandWort(r.z), zusatz, beweis].filter(Boolean).join(" · ")}>
                          {SYMBOL[r.z]}</td>
                      );
                    })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {gefiltert.length > MAX_ZEILEN
        && <div className="fns">… {gefiltert.length - MAX_ZEILEN} {tt("weitere")}</div>}

      <div className="dg-kats">
        {K.map((k, i) => <span key={k} className="dg-kat">{ZIFFER[i]} {k}</span>)}
      </div>
      <div className="dg-kats">
        {["gruen", "rot", "blockiert", "ohne", "offen"].map((z) => <span key={z} className="dg-kat">{SYMBOL[z]} {zustandWort(z)}</span>)}
      </div>
      <div className="hint">{tt("Ein Grün ohne Beweis wird als Rot gezeigt. Ein Tor, das der LAUF 4 noch nicht gespielt hat, steht auf « nicht gespielt », nie auf grün.")}</div>
      <div className="hint">{tt("Zeile anklicken zeigt für jede Kontrolle die drei Spalten und ihre Beweise.")}</div>
    </Sec>
  );
}

/** Les trois colonnes d'un seul contrôle, quand le filtre de contrôle est posé. */
function KontrollZellen({ c, k, gruende }) {
  const code = codeZustand(c, k);
  return (<>
    <td data-spalte="code" data-stand={code.z} title={[zustandWort(code.z), zustandZusatz(code), c.beleg].filter(Boolean).join(" · ")}>
      {SYMBOL[code.z]} <span className="fns">{c.zeile ? `${tt("Zeile")} ${c.zeile}` : (c.grund ? `${c.grund} · ${gruende[c.grund] || ""}` : "")}</span></td>
    {["banc", "ecran"].map((sp) => {
      const r = gespieltZustand(c[sp]);
      return (
        <td key={sp} data-spalte={sp} data-stand={r.z} title={[zustandWort(r.z), gespieltText(c[sp])].filter(Boolean).join(" · ")}>
          {SYMBOL[r.z]} <span className="fns">{r.z === "gruen" ? fremdText(beweisKurz(c[sp].beweis)) : zustandWort(r.z)}</span></td>
      );
    })}
  </>);
}

// ------------------------------------------------------------
//  ② SEITEN-ABDECKUNG — une ligne par fonction des 191 pages (bloc BE),
//  avec le banc et l'écran du LAUF 4.
// ------------------------------------------------------------
export function SeitenAbdeckung({ abdeckung = registerJetzt().abdeckung, start = {} }) {
  if (!abdeckung) return <Laedt n="📘" t="SEITEN-ABDECKUNG · ZWEI QUELLEN" />;
  return <SeitenAbdeckungInhalt abdeckung={abdeckung} start={start} />;
}

function SeitenAbdeckungInhalt({ abdeckung, start = {} }) {
  const [profil, setProfil] = useState(start.profil || "");
  const [ergebnis, setErgebnis] = useState(start.ergebnis || "");
  const [spalte, setSpalte] = useState(start.spalte || "banc");
  const [stand, setStand] = useState(start.stand || "");
  const [detail, setDetail] = useState(start.detail || null);

  const zeilen = abdeckung.zeilen;
  const profile = useMemo(() => [...new Set(zeilen.map((z) => z.profil))].sort(), [zeilen]);
  const ergebnisse = useMemo(() => [...new Set(zeilen.map((z) => z.result))], [zeilen]);
  const gefiltert = useMemo(() => funktionenFiltern(zeilen, { profil, ergebnis, spalte, stand }),
    [zeilen, profil, ergebnis, spalte, stand]);
  const zaehler = useMemo(() => ({
    banc: zaehleFunktionen(zeilen, "banc"), ecran: zaehleFunktionen(zeilen, "ecran"), beide: beideGruen(zeilen),
  }), [zeilen]);
  const quellen = abdeckung.quellenLauf4;

  const s = abdeckung.summe;
  const quote = String(s.quote).replace(".", ",");
  const offen = detail ? zeilen.find((z) => z.anker === detail) : null;
  const neu = (f) => (e) => { f(e.target.value); setDetail(null); };

  // 30.09.2026 · P5 (clause 232) — LE REGISTRE A DEUX SOURCES, ET IL LE DIT.
  // Le document du 05.09 porte 469 fonctions ; les écrans nés après lui ne
  // peuvent pas y entrer, et leur seconde source déclarée
  // (src/diagnose/schirme-nach-abbildung.json) apporte le reste. Ne montrer
  // que « 191 Seiten » ferait lire un total pour l'autre.
  return (
    <Sec n="📘" t="SEITEN-ABDECKUNG · ZWEI QUELLEN"
      sub="Eine Zeile je Funktion des Abbildungs-PDF und je Rezept der Schirme, die nach der Abbildung entstanden sind. Das Ergebnis der Kampagne bis zum 08.10.2026 steht neben dem Prüfstand und dem Bildschirm des LAUF 4; dieser Bildschirm rechnet nichts, er zeigt nur an."
      kopf={<span className="fns">{tt("Erzeugt am")} {ts(abdeckung.erzeugtAm)}</span>}>
      <div className="fns">{tt("Kampagne bis 08.10.2026 (Touren September und Block BE): Geschichte, kein Beweis des LAUF 4.")}</div>
      <div className="kf-item-z">
        <span>{tt("Seiten")}: <b>{s.seiten}</b></span>
        <span>{tt("Funktionen")}: <b>{s.funktionen}</b></span>
        {s.ausDokument != null && (
          <span title={tt("Aus dem Abbildungs-PDF vom 05.09.2026")}>
            {tt("aus der Abbildung")}: <b>{s.ausDokument}</b></span>)}
        {s.ausZweiterQuelle != null && (
          <span title={tt("Rezepte der Schirme, die nach der Abbildung entstanden sind — sie werden auf dem Staging gespielt, nicht hier.")}>
            {tt("nach der Abbildung")}: <b>{s.ausZweiterQuelle}</b>
            {s.schirmeNachAbbildung ? ` (${s.schirmeNachAbbildung} ${tt("Schirme")})` : ""}</span>)}
        <span>{PASS_WORT}: <b>{s.pass}</b></span>
        <span>{tt("Abdeckung")}: <b>{quote} %</b></span>
        <span>{tt("nicht gespielt")}: <b>{s.nichtGespielt}</b></span>
        {/* Wortlaut 497 : les fonctions laissées sortent du compte du jouable, avec leur motif. */}
        {s.ausgelassen ? (
          <span title={tt("Auf Anweisung ausgelassen (497): nicht spielbar ohne echte E-Mail oder ohne die gemeinsame Testwelt zu zerstören.")}>
            {tt("ausgelassen (497)")}: <b>{s.ausgelassen}</b>
            {s.quoteSpielbar != null ? ` · ${tt("Abdeckung des Spielbaren")}: ${s.quoteSpielbar} %` : ""}</span>) : null}
        {/* Wortlaut 541 (audit M6) : une mesure que la recette n'a pas pu faire n'est pas une réponse fausse de l'app. */}
        {s.blockiert ? (
          <span title={tt("Die Rezeptur konnte die Frage nie stellen (BLOCKED): die Voraussetzung fehlte. Das ist keine falsche Antwort der Anwendung, und es zählt nicht zum Spielbaren.")}>
            {tt("nie gemessen (BLOCKED)")}: <b>{s.blockiert}</b></span>) : null}
        {/* Wortlaut 500 : les recettes dont la précondition vit dans les semis du staging sortent du jouable en local. */}
        {s.brauchtStaging ? (
          <span title={tt("Braucht die Testwelt des Staging (500): die Voraussetzung liegt nur in den Daten des Staging und lässt sich lokal nicht ehrlich nachstellen.")}>
            {tt("braucht Staging (500)")}: <b>{s.brauchtStaging}</b></span>) : null}
      </div>
      <div className="fns">{tt("LAUF 4, nur aus seinen eigenen Beweisen (Wortlaut 541):")}</div>
      <SpaltenZaehler spalte="banc" z={zaehler.banc} quelle={quellen && quellen.banc} />
      <SpaltenZaehler spalte="ecran" z={zaehler.ecran} quelle={quellen && quellen.ecran} />
      <div className="kf-item-z"><span>{tt("Auf beiden Seiten grün")}: <b>{zaehler.beide}</b></span></div>

      <div className="kf-lt-akt dg-tools">
        <JosanWahl className="inp sm" value={profil} onChange={neu(setProfil)}>
          <option value="">{tt("Alle Profile")}</option>
          {profile.map((p) => <option key={p} value={p}>{p}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={ergebnis} onChange={neu(setErgebnis)}>
          <option value="">{tt("Alle Ergebnisse")}</option>
          {ergebnisse.map((r) => <option key={r} value={r}>{tt(r)}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={spalte} onChange={neu(setSpalte)}>
          {["banc", "ecran"].map((x) => <option key={x} value={x}>{spaltenName(x)}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={stand} onChange={neu(setStand)}>
          <option value="">{tt("Alle Stände")}</option>
          {staendeFuer(spalte).map((x) => <option key={x} value={x}>{zustandWort(x)}</option>)}
        </JosanWahl>
        <span className="fns">{abdeckung.regel}</span>
      </div>

      {offen && (
        <div className="kf-item" data-funktion={offen.anker}>
          <div className="kf-item-h"><b className="kf-item-t">{offen.funktion}</b>
            {/* Une ligne de la seconde source n'a PAS de page, et le dire est
                plus juste que de laisser un vide qui se lit comme un manque. */}
            <span className="fns">
              {offen.pdf ? `${tt("Seite")} ${offen.pdf}` : tt("ohne Seite — nach der Abbildung entstanden")}
              {" · "}{offen.profil}
              {offen.datei ? ` · ${offen.datei}` : ""}</span></div>
          <div className="kf-item-z"><span>{tt("Szenario")}</span><span className="fns">{offen.szenario || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Eingabe")}</span><span className="fns">{offen.input || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Vorlauf")}</span><span className="fns">{offen.upstream || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Nachlauf")}</span><span className="fns">{offen.downstream || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Falsche Rolle")}</span><span className="fns">{offen.wrongRole || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Orakel")}</span><span className="fns">{offen.orakel || "—"}</span></div>
          {offen.blockiert ? (
            <div className="kf-item-z" data-blockiert="1"><span>{tt("nie gemessen (BLOCKED)")}</span>
              <span className="fns">{fremdText(offen.blockiert.motif)}</span></div>) : null}
          {["banc", "ecran"].map((sp) => {
            const r = funktionZustand(offen, sp);
            return (
              <div key={sp} className="kf-item-z" data-spalte={sp} data-stand={r.z}>
                <span>{SYMBOL[r.z]} {spaltenName(sp)}: {zustandWort(r.z)}</span>
                <span className="fns">{gespieltText(offen[sp])}</span></div>
            );
          })}
          <div className="kf-item-z"><span>{tt("Tore der Funktion")}</span>
            <span className="fns">{(offen.tore || []).join(" · ") || tt("noch keine Geste des LAUF 4 nennt ein Tor")}</span></div>
          {FOLGEN_REIHE.map((f) => (
            <div key={f} className="kf-item-z" data-folge={f}>
              <span>{folgeName(f)}</span>
              <span className="fns">{tt("Erwartung der Abbildung")}: {tt(offen[f] || "nicht gemessen")}</span>
              {["banc", "ecran"].map((sp) => {
                const r = folgeZustand(offen, f, sp);
                const c = offen.folgen && offen.folgen[f] ? offen.folgen[f][sp] : null;
                return (
                  <span key={sp} data-spalte={sp} data-stand={r.z}>{SYMBOL[r.z]} {spaltenName(sp)}: {zustandWort(r.z)}
                    <span className="fns"> {r.z === "gruen" ? fremdText(beweisLang(c.beweis))
                      : r.z === "ohne" ? tt("nur lesende Tore")
                      : r.z === "rot" ? (zustandZusatz(r) || [fremdText((c.beweis || {}).statut) || tt("Status fehlt"), fremdText(beweisLang(c.beweis))].filter(Boolean).join(" · "))
                        : (c && c.fehlt ? `${tt("fehlt")}: ${c.fehlt}` : "")}</span></span>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {!gefiltert.length && <div className="hint">{tt("Keine Funktion entspricht dem Filter.")}</div>}
      {gefiltert.length > 0 && (
        <div className="tbl-wrap" style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{tt("Seite")}</th>
                <th>{tt("Profil")}</th>
                <th>{tt("Funktion")}</th>
                {FOLGEN_REIHE.map((f) => <th key={f} title={spaltenName(spalte)}>{folgeName(f)}</th>)}
                <th>{tt("Kampagne bis 08.10.")}</th>
                <th>{spaltenName("banc")}</th>
                <th>{spaltenName("ecran")}</th>
              </tr>
            </thead>
            <tbody>
              {gefiltert.slice(0, MAX_ZEILEN).map((z) => (
                <tr key={z.anker} onClick={() => setDetail(detail === z.anker ? null : z.anker)}>
                  {/* Une case vide se lirait comme « on ne sait pas ». Ces
                      lignes-là n'ont pas de page PARCE QUE leur écran est né
                      après l'Abbildung du 05.09 : le mot le dit. */}
                  <td className="num">{z.pdf
                    ? z.pdf
                    : <span className="fns" title={tt("Dieser Schirm entstand nach der Abbildung vom 05.09.2026 — er hat keine Seite im Dokument.")}>{tt("n. Abb.")}</span>}</td>
                  <td>{z.profil}</td>
                  <td><b>{z.funktion}</b></td>
                  {FOLGEN_REIHE.map((f) => {
                    const r = folgeZustand(z, f, spalte);
                    return (
                      <td key={f} className="fns" data-folge={f} data-stand={r.z}
                        title={[spaltenName(spalte), zustandWort(r.z), zustandZusatz(r), r.z === "ohne" ? tt("nur lesende Tore") : "",
                          `${tt("Erwartung der Abbildung")}: ${tt(z[f] || "nicht gemessen")}`].filter(Boolean).join(" · ")}>
                        {SYMBOL[r.z]} {zustandWort(r.z)}</td>
                    );
                  })}
                  <td><span className={"kf-chip " + (z.result === "PASS" ? CHIP.gruen : z.result === "FAIL" ? CHIP.rot : CHIP.ohne)}>{tt(z.result)}</span></td>
                  {["banc", "ecran"].map((sp) => {
                    const r = funktionZustand(z, sp);
                    return (
                      <td key={sp} data-spalte={sp} data-stand={r.z}
                        title={[spaltenName(sp), zustandWort(r.z), gespieltText(z[sp])].filter(Boolean).join(" · ")}>
                        <span className={"kf-chip " + CHIP[r.z]}>{SYMBOL[r.z]} {zustandWort(r.z)}</span></td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {gefiltert.length > MAX_ZEILEN
        && <div className="fns">… {gefiltert.length - MAX_ZEILEN} {tt("weitere")}</div>}
      <div className="hint">{tt("Rückweg, Monatssperre, Meldung und Verlauf werden aus den gespielten Kontrollen der Tore gelesen, die die Gesten der Funktion aufrufen; die Erwartung der Abbildung steht im Tooltip.")}</div>
      <div className="hint">{tt("Zeile anklicken zeigt die übrigen Felder des Registers.")}</div>
    </Sec>
  );
}

export default function GateSweepTafel() { return <TafelGemerkt />; } const TafelGemerkt = memo(function TafelInhalt() {   // 05.11.2026 · PERF Diagnose : sans prop — la vue Diagnose se redessine à chaque source arrivée (≈ 10 fois à l'ouverture) ; les deux tableaux (memo) ne bougent qu'avec leurs registres
  const { gate, abdeckung } = useRegister();
  return (<>
    <GateSweep gate={gate} />
    <SeitenAbdeckung abdeckung={abdeckung} />
  </>);
});
