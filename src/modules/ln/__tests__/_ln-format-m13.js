// ============================================================
//  M13 format LN 04.12, ordre propriétaire (cahier DESIGN-PROJEKTE-LN-1204 règles 8/9), décision M3.
//  Les bancs de M9 qui figent EN TEXTE la vue LN et ses deux cartes (LN-STRUKTUR A et C : md5, nombre de lignes, paires exactes)
//  reconstruisent « le fichier d'avant ». Le format LN de M13 ne touche dans ces trois fichiers QUE la présentation :
//   · LnManagementView.jsx : (tour 2, 04.12) la tuile du Postfach — l'icône 📥 au lieu du nombre « 266 », le titre en casse
//     normale (« Leistungsnachweis-Postfach ») ; la puce « Quelle » (classe ln-quelle à la place du style en ligne, sans l'emoji de la source) ;
//     l'import de LnIkon à la place de celui de lesbarAufHell (même ligne) ; dans la section Tankbelege, les emoji
//     (⛽ 🛠 🗓 🔑 👁 🗑 ⏳ 📝) deviennent les icônes du module ou s'effacent des puces et des <option>.
//   · EintragKarte.jsx / BoxKarte.jsx : les emoji deviennent <LnIkon> ; la puce de statut sans son emoji ; la ligne des jours
//     porte la classe ln-card-tage (sa mise en ligne flex passe en CSS) ; HOTFIX 04.12 « où est le zuordnung » : le repli
//     « Zuordnen … » (details) devient un bloc visible « Zuordnen: », « Manuell zuordnen » en action principale (btn-dark) ; l'encart Vorschlag de Fehlend (C-2) perd sa bordure moutarde en ligne (filet discret en CSS) ; la ligne « horaire · Kunde · A-Nr » ne répète plus le Kunde quand il est la Baustelle (règle 8).
//  Aucune condition, aucun handler, aucun texte métier, aucun data-anker ne change.
//  vorM13(s) défait EXACTEMENT ces changements, paire par paire, AVANT les reconstructions de M9 : leurs empreintes restent
//  celles de M9, inchangées. Une paire est une ligne changée avec, si besoin, ses voisines inchangées (pour être unique dans
//  le fichier ET dans la concaténation vue + cartes). Un fichier dont les paires ne sont pas toutes là, une fois chacune,
//  fait lever — rien ne s'affaiblit en silence. Absent du texte (toutes les paires à 0) : le texte n'est pas ce fichier.
//  Généré depuis le diff 5a569445de → m13/ln-format-1204 ; à régénérer si ces fichiers changent encore.
// ============================================================
import { vorMa3Ln } from "../../../__tests__/_ma3-nicht-gelesen-1223.js"; import { ohneRollen16 } from "./_ohne-rollen16.js";   // C2-ROLLEN16 (23.12)
import { vorZielA2Box } from "./_ln-ziel-a2-1223.js"; import { vorVerbunden } from "./_ln-verbunden-1223.js"; import { vorGros3 } from "./_ln-gros3-1208.js";   // M3 gros-3 (08.12) : la couche la plus récente se défait en premier
export const PAARE_M13 = Object.freeze({
 "LnManagementView.jsx": [
  [
   "        <Sec n=\"📥\" t=\"Leistungsnachweis-Postfach\" anker=\"ln.postfach\"",
   "        <Sec n=\"266\" t=\"LEISTUNGSNACHWEIS-POSTFACH\" anker=\"ln.postfach\""
  ],
  [
   "import LnIkon from \"./LnIkon.jsx\";   // M13 format LN 04.12, ordre propriétaire (cahier DESIGN-PROJEKTE-LN-1204 règles 8/9), décision M3 : lesbarAufHell n'est plus importé — la puce « Quelle » prend ses couleurs des jetons (lnModul.js, .wchip.ln-quelle)",
   "import { lesbarAufHell } from \"../../../lib/farbeLesbar.js\";"
  ],
  [
   "  return <span className=\"wchip ln-quelle\"\n    title={tt(m.hinweis || \"Herkunft des Leistungsnachweises\")} data-anker=\"lnb-quelle\" data-quelle={quelle}>{tt(\"Quelle\")}: {tt(m.label)}{m.zusatz ? <> · {tt(m.zusatz)}</> : null}</span>;   // P75 · QCM D6 : « Digital » mit klarem Hinweis (m.hinweis/zusatz n'existent que sous AN ln:digital_hinweis)",
   "  return <span className=\"wchip\" style={{ background: C.primPale, color: lesbarAufHell(C.primDeep) }}\n    title={tt(m.hinweis || \"Herkunft des Leistungsnachweises\")} data-anker=\"lnb-quelle\" data-quelle={quelle}>{tt(\"Quelle\")}: {m.ic} {tt(m.label)}{m.zusatz ? <> · {tt(m.zusatz)}</> : null}</span>;   // P75 · QCM D6 : « Digital » mit klarem Hinweis (m.hinweis/zusatz n'existent que sous AN ln:digital_hinweis)"
  ],
  [
   "      <div className=\"ln-panel-t\"><LnIkon name=\"baustelle\" />{tt(\"Tankbeleg zuordnen\")}</div>",
   "      <div className=\"ln-panel-t\">🛠 {tt(\"Tankbeleg zuordnen\")}</div>"
  ],
  [
   "        <button className={\"btn-mini\" + (modus === \"manuell\" ? \" green\" : \"\")} onClick={() => setModus(\"manuell\")}><LnIkon name=\"baustelle\" />{tt(\"Ein Kasten\")}</button>\n        <button className={\"btn-mini\" + (modus === \"zeitraum\" ? \" green\" : \"\")} onClick={() => setModus(\"zeitraum\")}><LnIkon name=\"kalender\" />{tt(\"Leistungszeitraum\")}</button>\n        <button className={\"btn-mini\" + (modus === \"anr\" ? \" green\" : \"\")} onClick={() => setModus(\"anr\")}><LnIkon name=\"schluessel\" />{tt(\"Nach A-Nummer\")}</button>",
   "        <button className={\"btn-mini\" + (modus === \"manuell\" ? \" green\" : \"\")} onClick={() => setModus(\"manuell\")}>🛠 {tt(\"Ein Kasten\")}</button>\n        <button className={\"btn-mini\" + (modus === \"zeitraum\" ? \" green\" : \"\")} onClick={() => setModus(\"zeitraum\")}>🗓 {tt(\"Leistungszeitraum\")}</button>\n        <button className={\"btn-mini\" + (modus === \"anr\" ? \" green\" : \"\")} onClick={() => setModus(\"anr\")}>🔑 {tt(\"Nach A-Nummer\")}</button>"
  ],
  [
   "            ? zeitraumCovered.map((c) => <span key={c.key} className=\"wchip blue\">{c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}</span>)",
   "            ? zeitraumCovered.map((c) => <span key={c.key} className=\"wchip blue\">🛠 {c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}</span>)"
  ],
  [
   "              {anrListe.map((a) => <option key={a.anr} value={a.anr}>{`${a.anr} · ${a.anzahl} ${tt(\"Baustellen\")}`}</option>)}",
   "              {anrListe.map((a) => <option key={a.anr} value={a.anr}>{`🔑 ${a.anr} · ${a.anzahl} ${tt(\"Baustellen\")}`}</option>)}"
  ],
  [
   "            ? anrCovered.map((c) => <span key={c.key} className=\"wchip blue\">{c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}</span>)",
   "            ? anrCovered.map((c) => <span key={c.key} className=\"wchip blue\">🛠 {c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}</span>)"
  ],
  [
   "        <b className=\"ln-card-t\"><LnIkon name=\"tank\" />{b.maName}</b>",
   "        <b className=\"ln-card-t\">⛽ {b.maName}</b>"
  ],
  [
   "              ? <span className=\"wchip green\">{b.ziele.length} {tt(\"Kästen\")}{b.modus === \"anr\" && b.anr ? ` · A-Nr. ${b.anr}` : \"\"}</span>\n              : <span className=\"wchip green\">{b.baustelle}</span>)",
   "              ? <span className=\"wchip green\">🛠 {b.ziele.length} {tt(\"Kästen\")}{b.modus === \"anr\" && b.anr ? ` · A-Nr. ${b.anr}` : \"\"}</span>\n              : <span className=\"wchip green\">🛠 {b.baustelle}</span>)"
  ],
  [
   "          {b.ziele.map((z) => <span key={z.baustelleKey} className=\"wchip blue\">{z.baustelle}</span>)}",
   "          {b.ziele.map((z) => <span key={z.baustelleKey} className=\"wchip blue\">🛠 {z.baustelle}</span>)}"
  ],
  [
   "      {b.zugeordnet && b.note && <div className=\"ln-card-z\">„{b.note}“</div>}",
   "      {b.zugeordnet && b.note && <div className=\"ln-card-z\">📝 „{b.note}“</div>}"
  ],
  [
   "        <button className=\"btn-mini\" onClick={() => start(b)}>{b.zugeordnet ? \"✎ \" + tt(\"Zuordnung ändern\") : <><LnIkon name=\"baustelle\" />{tt(\"Baustellenkasten zuordnen\")}</>}</button>",
   "        <button className=\"btn-mini\" onClick={() => start(b)}>{b.zugeordnet ? \"✎ \" + tt(\"Zuordnung ändern\") : \"🛠 \" + tt(\"Baustellenkasten zuordnen\")}</button>"
  ],
  [
   "        <button className=\"linkbtn\" onClick={() => oeffnen(b)}><LnIkon name=\"auge\" />{tt(\"öffnen\")}</button>\n        <button className=\"linkbtn del\" onClick={() => mgmt.tankbelegDateiLoeschen(b)} data-anker=\"ln.ln-management.tankbeleg-datei-loeschen\" data-ln-management-key={b.belegId}><LnIkon name=\"loeschen\" />{tt(\"Datei löschen\")}</button>",
   "        <button className=\"linkbtn\" onClick={() => oeffnen(b)}>👁 {tt(\"öffnen\")}</button>\n        <button className=\"linkbtn del\" onClick={() => mgmt.tankbelegDateiLoeschen(b)} data-anker=\"ln.ln-management.tankbeleg-datei-loeschen\" data-ln-management-key={b.belegId}>🗑 {tt(\"Datei löschen\")}</button>"
  ],
  [
   "        {lnStrukturAn() && vorschlaegeOffen.map((b) => (<div key={b.belegId} className=\"drow\" data-anker=\"ln.struktur.tankbeleg-vorschlag\" data-ln-management-key={b.belegId}><span className=\"b w150\"><LnIkon name=\"tank\" />{b.maName}</span><span>{eur(b.belegBetrag)}</span><span className=\"grow fns\"><LnIkon name=\"baustelle\" />{kastenTitel(b.baustelleKey) || b.baustelle || \"\"}</span><span className=\"wchip amber\">{tt(\"Vorschlag — noch nicht freigegeben\")}</span><button className=\"linkbtn\" onClick={() => start(b)}>✎ {tt(\"ändern\")}</button>{darfFreigeben && <button className=\"linkbtn\" onClick={() => mgmt.tankbelegZuordnungFreigeben(b)} data-anker=\"ln.ln-management.tankbeleg-zuordnung-freigeben\">✓ {tt(\"freigeben\")}</button>}{darfFreigeben && <button className=\"linkbtn del\" onClick={() => mgmt.tankbelegZuordnungVerwerfen(b)} data-anker=\"ln.ln-management.tankbeleg-zuordnung-verwerfen\">✕ {tt(\"verwerfen\")}</button>}{PickPanel(b)}</div>))}",
   "        {lnStrukturAn() && vorschlaegeOffen.map((b) => (<div key={b.belegId} className=\"drow\" data-anker=\"ln.struktur.tankbeleg-vorschlag\" data-ln-management-key={b.belegId}><span className=\"b w150\">⛽ {b.maName}</span><span>{eur(b.belegBetrag)}</span><span className=\"grow fns\">🛠 {kastenTitel(b.baustelleKey) || b.baustelle || \"\"}</span><span className=\"wchip amber\">⏳ {tt(\"Vorschlag — noch nicht freigegeben\")}</span><button className=\"linkbtn\" onClick={() => start(b)}>✎ {tt(\"ändern\")}</button>{darfFreigeben && <button className=\"linkbtn\" onClick={() => mgmt.tankbelegZuordnungFreigeben(b)} data-anker=\"ln.ln-management.tankbeleg-zuordnung-freigeben\">✓ {tt(\"freigeben\")}</button>}{darfFreigeben && <button className=\"linkbtn del\" onClick={() => mgmt.tankbelegZuordnungVerwerfen(b)} data-anker=\"ln.ln-management.tankbeleg-zuordnung-verwerfen\">✕ {tt(\"verwerfen\")}</button>}{PickPanel(b)}</div>))}"
  ],
  [
   "                <b className=\"ln-card-t\"><LnIkon name=\"baustelle\" />{g.baustelle}</b>",
   "                <b className=\"ln-card-t\">🛠 {g.baustelle}</b>"
  ],
  [
   "                  <span className=\"b w150\"><LnIkon name=\"tank\" />{b.maName}</span>",
   "                  <span className=\"b w150\">⛽ {b.maName}</span>"
  ],
  [
   "                  <span className=\"grow fns\">{b.note ? \"„\" + b.note + \"“\" : b.fahrt || \"\"}</span>",
   "                  <span className=\"grow fns\">{b.note ? \"📝 „\" + b.note + \"“\" : b.fahrt || \"\"}</span>"
  ],
  [
   "                    <span className=\"wchip amber\">{tt(\"Vorschlag — noch nicht freigegeben\")}</span>}",
   "                    <span className=\"wchip amber\">⏳ {tt(\"Vorschlag — noch nicht freigegeben\")}</span>}"
  ],
  [
   "                  <button className=\"linkbtn\" onClick={() => oeffnen(b)}><LnIkon name=\"auge\" />{tt(\"öffnen\")}</button>",
   "                  <button className=\"linkbtn\" onClick={() => oeffnen(b)}>👁 {tt(\"öffnen\")}</button>"
  ]
 ],
 "EintragKarte.jsx": [
  [
   "import { lnArtSetzen } from \"../managementRepository.js\";\nimport { tt } from \"../../../i18n.js\"; import LnIkon from \"./LnIkon.jsx\";   // M13 (04.12) format LN : les icônes du module à la place des emoji (règle 9)",
   "import { lnArtSetzen } from \"../managementRepository.js\";\nimport { tt } from \"../../../i18n.js\";"
  ],
  [
   "          <b className=\"ln-card-t\"><LnIkon name=\"baustelle\" />{e.title}</b>\n          <span className={\"wchip \" + chip}>{tt(meta.label)}</span>",
   "          <b className=\"ln-card-t\">🛠 {e.title}</b>\n          <span className={\"wchip \" + chip}>{meta.ic} {tt(meta.label)}</span>"
  ],
  [
   "          {e.uhrzeit}{e.kunde && e.kunde !== e.title ? ` · ${e.kunde}` : \"\"}{e.anr ? ` · ${e.anr}` : \"\"}",
   "          {e.uhrzeit}{e.kunde ? ` · ${e.kunde}` : \"\"}{e.anr ? ` · ${e.anr}` : \"\"}"
  ],
  [
   "            ? <span className=\"ln-sakra\"><LnIkon name=\"person\" />{e.sakra}<ContactActions name={e.sakra} tel={e.sakraTel} mail={e.sakraMail} /></span>",
   "            ? <span className=\"ln-sakra\">⭐ {e.sakra}<ContactActions name={e.sakra} tel={e.sakraTel} mail={e.sakraMail} /></span>"
  ],
  [
   "            <LnIkon name=\"person\" />{tt(\"Ansprechpartner\")}: <b>{e.ap.name || \"—\"}</b>",
   "            👤 {tt(\"Ansprechpartner\")}: <b>{e.ap.name || \"—\"}</b>"
  ],
  [
   "                {geoeffnet.current.has(d.fileId) ? \"✓ \" : <LnIkon name=\"anhang\" />}{d.fname || tt(\"Nachweis ansehen\")}</button>)}",
   "                {geoeffnet.current.has(d.fileId) ? \"✓\" : \"📎\"} {d.fname || tt(\"Nachweis ansehen\")}</button>)}"
  ],
  [
   "            {zeigDateien && <button className=\"linkbtn del\" onClick={() => dateiLoeschenFragen(e)} data-anker=\"ln.ln-management.datei-loeschen\" data-ln-management-key={e.key}><LnIkon name=\"loeschen\" />{tt(\"Datei löschen\")}</button>}",
   "            {zeigDateien && <button className=\"linkbtn del\" onClick={() => dateiLoeschenFragen(e)} data-anker=\"ln.ln-management.datei-loeschen\" data-ln-management-key={e.key}>🗑 {tt(\"Datei löschen\")}</button>}"
  ],
  [
   "              onClick={() => schreibenStart(e)}><LnIkon name={zz.anTeam ? \"team\" : \"mail\"} />{zz.anTeam ? tt(\"Team anschreiben\") : tt(\"Sakra anschreiben\")}</button>}",
   "              onClick={() => schreibenStart(e)}>📨 {zz.anTeam ? tt(\"Team anschreiben\") : tt(\"Sakra anschreiben\")}</button>}"
  ],
  [
   "            {zeigLn && <button className=\"linkbtn\" style={{ color: \"var(--st-ok)\" }} data-anker=\"lnb-als-erhalten\" data-id={e.key} onClick={() => mgmt.alsErhalten(e)}><LnIkon name=\"telefon\" />{tt(\"per WhatsApp erhalten ✓\")}</button>}",
   "            {zeigLn && <button className=\"linkbtn\" style={{ color: \"var(--st-ok)\" }} data-anker=\"lnb-als-erhalten\" data-id={e.key} onClick={() => mgmt.alsErhalten(e)}>📱 {tt(\"per WhatsApp erhalten ✓\")}</button>}"
  ],
  [
   "              <LnIkon name=\"kette\" />{tt(\"Baustelle entfallen — entkoppeln\")}</button>}",
   "              ⛓ {tt(\"Baustelle entfallen — entkoppeln\")}</button>}"
  ],
  [
   "            }}><LnIkon name=\"frage\" />{tt(\"Einsatzleitung fragen\")}</button>{lnPapierAn && (() => { const art = lnArtWirksam({ karte: lnArtKarte, tag: week.tag, bi: e.bi, nachweis: ((week.blocks || [])[e.bi] || {}).nachweis }); return <span style={{ display: \"inline-flex\", gap: 6, alignItems: \"center\", flexWrap: \"wrap\" }} data-anker=\"ln.schicht.ln-art\"><JosanWahl className=\"inp\" aria-label={tt(\"LN für diese Schicht\")} data-anker=\"ln.schicht.ln-art.wahl\" value={art} onChange={async (ev) => { try { const r = await lnArtSetzen({ tag: week.tag, bi: e.bi, art: ev.target.value, akteur, rolle: drole || null }); setLnArtKarte(lnArtKarteAus(r.ln)); toast && toast(ev.target.value === LN_ART.PAPIER ? tt(\"LN: Papier — die App bereitet für diese Schicht keinen LN mehr vor\") : tt(\"LN: Vorbereitet — die App bereitet den LN vor\")); } catch (err) { toast && toast(tt(err.message), \"err\"); } }}><option value={LN_ART.VORBEREITET}>{tt(\"LN: Vorbereitet\")}</option><option value={LN_ART.PAPIER}>{tt(\"LN: Papier\")}</option></JosanWahl><button type=\"button\" className=\"btn btn-sm\" data-anker=\"ln.schicht.ln-hochladen\" onClick={() => lnUploadStart({ bi: e.bi, d: e.d, key: e.key, title: e.title, zaehlendTage: [e.d], aktiveTage: [e.d], von: e.dd, bis: e.dd, tage: [{ anr: e.anr || \"\" }] })}><LnIkon name=\"anhang\" />{tt(\"LN hochladen\")}</button></span>; })()}{/* HOTFIX LN-PAPIER 12.11 (AN, lnb/master/chefin) : choisir le LN de CE Schicht ; déposer le papier reçu (photo ou PDF) sur CE Schicht → « liegt vor » */}",
   "            }}>❓ {tt(\"Einsatzleitung fragen\")}</button>{lnPapierAn && (() => { const art = lnArtWirksam({ karte: lnArtKarte, tag: week.tag, bi: e.bi, nachweis: ((week.blocks || [])[e.bi] || {}).nachweis }); return <span style={{ display: \"inline-flex\", gap: 6, alignItems: \"center\", flexWrap: \"wrap\" }} data-anker=\"ln.schicht.ln-art\"><JosanWahl className=\"inp\" aria-label={tt(\"LN für diese Schicht\")} data-anker=\"ln.schicht.ln-art.wahl\" value={art} onChange={async (ev) => { try { const r = await lnArtSetzen({ tag: week.tag, bi: e.bi, art: ev.target.value, akteur, rolle: drole || null }); setLnArtKarte(lnArtKarteAus(r.ln)); toast && toast(ev.target.value === LN_ART.PAPIER ? tt(\"LN: Papier — die App bereitet für diese Schicht keinen LN mehr vor\") : tt(\"LN: Vorbereitet — die App bereitet den LN vor\")); } catch (err) { toast && toast(tt(err.message), \"err\"); } }}><option value={LN_ART.VORBEREITET}>{tt(\"LN: Vorbereitet\")}</option><option value={LN_ART.PAPIER}>{tt(\"LN: Papier\")}</option></JosanWahl><button type=\"button\" className=\"btn btn-sm\" data-anker=\"ln.schicht.ln-hochladen\" onClick={() => lnUploadStart({ bi: e.bi, d: e.d, key: e.key, title: e.title, zaehlendTage: [e.d], aktiveTage: [e.d], von: e.dd, bis: e.dd, tage: [{ anr: e.anr || \"\" }] })}>📎 {tt(\"LN hochladen\")}</button></span>; })()}{/* HOTFIX LN-PAPIER 12.11 (AN, lnb/master/chefin) : choisir le LN de CE Schicht ; déposer le papier reçu (photo ou PDF) sur CE Schicht → « liegt vor » */}"
  ],
  [
   "            <div className=\"ln-panel-t\"><LnIkon name=\"kette\" />{tt(\"Baustelle entfallen — entkoppeln\")}</div>",
   "            <div className=\"ln-panel-t\">⛓ {tt(\"Baustelle entfallen — entkoppeln\")}</div>"
  ],
  [
   "                <div><b><LnIkon name=\"frage\" />{k.von}:</b> {k.frage}</div>\n                {k.antwort && <div><b><LnIkon name=\"chat\" />{k.antwortVon}:</b> {k.antwort}</div>}",
   "                <div><b>❓ {k.von}:</b> {k.frage}</div>\n                {k.antwort && <div><b>💬 {k.antwortVon}:</b> {k.antwort}</div>}"
  ],
  [
   "                  <LnIkon name=\"anhang\" />{tt(\"Datei anhängen\")}{klaerDateien.length ? ` (${klaerDateien.length})` : \"\"}</button>",
   "                  📎 {tt(\"Datei anhängen\")}{klaerDateien.length ? ` (${klaerDateien.length})` : \"\"}</button>"
  ],
  [
   "            <div className=\"ln-panel-t\"><LnIkon name=\"senden\" />{tt(\"Nachricht\")} {empfLabel}</div>",
   "            <div className=\"ln-panel-t\">📨 {tt(\"Nachricht\")} {empfLabel}</div>"
  ]
 ],
 "BoxKarte.jsx": [
  [
   "              <div className=\"ln-struktur-zuordnen\" data-anker=\"ln.struktur.zuordnen\">{/* M13 HOTFIX (04.12, « où est le zuordnung des LN ? ») : plus de repli — les gestes de Zuordnung sont visibles dans la carte */}\n                <span className=\"ln-struktur-zu-t\">{tt(\"Zuordnen\")}:</span>",
   "              <details className=\"ln-struktur-zuordnen\" data-anker=\"ln.struktur.zuordnen\">\n                <summary className=\"btn-mini\">{tt(\"Zuordnen …\")}</summary>"
  ],
  [
   "                </div>\n              </div>\n              <details className=\"ln-struktur-info-zu\"",
   "                </div>\n              </details>\n              <details className=\"ln-struktur-info-zu\""
  ],
  [
   "          <div className=\"ln-panel ln-struktur-vorschlag\" data-anker=\"ln.struktur.vorschlag\" data-id={box.key}>",
   "          <div className=\"ln-panel ln-struktur-vorschlag\" style={{ borderColor: C.prim }} data-anker=\"ln.struktur.vorschlag\" data-id={box.key}>"
  ],
  [
   "import { lnVorbereitetNurAufWunsch } from \"../../../lib/lnPapier.js\";\nimport { tt } from \"../../../i18n.js\"; import LnIkon from \"./LnIkon.jsx\";   // M13 (04.12) format LN : les icônes du module à la place des emoji (règle 9)",
   "import { lnVorbereitetNurAufWunsch } from \"../../../lib/lnPapier.js\";\nimport { tt } from \"../../../i18n.js\";"
  ],
  [
   "          <span className=\"ln-card-tag\"><LnIkon name=\"kalender\" />{zr}{!einTag ? ` · ${box.anzahlTage} ${tt(\"Tage\")}` : \"\"}</span>\n          <b className=\"ln-card-t\"><LnIkon name=\"baustelle\" />{box.title}</b>\n          <span className={\"wchip \" + chip}>{tt(meta.label)}</span>",
   "          <span className=\"ln-card-tag\">🗓 {zr}{!einTag ? ` · ${box.anzahlTage} ${tt(\"Tage\")}` : \"\"}</span>\n          <b className=\"ln-card-t\">🛠 {box.title}</b>\n          <span className={\"wchip \" + chip}>{meta.ic} {tt(meta.label)}</span>"
  ],
  [
   "          {box.uhrzeit}{box.kunde && box.kunde !== box.title ? ` · ${box.kunde}` : \"\"}{box.anr ? ` · ${box.anr}` : \"\"}",
   "          {box.uhrzeit}{box.kunde ? ` · ${box.kunde}` : \"\"}{box.anr ? ` · ${box.anr}` : \"\"}"
  ],
  [
   "            ? <span className=\"ln-sakra\"><LnIkon name=\"person\" />{box.sakra}<ContactActions name={box.sakra} tel={box.sakraTel} mail={box.sakraMail} /></span>",
   "            ? <span className=\"ln-sakra\">⭐ {box.sakra}<ContactActions name={box.sakra} tel={box.sakraTel} mail={box.sakraMail} /></span>"
  ],
  [
   "            <LnIkon name=\"person\" />{tt(\"Ansprechpartner\")}: <b>{box.ap.name || \"—\"}</b>",
   "            👤 {tt(\"Ansprechpartner\")}: <b>{box.ap.name || \"—\"}</b>"
  ],
  [
   "        <div className=\"ln-card-z ln-card-tage\">",
   "        <div className=\"ln-card-z\" style={{ display: \"flex\", flexWrap: \"wrap\", gap: 6 }}>"
  ],
  [
   "            <div className=\"ln-panel-t\"><LnIkon name=\"stift\" />{tt(\"Leistungsnachweis abgeleitet\")} · {tt(\"Version\")} {box.dokument.version} · {tt((LN_STATUS_META[box.lnStatus] || {}).label || \"\")}</div>",
   "            <div className=\"ln-panel-t\">✍ {tt(\"Leistungsnachweis abgeleitet\")} · {tt(\"Version\")} {box.dokument.version} · {tt((LN_STATUS_META[box.lnStatus] || {}).label || \"\")}</div>"
  ],
  [
   "                <LnIkon name=\"dokument\" />{tt(\"Dokument öffnen\")}</button>",
   "                📄 {tt(\"Dokument öffnen\")}</button>"
  ],
  [
   "            <div className=\"ln-panel-t\"><LnIkon name=\"uhr\" />{tt(\"Wartet auf den Leistungsnachweis des Sakra\")}</div>",
   "            <div className=\"ln-panel-t\">⏳ {tt(\"Wartet auf den Leistungsnachweis des Sakra\")}</div>"
  ],
  [
   "                <LnIkon name={bz.anTeam ? \"team\" : \"mail\"} />{bz.anTeam ? tt(\"Team anschreiben\") : tt(\"Sakra anschreiben\")}</button>}",
   "                {bz.anTeam ? `📨 ${tt(\"Team anschreiben\")}` : `⭐ ${tt(\"Sakra anschreiben\")}`}</button>}"
  ],
  [
   "                <LnIkon name=\"senden\" />{offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>\n              {zeigDateien && <button className=\"linkbtn\" data-anker=\"lnb-ln-hochladen\" data-id={box.key} onClick={() => lnUploadStart(box)}><LnIkon name=\"eingang\" />{tt(\"LN selbst hochladen\")}</button>}",
   "                📨 {offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>\n              {zeigDateien && <button className=\"linkbtn\" data-anker=\"lnb-ln-hochladen\" data-id={box.key} onClick={() => lnUploadStart(box)}>🗂 {tt(\"LN selbst hochladen\")}</button>}"
  ],
  [
   "              <span className=\"ln-panel-t\"><LnIkon name=\"kalender\" />{tt(\"Vorschlag\")}: <b>{zr}</b>{!einTag ? ` (${box.anzahlTage} ${tt(\"Tage\")})` : \"\"}</span>",
   "              <span className=\"ln-panel-t\">🗓 {tt(\"Vorschlag\")}: <b>{zr}</b>{!einTag ? ` (${box.anzahlTage} ${tt(\"Tage\")})` : \"\"}</span>"
  ],
  [
   "                  .catch((err) => toast && toast(err.message, \"err\")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `${tt(\"Wird bestätigt …\")}` : `✓ ${tt(\"Akzeptieren\")}`}</button>}",
   "                  .catch((err) => toast && toast(err.message, \"err\")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `⏳ ${tt(\"Wird bestätigt …\")}` : `✓ ${tt(\"Akzeptieren\")}`}</button>}"
  ],
  [
   "            </div>\n            {boxZuGrund(box) && <div className=\"fns\" data-anker=\"lnb-box-monat-zu\" data-id={box.key} style={{ color: lesbar(C.amber) }}><LnIkon name=\"schloss\" />{tt(boxZuGrund(box))}</div>}",
   "            </div>\n            {boxZuGrund(box) && <div className=\"fns\" data-anker=\"lnb-box-monat-zu\" data-id={box.key} style={{ color: lesbar(C.amber) }}>🔒 {tt(boxZuGrund(box))}</div>}"
  ],
  [
   "                <LnIkon name=\"senden\" />{offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>\n              {zeigDateien && <button className=\"linkbtn\" onClick={() => lnUploadStart(box)}><LnIkon name=\"eingang\" />{tt(\"LN selbst hochladen\")}</button>}",
   "                📨 {offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>\n              {zeigDateien && <button className=\"linkbtn\" onClick={() => lnUploadStart(box)}>🗂 {tt(\"LN selbst hochladen\")}</button>}"
  ],
  [
   "                  {zeigDateien && <button className=\"btn-mini btn-dark\" data-anker=\"lnb-box-manuell\" data-id={box.key} onClick={() => zeitraumManuellStart(box)}><LnIkon name=\"kalender\" />{tt(\"Manuell zuordnen\")}</button>}\n                  {zeigLn && <button className=\"btn-mini\" data-anker=\"lnb-zeitraum-multi\" data-id={box.key} onClick={() => alleStart(box)}><LnIkon name=\"kalender\" />{tt(\"Zeitraum auf alle Baustellen\")}</button>}\n                  {zeigLn && <button className=\"btn-mini\" onClick={() => anrStart(box)}><LnIkon name=\"schluessel\" />{tt(\"Nach A-Nummer\")}</button>}",
   "                  {zeigDateien && <button className=\"btn-mini\" data-anker=\"lnb-box-manuell\" data-id={box.key} onClick={() => zeitraumManuellStart(box)}>🗓 {tt(\"Manuell zuordnen\")}</button>}\n                  {zeigLn && <button className=\"btn-mini\" data-anker=\"lnb-zeitraum-multi\" data-id={box.key} onClick={() => alleStart(box)}>🗓 {tt(\"Zeitraum auf alle Baustellen\")}</button>}\n                  {zeigLn && <button className=\"btn-mini\" onClick={() => anrStart(box)}>🔑 {tt(\"Nach A-Nummer\")}</button>}"
  ],
  [
   "                    <LnIkon name=\"archiv\" />{tt(\"Aus Datencenter zuordnen\")}</button>",
   "                    🗄 {tt(\"Aus Datencenter zuordnen\")}</button>"
  ],
  [
   "            <div className=\"ln-panel-t\"><LnIkon name=\"kalender\" />{tt(\"Vorschlag Leistungszeitraum\")}: <b>{zr}</b>{!einTag ? ` · ${box.anzahlTage} ${tt(\"Tage\")}` : \"\"}</div>",
   "            <div className=\"ln-panel-t\">🗓 {tt(\"Vorschlag Leistungszeitraum\")}: <b>{zr}</b>{!einTag ? ` · ${box.anzahlTage} ${tt(\"Tage\")}` : \"\"}</div>"
  ],
  [
   "            <div className=\"fns\">{tt(\"Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren, Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE Baustellen der Periode anwenden.\")}</div><LnEinreichungen box={box} lnState={lnState} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} />\n            {boxZuGrund(box) && <div className=\"fns\" data-anker=\"lnb-box-monat-zu\" data-id={box.key} style={{ color: lesbar(C.amber) }}><LnIkon name=\"schloss\" />{tt(boxZuGrund(box))}</div>}",
   "            <div className=\"fns\">{tt(\"Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren, Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE Baustellen der Periode anwenden.\")}</div><LnEinreichungen box={box} lnState={lnState} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} />\n            {boxZuGrund(box) && <div className=\"fns\" data-anker=\"lnb-box-monat-zu\" data-id={box.key} style={{ color: lesbar(C.amber) }}>🔒 {tt(boxZuGrund(box))}</div>}"
  ],
  [
   "                  .catch((err) => toast && toast(err.message, \"err\")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `${tt(\"Wird bestätigt …\")}` : `✓ ${tt(\"Vorschlag akzeptieren\")}`}</button>}\n              {zeigDateien && <button className=\"btn-mini\" data-anker=\"lnb-box-manuell\" data-id={box.key} onClick={() => zeitraumManuellStart(box)}><LnIkon name=\"kalender\" />{tt(\"Manuell zuordnen\")}</button>}\n              {zeigLn && <button className=\"btn-mini\" data-anker=\"lnb-zeitraum-multi\" data-id={box.key} onClick={() => alleStart(box)}><LnIkon name=\"kalender\" />{tt(\"Zeitraum auf alle Baustellen\")}</button>}\n              {zeigLn && <button className=\"btn-mini\" onClick={() => anrStart(box)}><LnIkon name=\"schluessel\" />{tt(\"Nach A-Nummer\")}</button>}\n              {zeigDateien && <button className=\"linkbtn\" onClick={() => lnUploadStart(box)}><LnIkon name=\"eingang\" />{tt(\"LN selbst hochladen\")}</button>}",
   "                  .catch((err) => toast && toast(err.message, \"err\")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `⏳ ${tt(\"Wird bestätigt …\")}` : `✓ ${tt(\"Vorschlag akzeptieren\")}`}</button>}\n              {zeigDateien && <button className=\"btn-mini\" data-anker=\"lnb-box-manuell\" data-id={box.key} onClick={() => zeitraumManuellStart(box)}>🗓 {tt(\"Manuell zuordnen\")}</button>}\n              {zeigLn && <button className=\"btn-mini\" data-anker=\"lnb-zeitraum-multi\" data-id={box.key} onClick={() => alleStart(box)}>🗓 {tt(\"Zeitraum auf alle Baustellen\")}</button>}\n              {zeigLn && <button className=\"btn-mini\" onClick={() => anrStart(box)}>🔑 {tt(\"Nach A-Nummer\")}</button>}\n              {zeigDateien && <button className=\"linkbtn\" onClick={() => lnUploadStart(box)}>🗂 {tt(\"LN selbst hochladen\")}</button>}"
  ],
  [
   "                  réclamer · piocher dans le Datencenter · déposer soi-même. */}\n              <button className=\"btn-mini\" onClick={() => mgmt.lnAnfordern(box)}>\n                <LnIkon name=\"senden\" />{offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>",
   "                  réclamer · piocher dans le Datencenter · déposer soi-même. */}\n              <button className=\"btn-mini\" onClick={() => mgmt.lnAnfordern(box)}>\n                📨 {offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>"
  ],
  [
   "              <button className=\"btn-mini\" onClick={() => setDcBox(box)}>\n                <LnIkon name=\"archiv\" />{tt(\"Aus Datencenter zuordnen\")}</button>",
   "              <button className=\"btn-mini\" onClick={() => setDcBox(box)}>\n                🗄 {tt(\"Aus Datencenter zuordnen\")}</button>"
  ],
  [
   "                <div className=\"ln-panel-t\"><LnIkon name=\"schluessel\" />{tt(\"LN nach A-Nummer zuordnen\")}</div>",
   "                <div className=\"ln-panel-t\">🔑 {tt(\"LN nach A-Nummer zuordnen\")}</div>"
  ],
  [
   "                      {liste.map((a) => <option key={a.anr} value={a.anr}>{`${a.anr} · ${a.anzahl} ${tt(\"Baustellen\")}`}</option>)}",
   "                      {liste.map((a) => <option key={a.anr} value={a.anr}>{`🔑 ${a.anr} · ${a.anzahl} ${tt(\"Baustellen\")}`}</option>)}"
  ],
  [
   "                <div className=\"fns\" style={{ margin: \"4px 0\" }}>{tt(\"Betroffene Baustellen\")} ({covered.length}):</div>\n                <div style={{ display: \"flex\", flexWrap: \"wrap\", gap: 6 }}>\n                  {covered.length\n                    ? covered.map((c) => <span key={c.key} className={\"wchip \" + (c.vollGedeckt ? \"green\" : \"amber\")}>\n                        <LnIkon name=\"baustelle\" />{c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}{!c.vollGedeckt ? \" ⚠\" : \"\"}</span>)",
   "                <div className=\"fns\" style={{ margin: \"4px 0\" }}>{tt(\"Betroffene Baustellen\")} ({covered.length}):</div>\n                <div style={{ display: \"flex\", flexWrap: \"wrap\", gap: 6 }}>\n                  {covered.length\n                    ? covered.map((c) => <span key={c.key} className={\"wchip \" + (c.vollGedeckt ? \"green\" : \"amber\")}>\n                        🛠 {c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}{!c.vollGedeckt ? \" ⚠\" : \"\"}</span>)"
  ],
  [
   "                <div className=\"ln-panel-t\"><LnIkon name=\"kalender\" />{tt(\"Leistungszeitraum einstellen → auf alle Baustellen der Periode\")}</div>",
   "                <div className=\"ln-panel-t\">🗓 {tt(\"Leistungszeitraum einstellen → auf alle Baustellen der Periode\")}</div>"
  ],
  [
   "                </div>\n                <div style={{ display: \"flex\", flexWrap: \"wrap\", gap: 6 }}>\n                  {covered.length\n                    ? covered.map((c) => <span key={c.key} className={\"wchip \" + (c.vollGedeckt ? \"green\" : \"amber\")}>\n                        <LnIkon name=\"baustelle\" />{c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}{!c.vollGedeckt ? \" ⚠\" : \"\"}</span>)",
   "                </div>\n                <div style={{ display: \"flex\", flexWrap: \"wrap\", gap: 6 }}>\n                  {covered.length\n                    ? covered.map((c) => <span key={c.key} className={\"wchip \" + (c.vollGedeckt ? \"green\" : \"amber\")}>\n                        🛠 {c.title} · {c.gedeckteTage.length} {tt(\"Tage\")}{!c.vollGedeckt ? \" ⚠\" : \"\"}</span>)"
  ],
  [
   "            <div className=\"ln-panel-t\"><LnIkon name=\"kalender\" />{tt(\"Leistungszeitraum anpassen\")} — {box.title}</div>",
   "            <div className=\"ln-panel-t\">🗓 {tt(\"Leistungszeitraum anpassen\")} — {box.title}</div>"
  ]
 ]
});

/** Le texte sans le format LN de M13 (les trois fichiers, ou leur concaténation). */
export function vorM13(s) {
  s = vorMa3Ln(s);   // MA-3 23.12 : « Der Wochenplan ist gerade nicht geladen. »
  s = vorGros3(ohneRollen16(vorVerbunden(vorZielA2Box(s))));   // M3 gros-3 (08.12) : les correctifs de la vue LN d'abord défaits (paires exactes, _ln-gros3-1208.js)
  for (const [datei, paare] of Object.entries(PAARE_M13)) {
    const anzahl = paare.map(([jetzt]) => s.split(jetzt).length - 1);
    if (anzahl.every((n) => n === 0)) continue;
    anzahl.forEach((n, i) => { if (n !== 1) throw new Error(`M13 format LN (${datei}) : paire ${i} trouvée ${n} fois : ${paare[i][0].slice(0, 80)}`); });
    for (const [jetzt, vorher] of paare) s = s.replace(jetzt, () => vorher);
  }
  return s;
}
