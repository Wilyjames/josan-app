// ============================================================
//  07.11.2026 · LOT team-alle-offen (B.k2) — LE FIL « ALLE MITARBEITER ».
//  Les règles : `../alleKanal.js` (pur). Ici l'écran seul : lire, écrire une
//  ligne, retirer la sienne. Monté chez le Mitarbeiter ET à la Disposition ;
//  le même composant pour tous, parce que le serveur ne fait pas de
//  différence (`team_alle_mitglied`).
//
//  CE QU'IL NE FAIT PAS, exprès : aucune diffusion. Il n'appelle ni
//  `notificationsRepository`, ni `setMsgs`, ni rien qui écrive à chaque
//  salarié — le bouton « 📢 An ALLE » de la Disposition reste le seul geste
//  de diffusion, et il reste réservé à Master / GF / TL.
// ============================================================
import { useTeamAnhaenge, ohneDateiname } from "../teamAnhang1225.js"; import TeamAnhang from "./TeamAnhang.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { activeLocale } from "../../../i18n.js";
import { useChatDiktat } from "../diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../diktat/ChatDiktat.jsx"; import MitgliedPastille from "./MitgliedPastille.jsx";
import { teamServer } from "../teamRechte.js";
import { alleZeigen } from "../letzterFaden1225.js"; import { useNachlesen } from "../../../lib/letzterStandHook1225.js"; import { kanalWarten } from "../kanalWarten.js"; import { useWartende } from "../../../lib/wartelisteHook.js"; import WartendeBlasen from "./WartendeBlasen.jsx";   // MA-TELEFON 23.12 : sans réseau, le message attend
import { alleKanalKopf, alleKanalZustand, alleKanalText, alleSendenSchritt, entwurfFuer, alleSeit, alleDeltaMischen } from "../alleKanal.js";
import { useWiederLesen, nurNeueste } from "../wiederLesen.js";   // rev-chat K3 : le fil ouvert se relit (30 s, retour sur l'onglet)
import { brouillonNachSenden } from "../logic.js";   // rev-chat K1 : ce qui est tapé pendant l'envoi reste
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
// MA-13 · 09.11.2026 : le MÊME rendu de message que les autres fils de Team MA (*gras*, liens courts, pli des longs)
import NachrichtText from "../../maTeamB1/NachrichtText.jsx";
import { teamZitatVon, zitateEinmischen } from "../teamZitate.js";   // 09.11 KOMM-12 · lot ② : répondre à un message précis
import { zuZitat } from "../msgZitat.js"; import { lesbar } from "../../wilyChat1225/post.js"; import { andereImZaehler } from "../../wilyChat1225/empfaenger.js";
import { alleProfilRepository } from "../alleProfil.js";   // HOTFIX 10.11 : le nom et la photo du groupe dans l'en-tête du fil, comme dans la liste
import { teamNamen, nameFuer } from "../../dispoteam/komm/teamNamen.js";
import NachrichtFeld from "../../maTeamB1/NachrichtFeld.jsx"; import WaEmoji from "./WaEmoji.jsx";   // HOTFIX 10.11 (Proprietaire) : la saisie comme WhatsApp — 🙂 à gauche dans la pilule
import GeburtstagKarte from "./GeburtstagKarte.jsx";   // 10.11 KOMM-12 (Proprietaire) : l'anniversaire d'un collègue fêté en tête du fil
import { geburtstageHeute, ichSchluessel, glueckwunschId, glueckwunschText, berlinTag, schonGratuliert } from "../geburtstagFeier.js";
import { glueckwunschSelbstAn, vorschlag, andereVorschlaege, fokusAmEnde, vorschlaegeZeigen } from "../geburtstagSelbst.js";   // 19.11 HOTFIX (Proprietaire) : le vœu s'écrit soi-même, proposition courte et variée (chat:glueckwunsch_selbst_1119, AUS)   // HOTFIX 10.11 : « Vorname Nachname » (112400/112500) au lieu du nom tiré de l'e-mail

