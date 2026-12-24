// ============================================================
//  S3-PROFILE · 23.12.2026 — « DEIN TAG » : le matin et le soir d'un profil de
//  bureau dans sa Lage (concept V5 §4.3 et §5). Clé josan:zwilling_eins_1223 ;
//  AUS : rien n'est monté, « Heute zuerst » d'hier reste.
//  Une chose d'abord, puis les lignes qui demandent un geste ; ce qui va bien,
//  ce qui n'est pas lu et les trois ordres tiennent dessous. Un appui ouvre
//  l'écran où cela se règle. Aucun écrit ici.
// ============================================================
import { useInsertionEffect, useMemo } from "react";
import { tt } from "../../../i18n.js";
import { profilTag } from "./tag.js";
import { profilTagStil } from "./stil.js";
import { useProfilQuellen } from "./quellen.js";
import { tagKurz } from "./rechner.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { listeAusApp } from "../../zwillingNeu/kern/teile.js";
import { auftragLegen } from "../../assistent/auftragPost.js"; import { auftragFuerZeile } from "./auftrag.js";

const MAX_PUNKTE = 2;

/** `josan` : ce que Josan sait faire de cette ligne ; son bouton est sous elle, l'appui sur la ligne ouvre toujours l'écran. */
function Zeile({ z, erste, onGehZu, josan = null }) {
  const geh = onGehZu && z.ziel && z.ziel.view ? () => onGehZu({ view: z.ziel.view, anker: z.ziel.anker || null, ...(z.ziel.unteransicht ? { unteransicht: z.ziel.unteransicht } : {}) }) : null;
  const mehr = z.punkte.length - MAX_PUNKTE;
  const inhalt = (<>
    <span className="pt-w">
      <b>{tt(z.wort)}</b>
      {z.punkte.slice(0, MAX_PUNKTE).map((p) => <span key={p} className="pt-leise">{p}</span>)}
      {z.folge ? <span className="pt-leise">{tt(z.folge)}</span> : null}
      {mehr > 0 ? <span className="pt-leise">+{mehr} {tt("weitere")}</span> : null}
    </span>
    <span className="pt-n">{z.mindestens ? `${tt("mind.")} ` : ""}{z.zahl.toLocaleString("de-DE")}</span>
  </>);
  const cls = `pt-z pt-${z.ton}${erste ? " pt-erste" : ""}`;
  return (
    <li data-anker="profil.tag.zeile" data-zeile={z.id} data-art={z.art}>
      {geh ? <button type="button" className={cls} onClick={geh}>{inhalt}</button> : <div className={cls}>{inhalt}</div>}
      {josan ? <button type="button" className="pt-josan" data-anker="profil.tag.josan" aria-label={`Josan: ${tt(josan.wort)}, ${tt(z.wort)}`} onClick={josan.tun}>Josan: {tt(josan.wort)}</button> : null}
    </li>);
}

/** Le rendu seul (bancs, Planspiel) : `t` = ce que rend `profilTag`.
 *  `unterListe` (S5-LAGE) : posé sous « Was jetzt bei dir liegt » ; ce qui vient de la file y est déjà, il ne se redit pas ici. */
