// ============================================================
//  K3/fn-datencenter : LES AUFFÄLLIGKEITEN DE LA VEILLE, À L'ÉCRAN.
//  (Concept Datencenter v3 §10 : « Détecter les conflits », « Agir sur
//  accord humain ».)
//
//  La veille (`lib/dokument/veille.js`) ne nourrissait que la file des
//  cockpits. Ici elle SE LIT, avec sa phrase et sa résolution proposée ;
//  chaque ligne ouvre son plan (un oui par étape — rien ne part d'ici) et peut
//  être REPORTÉE : le report revient à sa date ou sur un fait nouveau
//  (`wiedervorlage`). Reporter ne ferme rien.
//  Le report est PARTAGÉ entre appareils (table datencenter_zurueckstellungen,
//  porte zurueckRepository.js) ; si la table manque encore, repli sur le report
//  local et l'écran le dit (« nur auf diesem Gerät »). Lecture à l'ouverture,
//  écriture sur un clic seulement.
// ============================================================
import { useState, useEffect } from "react"; import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { planFuerAuffaelligkeit } from "../../../lib/dokument/aktionsplan.js";
import { faktVon, ausgeblendet, zurueckLesen } from "../zurueckstellung.js";
import * as zurueckTuer from "../zurueckRepository.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
const zuIso = (t) => {   // 11.11 : un jour qui n'existe pas (31.02., 32.13.) n'est pas un jour — la FORME seule ne suffit pas
  const s = String(t || "").trim();
  const m = DE.exec(s);
  const iso = ISO.test(s) ? s : (m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null);
  const d = iso ? new Date(iso + "T12:00:00Z") : null; return d && !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null;
};
const plusTage = (heute, n) => { const d = new Date(heute + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }; const zuDe = (iso) => { const s = String(iso || ""); return ISO.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : s; };   // 11.11 : le jour se dit TT.MM.JJJJ, comme le libellé le demande

export default function DatencenterAuffaelligkeiten({ auffaelligkeiten, vorschlaege = [], darfSchreiben = false,
  onPlan, onZuordnen = null, toast, heute, zurueckgestellt = null, tuer = zurueckTuer, modus: modusStart = "unbekannt" }) {
  const [rep, setRep] = useState(() => zurueckgestellt || zurueckLesen());
  // "unbekannt" (vor der Antwort) und "lokal" (Tabelle fehlt) sagen beide « nur auf diesem Gerät » ; "geteilt" nur nach der Antwort des Servers.
  const [modus, setModus] = useState(modusStart);
  useEffect(() => {
    if (zurueckgestellt) return undefined;
    let aktiv = true;
    tuer.reportLesen().then((e) => { if (aktiv && e) { setModus(e.modus); setRep(e.report || {}); } }).catch(() => {});
    return () => { aktiv = false; };
  }, [zurueckgestellt, tuer]);
  const geteilt = modus === "geteilt";
  const ortWort = geteilt ? tt("für alle Geräte geteilt")
    : modus === "lokal" ? tt("nur auf diesem Gerät — der geteilte Report ist noch nicht verfügbar") : tt("nur auf diesem Gerät");
  const liste = auffaelligkeiten && Array.isArray(auffaelligkeiten.anomalien) ? auffaelligkeiten.anomalien : null;
  const sichtbar = liste ? liste.filter((a) => !ausgeblendet(rep[a.id], a, heute)) : [];
  const geparkt = liste ? liste.filter((a) => ausgeblendet(rep[a.id], a, heute)) : [];

  const plan = (a) => onPlan && onPlan(planFuerAuffaelligkeit(a, { vorschlaege: (vorschlaege || []).map((v) => v.zeiger || v) }));
  const zurueckstellen = async (a) => {
    const antwort = await frage({
      titel: tt("Auffälligkeit zurückstellen?"),
      text: tt(a.text),
      details: geteilt
        ? tt("Für alle Geräte: sie kommt zurück am gewählten Tag oder sobald sich der Befund ändert. Geschlossen wird nichts.")
        : tt("Nur auf diesem Gerät: sie kommt zurück am gewählten Tag oder sobald sich der Befund ändert. Geschlossen wird nichts."),
      eingabe: { label: tt("Zurückstellen bis (TT.MM.JJJJ)"), pflicht: true, vorgabe: zuDe(plusTage(heute, 7)) },
      gefahr: false, okLabel: tt("Zurückstellen"),
    });
    if (!antwort || !antwort.ok) return;
    const bis = zuIso(antwort.text);
    if (!bis || bis <= heute) { toast && toast(tt("Bitte ein Datum nach heute angeben, z. B. 31.12.2026."), "warn"); return; }
    const fakt = faktVon(a);
    const erg = await tuer.zurueckstellen({ id: a.id, bis, fakt });
    if (!erg.ok) { toast && toast(tt(erg.text), "warn"); return; }
    setModus(erg.modus);
    setRep((r) => ({ ...r, [a.id]: { bis, fakt } }));   // 11.11 rev : l'état du moment, pas celui du clic (deux gestes rapides ne s'écrasent plus)
    toast && toast(tt("Zurückstellen gespeichert") + (erg.modus === "geteilt" ? " (" + tt("für alle Geräte geteilt") + ")" : " (" + tt("nur auf diesem Gerät") + ")")
      + " — " + tt("sie kommt zurück, wenn der Tag da ist oder sich etwas ändert."), "ok");
  };
  const zurueckholen = async (a) => {
    const erg = await tuer.zurueckholen(a.id);
    if (!erg.ok) { toast && toast(tt(erg.text), "warn"); return; }
    setRep((r) => { const neu = { ...r }; delete neu[a.id];   // 11.11 rev : deux « Zurückholen » rapides — la première ne revient plus à l'écran
      return neu; });
  };

  return (
    <section className="dc-teil" data-anker="datencenter.situationen.auffaelligkeiten">
      <div className="dc-teil-h">
        <b>{tt("Auffälligkeiten der Veille")}</b>
        <span className="dc-zahl">{liste ? zahlOderStrich(sichtbar.length) : "—"}</span>
      </div>
      {liste === null
        ? <div className="empty vw-leer">{tt("Nicht gemessen: die Veille hat noch nicht alle Quellen gelesen.")}</div>
        : !sichtbar.length
          ? <div className="empty vw-leer">{tt(leerSatz("Die Veille findet nichts Auffälliges."))}</div>
          : <ul className="dc-liste">
            {sichtbar.map((a) => (
              <li key={a.id} className="dc-zeile" data-anker="datencenter.auffaelligkeit" data-art={a.art}>
                <div className="dc-zeile-kopf"><b className="dc-name">{tt(a.text)}</b></div>
                <div className="fns">{tt(a.vorschlag && a.vorschlag.text)}</div>
                {darfSchreiben && <div className="dc-akt">
                  <button type="button" className="btn-ghost sm dc-tap" data-anker="datencenter.auffaelligkeit.plan"
                    onClick={() => plan(a)}>{tt("Plan ansehen")}</button>
                  {onZuordnen && (a.art === "zeiger_ohne_ziel" || a.art === "ohne_zeiger") && a.wurzeln && a.wurzeln[0] &&
                    <button type="button" className="btn-ghost sm dc-tap" data-anker="datencenter.auffaelligkeit.ziel-zuordnen"
                      onClick={() => onZuordnen(a.wurzeln[0])}>{tt("Ziel zuordnen")}</button>}
                  <button type="button" className="btn-ghost sm dc-tap" data-anker="datencenter.auffaelligkeit.zurueckstellen"
                    onClick={() => zurueckstellen(a)}>{tt("Zurückstellen")}</button>
                  <span className="hint" data-anker="datencenter.auffaelligkeit.nur-geraet" data-modus={modus}>{ortWort}</span>
                </div>}
              </li>
            ))}
          </ul>}
      {geparkt.length > 0 && <ul className="dc-liste">
        {geparkt.map((a) => (
          <li key={a.id} className="dc-zeile" data-anker="datencenter.auffaelligkeit.geparkt">
            <div className="fns">{tt(a.text)} · {tt("zurückgestellt bis")} {zuDe(rep[a.id].bis)} · <span data-anker="datencenter.auffaelligkeit.geparkt-geraet" data-modus={modus}>{ortWort}</span></div>
            {darfSchreiben && <div className="dc-akt">
              <button type="button" className="btn-ghost sm dc-tap" data-anker="datencenter.auffaelligkeit.zurueckholen"
                onClick={() => zurueckholen(a)}>{tt("Zurückholen")}</button>
            </div>}
          </li>
        ))}
      </ul>}
    </section>
  );
}
