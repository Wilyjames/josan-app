// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — L'ÉCRAN DE TOUS LES DROITS.
//
//  « on doit pouvoir vraiment einstellen et régler tous les droits sans
//  problèmes » (Inhaber). Une rôle à la fois — c'est ce qui tient sur un
//  téléphone : on choisit la rôle, on voit CHAQUE droit (groupé par Bereich,
//  Lesen / Schreiben / Menü / Sonder) avec sa phrase, un Haken par droit.
//  Le Haken appelle `rechte_setzen` : il vaut tout de suite, écran ET serveur.
//  La vue « Vorschau » répond à « was sieht Rolle X ? ».
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { DROLE_LABEL, DROLE_ORDER } from "../../lib/roles.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de liste native
import { rechteTabelle, rechteAbonnieren } from "../../lib/rechteSpeicher.js";
import { rechteSetzen, rollenMitRecht, katalogZusammen } from "../../lib/rechte.js";
import { FESTE_ANSICHTEN } from "../../lib/rechteModule.js";
import { ohneServerpruefung, c15ScharfeTuerenLesen, rechtImSchirm, nurAdministrator } from "../../lib/rechteKatalog.js"; import { matrixSicherAn } from "./matrixSicher1122.js";   // matrixSicherAn : M8 E2 22.11, rechte:matrix_sicher_1122 (AUS) ; rechtImSchirm : HOTFIX 19.11 (Planung nach Vertrag), un droit derrière un interrupteur AUS ne se montre pas

// Les 16 rôles du serveur (enum `rolle`) : master = administrator, + mitarbeiter.
// eslint-disable-next-line react-refresh/only-export-components -- la liste des 16 rôles, lue par le banc w4-rechte-matrix-16-rollen
export const ROLLEN = ["master", ...DROLE_ORDER, "mitarbeiter"];
const ART_LABEL = { sonder: "Sonderrechte", schreiben: "Schreiben", lesen: "Lesen", ansicht: "Menüs" };
const rolleLabel = (r) => (r === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[r] || r);

