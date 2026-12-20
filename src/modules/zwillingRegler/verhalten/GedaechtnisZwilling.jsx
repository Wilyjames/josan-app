// ============================================================
//  Z1 · F5b (13.12.2026) — VERLAUF et SPEICHER à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien
//  calculé). Règles : gedaechtnisZwilling.js. Aucune lecture : les entrées et lnState arrivent de l'écran.
//  Verlauf : « nachspielen » pose le texte de l'objet dans la recherche de l'écran (setQ) — un filtre, aucune écriture.
//  Tour 2 (13.12.2026) — « RÜCKGÄNGIG MACHEN » (rueckwegZwilling.js) : pour une Löschung ou une décision du Verlauf,
//  la porte inverse QUI EXISTE déjà (Papierkorb, retour de décision), lue seulement s'il y a un candidat, appelée
//  seulement par un clic et après la Rückfrage (frage) ; droit = celui de la porte, trace = celle de la porte.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { modulVerhaltenAn } from "./schalter.js";
import { verlaufBefund, speicherBefund } from "./gedaechtnisZwilling.js"; import { speicherRueckwegBefund, verhaltenRestAn } from "./speicherRueckweg.js";
import { rueckwegBefund, rueckwegKandidaten } from "./rueckwegZwilling.js";
import ZwillingBefund, { ZVH_RUHIG_CSS } from "./ZwillingBefund.jsx";
import { ZVH_CSS } from "./stil.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { frage } from "../../../lib/frage.js";
import { queryClient } from "../../../data/queryClient.js";

const LOESCH = /(geloescht|gelöscht|entfernt|loeschen|löschen)/i;
const MAX = 6;

/** Les portes réelles, chargées au clic seulement (rien n'est importé tant que le panneau est éteint). */
export const TUEREN = Object.freeze({
  async papierkorbLesen() { return (await import("../../papierkorb/repository.js")).papierkorbLesen(); },
  async registerLesen(drole) { const { koordinationRepository } = await import("../../koordination/repository.js"); return koordinationRepository.uebersicht({ drole }); },
  async dossiersLesen() { const { dossierRepository } = await import("../../smart/dossierRepository.js"); return dossierRepository.liste(); },
  async wiederherstellen(id, zeilen) {
    const repo = await import("../../papierkorb/repository.js");
    const { papierkorbGanzZurueck } = await import("../../papierkorb/ganz.js");
    const { PAPIERKORB_GRUND, papierkorbZielQk, papierkorbBueroGesperrt, papierkorbBueroVerweigert, PAPIERKORB_BUERO_PROJEKT_SATZ } = await import("../../papierkorb/logic.js");
    const roh = (zeilen || []).find((x) => x && x.id === id) || null;
    if (papierkorbBueroGesperrt(roh, (verlaufAkteur() || {}).drole || "")) return { ok: false, text: PAPIERKORB_BUERO_PROJEKT_SATZ };   // la garde de l'écran Papierkorb (M9 OF-1), avant l'appel
    let r;
    try { r = await repo.papierkorbWiederherstellen(id); } catch (e) { if (papierkorbBueroVerweigert(e)) return { ok: false, text: PAPIERKORB_BUERO_PROJEKT_SATZ }; throw e; }
    if (!(r && r.ok)) return { ok: false, text: PAPIERKORB_GRUND[r && r.grund] || "Wiederherstellen nicht möglich." };
    try { await repo.papierkorbVerlaufNachziehen(roh, roh && (roh.bezeichnung || roh.titel || roh.eintrag_id)); } catch { /* journal : la porte serveur l'a écrit en mode tables */ }
    let satz = "";
    try { const g = await papierkorbGanzZurueck({ roh, zeilen: zeilen || [], wiederherstellen: repo.papierkorbWiederherstellen, nachziehen: repo.papierkorbVerlaufNachziehen }); satz = (g && g.satz) || ""; } catch { /* le Projekt est revenu ; ses Nachträge restent au Papierkorb */ }
    [repo.PAPIERKORB_QK, ["dokumente"], ...papierkorbZielQk(roh && roh.domaene)].forEach((k) => { try { queryClient.invalidateQueries({ queryKey: k }); } catch { /* hors React */ } });
    return { ok: true, text: `Wiederhergestellt${satz ? ` — ${satz}` : ""}. Der Verlauf trägt den Schritt ein.` };
  },
  async entscheidungZurueck(tuer, grund, wer) {
    const { koordinationRepository } = await import("../../koordination/repository.js");
    if (tuer.art === "aufschub") await koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: tuer.lfd, grund, wer });
    else await koordinationRepository.entscheidungZuruecknehmen({ id: tuer.id, grund, wer });
    [["koordination"], ["smart", "dossiers"]].forEach((k) => { try { queryClient.invalidateQueries({ queryKey: k }); } catch { /* hors React */ } });
    return { ok: true, text: "Zurückgenommen — der Fall ist wieder offen. Der Verlauf trägt den Schritt ein." };
  },
});

