// ============================================================
//  HF-TEXTE (15.12.2026) — clé hotfix:texte_1214 : les BOUTONS des tuiles chiffrées (consigne de la propriétaire :
//  « les tuiles doivent être CLIQUABLES »), sans dépendance lourde : le kit commun (Teile.jsx) l'importe aussi.
//  Une tuile = un vrai <button> (focus visible, « … › » discret, title qui dit où il mène) ; sans cible : désactivé, et il
//  dit pourquoi. Les cibles viennent d'un chemin qui EXISTE (onGehZu, ou une section de la même page). AUS : rien n'est
//  appelé. Jetons de la maison seulement ; ni px (sauf 1px). Logique du Leitstand : kachelHf1214.jsx.
// ============================================================
import { tt } from "../../../i18n.js";

const H = "html[data-hf-texte-1214]";
export const KACHEL_CSS = `
${H} .zpl-zahl:has(>.zpl-zahl-knopf){padding:0}
${H} .zpl-zahl-knopf{display:flex;flex-direction:column;align-items:stretch;gap:0.25rem;box-sizing:border-box;width:100%;height:100%;min-height:var(--tap,2.75rem);margin:0;padding:var(--tbd-s4,1rem);border:0;border-radius:inherit;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}
${H} .zpl-zahl-knopf:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-gold,var(--tinte)) 8%,transparent)}
${H} .zpl-zahl-knopf:focus-visible{outline:0.125rem solid var(--tbd-ring,var(--fokus));outline-offset:0.125rem}
${H} .zpl-zahl-knopf:disabled{cursor:default}
${H} .zpl-zahl-knopf>span{font-size:var(--tbd-t-xs,var(--fs-xs,0.75rem));font-weight:650;color:var(--tbd-muted,var(--tx-muted))}
${H} .zpl-zahl-knopf>b[data-wort]{font-size:var(--tbd-t-xl,var(--fs-2xl,1.5rem));hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word}
${H} .zpl-zahl-knopf>b{font-size:var(--tbd-t-xxl,var(--fs-3xl,2rem));font-weight:750;letter-spacing:-.02em;line-height:1.1;color:var(--tbd-ink,var(--tinte));overflow-wrap:anywhere}
${H} .zpl-zahl-knopf>small{font-size:var(--tbd-t-xs,var(--fs-xs,0.75rem));line-height:1.4;color:var(--tbd-body,var(--tinte))}
${H} .zpl-zahl-knopf>i{margin-top:auto;font-style:normal;font-size:var(--tbd-t-xs,var(--fs-xs,0.75rem));font-weight:650;color:var(--tbd-muted,var(--tx-muted))}
${H} .zpl-zahl-knopf:disabled>i{font-weight:500}
${H} .zpl-zahl[data-ton=gefahr]>.zpl-zahl-knopf>:is(b,span){color:var(--tbd-gefahr)}
${H} .zpl-zahl[data-ton=ok]>.zpl-zahl-knopf>b{color:var(--tbd-ok)}
${H} .zpl-zahl[data-ton=nacht]>.zpl-zahl-knopf>span{color:color-mix(in oklab,var(--tbd-nacht-text) 70%,transparent)}
${H} .zpl-zahl[data-ton=nacht]>.zpl-zahl-knopf>:is(b,small,i){color:var(--tbd-nacht-text)}
${H} li:has(>.hf-zeile-knopf){position:relative;padding-bottom:calc(var(--tbd-s2,0.5rem) + 1.25rem)}
${H} .hf-zeile-knopf{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:flex-end;box-sizing:border-box;min-height:var(--tap,2.75rem);margin:0;padding:0 var(--tbd-s3,0.75rem) var(--tbd-s2,0.5rem);border:0;border-radius:inherit;background:transparent;color:var(--tbd-muted,var(--tx-muted));font:inherit;font-size:var(--tbd-t-xs,var(--fs-xs,0.75rem));font-weight:650;cursor:pointer}
${H} .hf-zeile-knopf:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-gold,var(--tinte)) 8%,transparent)}
${H} .hf-zeile-knopf:focus-visible{outline:0.125rem solid var(--tbd-ring,var(--fokus));outline-offset:0.125rem}
${H} .hf-zeile-knopf:disabled{cursor:default;font-weight:500}
${H} .hf-zeile-knopf>i{font-style:normal;font-size:var(--tbd-t-xs,var(--fs-xs,0.75rem));font-weight:650;line-height:1.2;color:var(--tbd-muted,var(--tx-muted))}
${H} .hf-cockpit-zahl{display:flex;flex-direction:column;align-items:flex-start;gap:0.125rem;box-sizing:border-box;width:100%;min-height:var(--tap,2.75rem);margin:0;border:1px solid var(--linie);border-radius:0.75rem;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}
${H} .hf-cockpit-zahl:hover:not(:disabled){background:color-mix(in oklab,var(--tinte) 5%,transparent)}
${H} .hf-cockpit-zahl:focus-visible{outline:0.125rem solid var(--fokus,var(--tbd-ring,var(--fokus)));outline-offset:0.125rem}
${H} .hf-cockpit-zahl:disabled{cursor:default;border-style:dashed}
${H} .tb-mz-zahl.hf-mz-zahl{display:inline-flex;align-items:center;justify-content:center;gap:0.25rem;box-sizing:border-box;min-width:var(--tap,2.75rem);min-height:var(--tap,2.75rem);margin:0;padding:0 var(--sp-3,0.75rem);border:1px solid var(--linie);border-radius:999rem;background:var(--grund);color:inherit;font:inherit;font-weight:700;cursor:pointer}
${H} .tb-mz-zahl.hf-mz-zahl:hover{background:color-mix(in oklab,var(--tinte) 6%,var(--grund))}
${H} .tb-mz-zahl.hf-mz-zahl:focus-visible{outline:0.125rem solid var(--fokus,var(--tbd-ring,var(--fokus)));outline-offset:0.125rem}
${H} .tb-mz-zahl.hf-mz-zahl>i{font-style:normal;font-weight:600;color:var(--tx-muted)}
${H} .hf-cockpit-zahl>i{font-style:normal;font-size:var(--fs-xs);font-weight:650;color:var(--tx-muted)}
${H} .zkr4-feu:has(>.hf-zeile-knopf){padding-bottom:0;padding-right:calc(var(--tbd-s3,0.75rem) + 1rem)}
${H} .zkr4-feu>.hf-zeile-knopf{align-items:center;padding:0 var(--tbd-s3,0.75rem) 0 0;border-radius:999rem;color:inherit}
${H} .zkr4-feu>.hf-zeile-knopf>i>span{display:none}
`;

