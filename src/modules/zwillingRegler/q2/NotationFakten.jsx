// Z1 · Q2 6.V4 (clé zwilling:q2_konzept_1213) — le bloc « Aus erfassten Fakten » de l'écran Notation : les points que
// le barème prévoit pour des faits que l'app a DÉJÀ enregistrés (notationFakten.js), proposés — jamais posés. Le geste
// « Vorschlagen » crée une proposition (notationRepository.faktVorschlagen) qui rejoint la liste « Notenpunkt
// vorgeschlagen » et s'y tranche (décision n°20). Classes de l'écran (sec, kf-*) : aucune règle CSS ajoutée.
import { oderLuecke } from "../../../lib/planUngelesen.js"; import { useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { schalterAn } from "../../../lib/schalterKarte.js"; const ohneIdAn = () => { try { return schalterAn("fix:namen_ohne_id_1219") === true; } catch { return false; } };   // E1 fix:namen_ohne_id_1219 : un nom manquant → « eine Person » (AUS : l'id, à l'octet)
import { queryClient } from "../../../data/queryClient.js";
import { heuteIso, berlinDatum } from "../../../lib/dates.js";
import { quelleLabel } from "../../notation/logic.js";
import { notationRepository } from "../../notation/repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { faktVorschlaege, NICHT_ERFASST } from "./notationFakten.js";

/** Les faits, lus une fois : la Personalakte planifiable (types + échéances) et les Anfragen Kraftstoff (le Leitstand,
 *  la lecture que le Cockpit et le nettoyage des cloches font déjà).
 *  Une source illisible = `null` (l'écran le dit), jamais une liste vide. */
async function faktenLesen() {
  const [v, g] = await Promise.all([
    verwaltungRepository.uebersicht().catch(() => null),
    kraftstoffRepository.leitstand().catch(() => null),
  ]);
  return { verwaltung: v && Array.isArray(v.maDokumente) ? v : null, anfragen: g && Array.isArray(g.anfragen) ? g.anfragen : null };
}

/** @param {{ notation:{ notenVorschlaege, bewertungEreignisse, regeln }, mitarbeiter:Array, darf:boolean, toast?:Function,
 *            fakten?:object|null }} p — `fakten` : injectable (banc, scène). */
export default function NotationFakten({ notation, mitarbeiter = [], darf = false, toast = null, fakten: faktenProp }) {
  const q = useQuery({ queryKey: ["q2", "notation-fakten"], queryFn: faktenLesen, enabled: faktenProp === undefined });
  const f = faktenProp !== undefined ? faktenProp : q.data;
  const [laeuft, setLaeuft] = useState(null);
  if (!f) return null;
  const v = f.verwaltung;
  const liste = faktVorschlaege({ maDokumente: v ? v.maDokumente : [], dokumentTypen: v ? v.dokumentTypen : [],
    anfragen: f.anfragen || [], heute: heuteIso(), regeln: notation.regeln,
    notenVorschlaege: notation.notenVorschlaege, ereignisse: notation.bewertungEreignisse,
    mitarbeiter: mitarbeiter.length ? mitarbeiter : null });
  const name = (id) => (mitarbeiter.find((m) => m.id === id) || {}).name || (ohneIdAn() ? tt("eine Person") : id);
  const vorschlagen = async (x) => {
    setLaeuft(x.key);
    try {
      await notationRepository.faktVorschlagen({ mitarbeiterId: x.mitarbeiterId, quelle: x.quelle, refTabelle: x.refTabelle, refId: x.refId, notiz: x.notiz, seit: x.seit });
      await queryClient.invalidateQueries({ queryKey: ["notation"] });
      await queryClient.invalidateQueries({ queryKey: ["q2", "notation-fakten"] });   // Z1 fusion (13.12, n°39) : la liste des faits relue tout de suite, pas au balayage des 15 s
      toast && toast("✓ " + tt("Vorschlag angelegt — bitte entscheiden"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setLaeuft(null);
  };
  return (
    <section className="sec" data-anker="notation.fakten">
      <div className="sec-h"><span className="sec-n">{secIkone("🧾")}</span>
        <span className="sec-t">{tt("Aus erfassten Fakten")} ({liste.length})</span>
        <span className="kf-chip grau st-kopf-chip">{tt("nur Vorschläge")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Punkte nach dem Bewertungsschema, aus dem, was die App schon erfasst hat. Nichts wird gebucht: ein Vorschlag wird erst nach Entscheidung mit Begründung zum Notenpunkt.")}</div>
        {liste.length ? (
          <div className="kf-liste ganz st-liste">
            {liste.map((x) => (
              <div key={x.key} className="kf-item-z st-schuld" data-fakt={x.quelle}>
                <span>👤 <b>{name(x.mitarbeiterId)}</b></span>
                <span className="kf-chip grau">{tt(quelleLabel(x.quelle))}</span>
                <span className="kf-chip rot">{x.delta}</span>
                <span className="fns">{x.notiz}{x.seit ? ` · ${tt("seit")} ${berlinDatum(x.seit)}` : ""}</span>
                {darf ? <span className="no-print st-schuld-akt" style={{ marginInlineStart: "auto" }}>
                  <button type="button" className="btn-ghost sm" disabled={laeuft === x.key} onClick={() => vorschlagen(x)}>{tt("Vorschlagen")}</button>
                </span> : null}
              </div>
            ))}
          </div>
        ) : <div className="fns">{tt(oderLuecke("Keine erfassten Fakten ohne Vorschlag."))}</div>}
        {!v ? <div className="fns" role="status">{tt("Personalakte nicht gelesen — abgelaufene Nachweise werden nicht gezeigt.")}</div> : null}
        {!f.anfragen ? <div className="fns" role="status">{tt("Kraftstoff-Anfragen nicht gelesen — fehlende Tankbelege werden nicht gezeigt.")}</div> : null}
        <div className="fns">{NICHT_ERFASST.map((qq) => tt(quelleLabel(qq))).join(", ")}: {tt("wird pro Person nicht erfasst — kein Vorschlag.")}</div>
      </div>
    </section>
  );
}
