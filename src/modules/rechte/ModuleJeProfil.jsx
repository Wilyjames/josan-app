// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — « MODULE JE PROFIL ».
//
//  Inhaber (via coordination) : « Der Administrator muss einem Profil MODULE
//  manuell hinzufügen und entfernen können … Kein / Lesen / Schreiben /
//  Lesen + Schreiben. Vorschau, was sich ändert, dann Speichern ». Une rôle à
//  la fois (téléphone), les modules groupés comme le menu, un choix par
//  module ; la Vorschau liste chaque ligne de role_permissions qui bouge et
//  ce qui reste (partagé avec un autre module). Speichern = `rechte_setzen`.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { DROLE_LABEL, DROLE_ORDER } from "../../lib/roles.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de liste native
import { rechteTabelle, rechteAbonnieren } from "../../lib/rechteSpeicher.js";
import { rechteSetzen } from "../../lib/rechte.js";
import { modulListe, modusVon, modiFuer, MODUS_LABEL, rechteVonRolle, vorschauBerechnen, unentziehbarVomServer } from "../../lib/rechteModule.js";

// Les 16 rôles du serveur : master = Administrator (tout, verrouillé), + mitarbeiter.
// eslint-disable-next-line react-refresh/only-export-components -- la liste des 16 rôles, lue par le banc w4-rechte-matrix-16-rollen
export const MODUL_ROLLEN = ["master", ...DROLE_ORDER, "mitarbeiter"];
const rolleLabel = (r) => (r === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[r] || r);

