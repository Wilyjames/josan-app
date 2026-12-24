// ============================================================
//  Z0 · 24.12.2026 — « ZUGÄNGE UND SERVER » : le matin de l'Administrator, dans la Lage, sous « Bei dir ».
//  Une ligne fermée, toujours la même hauteur ; ouverte : chaque invitation avec « Erneut senden », la sauvegarde de la nuit, les tâches qui
//  ne tournent pas, les envois en échec. Mêmes sources que les écrans d'hier (bild.js) ; le geste est celui des Stammdaten (`reinvite`),
//  avec sa question. Aucun droit neuf : une source refusée se dit « nicht gelesen ».
// ============================================================
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { adminAufruf } from "../../../lib/adminTuer.js"; import { kontenVergessen } from "../../../lib/kontenCache.js";
import { mailNichtRaus } from "../../stammdaten/mailNichtRaus1223.js";
import { reglerMenueAn } from "../../tagesbericht/schalter.js";
import { lnMailAn } from "../../projekte/lnVersand/lnVersandDaten.js";
import { ZnAbschnitt, ZnKnopf } from "../../zwillingNeu/kern/Karten.jsx";
import { einladungen, heilungBild, kopfSatz, serverBild, versandBild } from "./bild.js";
import { kontenNeu, useAdminKonten } from "./lesen/konten.js";
import { useAdminServer } from "./lesen/server.js"; import { useAdminHeilung } from "./lesen/heilung.js";
import { useAdminVersand } from "./lesen/versand.js";
import { useAdminVerlauf } from "./lesen/verlauf.js";