/** La tuile entière en bouton. `ziel` : { titel (title du bouton), onClick | null, pfeil? }. */
export function KachelKnopf({ ziel, label, wert, fuss = null }) {
  const z = ziel || {};
  const an = typeof z.onClick === "function";
  return (
    <button type="button" className="zpl-zahl-knopf" data-geste="kachel-oeffnen" title={tt(z.titel || "Nichts zu öffnen")} disabled={!an} onClick={an ? z.onClick : undefined}>
      <span>{tt(label)}</span><b lang="de" {...(/\d/.test(String(wert)) ? {} : { "data-wort": "" })}>{wert}</b>{fuss ? <small>{fuss}</small> : null}
      <i aria-hidden="true">{an ? `${tt(z.pfeil || "Öffnen")} ›` : tt("Nichts zu öffnen")}</i>
    </button>
  );
}

/** Une ligne chiffrée (li) rendue cliquable en entier : un vrai <button> posé sur toute la ligne, title = où il mène. */
export function ZeilenKnopf({ ziel }) {
  const z = ziel || {};
  const an = typeof z.onClick === "function";
  return (
    <button type="button" className="hf-zeile-knopf" data-geste="kachel-oeffnen" title={tt(z.titel || "Nichts zu öffnen")} aria-label={tt(z.titel || "Nichts zu öffnen")} disabled={!an} onClick={an ? z.onClick : undefined}>
      <i aria-hidden="true">{an ? <><span>{tt(z.pfeil || "Öffnen")} </span>›</> : <span>{tt("Nichts zu öffnen")}</span>}</i>
    </button>
  );
}