export default function ModuleJeProfil({ supabase, toast = () => {}, tt = (s) => s, darf = true, rolleStart = "teamleiter" }) {
  const [rolle, setRolle] = useState(rolleStart);
  // K4-RECHTE-SCHIRM : la sélection en attente appartient à UN profil. Remise à zéro par un effet,
  // elle valait un rendu de trop pour le profil suivant (Vorschau et erreur d'un autre profil).
  const [wahlStand, setWahlStand] = useState({ rolle: rolleStart, w: {} });
  const wahl = wahlStand.rolle === rolle ? wahlStand.w : {};
  const setWahl = (f) => setWahlStand((s) => ({ rolle, w: typeof f === "function" ? f(s.rolle === rolle ? s.w : {}) : f }));
  const [laeuft, setLaeuft] = useState(false);
  const [, setStand] = useState(0);
  useEffect(() => rechteAbonnieren(() => setStand((n) => n + 1)), []);
  // 08.11.2026 · B.k5 (A x6bc point 8) : « nicht entziehbar » vient du serveur (rechte_katalog), comme dans RechteMatrix.
  useEffect(() => {
    if (!supabase || typeof supabase.from !== "function") return undefined;
    let weg = false;
    Promise.resolve(supabase.from("rechte_katalog").select("recht, unentziehbar"))
      .then(({ data }) => { if (!weg && Array.isArray(data)) { unentziehbarVomServer(data); setStand((n) => n + 1); } })
      .catch(() => {});
    return () => { weg = true; };
  }, [supabase]);

  const live = !!rechteTabelle();
  const admin = rolle === "master";
  const hat = rechteVonRolle(rolle);
  const module = modulListe();
  const gruppen = useMemo(() => {
    const g = new Map();
    for (const m of module) { if (!g.has(m.gruppe)) g.set(m.gruppe, []); g.get(m.gruppe).push(m); }
    return [...g.entries()];
  }, [module]);
  let vorschau = { aenderungen: [], hinweise: [] }, fehler = "";   // MOD-RECHTE-1111 : netto — je Recht nur der LETZTE Stand, und nur wenn er vom heutigen abweicht (zwei Module mit gemeinsamem Bereich : « weg » dann « dazu »)
  try { if (!admin) { const v = vorschauBerechnen(rolle, wahl, hat); vorschau = { ...v, aenderungen: v.aenderungen.filter((a, i, l) => hat.has(a.recht) !== a.an && l.slice(i + 1).every((b) => b.recht !== a.recht)), bleibt: Object.entries(wahl).map(([a, z]) => [module.find((m) => m.ansicht === a), z, modusVon(a, v.danach)]).filter(([m, z, n]) => m && n !== z) }; } } catch (e) { fehler = e.message; }

  const speichern = async () => {
    if (!live || !supabase || !vorschau.aenderungen.length) return;
    setLaeuft(true);
    try {
      await rechteSetzen(supabase, vorschau.aenderungen);
      toast(`${tt(rolleLabel(rolle))}: ${vorschau.aenderungen.length} ${vorschau.aenderungen.length === 1 ? tt("Änderung gespeichert") : tt("Änderungen gespeichert")}`);
      setWahl({});
    } catch (e) { toast(tt(e && e.message) || tt("Nicht möglich"), "err"); }
    setLaeuft(false);
  };

  return (
    <div data-anker="module.profil" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label className="lbl" style={{ margin: 0 }}>{tt("Profil")}{" "}
        <JosanWahl className="inp" data-anker="module.rolle" value={rolle} onChange={(ev) => setRolle(ev.target.value)}>
          {MODUL_ROLLEN.map((r) => <option key={r} value={r}>{tt(rolleLabel(r))}</option>)}
        </JosanWahl></label>
      {admin && <div className="muted" data-anker="module.admin">{tt("Der Administrator hat jedes Modul mit Lesen + Schreiben — nicht abwählbar.")}</div>}
      {!live && <div className="muted">{tt("Standard aus dem Code (Server-Tabelle nicht geladen) — Änderungen erst nach dem Laden möglich.")}</div>}
      {gruppen.map(([g, liste]) => (
        <details key={g} open>
          <summary><b>{tt(g)}</b></summary>
          <ul style={{ listStyle: "none", padding: 0, margin: "6px 0", display: "flex", flexDirection: "column", gap: 6 }}>
            {liste.map((m) => {
              const ist = admin ? (m.modi.includes("beides") ? "beides" : "lesen") : modusVon(m.ansicht, hat);
              const soll = wahl[m.ansicht] || ist;
              return (
                <li key={m.ansicht} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ minWidth: 0, flex: "1 1 160px" }}>
                    <b>{tt(m.label)}</b>
                    {m.maskiert.length > 0 && <div className="muted" style={{ fontSize: "0.8em" }}>{tt("Beträge/Sätze/Gesundheit: eigener Schalter in „Alle Rechte“")}</div>}
                  </div>
                  <JosanWahl className="inp" data-anker={"module." + m.ansicht + "." + rolle} value={soll}
                    disabled={admin || !darf || !live || laeuft}
                    onChange={(ev) => setWahl((w) => ({ ...w, [m.ansicht]: ev.target.value }))}>
                    {(admin || modiFuer(rolle, m).includes(ist) ? (admin ? [ist] : modiFuer(rolle, m)) : [ist, ...modiFuer(rolle, m)]).map((x) => <option key={x} value={x}>{tt(MODUS_LABEL[x])}</option>)}
                  </JosanWahl>
                </li>);
            })}
          </ul>
        </details>))}
      {!admin && (
        <div data-anker="module.vorschau" className="hint">
          <b>{tt("Vorschau")}</b>
          {fehler && <div className="err">{tt(fehler)}</div>}
          {!vorschau.aenderungen.length ? <div className="muted">{tt("Keine Änderung")}</div> : (
            <ul style={{ margin: "4px 0", paddingLeft: 18 }}>
              {vorschau.aenderungen.map((a, i) => <li key={i}><code>{a.recht}</code> {a.an ? tt("dazu") : tt("weg")}</li>)}
            </ul>)}
          {vorschau.hinweise.map((h, i) => <div key={i} className="muted" style={{ fontSize: "0.85em" }}>{tt(h)}</div>)}{(vorschau.bleibt || []).map(([m, z, n]) => <div key={"b." + m.ansicht} className="muted" data-anker={"module.bleibt." + m.ansicht} style={{ fontSize: "0.85em" }}>{`„${tt(m.label)}“ ${tt("bleibt")} „${tt(MODUS_LABEL[n])}“ (${tt("gewählt")}: „${tt(MODUS_LABEL[z])}“) — ${tt("Rechte mit einem anderen Modul geteilt oder für dieses Profil fest, siehe Hinweise.")}`}</div>)}{/* REV-RECHTE-1111 · D3 */}
          <button className="btn-prim" disabled={!darf || !live || laeuft || !vorschau.aenderungen.length || !!fehler}
            title={!darf ? tt("Nur der Administrator ändert Rechte") : !live ? tt("Server-Tabelle nicht geladen")
              : laeuft ? tt("Wird gespeichert …") : fehler ? tt(fehler) : !vorschau.aenderungen.length ? tt("Keine Änderung") : ""}
            onClick={speichern} data-anker="module.speichern">{tt("Speichern")}</button>
        </div>)}
    </div>);
}
