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
import { ohneServerpruefung, c15ScharfeTuerenLesen } from "../../lib/rechteKatalog.js";

// Les 16 rôles du serveur (enum `rolle`) : master = administrator, + mitarbeiter.
// eslint-disable-next-line react-refresh/only-export-components -- la liste des 16 rôles, lue par le banc w4-rechte-matrix-16-rollen
export const ROLLEN = ["master", ...DROLE_ORDER, "mitarbeiter"];
const ART_LABEL = { sonder: "Sonderrechte", schreiben: "Schreiben", lesen: "Lesen", ansicht: "Menüs" };
const rolleLabel = (r) => (r === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[r] || r);

// C15 · E19/E21 (K1-BAU-E21K, 31.10.2026) : c15Scharf = die scharfen C15-Türen. Fehlt es, liest der
// Editor jede Tür mit Sonderrechten über c15_tuer_zu (EXECUTE für authenticated) ; nicht lesbar = AUS,
// das Zeichen „Ohne Serverprüfung" bleibt wie heute.
export default function RechteMatrix({ supabase, toast = () => {}, tt = (s) => s, darf = true, rolleStart = "teamleiter", c15Scharf }) {
  const [rolle, setRolle] = useState(rolleStart);
  const [art, setArt] = useState("alle");
  const [suche, setSuche] = useState("");
  const [nurVorschau, setNurVorschau] = useState(false);
  const [serverKatalog, setServerKatalog] = useState([]);
  const [, setStand] = useState(0);
  const [laeuft, setLaeuft] = useState([]);   // MOD-RECHTE-1111 : JEDES Recht, dessen Speicherung läuft (vorher nur das letzte : ein zweiter Haken gab den ersten wieder frei)
  const [scharfGelesen, setScharfGelesen] = useState([]);

  useEffect(() => rechteAbonnieren(() => setStand((n) => n + 1)), []);
  useEffect(() => {   // REV-RECHTE-1111 : die Antwort eines alten Clients (supabase gewechselt, Schirm verlassen) überschreibt den Katalog nicht mehr
    if (!supabase) return undefined; let weg = false;
    Promise.resolve(supabase.from("rechte_katalog").select("recht, art, gruppe, label, erklaerung, standard, unentziehbar"))
      .then(({ data }) => { if (!weg && Array.isArray(data)) setServerKatalog(data); })
      .catch(() => {}); return () => { weg = true; };
  }, [supabase]);

  useEffect(() => {
    if (c15Scharf || !supabase) return undefined;
    let weg = false;
    c15ScharfeTuerenLesen(supabase).then((l) => { if (!weg) setScharfGelesen(l); }, () => {});
    return () => { weg = true; };
  }, [supabase, c15Scharf]);
  const scharf = c15Scharf || scharfGelesen;

  const katalog = useMemo(() => katalogZusammen(serverKatalog), [serverKatalog]);
  const live = !!rechteTabelle();
  const hat = (recht, r) => rollenMitRecht(recht).includes(r);

  const sichtbar = katalog.filter((e) =>
    (art === "alle" || e.art === art)
    && (!nurVorschau || hat(e.recht, rolle))
    && (!suche.trim() || (e.label + " " + e.erklaerung + " " + e.recht + " " + tt(e.label) + " " + tt(e.erklaerung)).toLowerCase().includes(suche.trim().toLowerCase())));   // MOD-RECHTE-1111 : ohne die Leerzeichen am Rand (die Telefontastatur hängt eines an) ; REV-RECHTE-1111 : auch im übersetzten Wortlaut, den der Schirm zeigt
  const gruppen = new Map();
  for (const e of sichtbar) {
    const g = (ART_LABEL[e.art] || e.art) + " · " + e.gruppe;
    if (!gruppen.has(g)) gruppen.set(g, []);
    gruppen.get(g).push(e);
  }

  const umschalten = async (e, an) => {
    if (!live || !supabase) { toast(tt("Rechte-Tabelle nicht geladen — bitte neu laden."), "warn"); return; }
    if (laeuft.includes(e.recht)) return; setLaeuft((l) => [...l, e.recht]); const menuesVorher = an ? [] : katalog.filter((x) => x.art === "ansicht" && x.recht !== e.recht && hat(x.recht, rolle));   // REV-RECHTE-1111 · D2 : die Menüs, die der Server beim Entzug mitnimmt
    try {
      await rechteSetzen(supabase, [{ drole: rolle, recht: e.recht, an }]);
      const mitWeg = menuesVorher.filter((x) => !hat(x.recht, rolle)); toast(`${tt(e.label)} — ${tt(rolleLabel(rolle))}: ${an ? tt("erlaubt") : tt("entzogen")}${mitWeg.length ? " · " + tt("Menüs mit entzogen:") + " " + mitWeg.map((x) => tt(x.label)).join(", ") : ""}`);
    } catch (err) { toast(tt(err && err.message) || tt("Nicht möglich"), "err"); }
    setLaeuft((l) => l.filter((x) => x !== e.recht));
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
        <input className="inp" type="search" placeholder={tt("Suchen …")} aria-label={tt("Rechte suchen")} value={suche}
          onChange={(ev) => setSuche(ev.target.value)} style={{ flex: "1 1 160px", minWidth: 0 }} />
        <label className="chk" style={{ flex: "1 1 220px", minWidth: 0 }}>{/* 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber, Foto 4) : la légende en majuscules (.lbl) ne pouvait pas se replier et sortait du cadre à droite. Case + texte (.chk), le texte dans un span qui se replie, la ligne peut rétrécir. */}
          <input type="checkbox" checked={nurVorschau} onChange={(ev) => setNurVorschau(ev.target.checked)} />
          <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{tt("Vorschau: nur was diese Rolle hat")}</span></label>
      </div>
      <div className="muted" data-anker="rechte.vorschau">
        {`${tt(rolleLabel(rolle))}: ${anzahl} / ${katalog.length} ${tt("Rechte")}`}
        {!live && " · " + tt("Standard aus dem Code (Server-Tabelle nicht geladen) — Änderungen erst nach dem Laden möglich.")}
      </div>
      <div className="kf-liste ganz">{/* Foto 4 : des <details> nus, triangles collés — chaque groupe devient une carte (kf-item) d'une liste (kf-liste). */}{[...gruppen.entries()].map(([g, liste]) => (
        <div key={g} className="kf-item"><details open={!!suche.trim() || nurVorschau}>
          <summary><b>{tt(g)}</b> <span className="muted">({liste.filter((e) => hat(e.recht, rolle)).length}/{liste.length})</span></summary>
          <ul style={{ listStyle: "none", padding: 0, margin: "6px 0", display: "flex", flexDirection: "column", gap: 6 }}>
            {liste.map((e) => {
              const an = hat(e.recht, rolle);
              const andere = rollenMitRecht(e.recht).filter((r) => r !== rolle);
              return (
                <li key={e.recht} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <input type="checkbox" data-anker={"recht." + e.recht + "." + rolle} checked={an} aria-label={tt(e.label)}
                    disabled={!darf || laeuft.includes(e.recht) || (an && gesperrt(e)) || e.recht === "rechte.write"}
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