// 09.11.2026 (Proprietaire : « le chat doit être premium comme les autres ») : `palette` = le MÊME fil que le chat de chantier
// de Team (.mx-chat/.mx-ch-h/.mx-msgs/.mx-bm/.mx-comp, maTeamB1/TeamFil.jsx) ; mêmes ancres, mêmes gestes, mêmes gardes.
const P_ALLE = "M18 11v2h4v-2h-4Zm-2 6.6c1 .7 2.2 1.6 3.2 2.4.4-.5.8-1.1 1.2-1.6-1-.8-2.3-1.7-3.2-2.4-.4.5-.8 1.1-1.2 1.6ZM20.4 5.6 19.2 4c-1 .8-2.3 1.7-3.2 2.4.4.5.8 1.1 1.2 1.6.9-.7 2.2-1.6 3.2-2.4ZM4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1v4h2v-4h1l5 3V6L8 9H4Zm11.5 3c0-1.3-.6-2.5-1.5-3.4v6.7c.9-.8 1.5-2 1.5-3.3Z";
const P_SENDEN = "M2 21 23 12 2 3v7l15 2-15 2v7Z";
const P_ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";
const alleVoll = (server) => (server === teamServer ? alleZeigen() : server.alleLesen(null));   // 25.12 : ohne Antwort die Kopie des Geräts
const Ik = ({ d }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const wann = (v) => { const d = new Date(v); return Number.isNaN(+d) ? "" : d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); };

