// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — DANS LA FICHE ET L'INTÉRIEUR des deux nœuds : la chaîne d'UNE personne, telle qu'elle la voit sur son
//  téléphone, et sa seule prochaine action. D'abord la sienne (la personne connectée, si elle a une Personalakte dans le Wochenplan) ;
//  une autre personne seulement avec le droit aux noms du Wochenplan (comme aujourd'hui). Lecture seule : rien n'est confirmé d'ici.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { stand, setzen, abonnieren } from "./stand.js";
import { schluessel, personenVon, einsaetzeAus, istDiese, wegMitarbeiter, wegSakra } from "./eingabe.js";
import { allesLesen, darfPersonen } from "./lesen.js";
import { WegKarte } from "./Weg.jsx";
import { WEG_CSS } from "./stil.js";
import { wegZeigen } from "./karte.js";

/** Referme l'intérieur (ou, au téléphone, la fiche qui couvre la carte), puis montre le chemin sur la carte. */
function inDerStadt(w) {
  const schmal = window.matchMedia && window.matchMedia("(max-width: 47.5rem)").matches, z = document.querySelector(".ps1215 .pli button") || (schmal ? document.querySelector(".ps1215 .pl-seite [data-zu]") : null);
  setzen({ rolle: w.rolle }); if (z) z.click(); setTimeout(() => wegZeigen(w), z ? 120 : 0);
}

export function VorOrt({ rolle = "mitarbeiter", ich = null, jetzt = null, lesen = allesLesen }) {
  const s = useSyncExternalStore(abonnieren, stand, stand), [suche, setSuche] = useState("");
  const z = useMemo(() => jetzt || new Date(), [jetzt, s.q]);   // eslint-disable-line react-hooks/exhaustive-deps
  const eins = useMemo(() => (s.k && s.q ? einsaetzeAus(s.q.weeks, s.k) : null), [s.k, s.q]);
  const alle = useMemo(() => personenVon(eins, rolle), [eins, rolle]);
  const selbst = ich && ich.maId ? alle.find((p) => istDiese(p, ich)) || null : null, namen = darfPersonen(s.profil);
  const person = s.person && alle.find((p) => schluessel(p) === schluessel(s.person)) || (!s.person ? selbst : null);
  const mussLesen = !!(person && s.k && s.q && !s.voll && !s.laedt);
  useEffect(() => { if (!mussLesen) return; setzen({ laedt: true }); lesen({ profil: s.profil, k: s.k, schon: s.q, basis: s.q.weeks }).then((q) => setzen({ q, voll: true, laedt: false }), () => setzen({ voll: true, laedt: false })); }, [mussLesen]);   // eslint-disable-line react-hooks/exhaustive-deps
  const weg = person && s.voll ? (rolle === "sakra" ? wegSakra : wegMitarbeiter)({ person, q: s.q, k: s.k, jetzt: z, alle: eins }) : null;
  const waehlen = (p) => setzen({ person: p, rolle });
  if (!s.k || !s.q) return <section className="vt-weg" data-vt-vorort={rolle}><style>{WEG_CSS}</style><p>Der Weg wird gelesen …</p></section>;
  if (!eins) return <section className="vt-weg" data-vt-vorort={rolle}><style>{WEG_CSS}</style><p>Der Weg: Wochenplan nicht gelesen.</p></section>;
  const t = suche.trim().toLowerCase(), treffer = t ? alle.filter((p) => String(p.name || "").toLowerCase().includes(t)) : alle;
  return (
    <section className="vt-weg" data-vt-vorort={rolle}>
      <style>{WEG_CSS}</style>
      {person && !weg ? <p>Der Weg wird gelesen …</p> : null}
      {weg ? <WegKarte weg={weg} kopf={selbst && schluessel(selbst) === schluessel(person) ? "Du" : person.name} ueber={selbst && schluessel(selbst) === schluessel(person) ? "Als Nächstes" : "Als Nächstes für diese Person"} ruhe={selbst && schluessel(selbst) === schluessel(person) ? undefined : "Nichts offen, soweit das Büro es sieht"}>
        <div className="vt-reihe"><button type="button" className="vt-knopf" data-vt-geste="in-der-stadt" onClick={() => inDerStadt(weg)}>In der Stadt zeigen</button>
          {s.person ? <button type="button" className="vt-knopf" data-vt-geste="person-zu" onClick={() => waehlen(null)}>Andere Person</button> : null}</div>
      </WegKarte> : null}
      {namen && (!person || !s.person) ? (
        <div className="vt-karte" style={{ marginTop: weg ? ".625rem" : 0 }}>
          <h3>{rolle === "sakra" ? "Wessen Weg als Sakra?" : "Wessen Weg zur Schicht?"}</h3>
          <p className="vt-unter">So, wie die Person ihn auf dem Telefon sieht. Nur ansehen.</p>
          {alle.length > 8 ? <input className="vt-suche" type="search" placeholder="Name suchen" aria-label="Name suchen" value={suche} onChange={(e) => setSuche(e.target.value)} /> : null}
          {treffer.length ? <div className="vt-reihe vt-namen">{treffer.map((p) => <button key={schluessel(p)} type="button" className="vt-knopf" data-vt-geste="person" onClick={() => waehlen(p)}>{p.name}</button>)}</div>
            : <p>{alle.length ? "Kein Name gefunden." : rolle === "sakra" ? "Kein Sakra im geladenen Wochenplan." : "Niemand im geladenen Wochenplan."}</p>}
        </div>) : null}
      {!namen && !person ? <p>Im geladenen Wochenplan steht keine Schicht für dich.</p> : null}
    </section>);
}
export default VorOrt;
