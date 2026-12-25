// ============================================================
//  SakraKanal — canal groupe LN-Management ↔ tous les Sakras (P4/P6, cahier §14).
//  « comme un groupe » : le LN-Manager écrit à tous les Sakras ; la
//  Geschäftsführung, l'Administrator et le Teamleiter y participent.
//  Version légère : un seul fil (state:sakrakanal), pas de sous-conversations.
//
//  P6 : annonces ÉPINGLÉES de la direction (gepinnt), temps réel (broadcast)
//  et boutons d'appel (tel:/WhatsApp) sur chaque membre — Wortlaut §14 + §16.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js"; import TeamAnhang from "../../chat/components/TeamAnhang.jsx"; import { FADEN_SAKRA, fadenAnhangVon, ohneDateiname } from "../../chat/teamAnhang1225.js";   // Z3 25.12. : photo et document du canal
import { berlinZeit } from "../../../lib/dates.js"; import { lnAuditFixAn } from "../auditFix1208.js"; import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";   // M3 GROS-3 n°27 (clé ln:audit_fix_1208) : la personne, pas le libellé du profil
import { aktiveBaustellenNamen } from "../../../lib/woche.js";
import { nachrichtZiele } from "../kanal.js"; import { frage } from "../../../lib/frage.js";   // T49 : retirer demande confirmation
import { useSakraKanal } from "../hooks.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { SAKRA_KANAL_KEY } from "../kanalRepository.js";   // T28 (12.11) : la panne n'est pas « rien »
import ContactActions from "../../../components/ContactActions.jsx"; import { DROLE_LABEL, DROLE_IC } from "../../../lib/roles.js"; import { alsGelesenLeise, pinUmschalten } from "../kanalGesten.js";   // REV-LN 1111 · D7

// 16.10.2026 (BUGS-947 · Gate Sweep ⑧) — LA CLEF DU GESTE. Un envoi lent
// (dix secondes depuis un chantier) laisse la phrase dans le champ et le
// bouton cliquable : l'auteur appuie encore, et le garde des quatre secondes
// de la porte ne reconnait plus son jumeau. La clef, portée dans la charge,
// la fait reconnaitre sans horloge. Elle EST gardée dans un ref, contrairement
// à `Zeiterfassung.jsx` : là-bas un geste neuf passe par une boite neuve,
// ici c'est la MÊME phrase, dans le MÊME champ, qui n'est pas encore partie.
// Elle se remet à zéro au succès ET dès que la phrase ou l'adresse change —
// sans quoi une phrase corrigée après un échec se ferait avaler par la
// réponse « déjà posté » de la première.
const neuerRuf = () => "r-kanal-" + Math.random().toString(36).slice(2, 12)
  + "-" + Date.now().toString(36);

const ROLLE_LABEL = { lnb: "LN-Management", chefin: "Geschäftsführung", master: "Administrator",
  teamleiter: "Teamleitung", sakra: "Sakra", einsatzleiter: DROLE_LABEL.einsatzleiter };   // REV-LN 1111 · D7 : « einsatzleiter » ne s'affiche plus brut
const ROLLE_IC = { lnb: "✅", chefin: "💼", master: "👑", teamleiter: "🧭", sakra: "⭐", einsatzleiter: DROLE_IC.einsatzleiter };

/** Der Text einer Nachricht und ihre Dateien aus Team (`dateien` : { id, name, mime, groesse }). */
function KanalInhalt({ m }) { const l = (Array.isArray(m.dateien) ? m.dateien : []).map(fadenAnhangVon).filter(Boolean); return <>{l.map((x) => <TeamAnhang key={x.id} ort={FADEN_SAKRA} id={x.id} a={x} />)}{ohneDateiname(m.text, l[0])}</>; }

