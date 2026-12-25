// ============================================================
//  T07 (12.11.2026) — LE LOHN TRANCHE LES RETENUES PROPOSÉES PAR LE FUHRPARK
//  (Bußgeld, Selbstbeteiligung Unfall). Rendu SEULEMENT quand
//  read_from["fuhrpark:bussgeld_abzug"] = "an" ; AUS : rien (null), pas même
//  une requête.
//
//  Même geste que les coupes carburant juste au-dessus : la proposition n'est
//  qu'une proposition, « Bestätigen » (avec frage) est le SEUL geste qui fait
//  entrer le montant dans la paie du mois ; « Ablehnen » exige un motif, que
//  le salarié et le Fuhrpark reçoivent.
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js";
import { euroTausend as euro, clean } from "../../../lib/format.js";
import { berlinDatum, monthLabel, heuteMonat } from "../../../lib/dates.js"; import { abzugBestaetigenMitAusweg } from "../abzugFolgeMonat.js"; import { auditFix1208An } from "../auditFix1208.js"; const monatText = (m) => (/^\d{4}-\d{2}$/.test(String(m || "")) ? monthLabel(m) : String(m || ""));   // M3 08.12 audit Lohn (n°4, 29, 33)
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { queryClient } from "../../../data/queryClient.js";
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { bussgeldAbzugAn, ABZUG_ARTEN } from "../../fuhrpark/bussgeld.js";
import { fuhrparkAbzugRepository } from "../fuhrparkAbzug.js"; import { glockeHinweis } from "../abzugGlocke.js";   // n°238 : la cloche perdue se dit (clé AUS)

import { verlustLohnabzugAn } from "../../material/verlustLohnabzug1224.js";   // A4 24.12 : dieselbe Liste, auch für verlorenes Material
const Q = ["lohn", "fuhrpark_abzug"];

