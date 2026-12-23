// ============================================================
//  ZWILLING NEU · Z1 — « MEIN DIGITALER ZWILLING » DU MITARBEITER (la feuille « Alles ansehen » et la ligne du menu ; clé zwilling:nach_planspiel_1223).
//  D'abord ce qui l'attend, LUI (cinq au plus), puis ce que le bureau est en train de faire pour lui, puis ses prochaines Schichten.
//  La liste est CELLE de Heute (zwillingMa/beiDir1222.js) : un seul calcul, un seul nombre. Rien n'est lu ni écrit ici ; aucun collègue, aucun montant.
//  Une source qui n'a pas répondu : « soweit gelesen », jamais « nichts ». `weiteres` : la vue d'hier, un clic plus loin.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn, ZnTitel, ZnAbschnitt, ZnKnopf, ZnListe, ZnUngelesen } from "../kern/Karten.jsx";
import { isoTag, tagWort } from "../kern/zeit.js";
import { Hinweis, Laedt, Reihe } from "./Reihe.jsx";
import "./mein.css";

const L = (x) => (Array.isArray(x) ? x : []), VORN = 5;
/** Une ligne de Heute → une carte. « offen » n'apprend rien : il ne s'écrit pas. */
const karte = (z) => ({ id: z.id, was: `${z.zahl ? `${z.zahl} ` : ""}${tt(z.verb)}`, wo: z.sub || null, wann: z.due && z.due !== "offen" ? tt(z.due) : null, seit: isoTag(z.seit) || null, folge: null, bis: null, warumDu: "", nurBekannt: true, schwere: z.g === 0 ? "rot" : "orange", geste: z.knopf || (z.tuer ? "Jetzt erledigen" : "Auf „Heute“ ansehen"), ziel: z });

/**
 * @param stand      { zeilen, bereit, nichtGelesen } de Heute ; null = Heute n'a pas encore calculé ; `zuLange` : toujours rien après 20 s, l'ancienne vue s'ouvre d'elle-même
 * @param bereiche   les domaines de sa chaîne (zwillingMa/kette.js, sans mot de paie) ; `laedt` : des domaines se lisent encore ; `luecke` : l'un d'eux n'a pas répondu
 * @param schichten  ses prochaines Schichten (lib/woche.js) ; null = plan pas lu
 */
export default function MaSeite({ stand, zuLange = false, bereiche, laedt = false, luecke = false, schichten, onTun, onHeute, weiteres = null }) {
  const [alle, setAlle] = useState(false), [auf, setAuf] = useState(false), [mehr, setMehr] = useState(false);
  const zeilen = L(stand && stand.zeilen).map(karte), nicht = L(stand && stand.nichtGelesen), bereit = !!(stand && stand.bereit);
  // ce qui est bloqué d'abord, puis ce qui attend depuis le plus longtemps
  const buero = L(bereiche).flatMap((b) => L(b.faeden)).filter((f) => !f.erledigt && f.am === "buero").sort((a, b) => Number(!!b.blockiert) - Number(!!a.blockiert) || String(a.seit || "9").localeCompare(String(b.seit || "9")));
  const seit = (f) => { const t = isoTag(f.seit); return t ? `${tt("seit")} ${tagWort(t)}` : ""; };
  return (
    <Zn data-schirm="ma" data-anker="ma-zwilling-neu">
      <ZnAbschnitt data-anker="zn.ma.jetzt" titel={<ZnTitel>{tt("Was jetzt bei dir liegt")}</ZnTitel>} neben={bereit && zeilen.length > VORN && !alle ? `${VORN} ${tt("von")} ${zeilen.length}` : null}>
        {!bereit ? <><Hinweis role="status" data-anker={zuLange ? "zn.ma.nicht-gelesen" : "zn.ma.liest"}>{tt(zuLange ? "Deine Aufgaben: nicht gelesen. Unten steht die bisherige Ansicht." : "Deine Aufgaben werden gelesen …")}</Hinweis>{!stand || zuLange ? <ZnKnopf haupt data-geste="zn-ma-heute" onClick={onHeute}>{tt("„Heute“ öffnen")}</ZnKnopf> : null}</>
          : zeilen.length ? <ZnListe eintraege={alle ? zeilen : zeilen.slice(0, VORN)} oeffnen={onTun} />
            : <Hinweis data-anker="zn.nichts">{tt(nicht.length ? "Nichts offen, soweit gelesen." : "Gerade liegt nichts bei dir.")}</Hinweis>}
        {bereit && !alle && zeilen.length > VORN ? <ZnKnopf data-geste="zn-alle" onClick={() => setAlle(true)}>{tt("Alle ansehen")} ({zeilen.length})</ZnKnopf> : null}
        <ZnUngelesen nichtGelesen={nicht.map((w) => tt(w))} />
      </ZnAbschnitt>
      <ZnAbschnitt data-anker="zn.ma.buero" titel={tt("Was das Büro für dich macht")}>
        {buero.length ? <ul className="zn-reihen">{(auf ? buero : buero.slice(0, VORN)).map((f) => <Reihe key={f.id} data-faden={f.id} was={[tt(f.titel), f.detail].filter(Boolean).join(" · ")} unter={[tt(f.zustand), f.wer ? tt(f.wer) : "", seit(f)].filter(Boolean).join(" · ") + (f.grund ? `. ${tt(f.grund)}` : "")} />)}</ul>
          : laedt ? <Laedt /> : <Hinweis>{tt(luecke ? "Nichts in Arbeit, soweit gelesen." : "Gerade ist nichts in Arbeit.")}</Hinweis>}
        {!auf && buero.length > VORN ? <ZnKnopf data-geste="zn-ma-buero-alle" onClick={() => setAuf(true)}>{tt("Alle ansehen")} ({buero.length})</ZnKnopf> : null}
      </ZnAbschnitt>
      <ZnAbschnitt data-anker="zn.ma.danach" titel={tt("Deine nächsten Schichten")}>
        {!schichten ? <Hinweis>{tt("Dein Plan ist noch nicht gelesen.")}</Hinweis> : schichten.length ? <ul className="zn-reihen">{schichten.slice(0, 3).map((s) => <Reihe key={s.id} data-schicht={s.id} was={s.wann} unter={[s.wo, s.offen ? tt("noch nicht bestätigt") : ""].filter(Boolean).join(" · ")} />)}</ul>
          : <Hinweis>{tt("Es ist keine Schicht geplant.")}</Hinweis>}
      </ZnAbschnitt>
      {weiteres ? <details key={zuLange ? "auf" : "zu"} open={zuLange || undefined} className="zn-mehr" data-anker="zn.weiteres" onToggle={(e) => { if (e.currentTarget.open) setMehr(true); }}><summary>{tt("Alles, was über dich läuft")}</summary><div>{mehr || zuLange ? weiteres() : null}</div></details> : null}
    </Zn>
  );
}