// C15 · E19/E21 (K1-BAU-E21K, 31.10.2026) : c15Scharf = die scharfen C15-Türen. Fehlt es, liest der
// Editor jede Tür mit Sonderrechten über c15_tuer_zu (EXECUTE für authenticated) ; nicht lesbar = AUS,
// das Zeichen „Ohne Serverprüfung" bleibt wie heute.
export function RechteMatrixRollen({ supabase, toast = () => {}, tt = (s) => s, darf = true, rolleStart = "teamleiter", c15Scharf }) {   // Q6 : l'écran d'avant, inchangé ; l'enveloppe RechteMatrix est en bas
  const [rolle, setRolle] = useState(rolleStart);
  const [art, setArt] = useState("alle");
  const [suche, setSuche] = useState("");
  const [nurVorschau, setNurVorschau] = useState(false);
  const [serverKatalog, setServerKatalog] = useState([]);
  const [, setStand] = useState(0);
  const [laeuft, setLaeuft] = useState(""); const [laeuftAlle, setLaeuftAlle] = useState([]); const sicher = matrixSicherAn();   // rechte:matrix_sicher_1122 (AN) : chaque droit en vol, pas seulement le dernier
  const [scharfGelesen, setScharfGelesen] = useState([]);

  useEffect(() => rechteAbonnieren(() => setStand((n) => n + 1)), []);
  useEffect(() => {
    if (!supabase) return; let weg = false; const sicherHier = matrixSicherAn();   // rechte:matrix_sicher_1122 (AN) : la réponse d'un ancien client n'écrase plus le catalogue
    supabase.from("rechte_katalog").select("recht, art, gruppe, label, erklaerung, standard, unentziehbar")
      .then(({ data }) => { if (Array.isArray(data) && !(sicherHier && weg)) setServerKatalog(data); })
      .catch(() => {}); return sicherHier ? () => { weg = true; } : undefined;
  }, [supabase]);

  useEffect(() => {
    if (c15Scharf || !supabase) return undefined;
    let weg = false;
    c15ScharfeTuerenLesen(supabase).then((l) => { if (!weg) setScharfGelesen(l); }, () => {});
    return () => { weg = true; };
  }, [supabase, c15Scharf]);
  const scharf = c15Scharf || scharfGelesen;

  const katalog = useMemo(() => katalogZusammen(serverKatalog), [serverKatalog]).filter((e) => rechtImSchirm(e.recht));
  const live = !!rechteTabelle();
  const hat = (recht, r) => rollenMitRecht(recht).includes(r); const sucheEff = sicher ? suche.trim() : suche;   // rechte:matrix_sicher_1122 (AN) : les espaces au bord (clavier du téléphone) ne comptent pas

  const sichtbar = katalog.filter((e) =>
    (art === "alle" || e.art === art)
    && (!nurVorschau || hat(e.recht, rolle))
    && (!sucheEff || (e.label + " " + e.erklaerung + " " + e.recht).toLowerCase().includes(sucheEff.toLowerCase())));
  const gruppen = new Map();
  for (const e of sichtbar) {
    const g = (ART_LABEL[e.art] || e.art) + " · " + e.gruppe;
    if (!gruppen.has(g)) gruppen.set(g, []);
    gruppen.get(g).push(e);
  }

  const umschalten = async (e, an) => {
    if (!live || !supabase) { toast(tt("Rechte-Tabelle nicht geladen — bitte neu laden."), "warn"); return; }
    if (sicher && laeuftAlle.includes(e.recht)) return; setLaeuft(e.recht); if (sicher) setLaeuftAlle((l) => [...l, e.recht]);
    try {
      await rechteSetzen(supabase, [{ drole: rolle, recht: e.recht, an }]);
      toast(`${tt(e.label)} — ${tt(rolleLabel(rolle))}: ${an ? tt("erlaubt") : tt("entzogen")}`);
    } catch (err) { toast(tt(err && err.message) || tt("Nicht möglich"), "err"); }
    setLaeuft(""); if (sicher) setLaeuftAlle((l) => l.filter((x) => x !== e.recht));
  };

  // `rechte.write` : Administrator seul, fixe (Inhaber 27.10.2026) — jamais une case.
  // K4-RECHTE-SCHIRM · 30.10.2026 : « Mein Konto » reste au menu de tout profil (roles.js, R34 · B1) — le Haken
  // l'enlevait du tableau sans rien changer au menu. Fixe ici comme dans « Module je Profil ».
  const gesperrt = (e) => e.recht === "rechte.write" || rolle === "master" || (e.unentziehbar || []).includes(rolle)
    || (e.recht.startsWith("ansicht.") && FESTE_ANSICHTEN.includes(e.recht.slice(8)));
  const anzahl = katalog.filter((e) => hat(e.recht, rolle)).length;

  return (
    <div data-anker="rechte.matrix" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <label className="lbl" style={{ margin: 0 }}>{tt("Rolle")}{" "}
          <JosanWahl className="inp" data-anker="rechte.rolle" value={rolle} onChange={(ev) => setRolle(ev.target.value)}>
            {ROLLEN.map((r) => <option key={r} value={r}>{tt(rolleLabel(r))}</option>)}
          </JosanWahl></label>
        <JosanWahl className="inp" value={art} onChange={(ev) => setArt(ev.target.value)} aria-label={tt("Art")}>
          <option value="alle">{tt("Alle Rechte")}</option>
          {Object.entries(ART_LABEL).map(([k, v]) => <option key={k} value={k}>{tt(v)}</option>)}
        </JosanWahl>
        <input className="inp" type="search" placeholder={tt("Suchen …")} aria-label={sicher ? tt("Rechte suchen") : undefined} value={suche}
          onChange={(ev) => setSuche(ev.target.value)} style={{ flex: "1 1 160px", minWidth: 0 }} />
        <label className="chk" style={{ flex: "1 1 220px", minWidth: 0 }}>{/* 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber, Foto 4) : la légende en majuscules (.lbl) ne pouvait pas se replier et sortait du cadre à droite. Case + texte (.chk), le texte dans un span qui se replie, la ligne peut rétrécir. */}
          <input type="checkbox" checked={nurVorschau} onChange={(ev) => setNurVorschau(ev.target.checked)} />
          <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{tt("Vorschau: nur was diese Rolle hat")}</span></label>
      </div>
      <div className="muted" data-anker="rechte.vorschau">
        {`${tt(rolleLabel(rolle))}: ${anzahl} / ${katalog.length} ${tt("Rechte")}`}
        {!live && " · " + tt("Standard aus dem Code (Server-Tabelle nicht geladen) — Änderungen erst nach dem Laden möglich.")}{rolle === "mitarbeiter" && maSchutzAn() && <span data-anker="rechte.ma-gesperrt">{" · " + tt("Spalte „Mitarbeiter“ gesperrt: nur Rechte, die für Mitarbeiter vorgesehen sind, lassen sich geben. Entziehen geht immer.")}</span>}
      </div>
      <div className="kf-liste ganz">{/* Foto 4 : des <details> nus, triangles collés — chaque groupe devient une carte (kf-item) d'une liste (kf-liste). */}{[...gruppen.entries()].map(([g, liste]) => (
        <div key={g} className="kf-item"><details open={!!sucheEff || nurVorschau}>
          <summary><b>{tt(g)}</b> <span className="muted">({liste.filter((e) => hat(e.recht, rolle)).length}/{liste.length})</span></summary>
          <ul style={{ listStyle: "none", padding: 0, margin: "6px 0", display: "flex", flexDirection: "column", gap: 6 }}>
            {liste.map((e) => {
              const an = hat(e.recht, rolle);
              const andere = rollenMitRecht(e.recht).filter((r) => r !== rolle);
              return (
                <li key={e.recht} data-such-key={"recht." + e.recht + "." + rolle} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <input type="checkbox" data-anker={"recht." + e.recht + "." + rolle} checked={an} aria-label={sicher ? tt(e.label) : undefined}
                    disabled={!darf || (sicher ? laeuftAlle.includes(e.recht) : laeuft === e.recht) || (an && gesperrt(e)) || nurAdministrator(e.recht) || (!an && rolle === "mitarbeiter" && e.recht.startsWith("planspiel.")) || (!an && maSpalteGesperrt(rolle, e.recht, e))}
                    onChange={(ev) => umschalten(e, ev.target.checked)} style={{ marginTop: 3 }} />
                  <div style={{ minWidth: 0 }}>
                    <div><b>{tt(e.label)}</b> <code className="muted" style={{ fontSize: "0.8em" }}>{e.recht}</code></div>
                    <div className="muted" style={{ fontSize: "0.9em" }}>{tt(e.erklaerung)}</div>
                    {ohneServerpruefung(e, scharf) && <div className="muted" data-c15="ohne-server" style={{ fontSize: "0.8em" }}>
                      {"⚠ " + tt("Ohne Serverprüfung: ein Entzug blendet nur die Oberfläche aus.")}</div>}
                    <div className="muted" style={{ fontSize: "0.8em", overflowWrap: "anywhere" }}>
                      {andere.length ? tt("Auch:") + " " + andere.map((r) => tt(rolleLabel(r))).join(", ") : tt("Keine andere Rolle")}
                    </div>
                  </div>
                </li>);
            })}
          </ul>
        </details></div>))}</div>
    </div>);
}

