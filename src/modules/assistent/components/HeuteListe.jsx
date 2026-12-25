// ============================================================
//  Z0 · 24.12.2026 — « HEUTE » DE JOSAN SUR LA LISTE COMMUNE (V5 §4.3 et §5 ; clé josan:zwilling_eins_1223).
//  Hier, cet onglet comptait lui-même, règle par règle, et disait « nicht gemessen » à trois métiers. Ici : la même liste, le même ordre et le même
//  nombre que « Mein digitaler Zwilling » et la Lage (useLageListe) ; chaque chose que Josan sait faire porte son geste (smart/profil/auftrag.js) :
//  il pose la carte dans la conversation, le « Ja » reste à la personne. Dessous, le mot du matin ou du soir de ce métier (ProfilTag).
//  Aucune écriture ici.
// ============================================================
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { bestandVon, standSatz } from "../../smart/lageStand.js"; import { einfachSatz, mitlesenStand } from "../../../components/zeilenWorte.js";
import { auftragFuer } from "../../smart/profil/auftrag.js"; import { tatVon } from "../../smart/josanTat.js";
import ProfilTag from "../../smart/profil/ProfilTag.jsx";
import { useRadarLage } from "../../smart/radarRepository.js";
import { lageFuer, lageQuellenAus } from "../../../lib/smart/lage.js";
import { lektionenFuerLage, baustellenDerWoche } from "../../erfahrung/lageQuellen.js";
import { wocheMitTag } from "../../../lib/smart/startTag.js";
import { LEHREN_QK } from "../../../lib/erfahrung/lehren.js";
import { satzAus } from "../../smart/lageListe.js";
import { bandMessung, useGesehen } from "../../smart/useBandMessung.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js";
import { leerSatz } from "../../../lib/planUngelesen.js";
import { Zn, ZnGruppen, ZnKnopf, ZnListe, ZnUngelesen, ZnZeit } from "../../zwillingNeu/kern/Karten.jsx";

const THEMEN = 4;
/** La mesure du §12 (bandMessung.js) : vue ici, ouverte ou confiée à Josan d'ici, puis réglée. Des comptes, sans nom ni profil. */
const ORT = "assistent", gezaehlt = (profil, e) => { try { bandMessung().geste(profil, ORT, satzAus(e), "geoeffnet"); } catch { /* la mesure n'empêche aucun geste */ } };
/** Josan sait le faire : son geste est le bouton de la ligne, « Öffnen » reste dans la feuille. La chose d'un autre métier : « Schick das an … » est déjà dans la feuille (JosanTat.jsx). */
// eslint-disable-next-line react-refresh/only-export-components
export function mitGeste(e, profil, onAuftrag, opt) {
  const t = tatVon(e, profil), a = onAuftrag && !(t && t.art === "relais") ? auftragFuer(profil, e, opt) : null;
  return a ? { ...e, geste: a.wort, entscheidet: undefined, tun: () => { gezaehlt(profil, e); onAuftrag(a); }, auch: e.entscheidet ? undefined : [{ ...e }] } : e;
}

/** « Bei dir liegen 40 Sachen. » groß, « 15 davon sind dringend … » klein darunter : derselbe Satz, ganz. */
const Kopf = ({ t }) => { const i = t.indexOf(". "); return i < 0 ? t : <>{t.slice(0, i + 1)} <small>{t.slice(i + 2)}</small></>; };