export default function SakraKanal({ data, mich, toast }) {
  const kanal = useSakraKanal(data, lnAuditFixAn() && mich ? { ...mich, name: akteurPerson(mich.name) || akteurPerson(verlaufAkteur()) || "" } : mich); const zuruecknehmen = async (m) => { const a = await frage({ titel: tt("Nachricht zurücknehmen?"), text: String(m.text || "").slice(0, 120), details: tt("Alle sehen danach „Nachricht zurückgenommen“. Im Verlauf bleibt sie vermerkt."), eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Zurücknehmen") }); if (!a || !a.ok) return; await kanal.zuruecknehmen(m.id, String(a.text || "").trim()).then(() => { toast && toast(tt("Nachricht zurückgenommen")); }, (e) => { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }); };   // T49 (promesse à deux issues : le banc l09 lit le bloc d’erreur de l’envoi, qui doit rester le premier du fichier)
  const [txt, setTxt] = useState("");
  const [zeigeMitglieder, setZeigeMitglieder] = useState(false);
  const endRef = useRef(null);

  // Marquer lus à l'ouverture, défiler en bas quand le fil change.
  useEffect(() => { alsGelesenLeise(kanal); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ block: "end" }); },
    [kanal.nachrichten.length]);

  // Cahier §5 + Bloc 8 (mission 48) : destinataires — aucun = tout le canal,
  // UN ou PLUSIEURS choisis par chips. + rattachement optionnel à une Baustelle.
  const [ziele, setZiele] = useState([]); // [{id,name}]
  const [anBaustelle, setAnBaustelle] = useState("");
  // La clef de l'envoi en cours : une seule par phrase composée (voir en tête).
  const rufRef = useRef("");
  const neueGeste = () => { rufRef.current = ""; };
  const zielHinzu = (key) => {
    neueGeste();
    if (!key) return;
    const m = (kanal.mitglieder || []).find((x) => (x.id || x.name) === key);
    if (!m) return;
    setZiele((z) => z.some((x) => (x.id || x.name) === (m.id || m.name)) ? z
      : [...z, { id: m.id || null, name: m.name }]);
  };
  // 16.10.2026 (BUGS-947 S157-6) — LE TEXTE TAPE NE S'EFFACE PLUS AVANT QUE
  // LE MESSAGE SOIT PARTI. Le champ etait vide des le premier instant, puis
  // l'envoi echouait (hors ligne, porte fermee) : la phrase ecrite a la main
  // etait perdue et personne ne le disait. Le vidage se fait maintenant apres
  // la reponse de la porte, et un echec rend la phrase a son auteur.
  const senden = async () => {
    const t = txt.trim();
    if (!t) return;
    if (!rufRef.current) rufRef.current = neuerRuf();
    try {
      await kanal.senden(t, {
        ...(ziele.length ? { an: ziele.length === 1 ? ziele[0] : ziele } : {}),
        ...(anBaustelle ? { baustelleRef: { baustelle: anBaustelle } } : {}),
        clientRequestId: rufRef.current,
      });
    } catch (err) {
      // La clef SURVIT à l'échec : réappuyer sur Senden est le même geste.
      toast && toast(String((err && err.message) || err), "err");
      return;
    }
    rufRef.current = "";
    setTxt("");
    toast && toast(ziele.length
      ? tt("Nachricht an") + " " + ziele.map((z) => z.name).join(", ") + " " + tt("gesendet")
      : tt("Nachricht an den Sakra-Kanal gesendet"));
    setZiele([]); setAnBaustelle("");
  };
  const onKey = (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); senden(); } };

  const pinToggle = async (m) => {
    await pinUmschalten(kanal, m, toast, tt);   // REV-LN 1111 · D7 : un refus de la porte se dit (avant : promesse sans catch)
    /* le toast de succès est posé par pinUmschalten */
  };

  // Bloc 2/8 : date COMPLÈTE + heure, Europe/Berlin — jamais un jour/mois nu.
  const zeit = (ts) => berlinZeit(ts);
  const baustellen = useMemo(() => aktiveBaustellenNamen((data && data.weeks) || []), [data]);

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("💬")}</span><span className="sec-t">{tt("SAKRA-Kanal — Gruppe mit allen SAKRAs und BÜPs")}</span></div>
      <div className="sec-sub">{tt("Gemeinsamer Kanal des LN-Managements mit allen, die einen Leistungsnachweis tragen — Sakras UND BÜPs (325/350). Geschäftsführung, Administrator und Teamleitung sind Mitglieder und können mitschreiben.")}</div>
      <div className="sec-b">
        <div className="kanal">
          <div className="kanal-head">
            <b>{kanal.mitglieder.length}</b> {tt("Sakras & BÜPs")}
            <button className="linkbtn" style={{ marginLeft: 10 }} onClick={() => setZeigeMitglieder((v) => !v)}>
              {zeigeMitglieder ? tt("Mitglieder ausblenden ▴") : tt("Mitglieder & Kontakt ▾")}
            </button>
            <span className="grow" />
            <span className="kanal-mem">
              {["lnb", "chefin", "master"].map((r) => <span key={r} className="wchip">{ROLLE_IC[r]} {tt(ROLLE_LABEL[r])}</span>)}
            </span>
          </div>

          {/* Liste des membres avec contact direct (📞 Anrufen, WhatsApp, E-Mail) — destinataires précis.
              06.11.2026 : l'appel revient (ContactActions l'active par défaut), la décision 18.07 est remplacée. */}
          {zeigeMitglieder && (
            <div className="kanal-mitglieder">
              {kanal.mitglieder.length
                ? kanal.mitglieder.map((m) => (
                    <div key={m.name} className="kanal-mitglied">
                      <span className="km-name">⭐ {m.name}</span>
                      {(m.tel || m.mail)
                        ? <ContactActions name={m.name} tel={m.tel} mail={m.mail} size="sm" showLabel={false}
                            waMsg={tt("Hallo, kurze Frage zum Leistungsnachweis:")} />
                        : <span className="fns">{tt("keine Kontaktdaten")}</span>}
                    </div>
                  ))
                : <div className="empty">{tt("Noch niemand mit Leistungsnachweis im Plan.")}</div>}
            </div>
          )}

          {/* Annonces épinglées de la direction (gepinnt) — en tête du canal. */}
          {kanal.gepinnt.length > 0 && (
            <div className="kanal-pins">
              {kanal.gepinnt.map((m) => (
                <div key={"pin-" + m.id} className="kanal-pin">
                  <span className="kanal-pin-ic">📌</span>
                  <div className="kanal-pin-b">
                    <div className="kanal-pin-h">
                      <b>{ROLLE_IC[m.vonRolle] || "⭐"} {m.vonName}</b>
                      <span className="kanal-b-ts">{zeit(m.ts)}</span>
                    </div>
                    <div><KanalInhalt m={m} /></div>
                  </div>
                  {kanal.darfPinnen && (
                    <button aria-label={tt("Anpinnung entfernen")} className="linkbtn" title={tt("Anpinnung entfernen")} onClick={() => pinToggle(m)}>✕</button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="kanal-thread">
            <div className="kanal-msgs">
              {/* 04.11.2026 · AUD-D08-419 : un message épinglé se lit UNE fois, en tête (4 messages → 6 blocs) */}
              {kanal.nachrichten.some((m) => !m.gepinnt)
                ? kanal.nachrichten.filter((m) => !m.gepinnt).map((m) => {
                    const mine = kanal.michId && m.vonId === kanal.michId;
                    const rolle = m.vonRolle && m.vonRolle !== "sakra";
                    const rolleText = rolle ? tt(ROLLE_LABEL[m.vonRolle] || DROLE_LABEL[m.vonRolle] || m.vonRolle) : "";   // AUD-D08-419 : « LN-Management · LN-Management » — le rôle ne se répète pas
                    return (
                      <div key={m.id} className={"kanal-b" + (mine ? " mine" : rolle ? " rolle" : "") + (m.gepinnt ? " gepinnt" : "")}>
                        <div className="kanal-b-h">
                          <span className="kanal-b-von">{ROLLE_IC[m.vonRolle] || "⭐"} {m.vonName}
                            {rolle && String(rolleText).trim() !== String(m.vonName || "").trim() ? ` · ${rolleText}` : ""}</span>
                          <span className="kanal-b-ts">
                            {m.gepinnt && <span title={tt("angepinnt")}>📌 </span>}{zeit(m.ts)}
                            {kanal.darfPinnen && (
                              <button aria-label={m.gepinnt ? tt("Anpinnung entfernen") : tt("Anpinnen")} className="linkbtn kanal-pinbtn" title={m.gepinnt ? tt("Anpinnung entfernen") : tt("Anpinnen")}
                                onClick={() => pinToggle(m)}>{m.gepinnt ? "📌✕" : "📌"}</button>
                            )}{kanal.darfZurueck && kanal.darfZurueck(m) && <button aria-label={tt("Nachricht zurücknehmen")} className="linkbtn kanal-pinbtn" data-anker="ln.kanal.zuruecknehmen" data-id={m.id} title={tt("Nachricht zurücknehmen")} onClick={() => zuruecknehmen(m)}>↩</button>}
                          </span>
                        </div>
                        {(() => { const z = nachrichtZiele(m);
                          return (z.length > 0 || m.baustelleRef || (m.schichtRef && m.schichtRef.baustelle)) ? (
                            <div className="fns">
                              {z.length > 0 && <span>→ {z.map((x) => x.name).join(", ")}</span>}
                              {m.baustelleRef && <span className="wchip"> 🚧 {m.baustelleRef.baustelle}</span>}
                              {m.schichtRef && m.schichtRef.baustelle && <span className="wchip"> 🚧 {m.schichtRef.baustelle}</span>}
                            </div>) : null; })()}
                        <div>{m.zurueckgenommen ? <i className="fns">{tt(m.text)}</i> : <KanalInhalt m={m} />}</div>
                      </div>);
                  })
                : kanal.gepinnt.length ? null : <LeerOderFehlerSchalter quelle={SAKRA_KANAL_KEY}><div className="empty">{tt("Noch keine Nachrichten — starte die Unterhaltung mit den Sakras und BÜPs.")}</div></LeerOderFehlerSchalter>}
              <div ref={endRef} />
            </div>
            <div className="kanal-compose no-print">
              {/* Bloc 8 : une personne précise OU PLUSIEURS destinataires (chips). */}
              <div className="kf-lt-akt" style={{ marginBottom: 4 }}>
                <JosanWahl className="inp no-print w-kurz" value=""
                  onChange={(e) => zielHinzu(e.target.value)}
                  title={tt("Eine Nachricht kann EINE Person oder MEHRERE gezielt erreichen — archiviert mit Datum, Absender und Empfängern")}>
                  <option value="">{ziele.length ? tt("+ weiterer Empfänger") : tt("An alle im Kanal")}</option>
                  {(kanal.mitglieder || []).map((m) => <option key={m.id || m.name} value={m.id || m.name}>@ {m.name}</option>)}
                </JosanWahl>
                {ziele.map((z) => (
                  <span key={z.id || z.name} className="wchip">@ {z.name}
                    <button className="linkbtn" style={{ marginLeft: 4 }} aria-label={tt("Entfernen")}
                      onClick={() => { neueGeste();
                        setZiele((l) => l.filter((x) => (x.id || x.name) !== (z.id || z.name))); }}>✕</button></span>))}
                {/* Bloc 8 : rattacher le message à une BAUSTELLE (sans Schicht précise). */}
                <JosanWahl className="inp no-print w-kurz" value={anBaustelle}
                  onChange={(e) => { neueGeste(); setAnBaustelle(e.target.value); }} title={tt("Nachricht an eine Baustelle heften — im Baustellen-Postfach wiederfindbar")}>
                  <option value="">{tt("🚧 ohne Baustelle")}</option>
                  {baustellen.map((b) => <option key={b} value={b}>🚧 {b}</option>)}
                </JosanWahl>
              </div>
              <textarea className="inp" rows={2} value={txt} onChange={(e) => { neueGeste(); setTxt(e.target.value); }} onKeyDown={onKey}
                placeholder={tt("Nachricht an alle Sakras und BÜPs … (Strg/⌘ + Enter zum Senden)")} />
              <button className="btn-mini" disabled={!txt.trim()} onClick={senden}>{tt("Senden")}</button>
            </div>
          </div>
          <div className="hint">{tt("Nachrichten in Echtzeit. Für dringende Absprachen die Kontakt-Buttons oben bei den Mitgliedern nutzen (WhatsApp/E-Mail).")}</div>
        </div>
      </div>
    </section>);
}
