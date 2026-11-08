// AUTO — scripts/maquette/extraire.mjs scripts/maquette/ecrans/ma-c1-profil.json (conversion brute)
// Source : maquettes/ma-mitarbeiter-app.html, état « W.tab='profil';W.sheet=null;render() », conteneur .pf-page.
// BRANCHEMENTS (MA-C1, à la main, après la conversion brute) : valeurs réelles et
// gestionnaires du Profil de la prod (App.jsx, MaProfil) — mêmes dépôts, mêmes RPC,
// mêmes gardes `nurLesen` / `viewAs`. Sous une vue empruntée (`viewAs`), aucune
// lecture qui se referme sur la session (auth.uid()) : ni `meine_lohnabrechnungen`,
// ni la table `schulungen`, ni Push, ni « Nicht stören », ni le mot de passe.
import "./ma-c1-profil.css";
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { supabase } from "../../supabase.js";
import { sGet, sSet, schreibFehlerText } from "../../lib/storage.js";
import { compressImage, prepFile, saveFile, getFile, dateiEntfernen, downloadDataUrl } from "../../lib/files.js";
import { rueckmeldung, WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { frage } from "../../lib/frage.js";
import { MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";
import { clean, normTel, formatTel, uid, initials } from "../../lib/format.js";
import { isoDay, today0, berlinTageDiff, anzeigeTag, monthLabel } from "../../lib/dates.js";
import { qualisVon, qualisMit, QUALIS_UNGELESEN_TEXT } from "../../lib/qualisStand.js";
import { eigeneUnterweisungen } from "../../lib/eigene-unterweisungen.js";
import { UNTERWEISUNG_QUELLE, unterweisungenAusAblage } from "../../lib/unterweisung-zeilen.js";
import { meineLohnabrechnungen, abrechnungenAnzeigen } from "../lohn/meineAbrechnungen.js";
import { SCHRIFTEN, SCHRIFT_STUFEN, stufeVerschieben } from "../../lib/ui-schrift.js";
import { getPushStatus, subscribeToPush, unsubscribeFromPush } from "../notifications/push.js";
import { nichtStoerenLesen, nichtStoerenSetzen, nichtStoerenToast } from "../notifications/nichtStoeren.js";
import DateiVorschau from "../../components/DateiVorschau.jsx";

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const tag = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x)) ? anzeigeTag(String(x).slice(0, 10)) : String(x));
const VST = { frei: ["✓", "frei", "g"], plus: ["✚", "möchte gern zusätzlich arbeiten", "b"], nein: ["✕", "nicht verfügbar", "r"] };