async function rechte(drole) {
  const { darfPapierkorbLesen, darfPapierkorbWiederherstellen } = await import("../../papierkorb/logic.js");
  const { ansichtenVon } = await import("../../../lib/roles.js");
  let entscheidung = false;
  try { entscheidung = ansichtenVon(drole).includes("entscheidungen"); } catch { entscheidung = false; }
  return { lesen: darfPapierkorbLesen(drole), papierkorb: darfPapierkorbWiederherstellen(drole), entscheidung };
}

/** Le geste d'UNE ligne : Rückfrage (et motif pour une décision), puis la porte. null = annulé (rien appelé). */
export async function rueckwegAusfuehren(z, { fragen = frage, tueren = TUEREN, wer = "", papierkorb = null } = {}) {
  const t = z && z.tuer;
  if (!t) return null;
  let grund = "";
  if (t.art === "papierkorb") {
    if (!await fragen({ titel: tt("Aus dem Papierkorb wiederherstellen?"), text: `${z.wer} — ${tt("kommt an seinen Platz zurück, wie auf dem Schirm Papierkorb.")}`, okLabel: tt("Wiederherstellen") })) return null;
  } else {
    const a = await fragen({ titel: tt(t.art === "aufschub" ? "Vertagung zurücknehmen?" : "Entscheidung zurücknehmen?"), text: tt("Der Fall wird wieder offen. Die frühere Entscheidung bleibt im Verlauf lesbar."), okLabel: tt("Zurücknehmen"), eingabe: { label: tt("Grund"), pflicht: true } });
    if (!a || !a.ok || !String(a.text || "").trim()) return null;
    grund = String(a.text).trim();
  }
  try {
    return t.art === "papierkorb" ? await tueren.wiederherstellen(t.id, papierkorb) : await tueren.entscheidungZurueck(t, grund, wer);
  } catch (e) {
    return { ok: false, text: (e && e.message) || "Zurücknehmen nicht möglich." };
  }
}