export default function AlleMitarbeiterKanal({ server = teamServer, tt = (s) => s, nurLesen = false, toast = null,
  anfang = null, palette = false, onZurueck = null, onWily = null }) {
  const [antwort, setAntwort] = useState(anfang); const [gelesen, setGelesen] = useState(false);   // LOT M : la lecture a-t-elle répondu ? (état vide de la palette)
  const [txt, setTxt] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const entwurfId = useRef(null);
  const [zitat, setZitat] = useState(null); const [gewaehlt, setGewaehlt] = useState(null); const [karte, setKarte] = useState(null);   // la réponse en cours ; la bulle touchée ; { id : citation }
  const box = useRef(null); const eingabe = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => eingabe.current, faden: "alle" });
  const z = alleKanalZustand(antwort, { nurLesen });
  // HOTFIX 10.11 (Proprietaire, capture MA : la liste dit « Josan Mitarbeiter » + photo, le fil ouvert « Alle Mitarbeiter » + mégaphone ;
  // l'auteur « ROIDEDIEU », tiré de l'e-mail) : l'en-tête lit le profil du groupe, les auteurs leur nom complet (team_namen_lesen).
  const [prof, setProf] = useState(null); const [volle, setVolle] = useState(null);
  const zahl = z.nachrichten.length; const anhaenge = useTeamAnhaenge(nurLesen || !zahl ? "" : "alle", zahl);   // 25.12 HOTFIX : la photo envoyée par le bureau se voit ici
  useEffect(() => { let aus = false; alleProfilRepository.lesen().then((p) => { if (!aus) setProf(p); }, () => {}); return () => { aus = true; }; }, [zahl]);
  useEffect(() => { if (nurLesen || !zahl) return undefined; let aus = false; teamNamen.lesen("alle").then((r) => { if (!aus && r) setVolle(r.nachrichten); }); return () => { aus = true; }; }, [zahl, nurLesen]);
  const nachrichten = useMemo(() => (volle ? z.nachrichten.map((n) => ({ ...n, wer: nameFuer(volle, n.id, n.wer) })) : z.nachrichten), [volle, z.nachrichten]); const spr = activeLocale();   // LOT M : la même liste tant que rien n'a changé
  const titel = (prof && prof.vomServer && prof.name) || tt("Alle Mitarbeiter");
  const bild = (prof && prof.bild) || null;
  const kannZitieren = palette && z.darfSchreiben && typeof server.alleZitatSenden === "function";

  // Lire, puis poser MON « gelesen » (jamais en Nur-Ansicht : lire pour un
  // autre ne marque rien en son nom). L'état se pose dans le rappel du
  // serveur, jamais dans le corps de l'effet.
  const uebernehmen = useCallback((r, delta = false) => {
    setAntwort((alt) => (delta ? alleDeltaMischen(alt, r) : r));   // rev-chat F20-H1 : null = le serveur dit « pas (plus) membre » ; une PANNE rejette (teamServer.alleLesen) et garde le fil (stehen, plus bas)
    const ungelesen = (r && Array.isArray(r.nachrichten) ? alleKanalZustand(r).nachrichten : []).filter((n) => !n.gelesen).map((n) => n.id);
    if (ungelesen.length && !nurLesen) server.alleGelesen(ungelesen);
  }, [server, nurLesen]);
  const zitateLaden = useCallback(() => (palette && !nurLesen && typeof server.alleZitate === "function" ? server.alleZitate().then((k) => setKarte(k || null), () => setKarte(null)) : Promise.resolve()), [server, palette, nurLesen]);
  const stehen = useCallback((e) => console.warn("[team] alleLesen", e), []); const laden = useCallback(() => { zitateLaden(); return alleVoll(server).then(uebernehmen, stehen); }, [server, uebernehmen, zitateLaden, stehen]); useNachlesen((arten) => { if (arten.has("alle")) laden(); });
  // rev-chat K3 (11.11) : sans canal temps réel, le fil ouvert ne voyait jamais le message d'un collègue. Le tic lit
  // seulement le neuf (p_seit = dernier ts lu) ; le retour sur l'onglet relit tout (retraits, lus). Seule la dernière
  // lecture lancée s'applique ; une panne garde le fil.
  const [reihe] = useState(nurNeueste);
  const nachlesen = (grund) => {
    const seit = grund === "takt" ? alleSeit(antwort) : null; const n = reihe.start();
    if (grund !== "takt") zitateLaden();
    return server.alleLesen(seit).then((r) => { if (reihe.gilt(n)) uebernehmen(r, !!seit && r != null); }, stehen);
  };
  useWiederLesen(nachlesen, z.mitglied);
  useEffect(() => {
    let aus = false;
    zitateLaden();
    alleVoll(server).then((r) => { if (!aus) { uebernehmen(r); setGelesen(true); } }, (e) => { stehen(e); if (!aus) setGelesen(true); });   // LOT M : la première réponse (ou son échec) est connue · rev-chat F20-H1 : la panne se trace et garde le fil
    return () => { aus = true; };
  }, [server, uebernehmen, zitateLaden, stehen]);

  const wartend = useWartende(kanalWarten, laden).filter((e) => e.art === "alle");
  // 26.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : même porte que la saisie, avec l'attente ; un id par texte (deux « Ja » = une ligne). Avant le Ja, la personne lit à combien cela part ; aucun nom d'autrui (`mitarbeiter: ""`)
  const wilyRuf = useRef(null); useEffect(() => { wilyRuf.current = (n) => { let entw = null; onWily({ text: n.text, von: n.wer || "", am: n.am || n.ts || null, vorher: [], chat: titel, mitarbeiter: "", an: andereImZaehler(z.zaehler), senden: !z.darfSchreiben ? null : async (t) => {
    entw = entwurfFuer(entw, alleKanalText(t)); const tuer = server === teamServer ? { ...server, alleSenden: (id, tx) => kanalWarten.sendenOderWarten({ id, art: "alle", text: tx, zitat: null, am: new Date().toISOString() }) } : server;
    const r = await alleSendenSchritt({ server: tuer, zustand: z, text: t, id: entw.id }); if (r.gesendet) await laden().catch(() => {}); return r.gesendet === true; } }); }; });
  const senden = async () => {
    if (!z.darfSchreiben) { if (nurLesen && toast) toast(tt(MA_ANSICHT_SPERRWORT), "warn"); return; }
    const t = alleKanalText(txt);
    if (!t || laeuft) { if (!t && String(txt || "").trim().length > 2000 && toast) toast(tt("Nachricht zu lang (höchstens 2000 Zeichen)"), "warn"); return; }   // P087-F3 : trop long se dit, le texte reste
    const z0 = zitat && zitat.id ? zitat.id : null;
    const geb = gebAktiv();   // 19.11 HOTFIX : le vœu écrit depuis la carte porte l'id geb-… (un par personne et par jour)
    if (!geb) entwurfId.current = entwurfFuer(entwurfId.current, t, z0);   // rev-chat K2 : un texte corrigé = une nouvelle rédaction = un nouvel id
    setLaeuft(true);
    try {
      const weg = z0 ? { ...server, alleSenden: (id, tx) => server.alleZitatSenden(id, tx, z0) } : server;
      const tuer = server === teamServer ? { ...weg, alleSenden: (id, tx) => kanalWarten.sendenOderWarten({ id, art: "alle", text: tx, zitat: z0, am: new Date().toISOString() }) } : weg;   // MA-TELEFON 23.12 : les mêmes portes, avec l'attente
      const r = await alleSendenSchritt({ server: tuer, zustand: z, text: t, id: geb ? geb.id : entwurfId.current.id });
      if (!r.gesendet) { if (r.grund === "zu_lang" && toast) toast(tt("Nachricht zu lang (höchstens 2000 Zeichen)"), "warn"); return; }   // P087-F3 : le texte reste, la raison se dit
      if (geb) setGebEntw(null); else entwurfId.current = null;
      setTxt((jetzt) => brouillonNachSenden(t, jetzt)); setZitat((jetzt) => (jetzt && jetzt.id === z0 ? null : jetzt));
      await laden();
    } catch (e) {
      console.warn("[alle] senden", e);
      if (toast) toast(tt("Die Nachricht konnte nicht gesendet werden."), "err");
    } finally { setLaeuft(false); }
  };

  // 10.11 KOMM-12 (Proprietaire : « un anniversaire doit être célébré dans le groupe où il y a tout le monde ») : la carte de fête
  // en tête du fil ; « Glückwunsch senden » envoie un vœu ordinaire (même porte que la saisie), un par collègue et par jour.
  const [feier, setFeier] = useState([]); const [ichK, setIchK] = useState(""); const [gebBusy, setGebBusy] = useState(null);
  // 19.11 HOTFIX (Proprietaire 00:55 : « tout le monde écrit la même chose ») — sous chat:glueckwunsch_selbst_1119 : { ma, id, andere }
  const [gebEntw, setGebEntw] = useState(null); const gebSelbst = glueckwunschSelbstAn();
  useEffect(() => { if (!z.mitglied) return undefined; let aus = false; geburtstageHeute().then((l) => { if (!aus) setFeier(l); }); ichSchluessel().then((k) => { if (!aus) setIchK(k); }); return () => { aus = true; }; }, [z.mitglied]);
  const gebTag = berlinTag();
  const gebGesendet = (p) => !!ichK && schonGratuliert(z.nachrichten, glueckwunschId(p, gebTag, ichK));
  function gebAktiv() { return gebSelbst && gebEntw && String(txt || "").trim() && !schonGratuliert(z.nachrichten, gebEntw.id) ? gebEntw : null; }
  const ins = (t) => { setTxt(t); setTimeout(() => { fokusAmEnde(eingabe); vorschlaegeZeigen(); }, 0); };   // la proposition dans le champ, curseur à la fin
  const gebSchreiben = (p) => {   // le clic n'envoie RIEN : la saisie s'ouvre, préremplie, modifiable
    if (!z.darfSchreiben || !ichK) return;
    const v = vorschlag(p, gebTag, ichK);
    setGebEntw({ ma: p.ma, id: glueckwunschId(p, gebTag, ichK), andere: andereVorschlaege(p, v.index) });
    ins(v.text);
  };
  const gratulieren = async (p) => {
    if (gebSelbst) { gebSchreiben(p); return; }
    if (!z.darfSchreiben || !ichK || gebBusy) return;
    setGebBusy(p.ma);
    try { const r = await alleSendenSchritt({ server, zustand: z, text: glueckwunschText(p), id: glueckwunschId(p, gebTag, ichK) }); if (r.gesendet) await laden(); }
    catch (e) { console.warn("[alle] geburtstag", e); if (toast) toast(tt("Die Nachricht konnte nicht gesendet werden."), "err"); }
    finally { setGebBusy(null); }
  };
  const karteGeb = feier.length ? <GeburtstagKarte liste={feier} tt={tt} busy={gebBusy} gesendet={gebGesendet} onGratulieren={z.darfSchreiben && ichK ? gratulieren : null}
    {...(gebSelbst ? { selbst: true, entwurf: gebEntw, onVorschlag: ins } : {})} /> : null;

  const zurueckziehen = async (id) => {
    if (!z.darfSchreiben) return;
    try { await server.alleZurueckziehen(id); } catch (e) { console.warn("[alle] zurueckziehen", e); if (toast) toast(tt("Das hat nicht geklappt — bitte erneut versuchen."), "err"); return; }   // rev-chat : l'échec se dit
    await laden();
  };

  // LOT M (11.11.2026) : taper dans la saisie ne redessine plus les bulles (même défaut que TeamFil : chaque lettre refaisait
  // la liste, ses citations et son texte habillé). La liste de la palette est gardée tant que rien de ce qu'une bulle lit n'a
  // changé : messages, citations, bulle touchée, droit d'écrire, langue. Banc : chat/__tests__/lot-m-alle-frappe.test.jsx
  const blasen = useMemo(() => (!palette || !z.mitglied ? null : (
        nachrichten.length ? zitateEinmischen(nachrichten, karte).map((n, i, liste) => {
          const erste = i === 0 || liste[i - 1].wer !== n.wer || !!liste[i - 1].mein !== !!n.mein;
          const zv = kannZitieren ? teamZitatVon(n) : null, wz = !!onWily && !nurLesen && lesbar(n, n.mein);
          return (
            <div key={n.id} className={"mx-bm" + (n.mein ? " me" : "")} data-anker="alle-nachricht" data-id={n.id} data-m={n.id}>
              {!n.mein && erste && <span className="mx-who">{n.wer}{n.seite === "dispo" ? " · " + tt("Dispo") : ""}</span>}
              <div className="mx-bb" onClick={zv || wz ? () => setGewaehlt((x) => (x === n.id ? null : n.id)) : undefined}>
                {n.zitat && <button type="button" className="mx-zitat" data-weg={n.zitat.weg ? "ja" : undefined} onClick={(e) => { e.stopPropagation(); zuZitat(box.current, n.zitat.id); }} data-anker="alle-zitat"><b>{n.zitat.name}</b><span>{n.zitat.weg ? tt(n.zitat.text) : n.zitat.text}</span></button>}
                <span className="mx-txt">{n.zurueckgezogen ? <i>{tt("Nachricht zurückgezogen")}</i> : <>{anhaenge[n.id] && <TeamAnhang ort="alle" id={n.id} a={anhaenge[n.id]} toast={toast} />}<NachrichtText text={ohneDateiname(n.text, anhaenge[n.id])} tt={tt} /></>}</span>
                <span className="mx-tm2">{wann(n.am || n.ts)}
                  {n.mein && !n.zurueckgezogen && z.darfSchreiben &&
                    <button type="button" className="mx-mini" data-anker="alle-zurueckziehen" onClick={() => zurueckziehen(n.id)}>{tt("zurückziehen")}</button>}
                </span>
                {zv && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === n.id ? "ja" : undefined} data-anker="alle-antworten"
                  onClick={(e) => { e.stopPropagation(); setZitat(zv); setGewaehlt(null); if (eingabe.current) eingabe.current.focus(); }}>{"↩ "}{tt("Antworten")}</button>}
                {wz && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === n.id ? "ja" : undefined} data-anker="ma-team.wily-beauftragen"
                  onClick={(e) => { e.stopPropagation(); setGewaehlt(null); if (wilyRuf.current) wilyRuf.current(n); }}>{tt("Wily damit beauftragen")}</button>}
              </div>
            </div>);
        }) : <div className="mx-tempty" data-anker="alle-leer"><Ik d={P_ALLE} /><b>{tt("Noch keine Nachrichten")}</b>
          {z.darfSchreiben && <small>{tt("Schreib unten die erste Nachricht an alle Mitarbeiter.")}</small>}</div>
  // eslint-disable-next-line react-hooks/exhaustive-deps -- zurueckziehen ne lit que z.darfSchreiben, server et laden
  )), [palette, z.mitglied, z.darfSchreiben, nachrichten, karte, kannZitieren, gewaehlt, tt, spr, server, laden, onWily, titel]);

  // LOT M (11.11.2026) — défaut vu par la fenêtre vidéo : « Alle Mitarbeiter » ouvrait un écran VIDE. Sur la palette (Team du
  // Mitarbeiter, plein écran) le composant rendait `null` tant que team_alle_lesen n'avait pas répondu, et pour toujours si la
  // lecture tombait (teamRechte.js `still` rend null) : ni titre, ni retour. La palette garde donc son en-tête et son bouton
  // retour, et DIT son état ; aucun message n'est montré (l'écran ne devine toujours rien). Hors palette : rien, comme avant.
  if (!z.mitglied) return !palette ? null : (
    <div className="mx-chat mx-team-fil mx-team-alle" data-anker="alle-mitarbeiter" data-stand={gelesen ? "unlesbar" : "laedt"}>
      <div className="mx-ch-h">
        {onZurueck && <button type="button" className="mx-ib0" data-a="w-back" aria-label={tt("Zurück")} onClick={onZurueck}><Ik d={P_ZURUECK} /></button>}
        <span className="mx-cav" data-ikone="Alle" style={{ "--c": "var(--mx-team-alle)" }}><Ik d={P_ALLE} /></span>
        <span className="mx-tx"><b data-anker="alle-kopf-name">{titel}</b></span>
      </div>
      <div className="mx-msgs"><div className="mx-tempty" data-anker="alle-stand" role="status"><Ik d={P_ALLE} /><b>{tt(gelesen ? "Zurzeit nicht abrufbar" : "wird geladen …")}</b></div></div>
    </div>);   // pas membre (ou serveur muet) : l'écran ne devine pas
  if (palette) return (
    <div className="mx-chat mx-team-fil mx-team-alle" data-anker="alle-mitarbeiter">
      <div className="mx-ch-h">
        {onZurueck && <button type="button" className="mx-ib0" data-a="w-back" aria-label={tt("Zurück")} onClick={onZurueck}><Ik d={P_ZURUECK} /></button>}
        {bild ? <span className="mx-cav" data-ikone="Alle" role="img" aria-label={titel} style={{ "--c": "var(--mx-team-alle)", backgroundImage: "url(" + bild + ")", backgroundSize: "cover", backgroundPosition: "center" }} data-anker="alle-kopf-bild" />
          : <span className="mx-cav" data-ikone="Alle" style={{ "--c": "var(--mx-team-alle)" }}><Ik d={P_ALLE} /></span>}
        <span className="mx-tx"><b data-anker="alle-kopf-name">{titel}</b><small>{alleKanalKopf(z.zaehler, tt)}</small></span>
      </div>
      <div className="mx-msgs" ref={box}>
        {blasen}
        <WartendeBlasen zeilen={wartend} tt={tt} />
        {karteGeb}
      </div>
      {!z.darfSchreiben ? <div className="mx-ro">{tt(nurLesen ? MA_ANSICHT_SPERRWORT : "Nur lesen")}</div> : (
        <>{zitat && <div className="mx-antw-band" data-anker="alle-zitat-band"><span className="mx-tx"><b>{tt("Antwort an")} {zitat.name}</b><small>{zitat.text}</small></span>
          <button type="button" className="mx-mini" aria-label={tt("Antwort abbrechen")} onClick={() => setZitat(null)}>{"✕"}</button></div>}
        <ChatDiktatZeile d={dikt} text={txt} /><div className="mx-comp mx-wa-comp">
          <WaEmoji onWahl={(x) => { setTxt((t) => t + x); if (eingabe.current) eingabe.current.focus(); }} />
          <NachrichtFeld ref={eingabe} data-anker="alle-text" value={txt} onChange={(e) => setTxt(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }}
            placeholder={tt("Nachricht an alle Mitarbeiter …")} aria-label={tt("Nachricht an alle Mitarbeiter …")} /><ChatDiktatKnopf d={dikt} zu={laeuft} />
          <button type="button" className="mx-sendb" data-anker="alle-senden" aria-label={tt("Senden")} disabled={laeuft || !txt.trim()} onClick={senden}><Ik d={P_SENDEN} /></button>
        </div></>)}
    </div>);
  return (
    <div className="alle-kanal" data-anker="alle-mitarbeiter">
      <div className="alle-kopf"><b>{titel}</b>
        <span className="fns">{alleKanalKopf(z.zaehler, tt)}</span></div>
      <div className="bubbles">
        {nachrichten.map((n) => (
          <div key={n.id} className={"bub" + (n.mein ? " me" : "")} data-anker="alle-nachricht" data-id={n.id}>
            {!n.mein && <div className="bub-n"><MitgliedPastille name={n.wer} size={20} />{n.wer}</div>}
            <div className="bub-t">{n.zurueckgezogen ? <i>{tt("Nachricht zurückgezogen")}</i> : <>{anhaenge[n.id] && <TeamAnhang ort="alle" id={n.id} a={anhaenge[n.id]} toast={toast} />}<NachrichtText text={ohneDateiname(n.text, anhaenge[n.id])} tt={tt} /></>}</div>
            <div className="bub-m">{n.wer}{n.seite === "dispo" ? " · " + tt("Dispo") : ""}
              {n.mein && !n.zurueckgezogen && z.darfSchreiben &&
                <button className="linkbtn del" data-anker="alle-zurueckziehen" onClick={() => zurueckziehen(n.id)}>{tt("zurückziehen")}</button>}
            </div>
          </div>))}
        {karteGeb}
      </div>
      <ChatDiktatZeile d={dikt} text={txt} /><div className="chat-input">
        <textarea ref={eingabe} className="inp chat-ta" rows={2} data-anker="alle-text" readOnly={!z.darfSchreiben} disabled={!z.darfSchreiben}
          placeholder={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : tt("Nachricht an alle Mitarbeiter …")} value={txt}
          onChange={(e) => setTxt(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} />{z.darfSchreiben ? <ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={laeuft} /> : null}
        <button className="btn-prim sendbtn" data-anker="alle-senden" disabled={!z.darfSchreiben || laeuft}
          title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={senden}>{tt("Senden")}</button>
      </div>
    </div>);
}
