// ============================================================
//  WORTLAUT 455, LOT D · 08.10.2026 : LE REGARD « ZU KLÄREN ».
//  (Concept Datencenter §7 « vorschlagBestaetigen, vorschlagVerwerfen » ;
//  §10 « Proposer un rattachement sans l'inventer », « Montrer l'impact
//  avant l'échéance », « Détecter les conflits ».)
//
//  CE QUI MANQUAIT. Le moteur des propositions (`vorschlagLauf.js`) posait
//  ses Zeiger non confirmés et faisait sonner la cloche ; les deux portes
//  pour y répondre existaient (`registerRepository.vorschlagBestaetigen`,
//  `vorschlagVerwerfen`) ; AUCUN écran ne les appelait. La question était
//  posée et personne ne pouvait y répondre.
//
//  LES GESTES PASSENT PAR LES PORTES DE LA MAISON. Elles jugent le droit
//  (`torWache("dateien")`, le refus est tracé), exigent le motif pour
//  écarter (refus `ohne_grund`), tracent au Verlauf après l'écriture et
//  retirent la cloche. Cet écran ne fait que dire ce qu'elles répondent :
//  un refus se lit avec son motif, jamais un clic muet.
// ============================================================
import { useState } from "react"; import { leerSatz, oderLuecke, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { deckungFehltText, quellenNamen } from "../quellenNamen.js"; import { tt } from "../../../i18n.js"; import { schalterAn as schalterAnKarte } from "../../../lib/schalterKarte.js";   // n°606 d3-22
import { frage } from "../../../lib/frage.js";
import { registerRepository } from "../registerRepository.js";
import { vorschlaegeSuchen } from "../vorschlagLauf.js"; import { vorschlagLaufMeldung } from "../meldungen.js";
import { ZIEL_ART_LABEL, ZEIGER_ROLLE_LABEL, zielWort } from "../blicke.js";
import { DECKUNG_SATZ } from "../../../lib/dokument/deckung.js";
import { planFuerVorschlag, planFuerFehlendeDeckung } from "../../../lib/dokument/aktionsplan.js";
import { planSchrittAusfuehren } from "../planSchritt.js";
import DatencenterPlan from "./DatencenterPlan.jsx";
import { schalterAn } from "../../../data/backendFlag.js";
import { PLAN_ERLEDIGT_SCHALTER, planErledigtAnfang, planErledigtMerken } from "../planErledigt.js";   // B5 (14.11) : une etape faite reste faite, sous datencenter:plan_erledigt_bleibt
import DatencenterAuffaelligkeiten from "./DatencenterAuffaelligkeiten.jsx";
import DatencenterZuordnen from "./DatencenterZuordnen.jsx";
import { berlinTag } from "../../../lib/dates.js";   function zeigerZeileAn() { try { return schalterAnKarte("datencenter:zeiger_zeile_1123") === true; } catch { return false; } }   // clé datencenter:zeiger_zeile_1123 : AN = la ligne porte data-zeiger ; AUS = le rendu d'avant

const tagLabel = (iso) => {
  const s = String(iso || "");
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(2, 4)}` : "";
};

/** La réponse d'une porte, dite : un refus nommé, une erreur levée par la
 *  garde du droit, ou le succès. */
async function porte(aufruf, { toast, ok }) {
  try {
    const r = await aufruf();
    if (r && r.refus) { toast && toast(tt(r.refus.text || "Speichern fehlgeschlagen"), "warn"); return false; }
    toast && toast(tt(ok), "ok");
    return true;
  } catch (e) {
    toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "warn");
    return false;
  }
}

// R3.3 — `darfSchreiben` : die Porte des Registers (Wache « dateien ») lehnt
// Rollen ohne dieses Recht ab ; ihre Knöpfe erscheinen dann nicht (QM liest).
export default function DatencenterSituationen({ situationen, zielName, akteur, weeks, toast, onFiche, registerFehler, darfSchreiben = true, drole = "", neuBerechnen = null, auffaelligkeiten = null, kandidaten = [], dokName = null }) {
  const [laeuft, setLaeuft] = useState(null);
  // K3/fn-datencenter : le plan OUVERT (un instantané : il survit à la ligne qui
  // disparaît quand sa première étape est faite) et les étapes déjà confirmées.
  const [plan, setPlan] = useState(null);
  const [planErledigt, setPlanErledigt] = useState([]);
  const b5An = schalterAn(PLAN_ERLEDIGT_SCHALTER);   // B5 : AUS, l'ecran repart de zero comme aujourd'hui
  const [zuordnen, setZuordnen] = useState(null);   // { wurzel, name } : « Ziel zuordnen » ouvert
  const s = situationen || { vorschlaege: null, deckung: null, ohneZeiger: [], fehlendeQuellen: null, anzahl: 0 };
  const zielText = (z) => `${tt(ZIEL_ART_LABEL[z.art] || z.art)} · ${zielWort(z, zielName)}`;   // 11.11 rev (086 P086-2) : même mot que la fiche

  const bestaetigen = async (v) => {
    setLaeuft(v.zeiger.id);
    await porte(() => registerRepository.vorschlagBestaetigen(v.zeiger.id, { von: akteur }),
      { toast, ok: "Zuordnung bestätigt — sie zählt jetzt als Nachweis." });
    setLaeuft(null);
  };
  const verwerfen = async (v) => {
    const a = await frage({
      titel: tt("Vorschlag verwerfen — Grund ist Pflicht"),
      text: v.eintrag ? v.eintrag.name : v.zeiger.wurzel,
      details: tt("Der Vorschlag wird geschlossen, nicht gelöscht: er bleibt mit deinem Namen und diesem Grund im Verlauf und kommt nicht wieder."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Vorschlag verwerfen"),
    });
    if (!a || !a.ok) return;
    setLaeuft(v.zeiger.id);
    await porte(() => registerRepository.vorschlagVerwerfen(v.zeiger.id, { von: akteur, grund: (a.text || "").trim() }),
      { toast, ok: "Vorschlag verworfen — im Verlauf dokumentiert." });
    setLaeuft(null);
  };
  const planOeffnen = (p) => { setPlan(p); setPlanErledigt(planErledigtAnfang(p && p.id, b5An)); };   // B5 : on repart de ce qui est deja fait
  const planSchritt = async (schritt) => {
    setLaeuft("plan");
    const r = await planSchrittAusfuehren({ plan, schritt, von: akteur, drole, neuBerechnen });
    if (r.ausgefuehrt) { setPlanErledigt((l) => [...l, schritt.id]); if (b5An) planErledigtMerken(plan && plan.id, schritt.id); }   // B5 : la marque survit a la fermeture (repere d'ecran, pas une preuve : la preuve est au Verlauf)
    if (r.text) toast && toast(r.text, r.ton);
    setLaeuft(null);
  };
  const suchen = async () => {
    setLaeuft("suche");
    try {
      const r = await vorschlaegeSuchen({ weeks: weeks || [], von: akteur });
      const m = vorschlagLaufMeldung(r);
      toast && toast(m.text, m.ton);
    } catch (e) {
      toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "warn");
    }
    setLaeuft(null);
  };

  return (
    <div className="dc-blick" data-anker="datencenter.situationen">
      {/* Ce que la lecture n'a pas pu lire se dit d'abord : une file vide sur
          une source illisible n'est pas une file vide. */}
      {(s.fehlendeQuellen === null || (s.fehlendeQuellen && s.fehlendeQuellen.length > 0) || registerFehler) &&
        <div className="hint dc-quellen" data-anker="datencenter.situationen.quellen">
          {registerFehler
            ? tt("Dokumentregister nicht lesbar — die Vorschläge sind nicht gemessen.")
            : s.fehlendeQuellen === null
              ? tt("Nicht gemessen: die Quellen des Datencenters sind noch nicht gelesen.")
              : `${tt("Nicht gelesene Quellen")}: ${quellenNamen(s.fehlendeQuellen)}`}
        </div>}

      {darfSchreiben && zuordnen &&
        <DatencenterZuordnen stueck={zuordnen} kandidaten={kandidaten} akteur={akteur} drole={drole}
          neuBerechnen={neuBerechnen} toast={toast} onSchliessen={() => setZuordnen(null)} />}

      {darfSchreiben && plan &&
        <DatencenterPlan plan={plan} erledigt={planErledigt} laeuft={laeuft === "plan"}
          onSchritt={planSchritt} onSchliessen={() => setPlan(null)} />}

      {/* ① LA FILE « ZU BESTÄTIGEN » */}
      <section className="dc-teil">
        <div className="dc-teil-h">
          <b>{tt("Zuordnungen zu bestätigen")}</b>
          <span className="dc-zahl">{s.vorschlaege ? s.vorschlaege.length : "—"}</span>
          <span className="grow" />
          {darfSchreiben && <button className="btn-ghost sm dc-tap" data-anker="datencenter.vorschlaege.suchen"
            disabled={laeuft === "suche"} onClick={suchen}
            title={tt("Sucht für Dokumente im Register ohne Zuordnung einen Vorschlag — mit seinen Indizien, nie erfunden.")}>
            {laeuft === "suche" ? tt("Wird gesucht …") : "✦ " + tt("Vorschläge suchen")}</button>}
        </div>
        {s.vorschlaege === null
          ? <div className="empty vw-leer">{tt("Nicht gemessen: das Dokumentregister ist noch nicht gelesen.")}</div>
          : !s.vorschlaege.length
            ? <div className="empty vw-leer">{tt(leerSatz("Noch keine Zuordnung zu bestätigen."))}</div>
            : <ul className="dc-liste" data-anker="datencenter.vorschlaege">
              {s.vorschlaege.map((v) => (
                <li key={v.zeiger.id} className="dc-zeile" data-anker="datencenter.vorschlag" data-zeiger={zeigerZeileAn() ? v.zeiger.id : undefined}>
                  <div className="dc-zeile-kopf">
                    <b className="dc-name">{v.eintrag ? v.eintrag.name : v.zeiger.wurzel}</b>
                    <span className="wchip">{tt("Vorschlag")}</span>
                  </div>
                  <div className="fns">→ {zielText(v.zeiger.ziel)} · {tt(ZEIGER_ROLLE_LABEL[v.zeiger.rolle] || v.zeiger.rolle || "")}</div>
                  {Array.isArray(v.zeiger.indizien) && v.zeiger.indizien.length > 0 &&
                    <ul className="dc-indizien">
                      {v.zeiger.indizien.map((i, n) => <li key={n} className="fns">◦ {tt(i.text || i.art)}</li>)}
                    </ul>}
                  <div className="dc-akt">
                    {darfSchreiben && <>
                    <button className="btn-prim sm dc-tap" data-anker="datencenter.vorschlag.bestaetigen"
                      disabled={laeuft === v.zeiger.id} onClick={() => bestaetigen(v)}>✓ {tt("Bestätigen")}</button>
                    <button className="btn-ghost sm dc-tap" data-anker="datencenter.vorschlag.verwerfen"
                      disabled={laeuft === v.zeiger.id} onClick={() => verwerfen(v)}>✕ {tt("Verwerfen")}</button>
                    <button className="btn-ghost sm dc-tap" data-anker="datencenter.vorschlag.plan"
                      onClick={() => planOeffnen(planFuerVorschlag(v.zeiger))}>{tt("Plan ansehen")}</button>
                    </>}
                    {v.eintrag &&
                      <button className="linkbtn dc-tap" onClick={() => onFiche(v.eintrag)}>ⓘ {tt("Details")}</button>}
                  </div>
                </li>
              ))}
            </ul>}
      </section>

      {/* ② LES EXIGENCES OUVERTES AVANT UN EINSATZ (§8, §10 « l'impact ») */}
      <section className="dc-teil" data-anker="datencenter.situationen.deckung">
        <div className="dc-teil-h">
          <b>{tt("Pflicht nicht gedeckt vor dem Einsatz")}</b>
          <span className="dc-zahl">{s.deckung ? zahlOderStrich(s.deckung.length) : "—"}</span>
        </div>
        {s.deckung === null
          ? <div className="empty vw-leer">{deckungFehltText(s.deckungFehlt) || tt("Nicht gemessen: Plan, Personal oder Verwaltung sind nicht gelesen.")}</div>
          : !s.deckung.length
            ? <div className="empty vw-leer">{tt(leerSatz("Für die geplanten Einsätze ist keine Pflicht offen."))}</div>
            : <ul className="dc-liste">
              {s.deckung.map((f) => (
                <li key={f.id} className="dc-zeile">
                  <div className="dc-zeile-kopf">
                    <b className="dc-name">{f.person}</b>
                    <span className={"wchip" + (f.blockierend ? " red" : "")}>{f.bezeichnung}</span>
                  </div>
                  <div className="fns">{tt(DECKUNG_SATZ[f.ergebnis] || f.ergebnis)}</div>
                  <div className="fns">
                    {tt("Erster Einsatz")}: {tagLabel(f.ersteSchicht && f.ersteSchicht.tag)}
                    {f.ersteSchicht && f.ersteSchicht.baustelle ? " · " + f.ersteSchicht.baustelle : ""}
                    {" · "}{tt("Einsätze")}: {f.schichten.length}</div>
                  {darfSchreiben && <div className="dc-akt">
                    <button className="btn-ghost sm dc-tap" data-anker="datencenter.deckung.plan"
                      onClick={() => planOeffnen(planFuerFehlendeDeckung(f))}>{tt("Plan ansehen")}</button>
                  </div>}
                </li>
              ))}
            </ul>}
      </section>

      {/* ③ LES PIÈCES DU REGISTRE QUE RIEN NE VISE (§10, la veille) */}
      <section className="dc-teil" data-anker="datencenter.situationen.ohne-zeiger">
        <div className="dc-teil-h">
          <b>{tt("Im Register, ohne Zuordnung")}</b>
          <span className="dc-zahl">{zahlOderStrich(s.ohneZeiger.length)}</span>
        </div>
        {!s.ohneZeiger.length
          ? <div className="empty vw-leer">{tt(oderLuecke("Jedes Dokument im Register ist einem Objekt zugeordnet."))}</div>
          : <ul className="dc-liste">
            {s.ohneZeiger.map((e) => (
              <li key={e.wurzel} className="dc-zeile">
                <div className="dc-zeile-kopf">
                  <b className="dc-name">{e.name}</b>
                  <button className="linkbtn dc-tap" onClick={() => onFiche(e)}>ⓘ {tt("Details")}</button>
                  {darfSchreiben && <button className="linkbtn dc-tap" data-anker="datencenter.ohne-zeiger.ziel-zuordnen"
                    onClick={() => setZuordnen({ wurzel: e.wurzel, name: e.name })}>＋ {tt("Ziel zuordnen")}</button>}
                </div>
              </li>
            ))}
          </ul>}
      </section>
      {/* ④ LA VEILLE : ses Auffälligkeiten, leur plan, leur report */}
      <DatencenterAuffaelligkeiten auffaelligkeiten={auffaelligkeiten} vorschlaege={s.vorschlaege || []}
        darfSchreiben={darfSchreiben} onPlan={planOeffnen} toast={toast}
        onZuordnen={(w) => setZuordnen({ wurzel: w, name: (dokName && dokName(w)) || w })} heute={berlinTag(new Date())} />
    </div>
  );
}