/** La liste des retours possibles. `quellen` / `tueren` / `darf` : scènes et bancs (sinon les portes réelles). */
export function RueckwegListe({ eintraege, quellen = null, tueren = TUEREN, darf = null, fragen = frage }) {
  const kand0 = useMemo(() => rueckwegKandidaten(eintraege), [eintraege]);
  const sig = kand0.map((e) => e.id || e.ts).join("|");
  const kand = useMemo(() => kand0, [sig]);   // eslint-disable-line react-hooks/exhaustive-deps -- relu seulement quand les candidats changent, pas à chaque filtre de l'écran
  const [q, setQ] = useState(quellen);
  const [recht, setRecht] = useState(darf);
  const [laeuft, setLaeuft] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [alle, setAlle] = useState(false);
  const [runde, setRunde] = useState(0);
  const drole = (verlaufAkteur() || {}).drole || "";
  const wer = (verlaufAkteur() || {}).name || "";
  useEffect(() => {
    if (quellen || !kand.length) return undefined;
    let aus = false;
    (async () => {
      const rr = darf || await rechte(drole).catch(() => ({ lesen: false, papierkorb: false, entscheidung: false }));
      const mitLoesch = kand.some((e) => LOESCH.test(String(e.aktion || "")));
      const mitEnt = kand.some((e) => String(e.aktion || "").startsWith("entscheidung_"));
      const [papierkorb, register, dossiers] = await Promise.all([
        mitLoesch && rr.lesen ? tueren.papierkorbLesen().catch(() => null) : Promise.resolve(null),
        mitEnt ? tueren.registerLesen(drole).then((x) => (x && !x.leseFehler ? x : null)).catch(() => null) : Promise.resolve(null),
        mitEnt ? tueren.dossiersLesen().catch(() => null) : Promise.resolve(null),
      ]);
      if (!aus) { setRecht(rr); setQ({ papierkorb, register, dossiers }); }
    })();
    return () => { aus = true; };
  }, [kand, quellen, darf, drole, tueren, runde]);
  const b = useMemo(() => (q ? rueckwegBefund({ eintraege: kand, papierkorb: q.papierkorb, register: q.register, dossiers: q.dossiers, darf: recht || {} }) : null), [q, kand, recht]);
  if (!kand.length || !b || !b.zeilen.length) return null;

  async function los(z) {
    if (laeuft) return;
    setLaeuft(z.key); setMeldung(null);
    try {
      const r = await rueckwegAusfuehren(z, { fragen, tueren, wer, papierkorb: q && q.papierkorb });
      if (r) { setMeldung({ text: r.text, ton: r.ok ? "ok" : "rot" }); if (r.ok) setRunde((n) => n + 1); }
    } finally { setLaeuft(""); }
  }

  const sicht = alle ? b.zeilen : b.zeilen.slice(0, MAX);
  const erste = b.zeilen.find((z) => z.tuer);
  return (
    <section className="zvh no-print" data-anker="zwilling.verlauf-rueckweg" aria-label={tt("Zwilling · Rückgängig machen")}>
      <style>{ZVH_CSS + ZVH_RUHIG_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt("Zwilling · Rückgängig machen")}</span>
          <h3 className="zvh-titel">{tt(b.titel)}</h3>
          <p className="zvh-sub">{tt(b.sub)}</p>
        </div>
      </div>
      <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
        {b.zahlen.map((z, i) => <li key={i} className="zvh-zahl" data-ton={z.ton}><b>{z.n}</b><span>{tt(z.text)}</span></li>)}
      </ul>
      {meldung ? <p className="zvh-sub" role="status" data-ton={meldung.ton}><b>{tt(meldung.text)}</b></p> : null}
      <ul className="zvh-liste" aria-label={tt("Rückwege")}>
        {sicht.map((z) => (
          <li key={z.key} className="zvh-z" data-ton={z.ton} data-anker="zwilling.rueckweg-zeile">
            <span className="zvh-tag">{z.tag}<small>{tt(z.klein)}</small></span>
            <span className="zvh-was"><b>{z.wer}</b>{z.was ? ` · ${z.was}` : ""}</span>
            <span className="zvh-grund">{tt(z.grund)}</span>
            {z.tuer ? (
              <span className="zvh-grund">
                <button type="button" className="zvh-k zvh-mehr" {...(z === erste ? { "data-haupt": "" } : {})} data-anker="zwilling.rueckweg-los" disabled={!!laeuft} onClick={() => los(z)}>
                  {tt(laeuft === z.key ? "Läuft …" : z.tuer.art === "papierkorb" ? "Wiederherstellen" : "Zurücknehmen")}
                </button>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      {b.zeilen.length > MAX ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${b.zeilen.length})`}</button> : null}
    </section>
  );
}

export function VerlaufZwillingPanel({ eintraege, nachspielen = null, an = undefined, rueckweg = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && Array.isArray(eintraege) ? { eintraege, nachspielen } : null), [ein, eintraege, nachspielen]);
  if (!daten) return null;
  return (
    <>
      <ZwillingBefund an rechne={verlaufBefund} daten={daten} ueber="Zwilling · Gedächtnis" anker="zwilling.verlauf" />
      <RueckwegListe eintraege={eintraege} {...(rueckweg || {})} />
    </>
  );
}

export function SpeicherZwillingPanel({ lnState, an = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && lnState && typeof lnState === "object" ? { lnState } : null), [ein, lnState]);
  if (!daten) return null;
  return <><ZwillingBefund an rechne={speicherBefund} daten={daten} ueber="Zwilling · Belege vor der Freigabe" anker="zwilling.speicher" />{verhaltenRestAn() ? <ZwillingBefund an rechne={speicherRueckwegBefund} daten={daten} ueber="Zwilling · Rückgängig im Speicher" anker="zwilling.speicher-rueckweg" /> : null}</>;
}