/** Le rendu seul : `liste` = ce que rend useLageListe. */
export function HeuteListeAnsicht({ liste, profil, oeffnen: hin, onAuftrag = null, schreibRechte = null, jetzt = undefined, children = null }) {
  const [alle, setAlle] = useState(false), [themen, setThemen] = useState(false);
  const l = liste && Array.isArray(liste.eintraege) ? liste : null, gelesen = !!(l && l.gelesen);
  const um = (x) => x.map((e) => mitGeste(e, profil, onAuftrag, { jetzt, schreibRechte })), karten = l ? l.karten || l.eintraege : [];
  const sicht = gelesen ? (alle ? karten : l.vorn) : [], ref = useGesehen(sicht.map((e) => satzAus(e)), (x) => bandMessung().gesehen(profil, ORT, x));
  // JUMEAU-1 24.12. : la phrase de la Lage et de « Start », mot pour mot (« Bei dir liegen 21 Sachen … ») ; rien à cette personne : « Dir selbst ist nichts zugeteilt. Du siehst 7 Sachen mit »
  const bestand = gelesen && l.eintraege.length ? bestandVon(l) : null, einfach = bestand && bestand.offen ? einfachSatz(bestand, mitlesenStand(karten, !l.laedt.length)) : "";
  const oeffnen = (ziel, e) => { if (e && e.id && e.was) gezaehlt(profil, e); return hin(ziel, e); };
  return (
    <Zn data-anker="assistent.heute.liste">
      <p className="zn-satz" data-anker="assistent.heute.stand" ref={ref}>{einfach ? <Kopf t={einfach} /> : <><b>{tt("Bei dir")}:</b> {standSatz(l)}</>}</p>
      {l && l.hinweis ? <p className="zn-hinweis">{tt(l.hinweis)}</p> : null}
      {!gelesen ? null : l.eintraege.length
        ? <ZnListe eintraege={um(sicht)} vorn={Infinity} gesamt={!alle && karten.length > l.vorn.length ? karten.length : 0} satzZahl={einfach ? bestand.offen : null} onAlle={() => setAlle(true)} oeffnen={oeffnen} />
        : <p className="zn-hinweis" data-leer="">{tt(l.nichtGelesen.length ? "Soweit gelesen, liegt nichts bei dir." : leerSatz("Bei dir liegt gerade nichts."))}</p>}
      {gelesen && l.gruppen && l.gruppen.length > 1 ? <div className="zn-abschnitt" data-anker="assistent.heute.themen"><h3>{tt("Nach Thema")}</h3>
        <ZnGruppen gruppen={themen ? l.gruppen : l.gruppen.slice(0, THEMEN)} eintraege={l.eintraege} oeffnen={oeffnen} />
        {!themen && l.gruppen.length > THEMEN ? <ZnKnopf onClick={() => setThemen(true)}>{tt("Alle Themen")} ({l.gruppen.length})</ZnKnopf> : null}</div> : null}
      {children}
      {gelesen ? <><ZnZeit stand={l.stand} /><ZnUngelesen nichtGelesen={l.nichtGelesen} laedt={l.laedt} /></> : null}
    </Zn>
  );
}

const ausCache = (qc, key) => { const s = qc.getQueryState(key); return !s ? undefined : s.status === "error" ? null : s.data; };
/** Le mot du matin ou du soir de ce métier ; ce que la coque a déjà lu (Ketten, Projekte, Lehren), sans une lecture de plus. */
function Tag({ profil, welt, auftraege, plan, jetzt, oeffnen, onAuftrag }) {
  const qc = useQueryClient(), radar = useRadarLage(profil), p = (typeof plan === "function" && plan()) || {};
  const woche = wocheMitTag(p.weeks, berlinTag(jetzt));
  const lage = lageFuer(profil, welt, { jetzt: jetzt.toISOString(), erlaubt: ansichtenVon(profil), quellen: { auftraege,
    ...lageQuellenAus({ ketten: ausCache(qc, ["ketten", "lage"]), projekte: ausCache(qc, ["projekte", "lage"]) }), lektionen: lektionenFuerLage(ausCache(qc, [...LEHREN_QK, "lage"]), { baustellen: baustellenDerWoche(woche) }) } });
  return lage.profilWelt ? <ProfilTag unterListe drole={profil} lage={lage} plan={plan} radar={radar} jetzt={jetzt} onGehZu={oeffnen} onAuftrag={onAuftrag} /> : null;
}

export default function HeuteListe({ liste, profil, welt = null, auftraege = null, plan = null, jetzt = null, oeffnen, onAuftrag = null, schreibRechte = null }) {
  const zeit = useMemo(() => (jetzt ? new Date(jetzt) : new Date()), [jetzt]);
  return (
    <HeuteListeAnsicht liste={liste} profil={profil} oeffnen={oeffnen} onAuftrag={onAuftrag} schreibRechte={schreibRechte} jetzt={zeit.getTime()}>
      {welt ? <Tag profil={profil} welt={welt} auftraege={auftraege} plan={plan} jetzt={zeit} oeffnen={oeffnen} onAuftrag={onAuftrag} /> : null}
    </HeuteListeAnsicht>
  );
}