export default function MaC1ProfilRoh({ me, data, lohn = [], setStammdaten, toast, qualis, setQualis, verf, setVerf, viewAs, ui: uiRoh, setUi, onTutorial = null, nurLesen = false, fotos = {} }) {
  const ui = uiRoh || {};
  const gesperrt = nurLesen ? { disabled: true, title: tt(MA_ANSICHT_SPERRWORT) } : {};
  const nurLesenFeld = nurLesen ? { readOnly: true, disabled: true, title: tt(MA_ANSICHT_SPERRWORT) } : {};
  const sperrHinweis = () => toast(tt(MA_ANSICHT_SPERRWORT), "warn");
  const meId = me ? me.id : null;
  const [bump, setBump] = useState(0);
  const [qn, setQn] = useState(""); const [qd, setQd] = useState(""); const [qf, setQf] = useState(null);
  const [maVorschau, setMaVorschau] = useState(null);
  const [p1, setP1] = useState(""); const [p2, setP2] = useState(""); const [showP, setShowP] = useState(false); const [busyPw, setBusyPw] = useState(false);
  const [meineUw, setMeineUw] = useState(null);
  const [vomServer, setVomServer] = useState(null);
  const [push, setPush] = useState(null); const [pushBusy, setPushBusy] = useState(false);
  const [ns, setNs] = useState(null);
  const refA = useRef(null), refT = useRef(null), refGeb = useRef(null), refNfN = useRef(null), refNfT = useRef(null), refDatei = useRef(null);
  // Unterweisungen : sous une vue empruntée, le seul magasin (le dossier du
  // Mitarbeiter regardé) — jamais la table que la politique rend à la SESSION.
  useEffect(() => {
    if (!meId) return undefined;
    let vivant = true;
    const lesen = viewAs
      ? sGet(UNTERWEISUNG_QUELLE, null).catch(() => null).then((a) => unterweisungenAusAblage(a, meId))
      : eigeneUnterweisungen(meId);
    lesen.then((r) => { if (vivant) setMeineUw(r); });
    return () => { vivant = false; };
  }, [meId, viewAs]);
  // Bulletins : la RPC se referme sur auth.uid() — sous viewAs elle rendrait ceux
  // de la Disposition. On garde alors la liste du magasin, filtrée sur `me`.
  useEffect(() => {
    if (!meId || viewAs) return undefined;
    let lebt = true;
    meineLohnabrechnungen().then((r) => { if (lebt) setVomServer(r); }).catch(() => {});
    return () => { lebt = false; };
  }, [meId, viewAs]);
  useEffect(() => {
    if (viewAs) return undefined;
    let lebt = true;
    getPushStatus().then((s) => { if (lebt) setPush(s); }).catch(() => { if (lebt) setPush("unsupported"); });
    nichtStoerenLesen().then((r) => { if (lebt) setNs(r); }, () => {});
    return () => { lebt = false; };
  }, [viewAs]);
  if (!me) return <div className="mc1"><div className="mc1-page mc1-pf-page"><div className="mc1-none">{tt("Profil nicht gefunden.")}</div></div></div>;

  const updMe = (extra) => {
    if (nurLesen) return sperrHinweis();
    return setStammdaten({ ...data.stammdaten, mitarbeiter: data.stammdaten.mitarbeiter.map((m) => (m.id === me.id ? { ...m, ...extra } : m)) });
  };
  const speichern = (extra, ok, zurueck) => {
    if (nurLesen) return sperrHinweis();
    rueckmeldung(updMe(extra), "app:stammdaten").then((r) => {
      if (r.ok) toast(r.wartet ? tt(WARTET_TEXT) : tt(ok)); else zurueck();
    }).catch(() => {});
  };
  const feld = (ref, v) => { try { if (ref.current) ref.current.value = v; } catch { /* démonté */ } };
  const saveStart = () => { const v = clean(refA.current ? refA.current.value : ""); if (v !== (me.start || "")) speichern({ start: v }, "Startpunkt aktualisiert — Stammdaten angepasst ✓", () => feld(refA, me.start || "")); };
  const saveTel = () => { const v = normTel(refT.current ? refT.current.value : ""); if (v !== (me.tel || "")) speichern({ tel: v }, "Telefon aktualisiert — Stammdaten angepasst ✓", () => feld(refT, formatTel(me.tel))); };
  const saveGeb = () => { const v = refGeb.current ? refGeb.current.value : ""; if (v !== (me.geburtstag || "")) speichern({ geburtstag: v }, "Geburtstag gespeichert — wir denken an dich!", () => feld(refGeb, me.geburtstag || "")); };
  const saveNotfall = () => {
    const n = clean(refNfN.current ? refNfN.current.value : ""), t = normTel(refNfT.current ? refNfT.current.value : "");
    if (n !== (me.notfallName || "") || t !== (me.notfallTel || "")) speichern({ notfallName: n, notfallTel: t }, "Notfallkontakt gespeichert", () => { feld(refNfN, me.notfallName || ""); feld(refNfT, me.notfallTel || ""); });
  };
  const cycVerf = (iso) => {
    if (nurLesen) return sperrHinweis();
    const my = { ...((verf || {})[me.id] || {}) };
    const cur = my[iso]; const nx = cur === "plus" ? "nein" : cur === "nein" ? undefined : "plus";
    if (nx) my[iso] = nx; else delete my[iso];
    setVerf({ ...(verf || {}), [me.id]: my });
  };
  const meineQ = qualisVon(qualis, me.id);
  const addQuali = async () => {
    if (nurLesen) return sperrHinweis();
    const n = clean(qn); if (!n) return toast(tt("Bezeichnung angeben"), "warn");
    if (!Array.isArray(qualis)) return toast(tt(QUALIS_UNGELESEN_TEXT), "warn");
    try {
      let fileId, fname;
      if (qf) { const pf = await prepFile(qf, 1400); fileId = uid(); await saveFile(fileId, pf); fname = pf.name; }
      const r = await rueckmeldung(setQualis(qualisMit(qualis, { id: uid(), maId: me.id, name: n, ablauf: qd || "", fileId, fname })), "state:qualis");
      if (!r.ok) { if (fileId) dateiEntfernen(fileId).catch(() => {}); return; }
      setQn(""); setQd(""); setQf(null); toast(r.wartet ? tt(WARTET_TEXT) : tt("Nachweis gespeichert"));
    } catch (err) { toast(err.message, "err"); }
  };
  const meine = abrechnungenAnzeigen(viewAs ? null : vomServer, (lohn || []).filter((l) => l.maId === me.id));
  const maAnsehen = async (fileId, nom) => { const f = await getFile(fileId); if (!f) return toast(tt("Datei nicht gefunden"), "err"); setMaVorschau({ ...f, name: f.name || nom }); };
  const down = async (l) => { const f = await getFile(l.fileId); if (!f) return toast(tt("Datei nicht gefunden"), "err"); downloadDataUrl(f.name || `Lohn_${l.monat}.pdf`, f.data); };
  const upFoto = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (nurLesen) { e.target.value = ""; return sperrHinweis(); }
    try { const d = await compressImage(f, 256, 0.85); await sSet("foto:" + me.id, d); fotos[me.id] = d; setBump((b) => b + 1); toast(tt("Profilfoto gespeichert")); }
    catch { toast(tt("Foto konnte nicht verarbeitet werden"), "err"); }
    e.target.value = "";
  };
  const fotoWeg = async () => {
    if (nurLesen) return sperrHinweis();
    if (!await frage({ titel: tt("Profilfoto entfernen?"), text: me.name || "", details: tt("Das Bild wird endgültig gelöscht. Ein neues Foto kann jederzeit hochgeladen werden."), gefahr: true, okLabel: tt("Ja, entfernen") })) return;
    try { await sSet("foto:" + me.id, null); delete fotos[me.id]; setBump((b) => b + 1); toast(tt("Profilfoto entfernt")); } catch (err) { toast(tt(schreibFehlerText(err)), "err"); }
  };
  const savePassword = async () => {
    if (viewAs) return sperrHinweis();
    if (p1.length < 6) return toast(tt("Passwort: mindestens 6 Zeichen"), "warn");
    if (p1 !== p2) return toast(tt("Passwörter stimmen nicht überein"), "warn");
    setBusyPw(true); const { error } = await supabase.auth.updateUser({ password: p1 }); setBusyPw(false);
    if (error) return toast(error.message, "warn");
    setP1(""); setP2(""); toast(tt("Passwort geändert"));
  };
  const pushUmschalten = async () => {
    if (viewAs || pushBusy) return;
    if (push !== "aktiv" && push !== "inaktiv") return toast(tt("Aktivierung fehlgeschlagen"), "warn");
    setPushBusy(true);
    try {
      if (push === "aktiv") { await unsubscribeFromPush(); toast(tt("Benachrichtigungen ausgeschaltet")); }
      else { const r = await subscribeToPush(); if (r.ok) toast(tt("Benachrichtigungen aktiviert ✓")); else toast(tt("Aktivierung fehlgeschlagen"), "warn"); }
    } catch (err) { toast(String((err && err.message) || err), "err"); }
    setPushBusy(false);
    getPushStatus().then(setPush).catch(() => setPush("unsupported"));
  };
  const nsUmschalten = async () => {
    if (viewAs || !ns) return;
    const r = await nichtStoerenSetzen(!ns.an);
    if (r.ok) { setNs({ ...ns, an: r.an }); toast(tt(nichtStoerenToast(r.an))); } else toast(tt("Speichern fehlgeschlagen"), "warn");
  };
  const soc = (data.stammdaten && data.stammdaten.social) || {};
  const href = (u) => (/^https?:\/\//i.test(u) ? u : "https://" + u);
  const oeffnen = (u) => { if (typeof window !== "undefined") window.open(href(u), "_blank", "noopener,noreferrer"); };
  const foto = fotos[me.id];
  const t0 = today0();
  const tage = Array.from({ length: 21 }, (_, i) => new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i));
  const meineVerf = (verf || {})[me.id] || {};
  const vPlus = Object.values(meineVerf).filter((x) => x === "plus").length, vNein = Object.values(meineVerf).filter((x) => x === "nein").length;
  const fs = ui.fsProzent || 100;
  return (
    <div className="mc1">
      <div className="mc1-page mc1-pf-page" style={{zoom: "1"}}>
        <section className="mc1-card mc1-pfs" id="pf-foto" key={bump}>
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">☺</span>
            <span>
              <h3>PROFILFOTO</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-foto">
              {foto ? <span className="mc1-av mc1-xl mc1-img"><img src={foto} alt={"Profilfoto " + (me.name || "")} /></span> : <span className="mc1-av mc1-xl">{initials(me.name || "")}</span>}
              <div>
                <div className="mc1-pf-ac">
                  <label className="mc1-btn mc1-line mc1-sm2" title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}>
                    <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </svg>
                    {tt("Foto ändern")}
                    <input type="file" accept="image/*" id="pfFoto" hidden disabled={nurLesen} onChange={upFoto} />
                  </label>
                  {foto && <button className="mc1-btn mc1-line mc1-sm2" {...gesperrt} onClick={fotoWeg}>{tt("🗑 Foto entfernen")}</button>}
                </div>
                <p className="mc1-hint2">
                  {tt("Dein Foto sehen deine Kolleginnen und Kollegen im Team-Chat sowie die Disposition.")}
                </p>
              </div>
            </div>
          </div>
        </section>
        {(soc.facebook || soc.instagram || soc.tiktok) && <section className="mc1-card mc1-pfs" id="pf-folgen">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">📱</span>
            <span>
              <h3>{tt("JOSAN FOLGEN")}</h3>
              <p>Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.</p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-soc">
              {soc.facebook && <button className="mc1-btn mc1-line" onClick={() => oeffnen(soc.facebook)}>Facebook</button>}
              {soc.instagram && <button className="mc1-btn mc1-line" onClick={() => oeffnen(soc.instagram)}>Instagram</button>}
              {soc.tiktok && <button className="mc1-btn mc1-line" onClick={() => oeffnen(soc.tiktok)}>TikTok</button>}
            </div>
          </div>
        </section>}
        <section className="mc1-card mc1-pfs" id="pf-lohn" data-anker="mitarbeiter-lohnabrechnung">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">≡</span>
            <span>
              <h3>MEINE LOHNABRECHNUNGEN</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            {meine.length ? meine.map((l) => <div className="mc1-mat" key={l.id || l.fileId}>
              <span className="mc1-ri">
                <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                </svg>
              </span>
              <span className="mc1-tx">
                <b>{monthLabel(l.monat)}</b>
                <small>{l.ts ? "bereitgestellt am " + anzeigeTag(String(l.ts).slice(0, 10)) : l.fname}</small>
              </span>
              <button className="mc1-mini" onClick={() => maAnsehen(l.fileId, "Lohn_" + l.monat + ".pdf")}>{tt("ansehen")}</button>
              <button className="mc1-mini" onClick={() => down(l)}>{tt("Herunterladen")}</button>
            </div>) : <div className="mc1-none">{tt("Noch keine Lohnabrechnungen abgelegt — die Disposition stellt sie hier bereit.")}</div>}
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-daten" data-anker="mitarbeiter-meine-daten">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">☰</span>
            <span>
              <h3>MEINE DATEN</h3>
              <p>
                Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-fr">
              <label className="mc1-fld">
                {tt("Startpunkt / Adresse")}
                <input id="pdA" ref={refA} defaultValue={me.start || ""} placeholder={tt("Straße Nr., PLZ Ort")} {...nurLesenFeld} />
              </label>
              <button className="mc1-btn mc1-line mc1-sm2" {...gesperrt} onClick={saveStart}>{tt("Speichern")}</button>
            </div>
            <div className="mc1-pf-fr">
              <label className="mc1-fld">
                {tt("Telefon")}
                <input id="pdT" ref={refT} defaultValue={formatTel(me.tel)} placeholder={tt("+49 …")} inputMode="tel" {...nurLesenFeld} />
              </label>
              <button className="mc1-btn mc1-line mc1-sm2" {...gesperrt} onClick={saveTel}>{tt("Speichern")}</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-nachw">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🎓</span>
            <span>
              <h3>MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)</h3>
              <p>
                Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            {meineQ === null ? <div className="mc1-none">{tt(QUALIS_UNGELESEN_TEXT)}</div> : meineQ.length ? meineQ.map((q) => {
              const dl = q.ablauf ? berlinTageDiff(t0, q.ablauf) : null;
              const [c, lab] = dl == null ? ["p", tt("ohne Ablauf")] : dl < 0 ? ["r", tt("abgelaufen")] : dl <= 30 ? ["o", `noch ${dl} ${dl === 1 ? "Tag" : "Tage"}`] : ["g", "gültig"];
              return <div className="mc1-mat" key={q.id}>
                <span className="mc1-tx">
                  <b>{q.name}</b>
                  <small>{q.ablauf ? tt("gültig bis") + " " + anzeigeTag(q.ablauf) : tt("ohne Ablauf")}</small>
                </span>
                <span className={"mc1-mst mc1-" + c}>{lab}</span>
              </div>;
            }) : <div className="mc1-none">{tt("Noch keine Nachweise hinterlegt.")}</div>}
            <div className="mc1-pf-add">
              <label className="mc1-fld">
                {tt("Bezeichnung (z. B. Sehtest G25)")}
                <input id="nwN" value={qn} onChange={(e) => setQn(e.target.value)} {...nurLesenFeld} />
              </label>
              <label className="mc1-fld">
                {tt("Ablaufdatum")}
                <input id="nwD" type="date" value={qd} onChange={(e) => setQd(e.target.value)} {...nurLesenFeld} />
              </label>
              <button className={"mc1-file" + (qf ? " mc1-ok" : "")} {...gesperrt} onClick={() => { if (nurLesen) return sperrHinweis(); if (refDatei.current) refDatei.current.click(); }}>
                <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 15.5V3.5M7 8l5-5 5 5M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15" />
                </svg>
                <span className="mc1-tx">
                  <b>{qf ? qf.name : tt("Datei (optional)")}</b>
                  <small style={{display: "block", color: "var(--muted)"}}>{qf ? "bereit" : "Foto oder PDF"}</small>
                </span>
              </button>
              <input type="file" accept="image/*,application/pdf" hidden ref={refDatei} disabled={nurLesen} onChange={(e) => setQf(e.target.files?.[0] || null)} />
              <button className="mc1-btn mc1-pri mc1-full" data-anker="mitarbeiter-nachweise" {...gesperrt} onClick={addQuali}>{tt("Speichern")}</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-schul">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🛡</span>
            <span>
              <h3>{"MEINE UNTERWEISUNGEN & SCHULUNGEN"}</h3>
              <p>Was die Verwaltung für dich eingetragen hat — nur zum Lesen (ArbSchG §12).</p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            {meineUw === null ? <div className="mc1-none">{tt("wird geladen …")}</div>
              : !meineUw.ok ? <div className="mc1-none" data-uw-stand="unlesbar">{tt("Zurzeit nicht abrufbar")} · {tt(meineUw.grund)}</div>
              : !meineUw.zeilen.length ? <div className="mc1-none" data-uw-stand="keine">{tt("Noch keine Unterweisung eingetragen.")}</div>
              : meineUw.zeilen.map((z) => <div className="mc1-mat mc1-pf-u" key={z.id}>
              <span className="mc1-tx">
                <b>{z.thema || tt("Unterweisung")}</b>
                <small>
                  {(z.datum ? tag(z.datum) : "—") + (z.bis && z.bis !== z.datum ? " – " + tag(z.bis) : "") + (z.notiz && z.notiz !== "Gruppenschulung" ? " · " + z.notiz : "")}
                </small>
                <small>{[z.gruppe ? tt("Gruppenschulung") : null, z.ablaufAm ? tt("bis") + " " + tag(z.ablaufAm) : null, z.stand === "abgelaufen" ? tt("abgelaufen") : z.stand === "laeuft_ab" ? tt("noch") + " " + z.tage + " " + tt("Tage") : null].filter(Boolean).join(" · ")}</small>
              </span>
            </div>)}
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-anz">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🎨</span>
            <span>
              <h3>ANZEIGE</h3>
              <p>
                Nur auf DIESEM Gerät — dein Thema, deine Schriftgröße und deine Schriftart. Niemand sonst sieht davon etwas.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-row">
              <span>{tt("Hell oder dunkel")}</span>
              <span className="mc1-seg">
                <button aria-pressed={ui.theme !== "dunkel" ? "true" : "false"} onClick={() => setUi({ ...ui, theme: "hell" })}>Hell</button>
                <button aria-pressed={ui.theme === "dunkel" ? "true" : "false"} onClick={() => setUi({ ...ui, theme: "dunkel" })}>Dunkel</button>
              </span>
            </div>
            <div className="mc1-pf-row">
              <span>{tt("Schriftgröße")}</span>
              <span className="mc1-seg">
                <button aria-label={tt("Schrift kleiner")} disabled={fs <= SCHRIFT_STUFEN[0]} onClick={() => setUi({ ...ui, fsProzent: stufeVerschieben(ui.fsProzent, -1) })}>A−</button>
                <button disabled>{fs + " %"}</button>
                <button aria-label={tt("Schrift größer")} disabled={fs >= SCHRIFT_STUFEN[SCHRIFT_STUFEN.length - 1]} onClick={() => setUi({ ...ui, fsProzent: stufeVerschieben(ui.fsProzent, 1) })}>A+</button>
              </span>
            </div>
            <div className="mc1-pf-row">
              <span>{tt("Schriftart")}</span>
              <select id="pfFont" className="mc1-inp2" style={{maxWidth: "170px"}} value={ui.schrift || "standard"} onChange={(e) => setUi({ ...ui, schrift: e.target.value })}>
                {SCHRIFTEN.map((s2) => <option key={s2.id} value={s2.id}>{tt(s2.label)}</option>)}
              </select>
            </div>
            <div className="mc1-pf-row">
              <small className="mc1-hint2">{tt("Diese drei Einstellungen bleiben auf diesem Gerät.")}</small>
              <button className="mc1-btn mc1-line mc1-sm2" data-a="anzReset">Wie im Haus</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-notf" data-anker="mitarbeiter-sprache-notfall">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🌐</span>
            <span>
              <h3>{"GEBURTSTAG & NOTFALLKONTAKT"}</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-fr">
              <label className="mc1-fld">
                {tt("Geburtstag")}
                <input id="pfGeb" type="date" ref={refGeb} defaultValue={me.geburtstag || ""} {...nurLesenFeld} />
              </label>
              <button className="mc1-btn mc1-line mc1-sm2" {...gesperrt} onClick={saveGeb}>{tt("Speichern")}</button>
            </div>
            <label className="mc1-fld">
              {tt("Notfallkontakt — Name")}
              <input id="nfN" ref={refNfN} defaultValue={me.notfallName || ""} placeholder={tt("z. B. Ehepartner, Eltern …")} {...nurLesenFeld} />
            </label>
            <label className="mc1-fld">
              {tt("Notfallkontakt — Telefon")}
              <input id="nfT" ref={refNfT} defaultValue={me.notfallTel || ""} placeholder={tt("+49 …")} inputMode="tel" {...nurLesenFeld} />
            </label>
            <button className="mc1-btn mc1-line mc1-full" {...gesperrt} onClick={saveNotfall}>{tt("Speichern")}</button>
            <p className="mc1-hint2">
              {tt("Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.")}
            </p>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-verf">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">📅</span>
            <span>
              <h3>MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN</h3>
              <p>
                Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-vgrid" data-anker="ma-verfuegbarkeit">
              {tage.map((d) => {
                const iso = isoDay(d), st = meineVerf[iso] || "frei", [sy, txt, c] = VST[st] || VST.frei, wd = WT[(d.getDay() + 6) % 7], k = d.getDate() + "." + (d.getMonth() + 1) + ".";
                return <button key={iso} className={"mc1-vd mc1-" + c} aria-label={`${wd} ${k}: ${txt}`} {...gesperrt} onClick={() => cycVerf(iso)}>
                  <small>{wd}</small>
                  <b>{k}</b>
                  <i>{sy}</i>
                </button>;
              })}
            </div>
            <div className="mc1-vleg">
              <span className="mc1-b">
                <i>✚</i>
                {vPlus} {tt("Tage möchte arbeiten")}
              </span>
              <span className="mc1-r">
                <i>✕</i>
                {vNein} {tt("Tage nicht verfügbar")}
              </span>
              <span>
                <i>·</i>
                Aus dem Wochenplan deiner Schichten
              </span>
            </div>
            <p className="mc1-hint2">
              {tt("✓ frei · ✚ möchte gern zusätzlich arbeiten · ✕ nicht verfügbar. Kein Ersatz für einen Urlaubsantrag!")}
            </p>
          </div>
        </section>
        {!viewAs && <section className="mc1-card mc1-pfs" id="pf-push" data-anker="ma-profil.benachrichtigungen">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🔔</span>
            <span>
              <h3>{tt("BENACHRICHTIGUNGEN")}</h3>
              <p>
                {tt("Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.")}
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <button className="mc1-tgl" disabled={pushBusy || push === null} onClick={pushUmschalten}>
              <span className="mc1-grow">
                <b>{push === "aktiv" ? "🔔 Push ist aktiv" : "🔕 Push aufs Handy"}</b>
              </span>
              <span className="mc1-switch" role="switch" aria-checked={push === "aktiv" ? "true" : "false"} />
            </button>
            {ns && ns.moeglich && <button className="mc1-tgl" onClick={nsUmschalten}>
              <span className="mc1-grow">
                <b>🌙 {tt("Nicht stören außerhalb meiner Schichten")}</b>
                <br />
                <small>
                  Kommt trotzdem sofort: Notfall, Änderungen an deiner Schicht von heute oder morgen, „Dringend“.
                </small>
              </span>
              <span className="mc1-switch" role="switch" aria-checked={ns.an ? "true" : "false"} />
            </button>}
          </div>
        </section>}
        {!viewAs && <section className="mc1-card mc1-pfs" id="pf-pw">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">✱</span>
            <span>
              <h3>{tt("Passwort ändern")}</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <label className="mc1-fld">
              {tt("Neues Passwort")}
              <input id="pw1" type={showP ? "text" : "password"} autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} />
            </label>
            <label className="mc1-fld">
              {tt("Wiederholen")}
              <input id="pw2" type={showP ? "text" : "password"} autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} />
            </label>
            <div className="mc1-pf-row">
              <button className="mc1-lnk" onClick={() => setShowP((s) => !s)}>{showP ? tt("verbergen") : tt("Passwort anzeigen")}</button>
              <small className="mc1-hint2">{tt("Mindestens 6 Zeichen. Ändert dein Login-Passwort.")}</small>
            </div>
            <button className="mc1-btn mc1-pri mc1-full" disabled={busyPw} onClick={savePassword}>{busyPw ? "…" : tt("Passwort speichern")}</button>
          </div>
        </section>}
        <div className="mc1-pf-foot">
          {!viewAs && typeof onTutorial === "function" && <button className="mc1-lnk" data-anker="ma-profil-tutorial" onClick={onTutorial}>Ersteinrichtung ansehen (erste Anmeldung)</button>}
          <button className="mc1-btn mc1-line mc1-full" data-a="pfGo" data-v="ab">Abmelden</button>
          <div>
            <button className="mc1-lnk" data-a="toast" data-v="Impressum öffnet als Seite">Impressum</button>
            {" · "}
            <button className="mc1-lnk" data-a="toast" data-v="Datenschutzerklärung öffnet als Seite">Datenschutz</button>
          </div>
        </div>
        <div style={{height: "6px"}} />
      </div>
      {maVorschau && <DateiVorschau file={maVorschau} name={maVorschau.name} onClose={() => setMaVorschau(null)} />}
    </div>
  );
}