// ============================================================
//  Q6 · M2 12.11.2026 — L'ONGLET « Einzelne Personen » (migration 20261113432720).
//  Interrupteur read_from["rechte.je_konto"] (lib/rechte.js jeKontoAn) :
//  AUS → exactement l'écran d'avant (RechteMatrixRollen, même DOM) ; EIN → deux
//  onglets, « Rollen » (l'écran d'avant) et « Einzelne Personen ».
//  Ajouté en fin de module : les lignes du haut sont citées par numéro.
// ============================================================
const rolleAusAnker = (a) => { const m = /^recht\..+\.([a-z_]+)$/.exec(String(a || "")); return m && ROLLEN.includes(m[1]) ? m[1] : null; };   // « recht.<droit>.<rôle> », l'ancre de chaque ligne
export default function RechteMatrix(props) {
  const [tab, setTab] = useState("rollen");
  const [, setStand] = useState(0);
  useEffect(() => rechteAbonnieren(() => setStand((n) => n + 1)), []);
  const bauAn = baustelleRechteAn();   // concept:v2_baustelle_rechte_1222 (AUS : les onglets d'hier)
  const [ziel, setZiel] = useState(null); useEffect(() => falteAnmelden({ enthaelt: (a) => !!rolleAusAnker(a), oeffnen: (a) => { setTab("rollen"); setZiel({ rolle: rolleAusAnker(a), t: Date.now() }); } }), []);   // MA-2 23.12 : « Rechte öffnen » nomme le droit et la rôle : la bonne rôle est choisie, aucun droit ne change
  const rollen = <RechteMatrixRollen {...props} key={ziel ? ziel.t : "start"} {...(ziel ? { rolleStart: ziel.rolle } : {})} />; if (!jeKontoAn() && !bauAn) return rollen;
  const tt = props.tt || ((s) => s);
  const reiter = [["rollen", "Rollen"], ["personen", "Einzelne Personen"], ["baustellen", "Baustellen"]].filter(([k]) => (k === "personen" ? jeKontoAn() : k === "baustellen" ? bauAn : true));
  return (
    <div data-anker="rechte.reiter-rahmen" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div role="tablist" className="seg" data-anker="rechte.reiter" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {reiter.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} data-anker={"rechte.reiter." + k}
            className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{tt(l)}</button>))}
      </div>
      {tab === "personen" ? <RechteJeKonto supabase={props.supabase} toast={props.toast} tt={tt} darf={props.darf !== false} />
        : tab === "baustellen" && bauAn ? <BaustellenJeKonto supabase={props.supabase} toast={props.toast} tt={tt} darf={props.darf !== false} />
        : rollen}
    </div>);
}
import RechteJeKonto from "./RechteJeKonto.jsx";   // Q6 : imports en bas — les lignes du haut sont citées par numéro
import { jeKontoAn } from "../../lib/rechte.js"; import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";
import { maSpalteGesperrt, maSchutzAn } from "../../lib/rechteMaSpalte.js";   // A6 (41) : K1-MA-SCHUTZ, colonne Mitarbeiter sous ma:schutz_kontoart — import en bas (lignes citées)
import BaustellenJeKonto from "./BaustellenJeKonto.jsx"; import { baustelleRechteAn } from "../v2/anschluss/baustelleRechte1222.js";   // C2-KONZEPT-RECHTE P1 : §16.5