const wann = (t) => (t === null ? "" : new Date(t).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
const vor = (n) => (n === null ? tt("Datum unbekannt") : n === 0 ? tt("heute eingeladen") : n === 1 ? tt("vor 1 Tag eingeladen") : tt("vor {n} Tagen eingeladen").replace("{n}", n));
const LAGE = Object.freeze({ frisch: "Link noch neu", alt: "Link älter als ein Tag, meist abgelaufen", adresse: "In der Akte steht eine andere E-Mail-Adresse.", akte: "Die Akte ist inaktiv oder ausgetreten." });

function Zeile({ titel, klein, ton, children, ...p }) {
  return <li className="lgn-admin-z" data-ton={ton} {...p}><span><b>{titel}</b>{klein.map((x) => [x].flat().filter(Boolean).join(" · ")).filter(Boolean).map((x) => <small key={x}>{x}</small>)}</span>{children ? <div>{children}</div> : null}</li>;
}

/** Ce que le serveur fait d'une tâche ratée : il la rejoue seul, il a essayé trois fois, ou il ne la rejoue jamais de lui-même (Lexoffice). */
function heilSatz(x) {
  if (x.versuche === undefined) return "";
  const wieder = x.laeuft ? tt("Der Server holt es gerade nach.") : x.naechster === null ? "" : `${tt(x.allein ? "Nächster Versuch" : "Nächster normaler Lauf")}: ${wann(x.naechster)}`;
  return [x.versuche ? tt("{n}-mal nachgeholt, noch ohne Erfolg").replace("{n}", x.versuche) : x.allein ? tt("Der Server holt es von allein nach") : tt("Wird nicht von allein nachgeholt"), wieder];
}

/** Le contenu seul. `antwort` : ce qu'un envoi a répondu, par compte. */
export function AdminMorgenAnsicht({ offen, server, versand, antwort = {}, laeuft = "", senden = null, geh, neu = null }) {
  const si = server && server.sicherung;
  return (<>
    <ZnAbschnitt titel={tt("Einladungen warten")} neben={offen ? String(offen.length) : null} data-anker="lage.admin.einladungen">
      {!offen ? <p className="zn-satz">{tt(offen === null ? "nicht gelesen" : "wird gelesen …")}</p> : !offen.length ? <p className="zn-satz">{tt("Alle eingeladenen Personen haben sich angemeldet.")}</p>
        : <ul className="lgn-reihen lgn-admin">{offen.map((k) => { const a = antwort[k.id], fest = k.lage === "adresse" || k.lage === "akte"; return (
          <Zeile key={k.id} data-konto="" data-lage={k.lage} ton={k.lage === "frisch" ? "ruhig" : "gelb"} titel={k.name} klein={[[k.name === k.email ? "" : k.email, a && a.gut ? "" : vor(k.tage)], a && a.gut ? "" : tt(LAGE[k.lage])]}>
            {fest ? <ZnKnopf onClick={() => geh(k.buero ? "konto" : "stamm")}>{tt(k.buero ? "Konto öffnen" : "Akte öffnen")}</ZnKnopf>
              : a && a.gut ? null : senden ? <ZnKnopf data-geste="admin-erneut" disabled={!!laeuft} onClick={() => senden(k)}>{tt(laeuft === k.id ? "Wird gesendet …" : "Erneut senden")}</ZnKnopf> : null}
            {a && a.konto ? <ZnKnopf onClick={() => geh("konto")}>{tt("Konto öffnen")}</ZnKnopf> : null}{a ? <p role="status" data-ton={a.gut ? "gut" : "rot"}>{a.text}</p> : null}
          </Zeile>); })}</ul>}
    </ZnAbschnitt>
    <ZnAbschnitt titel={tt("Server")} data-anker="lage.admin.server">
      {!server ? <p className="zn-satz">{tt(server === null ? "nicht gelesen" : "wird gelesen …")}</p> : <ul className="lgn-reihen lgn-admin">
        <Zeile data-server="sicherung" ton={si.rot ? "rot" : "gut"} titel={tt("Sicherung der Nacht")} klein={[[si.grund ? tt(si.grund) : tt("gelaufen"), si.seit ? `${tt("seit")} ${wann(si.seit)}` : si.am === null ? "" : `${tt("zuletzt")} ${wann(si.am)}`], si.grund ? tt(si.folge) : "", heilSatz(si)]}>
          {si.rot ? <ZnKnopf onClick={() => geh("diagnose", "master-backup-herunterladen")}>{tt("Jetzt selbst sichern")}</ZnKnopf> : null}</Zeile>
        {server.steht.map((x) => <Zeile key={x.id} data-server="aufgabe" ton={x.rot ? "rot" : "gelb"} titel={x.name} klein={[[tt(x.grund), x.seit ? `${tt("seit")} ${wann(x.seit)}` : x.am === null ? "" : `${tt("zuletzt")} ${wann(x.am)}`], x.folge ? tt(x.folge) : "", heilSatz(x)]} />)}
        {server.heilung && server.heilung.steht ? <Zeile data-server="heilung" ton="rot" titel={tt("Der Server repariert nicht mehr von allein")} klein={[server.heilung.steht.seit === null ? "" : `${tt("seit")} ${wann(server.heilung.steht.seit)}`]} /> : null}
        {server.heilung && server.heilung.geheilt.length ? <Zeile data-server="geheilt" ton="gut" titel={tt("In 24 Stunden von allein repariert")} klein={server.heilung.geheilt} /> : null}
        {!server.steht.length ? <Zeile ton="gut" titel={tt("Aufgaben am Server")} klein={[tt("Alle {n} laufen.").replace("{n}", server.zahl)]} /> : null}
      </ul>}
      <div className="lgn-tun">{neu ? <ZnKnopf data-geste="admin-neu" onClick={neu}>{tt("Neu lesen")}</ZnKnopf> : null}{reglerMenueAn("master") ? <ZnKnopf onClick={() => geh("zwilling_regler")}>{tt("Überwachung öffnen")}</ZnKnopf> : null}</div>
    </ZnAbschnitt>
    {versand === false ? null : <ZnAbschnitt titel={tt("Versand der Leistungsnachweise")} data-anker="lage.admin.versand">
      {!versand ? <p className="zn-satz">{tt(versand === null ? "nicht gelesen" : "wird gelesen …")}</p> : !versand.fehler.length && !versand.absender ? <p className="zn-satz">{tt("Kein Versand ist gestört.")}</p> : <ul className="lgn-reihen lgn-admin">
        {versand.fehler.map((v) => <Zeile key={v.id} data-versand="" ton="rot" titel={`${tt("Nicht gesendet")}: ${v.periode}`} klein={[v.am === null ? "" : `${tt("versucht")} ${wann(v.am)}`]} />)}
        {versand.absender ? <Zeile ton="rot" titel={tt("Absender abgelehnt")} klein={[`${versand.absender} ${tt("Adresse darf nicht senden")}`]} /> : null}
      </ul>}
      {versand && (versand.fehler.length || versand.absender) ? <div className="lgn-tun"><ZnKnopf onClick={() => geh("projekte")}>{tt("Projekte öffnen")}</ZnKnopf></div> : null}
    </ZnAbschnitt>}
  </>);
}

const wert = (q, f) => (q.isError ? null : q.data === undefined ? undefined : f(q.data));

function Gelesen({ Block, profil, plan, geh }) {
  const [auf, setAuf] = useState(false), [antwort, setAntwort] = useState({}), [laeuft, setLaeuft] = useState("");
  const qc = useQueryClient(), mitLn = lnMailAn(), kq = useAdminKonten(profil), sq = useAdminServer(), hq = useAdminHeilung(), vq = useAdminVersand(mitLn), lq = useAdminVerlauf(auf);
  const sd = (() => { try { return (plan && plan().sd) || null; } catch { return null; } })();
  const konten = wert(kq, (d) => einladungen(d, { mitarbeiter: sd && sd.mitarbeiter, verlauf: lq.data })), server = wert(sq, (d) => serverBild(d, { heilung: heilungBild(hq.data) })), versand = mitLn ? wert(vq, versandBild) : false;
  const kopf = kopfSatz({ konten, server, versand });
  const senden = async (k) => {
    if (!await frage({ titel: tt("Einladung erneut senden?"), text: k.name === k.email ? k.email : `${k.name} · ${k.email}`, details: tt("Die Person bekommt einen neuen Link, um ihr Passwort zu setzen."), gefahr: false, okLabel: tt("Senden") })) return;
    setLaeuft(k.id);
    let a;
    try { await adminAufruf({ action: "reinvite", email: k.email, redirectTo: window.location.origin }); a = { gut: true, text: tt("Neuer Link gesendet. Kommt nichts an: Spam-Ordner prüfen.") }; }
    catch (e) { a = { gut: false, konto: mailNichtRaus(e), text: mailNichtRaus(e) ? tt("Die E-Mail ging nicht raus. Unter „Konto“ kannst du ein Passwort setzen und es der Person mitteilen.") : (e && e.message) || tt("Nicht gesendet.") }; }
    setAntwort((x) => ({ ...x, [k.id]: a })); setLaeuft("");
    try { qc.setQueryData(["admin-morgen", "konten", profil], await kontenNeu(profil)); qc.invalidateQueries({ queryKey: ["eventlog", "admin-morgen"] }); } catch { /* la liste d’avant reste, la réponse de l'envoi est dite */ }
  };
  const neu = () => { kontenVergessen(); qc.invalidateQueries({ queryKey: ["admin-morgen"] }); };   // relu au serveur, pas dans la mémoire de 60 s
  return (
    <Block anker="lage.admin" titel={<><b>{tt("Zugänge und Server")}:</b> {tt(kopf.text)}</>} rot={kopf.rot} laedt={kq.isFetching || sq.isFetching} auf={auf} setAuf={setAuf}>
      <AdminMorgenAnsicht offen={konten} server={server} versand={versand} antwort={antwort} laeuft={laeuft} senden={senden} geh={geh} neu={neu} />
    </Block>
  );
}

/** `bereit` faux (premier dessin) : la ligne est là, à sa hauteur, et rien n'est demandé. */
export default function AdminMorgen({ Block, bereit, ...p }) {
  return bereit ? <Gelesen Block={Block} {...p} /> : <Block anker="lage.admin" titel={<><b>{tt("Zugänge und Server")}:</b> {tt("wird gelesen …")}</>} laedt auf={false} setAuf={() => {}} />;
}
