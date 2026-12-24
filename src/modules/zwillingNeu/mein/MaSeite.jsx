// ============================================================
//  ZWILLING NEU · Z1 — « MEIN DIGITALER ZWILLING » DU MITARBEITER (la feuille « Alles ansehen » et la ligne du menu ; clé zwilling:nach_planspiel_1223).
//  D'abord ce qui l'attend, LUI (une ligne par chose, cinq au plus ; la feuille dit le reste), puis ses prochaines Schichten. Ce qui informe seulement (le bureau, le non-lu, la vue d'hier) est fermé tout en bas.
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
/** Échap dans la petite feuille ne ferme qu'elle, pas la page derrière. */
const nurDasBlatt = (x) => { if (x.key === "Escape" && x.target.closest && x.target.closest(".zn-blatt")) x.stopPropagation(); };
/** Une ligne de Heute → une carte. « offen » n'apprend rien : le jour prend sa place, s'il est connu. Le détail (`sub`) se lit dans la feuille, pas sur la ligne. */
const FRIST = /(läuft (?:heute|morgen|in \d+ Tag(?:en)?|am \d\d\.\d\d\.(?:\d{4})?) ab|ist am \d\d\.\d\d\.(?:\d{4})? abgelaufen)/i, STUFE = new Set(["dringend", "bitte prüfen"]), TITEL = 44;
const karte = (z) => {
  const tag = /^(\d\d\.\d\d\.)(?:\d{4})?(?: · |$)/.exec(z.sub || ""), f = STUFE.has(z.due) ? FRIST.exec(z.sub || "") : null, frist = f && (f[1].charAt(0).toLowerCase() + f[1].slice(1)).replace(/(\d\d\.\d\d\.)\d{4}/, "$1");   // « bitte prüfen » ne dit pas quand : le délai, lui, se lit toujours
  const was = `${z.zahl ? `${z.zahl} ` : ""}${tt(z.verb)}`; return { ...(was.length > TITEL ? { kurz: `${was.slice(0, TITEL - 1).trimEnd()}…` } : {}), id: z.id, was, wo: null, wann: frist ? tt(frist) : z.due && z.due !== "offen" ? tt(z.due) : tag ? tag[1] : null, seit: isoTag(z.aeltester || z.seit) || null, folge: null, bis: null, warumDu: z.sub || "", nurBekannt: true, schwere: z.g === 0 ? "rot" : "orange", geste: z.knopf || (z.tuer ? "Jetzt erledigen" : "Auf „Heute“ ansehen"), ziel: z }; };

/**
 * @param stand      { zeilen, bereit, nichtGelesen } de Heute ; null = Heute n'a pas encore calculé ; `zuLange` : toujours rien après 20 s, l'ancienne vue s'ouvre d'elle-même
 * @param bereiche   les domaines de sa chaîne (zwillingMa/kette.js, sans mot de paie) ; `laedt` : des domaines se lisent encore ; `luecke` : l'un d'eux n'a pas répondu
 * @param schichten  ses prochaines Schichten (lib/woche.js) ; null = plan pas lu
 */