export default function FuhrparkAbzuegeTeil({ monat = null, bearbeiter, toast, drole = null, schreibRechte = null, darfAbzug = false, rechtText = "" }) {
  const an = bussgeldAbzugAn();
  const q = useQuery({ queryKey: [...Q, "uebersicht"], queryFn: () => fuhrparkAbzugRepository.uebersicht(), enabled: an });
  const mitMaterial = verlustLohnabzugAn(); const [busy, setBusy] = useState(false);
  const ansicht = useDateiAnsicht({ toast });
  if (!an) return null;
  const d = q.data || { offen: [], entscheidungen: [] };
  const neu = () => queryClient.invalidateQueries({ queryKey: Q });
  const recht = { rolle: drole || null, schreibRechte, bearbeiter: bearbeiter || null };
  const bestaetigen = async (v) => {
    const ja = await frage({ titel: tt("Vom Lohn abziehen?"), text: `${v.maName || v.maId} · ${euro(v.betrag)} · ${v.grund}`,
      details: <>{v.quelle === "material" ? tt("Der Betrag wird mit dem Lohn dieses Monats abgezogen; ist der Lohn schon freigegeben, im nächsten offenen Monat. Der Mitarbeiter und das Material werden informiert. Vorher braucht es die schriftliche Vereinbarung mit dem Mitarbeiter.")
        : tt("Der Betrag wird mit dem Lohn dieses Monats abgezogen; ist der Lohn schon freigegeben, im nächsten offenen Monat. Der Mitarbeiter und der Fuhrpark werden informiert.")}<FolgenLohnTor geste="auszahlung" drole={drole} daten={{ maId: v.maId, name: v.maName || "", betrag: v.betrag, monat: monat || v.monat || "" }} /></>,
      gefahr: true, okLabel: tt("Abziehen") });
    if (!ja) return;
    setBusy(true);
    try { const r = await abzugBestaetigenMitAusweg({ l: v, bestaetigen: ({ monat: folge = null } = {}) => fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: folge || monat || v.monat, ...recht }), fragen: ({ zu, folge }) => frage({ titel: `${tt("Abzug auf")} ${monatText(folge)} ${tt("buchen?")}`, text: `${v.maName || v.maId} · ${euro(v.betrag)} · ${v.grund}`, details: `${monatText(zu)} ${tt("ist abgeschlossen und bleibt unverändert. Der Betrag wird mit dem Lohn")} ${monatText(folge)} ${tt("abgezogen")}.`, gefahr: true, okLabel: `${tt("Auf")} ${monatText(folge)} ${tt("buchen")}` }) });   // M3 08.12 (audit Lohn n°4) : mois clos → « auf <Folgemonat> buchen? », plus de cul-de-sac
      if (!r) { setBusy(false); return; } toast && toast((r.geschlossenVon ? `${monatText(r.geschlossenVon)} ${tt("ist abgeschlossen — Abzug mit Lohn")} ${monatText(r.monat)} · ` : "") + "✓ " + tt("Abgezogen") + ` · ${euro(r.betrag)} · ${auditFix1208An() ? monatText(r.monat) : r.monat}` + glockeHinweis(r), r.geschlossenVon ? "warn" : undefined); await neu();
    } catch (e) { toast && toast(tt(e && e.message ? e.message : "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  const ablehnen = async (v) => {
    const r = await frage({ titel: tt("Abzug ablehnen?"), text: `${v.maName || v.maId} · ${euro(v.betrag)} · ${v.grund}`,
      ...(folgenVorGesteAn() ? { details: tt("Dann geht nichts vom Lohn ab. Der Betrag bleibt bei der Firma.") } : {}),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Ablehnen") });
    if (!r || !r.ok || !clean(r.text)) return;
    setBusy(true);
    try { const g = await fuhrparkAbzugRepository.ablehnen({ id: v.id, grund: clean(r.text), ...recht });
      toast && toast(tt("Abgelehnt — es wird nichts abgezogen") + glockeHinweis(g)); await neu();
    } catch (e) { toast && toast(tt(e && e.message ? e.message : "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  const entschiedenMonat = entschiedeneZeigen(d.entscheidungen, monat);   // M3 08.12 (audit Lohn n°33, lohn:audit_fix_1208) : voir fin de fichier
  return (
    <section className="sec" data-anker="lohn-abzuege-fuhrpark-decide">
      <div className="sec-h"><span className="sec-n">{secIkone("🚨")}</span>
        <span className="sec-t">{tt(mitMaterial ? "ABZÜGE AUS FUHRPARK UND MATERIAL" : "FUHRPARK-ABZÜGE")} ({d.offen.length})</span><span className="grow" /></div>
      <div className="sec-b">
        <div className="hint">{tt(mitMaterial ? "Bußgelder, Selbstbeteiligungen und verlorenes Material, vorgeschlagen vom Fuhrpark und vom Material. Erst deine Bestätigung zieht ab; lehnst du ab, wird nichts abgezogen." : "Bußgelder und Selbstbeteiligungen, die der Fuhrpark zum Abzug vorschlägt. Erst deine Bestätigung zieht ab; lehnst du ab, wird nichts abgezogen.")}</div>
        {!darfAbzug && rechtText && <div className="hint">{rechtText}</div>}
        {q.isLoading && <div className="skel-karte" aria-busy="true"><div className="skel skel-z lang" /><div className="skel skel-z mittel" /></div>}
        {!q.isLoading && (q.isError || d.materialUngelesen) && <div className="hint rot" role="alert" data-testid="lohn-abzuege-fuhrpark-lesefehler">{tt(q.isError ? "Fuhrpark-Abzüge nicht geladen — Seite neu laden." : "Vorschläge des Materials nicht gelesen — Seite neu laden.")}</div>}{/* M3 08.12 (audit Lohn n°13) : la lecture tombée se dit */}{!q.isLoading && !q.isError && !d.materialUngelesen && !d.offen.length && <div className="hint lohn-leer">{tt("Kein Abzug vorgeschlagen.")}</div>}
        {d.offen.map((v) => (
          <div key={v.id} className="kf-item orange" style={{ marginTop: "0.6rem" }} data-testid="fuhrpark-abzug-offen" data-id={v.id}>
            <div className="kf-item-h">
              <b className="kf-item-t">{tt(ABZUG_ARTEN[v.art] || "Abzug")} · {v.maName || v.maId}</b>
              <span className="grow" />
              {v.tatDatum && <span className="kf-chip grau">📅 {berlinDatum(v.tatDatum)}{v.tatUhrzeit ? " " + v.tatUhrzeit : ""}</span>}
              <span className="kf-chip blau">{euro(v.betrag)}</span>
              {v.dateiId && <button className="linkbtn no-print" onClick={() => ansicht.oeffnen(v.dateiId, tt("Beleg"))}>📎 {tt("Beleg")}</button>}
            </div>
            <div className="kf-item-g">{v.grund}{v.vorgeschlagenVon ? ` · ${tt("vorgeschlagen von")} ${v.vorgeschlagenVon}` : ""}</div>
            <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
              <button className="btn-prim fp-einst-btn" disabled={busy || !darfAbzug} title={busy ? tt("Wird gespeichert …") : !darfAbzug ? (rechtText || tt("Keine Berechtigung")) : ""} data-anker="lohn-fuhrpark-abzug-bestaetigen" onClick={() => bestaetigen(v)}>✓ {tt("Bestätigen")}</button>
              <button className="btn-ghost sm" disabled={busy || !darfAbzug} title={busy ? tt("Wird gespeichert …") : !darfAbzug ? (rechtText || tt("Keine Berechtigung")) : ""} data-anker="lohn-fuhrpark-abzug-ablehnen" onClick={() => ablehnen(v)}>✕ {tt("Ablehnen")}</button>
            </div>
          </div>
        ))}
        {entschiedenMonat.map((x) => (
          <div key={x.id} className={"kf-item " + (x.status === "bestaetigt" ? "blau" : "grau")} style={{ marginTop: "0.6rem" }} data-testid="fuhrpark-abzug-entschieden">
            <div className="kf-item-h"><b className="kf-item-t">{tt(ABZUG_ARTEN[x.art] || "Abzug")} · {x.maName || x.maId}</b><span className="grow" />
              <span className="kf-chip grau">{x.status === "bestaetigt" ? `✓ ${tt("abgezogen")} · ${auditFix1208An() ? monatText(x.monat) : x.monat}` : `✕ ${tt("abgelehnt")}`}</span>
              <span className="kf-chip blau">{euro(x.betrag)}</span></div>
            {x.abgelehntGrund && <div className="kf-item-g">{x.abgelehntGrund}</div>}
          </div>
        ))}
      </div>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </section>
  );
}

/** M3 08.12 (audit Lohn n°33) — l'onglet Abzüge ne reçoit pas de mois (LohnBereich) : « entschiedenMonat » listait alors TOUTES
 *  les décisions depuis T07, sans ordre. Sous `lohn:audit_fix_1208` : sans mois, celles des Lohn-Monate en cours et à venir,
 *  les plus récentes d'abord. AUS ou avec un mois : la liste d'avant. */
function entschiedeneZeigen(entscheidungen, monat) {
  const liste = (entscheidungen || []).filter((x) => !monat || String(x.monat || "").slice(0, 7) === String(monat).slice(0, 7));
  if (monat || !auditFix1208An()) return liste;
  const ab = heuteMonat();
  return liste.filter((x) => String(x.monat || "").slice(0, 7) >= ab)
    .sort((a, b) => String(b.entschiedenAm || "").localeCompare(String(a.entschiedenAm || "")));
}