/** Met en vue le premier élément du sélecteur (jamais dans une Lage, comme digzwLage#zuAnker) et y pose le focus. */
export const zuSelektor = (sel) => () => {
  if (typeof document === "undefined") return;
  const el = [...document.querySelectorAll(sel)].find((x) => !x.closest("[data-zw-lage]")) || null;
  if (!el) return;
  if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  if (el.focus) { if (!el.matches("button,a,input,[tabindex]")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
};

/** Les compteurs du Cockpit (Abläufe · Netz) : chacun défile vers SA section du NetzCockpit (même page). `wurzel` : le
 *  sélecteur du Cockpit monté (Lage premium : [data-digzw="premium"][data-panel="ablauf"] ; seul : le NetzCockpit). */
const n0 = (w) => (w === "–" || w === "…" || w == null || w === "" ? null : Number(w));
export function cockpitZiel(key, wert, wurzel = '[data-anker="tagesbericht.netz.cockpit"]') {
  const n = n0(wert);
  if (n == null || !Number.isFinite(n)) return { titel: "Nichts zu öffnen — noch nicht gelesen", onClick: null };
  const w = (x, ein, viele) => `${x} ${x === 1 ? ein : viele}`;
  if (key === "warten") return n > 0 ? { titel: `Zeigt die ${w(n, "Entscheidung, die", "Entscheidungen, die")} auf dich ${n === 1 ? "wartet" : "warten"}`, pfeil: "Zeigen", onClick: zuSelektor(`${wurzel} [data-cockpit="warten"]`) } : { titel: "Nichts zu öffnen — keine Entscheidung offen", onClick: null };
  if (key === "probleme") return n > 0 ? { titel: `Zeigt ${w(n, "das Problem", "die Probleme")} und was zu tun ist`, pfeil: "Zeigen", onClick: zuSelektor(`${wurzel} [data-cockpit="probleme"]`) } : { titel: "Nichts zu öffnen — kein Problem", onClick: null };
  if (key === "laufend" || key === "laufen") return n > 0 ? { titel: `Zeigt ${w(n, "den laufenden Ablauf", "die laufenden Abläufe")}`, pfeil: "Zeigen", onClick: zuSelektor(`${wurzel} [data-cockpit="laufen"]`) } : { titel: "Nichts zu öffnen — gerade läuft nichts", onClick: null };
  if (key === "einspruch") return n > 0 ? { titel: `Zeigt ${w(n, "den Schritt", "die Schritte")} mit laufendem Einspruch`, pfeil: "Zeigen", onClick: zuSelektor(`${wurzel} [data-cockpit-autopilot="einspruch"]`) } : { titel: "Nichts zu öffnen — kein Einspruch läuft", onClick: null };
  if (key === "erledigt") return { titel: "Nichts zu öffnen — erledigte Schritte haben hier keine eigene Liste", onClick: null };
  return { titel: "Nichts zu öffnen", onClick: null };
}

/** Le chiffre du bandeau du NetzCockpit en bouton (même style en ligne que la tuile d'hier, S.zahl). */
export function CockpitZahl({ wert, text, S = {}, ziel }) {
  const z = ziel || {};
  const an = typeof z.onClick === "function";
  return (
    <button type="button" className="hf-cockpit-zahl" style={S.zahl} data-geste="kachel-oeffnen" title={tt(z.titel || "Nichts zu öffnen")} disabled={!an} onClick={an ? z.onClick : undefined}>
      <span style={S.zahlWert}>{wert}</span><span style={{ ...S.text, fontWeight: 600 }}>{text}</span>
      <i aria-hidden="true">{an ? `${tt(z.pfeil || "Zeigen")} ›` : tt("Nichts zu öffnen")}</i>
    </button>
  );
}

/** Ouvre d'abord (le tiroir, le repli : un geste qui existe), puis met la section en vue au rendu suivant. */
export const oeffnenUndZeigen = (oeffnen, sel) => () => {
  if (typeof oeffnen === "function") oeffnen();
  const zeigen = zuSelektor(sel);
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => requestAnimationFrame(zeigen)); else setTimeout(zeigen, 0);
};
/** « Mein Zwilling » (MaZwillingPremium) : « Liegt bei dir » / « Liegt beim Büro » ouvrent le tiroir sur LEUR section. */
export function maZiel(key, n, oeffnen) {
  if (n == null) return { titel: "Nichts zu öffnen — noch nicht gelesen", onClick: null };
  if (key === "bei-dir") return n > 0 ? { titel: `Zeigt ${n === 1 ? "die Aufgabe, die" : `die ${n} Aufgaben, die`} bei dir ${n === 1 ? "liegt" : "liegen"}`, pfeil: "Zeigen", onClick: oeffnenUndZeigen(oeffnen, '[data-anker="zwilling.ma-tiroir.aufgaben"]') } : { titel: "Nichts zu öffnen — bei dir liegt nichts", onClick: null };
  if (key === "beim-buero") return n > 0 ? { titel: `Zeigt, was beim Büro zu dir in Bearbeitung ist (${n})`, pfeil: "Zeigen", onClick: oeffnenUndZeigen(oeffnen, '[data-anker="zwilling.ma-tiroir.betrifft"]') } : { titel: "Nichts zu öffnen — beim Büro liegt nichts zu dir", onClick: null };
  return { titel: "Nichts zu öffnen", onClick: null };
}
/** La pastille d'une carte de « Mein digitaler Zwilling » (MeinZwillingPremium) : met en vue la liste qu'elle compte. */
const MZ_WORT = Object.freeze({ "mein-zwilling.schritte": ["offenen Schritt", "offenen Schritte"], "mein-zwilling.auftraege": ["Auftrag", "Aufträge"], "mein-zwilling.signale": ["Signal", "Signale"] });
export function MzZahl({ anzahl, anker }) {
  const w = MZ_WORT[anker] || ["Eintrag", "Einträge"];
  return (
    <>
      <style>{KACHEL_CSS}</style>
      <button type="button" className="tb-mz-zahl hf-mz-zahl" data-geste="kachel-oeffnen" title={tt(`Zeigt ${anzahl === 1 ? `den ${w[0]}` : `die ${anzahl} ${w[1]}`}`)} onClick={zuSelektor(`[data-anker="${anker}"] li, [data-anker="${anker}"] button:not(.hf-mz-zahl)`)}>
        {anzahl}<i aria-hidden="true">›</i>
      </button>
    </>
  );
}