export default function MaSeite({ stand, zuLange = false, bereiche, laedt = false, luecke = false, schichten, onTun, onHeute, weiteres = null }) {
  const [auf, setAuf] = useState(false), [mehr, setMehr] = useState(false);
  const zeilen = L(stand && stand.zeilen).map(karte), nicht = L(stand && stand.nichtGelesen), bereit = !!(stand && stand.bereit);
  // ce qui est bloqué d'abord, puis ce qui attend depuis le plus longtemps
  const buero = L(bereiche).flatMap((b) => L(b.faeden)).filter((f) => !f.erledigt && f.am === "buero").sort((a, b) => Number(!!b.blockiert) - Number(!!a.blockiert) || String(a.seit || "9").localeCompare(String(b.seit || "9")));
  const seit = (f) => { const t = isoTag(f.seit); return t ? `${tt("seit")} ${tagWort(t)}` : ""; };
  const bueroStand = laedt ? tt("wird gelesen") : buero.length || tt(luecke ? "nicht alles gelesen" : "nichts");
  return (
    <Zn data-schirm="ma" data-anker="ma-zwilling-neu" onKeyDown={nurDasBlatt}>
      <ZnAbschnitt data-anker="zn.ma.jetzt" titel={<ZnTitel>{tt("Was jetzt bei dir liegt")}</ZnTitel>} neben={bereit && nicht.length && zeilen.length ? tt("nicht alles gelesen") : null}>
        {!bereit ? <><Hinweis role="status" data-anker={zuLange ? "zn.ma.nicht-gelesen" : "zn.ma.liest"}>{tt(zuLange ? "Deine Aufgaben: nicht gelesen. Unten steht die bisherige Ansicht." : "Deine Aufgaben werden gelesen …")}</Hinweis>{!stand || zuLange ? <ZnKnopf haupt data-geste="zn-ma-heute" onClick={onHeute}>{tt("„Heute“ öffnen")}</ZnKnopf> : null}</>
          : zeilen.length ? <ZnListe eintraege={zeilen} oeffnen={onTun} vorn={VORN} />
            : <Hinweis data-anker="zn.nichts">{tt(nicht.length ? "Nichts offen, soweit gelesen." : "Gerade liegt nichts bei dir.")}</Hinweis>}
      </ZnAbschnitt>
      <ZnAbschnitt data-anker="zn.ma.danach" titel={tt("Deine nächsten Schichten")}>
        {!schichten ? <Hinweis>{tt("Dein Plan ist noch nicht gelesen.")}</Hinweis> : schichten.length ? <ul className="zn-reihen">{schichten.slice(0, 3).map((s) => <li key={s.id} className="zn-reihe zn-kurz" data-schicht={s.id}><span><strong>{s.wann.replace(/(\d\d\.\d\d\.)\d{4}/, "$1")}</strong>{[s.wo, s.offen ? tt("noch nicht bestätigt") : ""].filter(Boolean).map((x) => ` · ${x}`).join("")}</span></li>)}</ul>
          : <Hinweis>{tt("Es ist keine Schicht geplant.")}</Hinweis>}
      </ZnAbschnitt>
      {/* Chef, 23.12., 19:40 : ce qui informe seulement est fermé, tout en bas ; sa ligne dit déjà le nombre, ou que rien ne court */}
      <div className="zn-unten">
        <details className="zn-mehr" data-anker="zn.ma.buero"><summary>{tt("Was das Büro für dich macht")}<small>{bueroStand}</small></summary><div>
          {buero.length ? <ul className="zn-reihen">{(auf ? buero : buero.slice(0, VORN)).map((f) => <Reihe key={f.id} data-faden={f.id} was={[tt(f.titel), f.detail].filter(Boolean).join(" · ")} unter={[tt(f.zustand), f.wer ? tt(f.wer) : "", seit(f)].filter(Boolean).join(" · ") + (f.grund ? `. ${tt(f.grund)}` : "")} />)}</ul>
            : laedt ? <Laedt /> : <Hinweis>{tt(luecke ? "Nichts in Arbeit, soweit gelesen." : "Gerade ist nichts in Arbeit.")}</Hinweis>}
          {!auf && buero.length > VORN ? <ZnKnopf data-geste="zn-ma-buero-alle" onClick={() => setAuf(true)}>{tt("Alle zeigen")}{laedt ? "" : ` (${buero.length})`}</ZnKnopf> : null}
        </div></details>
        {nicht.length ? <details className="zn-mehr" data-anker="zn.ma.ungelesen"><summary>{tt("Nicht gelesen")}<small>{nicht.length}</small></summary><div><ZnUngelesen nichtGelesen={nicht.map((w) => tt(w))} /></div></details> : null}
        {weiteres ? <details key={zuLange ? "auf" : "zu"} open={zuLange || undefined} className="zn-mehr" data-anker="zn.weiteres" onToggle={(e) => { if (e.currentTarget.open) setMehr(true); }}><summary>{tt("Alles, was über dich läuft")}</summary><div>{mehr || zuLange ? weiteres() : null}</div></details> : null}
      </div>
    </Zn>
  );
}
