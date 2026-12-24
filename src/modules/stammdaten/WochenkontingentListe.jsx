// ============================================================
//  HOTFIX 19.11.2026 · PLANUNG NACH VERTRAG — le quota hebdo d'un Mitarbeiter
//  SANS contrat (`ma.planKontingentH`, h/semaine). Il ne sert qu'au plan,
//  jamais à la paie ; un contrat le remplace (lib/planung/vertragsKontingent.js).
//
//  Monté par App.jsx (vue « stamm », à côté de l'écran Stammdaten, comme la
//  section ArbZG-Regelung du HOTFIX 13.11) et SEULEMENT sous
//  read_from["planung:vertrag_kontingent_1119"] = "an". La fonction
//  `Stammdaten` n'est pas touchée : son texte reste octet pour octet
//  (t36/e1) et son DOM aussi (t36/e2). AUS : rien n'est monté.
//
//  Qui écrit : comme la colonne d'origine du hotfix — le droit d'écrire les
//  fiches (Feldgruppe « mitarbeiter ») ET le plan. La trace va au Verlauf
//  (stammdaten · mitarbeiter_geaendert, feld planKontingentH), comme `upd`.
// ============================================================
import GeduldigesFeld from "../../components/GeduldigesFeld.jsx";
import { tt } from "../../i18n.js";
import { darfSchreiben, stammGruppeDarf } from "../../lib/roles.js";
import { zahlUrteil, zahlWert } from "../../lib/eingabeUrteil.js";
import { logEreignis } from "../../lib/verlauf.js";
import { maOhneVertrag, planKontingentH, KONTINGENT_MAX_H, KONTINGENT_TEXT } from "../../lib/planung/vertragsKontingent.js";

export default function WochenkontingentListe({ sd, drole, mutiere, toast = null }) {
  const schreibRechte = (sd && sd.schreibrechte) || null;
  const darf = !!mutiere && stammGruppeDarf("mitarbeiter", drole, schreibRechte) && darfSchreiben("plan", drole, schreibRechte);
  const liste = maOhneVertrag(sd);
  const setzen = async (m, v) => {
    if (!darf) return;
    const wert = zahlWert(v);
    const alt = m.planKontingentH ?? null;
    if ((alt ?? "") === (wert ?? "")) return;
    try {
      await mutiere((fr) => ({ ...fr, mitarbeiter: (fr.mitarbeiter || []).map((x) => (x && x.id === m.id ? { ...x, planKontingentH: wert } : x)) }));
    } catch (e) { toast && toast(tt("Nicht gespeichert") + (e && e.message ? `: ${e.message}` : ""), "err"); return; }
    logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: m.id, vorher: alt, nachher: wert,
      details: { feld: "planKontingentH", name: m.name || "" } }).catch(() => {});
  };
  return (
    <div data-anker="stamm.wochenkontingent">
      {!liste.length ? <div className="muted">{tt("Alle aktiven Mitarbeiter haben einen Vertrag.")}</div> : (
        <table className="tbl"><thead><tr><th>{tt("Name")}</th><th>{tt("Wochenkontingent")}</th></tr></thead>
          <tbody>{liste.map((m) => {
            const h = planKontingentH(m);
            return (
              <tr key={m.id} data-anker="stamm.ma-wochenkontingent">
                <td data-lbl={tt("Name")}>{m.name || "—"}{h == null && <span className="wchip amber" style={{ marginLeft: 6 }}>⚠ {tt("Kein Vertrag hinterlegt")}</span>}</td>
                <td data-lbl={tt("Wochenkontingent")}>
                  {/* MOBIL-B (30.11.2026) · P2-7 : texte à clavier décimal (la virgule d'un iPhone) ; la porte et la valeur posée (zahlWert) ne changent pas */}
                  <GeduldigesFeld className="inp cell w-menge" disabled={!darf} ankerName="ma-wochenkontingent" type="text" inputMode="decimal" autoComplete="off"
                    value={m.planKontingentH ?? ""} placeholder={tt("Std./Woche")}
                    title={tt(KONTINGENT_TEXT.ohneVertrag) + " — " + tt("nur Planung, nie Lohn.")}
                    pruefen={(v) => zahlUrteil(v, { min: 0, max: KONTINGENT_MAX_H })} onCommit={(v) => setzen(m, v)} />
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      )}
    </div>
  );
}