export function ProfilTagAnsicht({ t: t0, onGehZu = null, onAuftrag = null, oben = false, unterListe = false, profil = null }) {
  useInsertionEffect(() => { profilTagStil(); }, []);
  if (!t0) return null;
  const t = unterListe ? { ...t0, zuerst: null, zeilen: t0.zeilen.filter((z) => !(z.art === "offen" && z.regeln)),
    nichtGelesen: t0.zeilen.filter((z) => z.art === "nicht" && !z.regeln).map((z) => z.wort) } : t0;   // une règle pas lue : la liste au-dessus la nomme elle-même
  const abend = t.phase === "abend";
  const offen = t.zeilen.filter((z) => z.art === "offen" && !z.stand), stand = t.zeilen.filter((z) => z.art === "offen" && z.stand);
  const gut = t.zeilen.filter((z) => z.art === "gut");
  const e = t.erledigt, z0 = t.zuerst;
  const josan = (z) => { const a = onAuftrag && profil ? auftragFuerZeile(profil, z) : null; return a ? { wort: a.wort, tun: () => onAuftrag(a) } : null; };
  const getan = e ? [...(e.aufgaben || []), ...(e.auftraege || [])] : [];
  return (
    <section className="pt" data-anker="profil.tag" data-oben={oben ? "" : undefined} data-phase={t.phase} aria-labelledby="pt-t">
      <div className="pt-kopf">
        <h3 id="pt-t">{tt(abend ? "Dein Abend" : unterListe ? "Dein Tag" : "Heute zuerst")}</h3>
        <span className="pt-leise">{abend ? `${tt("Blick auf")} ${tagKurz(t.tag)}` : tagKurz(t.tag)}</span>
      </div>
      {e ? (
        <div data-anker="profil.tag.erledigt">
          <h4>{tt("Heute erledigt")}</h4>
          {e.aufgaben === null && e.auftraege === null ? <p className="pt-leise">{tt("nicht gelesen")}</p>
            : getan.length ? <ul>{getan.slice(0, 5).map((s, i) => <li key={i} className="pt-leise">{s}</li>)}{getan.length > 5 ? <li className="pt-leise">+{getan.length - 5} {tt("weitere")}</li> : null}</ul>
              : <p className="pt-leise">{tt("Heute ist noch nichts als erledigt eingetragen.")}</p>}
          {e.wartenAufJa ? <p className="pt-leise">{tt("Aufträge an Josan, die auf dein Ja warten")}: <b>{e.wartenAufJa}</b></p> : null}
        </div>) : null}
      {abend && (offen.length || z0) ? <h4>{tt("Für morgen noch offen")}</h4> : null}
      {z0 || offen.length || stand.length ? <ul>
        {z0 ? <Zeile erste onGehZu={onGehZu} z={{ id: "zuerst", art: "offen", wort: z0.was, punkte: [[z0.wo, z0.wann].filter(Boolean).join(" · "), z0.folge].filter(Boolean), zahl: 1, ton: z0.ton, ziel: z0.ziel }} /> : null}
        {offen.map((z) => <Zeile key={z.id} z={z} erste={!z0 && z.id === t.ersteZeile} onGehZu={onGehZu} josan={josan(z)} />)}
        {stand.map((z) => <Zeile key={z.id} z={{ ...z, ton: "ok" }} onGehZu={onGehZu} />)}
      </ul> : null}
      {!unterListe && !z0 && !offen.length && !t.nichtGelesen.length ? <p data-anker="profil.tag.nichts">{tt(abend ? "Für morgen ist nichts offen." : "Heute wartet nichts auf dich.")}</p> : null}
      {t.nichtGelesen.length ? <p className="pt-leise" data-anker="profil.tag.nicht-gelesen">{tt("Nicht gelesen")}: {t.nichtGelesen.map((w) => tt(w)).join(" · ")}</p> : null}
      {gut.length ? <details data-anker="profil.tag.gut">
        <summary>{tt("Geprüft, nichts zu tun für dich")} ({gut.length})</summary>
        <ul>{gut.map((z) => <li key={z.id} className="pt-leise">{z.satz ? tt(z.satz) : `${tt(z.wort)}: ${z.fremd ? `0 ${tt("bei dir")}, ${z.fremd} ${tt("bei anderen")}` : 0}`}</li>)}</ul>
      </details> : null}
      {onAuftrag && t.auftraege.length ? <div data-anker="profil.tag.auftraege">
        <h4>{tt("Josan übernimmt für dich")}</h4>
        <div className="pt-knoepfe">{t.auftraege.map((a) => <button key={a.id} type="button" data-auftrag={a.id} onClick={() => onAuftrag({ satz: a.satz, ergaenzen: true })}>{tt(a.satz)}</button>)}</div>
      </div> : null}
    </section>
  );
}

/** La liste commune (Z0) sur la file que la coque tient déjà ; aucune lecture. File pas lue : dit, jamais « rien ne t'attend ».
 *  Les Fälle du Planspiel et les Abläufe, que la Lage ne lit pas, ne sont pas annoncés ici comme manquants. */
function listeSicher(profil, jetzt) {
  try { const l = listeAusApp(profil, { jetzt }); return { eintraege: l.eintraege, nichtGelesen: l.zahlen.offen === null ? ["Was jetzt bei dir liegt"] : [] }; } catch { return null; }
}

/** Dans la Lage : lit le cache, calcule, montre. `plan` : la porte de la coque qui rend le plan, les Stammdaten et les Anträge
 *  (celle du Vorausblick ; absente : ces lignes disent « nicht gelesen »). Le monde et le Kompass viennent de `lageFuer`. */
export default function ProfilTag({ drole, lage, plan = null, radar, jetzt, onGehZu, unterListe = false, onAuftrag = null }) {
  const q = useProfilQuellen({ profil: drole, an: true });
  const { weeks, sd, antraege } = (typeof plan === "function" && plan()) || {};
  const { welt, ketten, varianten, lektionen } = lage.profilWelt || {};
  const { kompass, auftraege } = lage;
  const minute = Math.floor(new Date(jetzt).getTime() / 6e4), offen = kompass && kompass.gelesen ? kompass.aufgaben.length : -1;
  const erlaubt = useMemo(() => ansichtenVon(drole), [drole]);
  const t = useMemo(() => profilTag(drole, { ...q, welt, weeks, sd, antraege, ketten, varianten, lektionen, kompass, radar,
    auftraege: auftraege && auftraege.gelesen ? auftraege.liste : null }, { jetzt: new Date(minute * 6e4), erlaubt, liste: listeSicher(drole, minute * 6e4) }),
  // la coque refait `kompass`, `ketten`… à chaque rendu : on recalcule quand le monde, le plan ou le nombre de tâches change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [q, welt, weeks, sd, antraege, erlaubt, drole, minute, radar && radar.score, offen, Array.isArray(ketten) ? ketten.length : -1, auftraege && auftraege.offen, Array.isArray(lektionen) ? lektionen.length : -1]);
  const auftrag = onAuftrag || (onGehZu && erlaubt.includes("assistent") ? (a) => { auftragLegen(a); onGehZu({ view: "assistent", anker: null }); } : null);
  return <ProfilTagAnsicht t={t} onGehZu={onGehZu} onAuftrag={auftrag} oben={!unterListe && drole !== "chefin" && drole !== "master"} unterListe={unterListe} profil={drole} />;
}
