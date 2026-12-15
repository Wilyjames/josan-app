// ============================================================
//  Planspiel 1215 · maquette — les composants, nommés comme dans l'app future :
//  PlanspielSchema · KopfKacheln · PlanA (Kreis, KetteFries, Bedingungen) · PlanB · PlanC · AblaeufeSicht ·
//  UndWenn · MontagMorgen · FaehigkeitenOrgane · ModuleVerteilung · NichtImPlanspiel · Woher (registre).
//  Ils ne lisent QUE window.PlanspielAdapter. Aucun chiffre métier n'est calculé ici.
// ============================================================
(() => {
  const A = window.PlanspielAdapter;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const schoen = (id) => { const s = String(id).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
  const E = (x) => `<span class="zps-pille" data-ton="leer">${esc(x)}</span>`;
  const ERF = `<span class="zps-erf">erfunden</span>`;

  const S = { sicht: "ausnahmen", zoom: "unternehmen", projekt: 0, profil: "einsatzleiter", glied: 3, bed: null, ablauf: "abwesenheit_ersatz",
    sim: "abwesenheit", montag: 0, hell: [], bestaetigt: {}, modulBereich: null, netz: "netz" };

  // — Wo die Profile sitzen (Konzept §2, Tabellen Plan A) —
  const GLIED_PROFIL = { 1: ["projektmanager"], 2: ["einsatzleiter"], 3: ["einsatzleiter"], 4: ["einsatzleiter", "sakra"], 5: ["lnb"], 6: ["lohn"], 7: ["projektmanager", "statistiker"] };
  const GLIED_GRUPPE = { 1: "1 Beauftragt", 2: "2–3 Geplant / Bestätigt", 3: "2–3 Geplant / Bestätigt", 4: "4 Durchgeführt", 5: "5 Nachgewiesen", 6: "6 Freigegeben", 7: "7 Bilanz" };
  const BED_GRUPPE = { person_regel: "Person in Regel", einweisung: "Eingewiesen", fahrzeug: "Fahrzeug & Fahrer", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff" };
  const PROFIL_EXTRA = { sakra: "Sakra vor Ort", mitarbeiter: "Mitarbeiter selbst" };
  const pname = (p) => A.profile()[p] || PROFIL_EXTRA[p] || p;
  const SCHUTZ = { abwesenheit_ersatz: "Lohn-Schritte geschützt", urlaub_antrag: "Lohn", monatsabschluss_lohn: "Lohn · sichtbar, nie simuliert", vorschuss: "Geld", arbeitsunfall: "direkter Alarm" };

  // — Dossiers in der Übungswelt (erfunden) —
  const DOSSIERS = [
    { ablauf: "abwesenheit_ersatz", schritt: 3, ton: "gefahr", grund: "Wartet auf einen Menschen", rest: "heute fällig" },
    { ablauf: "wochenplan_bestaetigung", schritt: 2, ton: "warn", grund: "Verspätet", rest: "1 Werktag drüber" },
    { ablauf: "ln_anforderung", schritt: 2, ton: "gefahr", grund: "Heute kein Träger da", rest: "2 Werktage" },
    { ablauf: "fahrzeug_nehmen", schritt: 1, ton: "ok", grund: "Läuft", rest: "3 Werktage" },
    { ablauf: "unterkunft_einzug", schritt: 2, ton: "warn", grund: "Wartet auf eine Tatsache", rest: "1 Werktag" },
    { ablauf: "neue_baustelle", schritt: 4, ton: "ok", grund: "Läuft", rest: "4 Werktage" },
    { ablauf: "tankbeleg", schritt: 1, ton: "ok", grund: "Läuft", rest: "2 Werktage" },
  ];
  const dossierVon = (id) => DOSSIERS.find((d) => d.ablauf === id);

  // ————————————————————————————————————————————— Woher? (registre élément → moteur)
  const woher = (id, extra = "") => { const m = A.motor(id); if (!m) return ""; return `<p class="zps-woher">Woher: <code>${esc(m.datei)}</code> · ${esc(m.funktion)} · Schirm: ${esc(m.schirm)}${extra ? ` · ${esc(extra)}` : ""}</p>`; };

  // ————————————————————————————————————————————— KopfKacheln (4 Kacheln, Konzept §11)
  function KopfKacheln() {
    const k = A.kette(), b = A.glied(k.engpass), w = A.welt();
    const punkte = DOSSIERS.filter((d) => d.ton !== "ok").length + A.bedingungen().filter((x) => x.offen > 0 && x.key !== "system").length;
    const k12 = A.korrektur(12);
    const kachel = (id, ziel, titel, zahl, fuss, ton = "") => `<button class="zps-kachel zps-klick" data-ton="${ton}" data-geh="${ziel}" data-woher="${id}"><span>${titel}</span><b>${zahl}</b><em>${fuss}</em></button>`;
    return `<div class="zps-kacheln">
      ${kachel("kacheln.offen", "plan-a", "Stunden, die auf dem Weg fehlen", `${A.zahl(k.luecke)} <small>Std.</small>`, `von ${A.zahl(A.glied(1).stunden)} Std. beauftragt · ${w.kw} · bis „${A.glied(5).label}“`)}
      ${kachel("kacheln.bremst", "plan-a", "Bremst am stärksten", esc(b.label), `${A.zahl(b.verlust)} Std. gehen hier verloren · ${w.kw}`, "gefahr")}
      ${kachel("kacheln.punkte", "ablaeufe", "Rote und orange Punkte", `${punkte}`, `Abläufe und Bedingungen · Stand ${w.stand}`)}
      ${kachel("kacheln.selbst", "faehigkeiten", "Heute selbst erledigt", "nicht gelesen", `${k12.text} · 765 Einträge, Ausführung nur mit Spur`, "leer")}
    </div>`;
  }

  // ————————————————————————————————————————————— PlanA
  function Kreis() {
    const el = [
      ["Ziel", "aus Fristen und LV", "planA.kreis"], ["Vergleich", "Ziel gegen Ist", "planA.kreis"], ["Steuerung", "der Zwilling, alle 15 Min.", "planA.kreis"],
      ["Hebel", "1535 Einträge im Katalog", "katalog"], ["Störungen", "Signale des Tages", "planB.link"], ["Schon angestoßen", "Autopiloten und Netz", "planA.vorsteuerung"], ["Schätzung", "nur wo „geschätzt“ steht", "planA.schaetzung"],
    ];
    return `<div class="zps-kreis">${el.map(([t, s, id]) => `<button class="zps-klick" data-woher="${id}"><b>${t}</b><span>${s}</span></button>`).join("")}</div>`;
  }

  function KetteFries(kette) {
    const gl = kette.glieder;
    return `<ol class="zps-fries" aria-label="Kette der Stunde">${gl.map((g, i) => {
      const n = gl[i + 1];
      const leer = !g.gemessen, lohn = g.nr === 6, bremst = g.nr === kette.engpass;
      const pfeilTon = !n ? "" : !n.gemessen ? "leer" : n.nr === kette.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok";
      const k13 = A.korrektur(13);
      const pfeilText = !n ? "" : !n.gemessen ? "nicht <br>gemessen" : n.verlust > 0 ? (n.nr === 3 && !k13.fertig ? `<b>${A.zahl(n.verlust)} Std.</b><br>zu prüfen ⁽¹³⁾` : `<b>−${A.zahl(n.verlust)} Std.</b>`) : "kein Verlust";
      return `<li class="zps-gl" ${leer ? "data-leer" : ""} ${bremst ? "data-bremst" : ""} ${lohn ? "data-gesperrt" : ""} ${S.glied === g.nr ? 'aria-current="true"' : ""} ${S.hell.includes("g" + g.nr) ? "data-hell" : ""}>
        <button class="zps-pastille zps-klick" ${lohn ? 'disabled aria-disabled="true" title="Lohn: nur Fortschritt, kein Link"' : `data-glied="${g.nr}"`}>${g.nr}</button>
        <div><span class="zps-gl-name">${esc(g.label)}</span>
        <span class="zps-gl-zahl">${leer ? '<small>nicht gemessen</small>' : `${A.zahl(g.stunden)} <small>Std.</small>`}</span>
        <span class="zps-gl-wer">${GLIED_PROFIL[g.nr].map(pname).join(" · ")}${lohn ? " · Lohn: kein Link" : ""}</span></div>
        ${n ? `<span class="zps-pf" data-ton="${pfeilTon}"><span class="zps-pf-text">${pfeilText}</span></span>` : ""}
      </li>`;
    }).join("")}</ol>`;
  }

  function GliedDetail(nr) {
    const g = A.glied(nr), w = A.welt();
    const ab = (A.rattachement().tabelle[GLIED_GRUPPE[nr]] || []);
    const k13 = A.korrektur(13);
    const verlustText = g.verlust > 0 ? `${A.zahl(g.verlust)} Std. ${nr === 3 && !k13.fertig ? "zu prüfen — " + k13.text : "verloren"} · ${g.jeProjekt.map((p) => `${esc(p.projekt.replace(" (erfunden)", ""))}: ${A.zahl(p.verlust)}`).join(", ")}` : "kein Verlust";
    const f = (t, v) => `<div class="zps-frage"><span>${t}</span><p>${v}</p></div>`;
    return `<div class="zps-detail" aria-live="polite">
      <h3>${nr}. ${esc(g.label)} <span class="zps-pille">${esc(GLIED_PROFIL[nr].map(pname).join(" · "))}</span> ${nr === k3() ? '<span class="zps-pille" data-ton="gefahr">bremst am stärksten</span>' : ""}</h3>
      ${f("Was ist geplant?", nr === 1 ? `${A.std(g.stunden)} beauftragt (LV) ${ERF}` : `${A.std(A.glied(nr - 1).stunden)} kommen vom Glied davor`)}
      ${f("Was ist gemacht?", `${A.std(g.stunden)} · ${w.kw} · Stand ${w.stand}`)}
      ${f("Welche Belege?", g.quelle ? `aus „${esc(g.quelle)}“` : "nicht gelesen")}
      ${f("Was fehlt?", verlustText)}
      ${f("Welcher Schritt hilft?", ab.length ? ab.slice(0, 3).map(schoen).join(" · ") : "nicht gelesen")}
      ${woher("planA.glied", "Ist = Messung der Woche")}
    </div>`;
  }
  const k3 = () => A.kette().engpass;

  function Bedingungen() {
    return `<div class="zps-bed">${A.bedingungen().map((b) => {
      const ton = b.key === "system" ? "" : b.offen > 0 ? "warn" : "ok";
      const k9 = b.key === "kraftstoff" ? A.korrektur(9) : null;
      return `<button class="zps-klick" data-ton="${ton}" data-bed="${b.key}" ${S.hell.includes("b" + b.key) ? "data-hell" : ""}>
        <b>${esc(b.label)}</b><strong>${b.key === "system" ? "nicht gemessen" : b.offen}</strong>
        <span>${esc(b.einheit)} ${b.key === "system" ? "" : "· erfunden"}</span>
        <span>${esc(pname(b.profil))}${k9 ? ` · Betrag: unbekannt (${k9.text})` : ""}</span>
        <span>${b.inStunden ? "Stunden: nicht gemessen" : "keine Stunden — eigene Einheit"}</span></button>`;
    }).join("")}</div>`;
  }

  function PlanA() {
    const z = S.zoom, k = A.kette();
    let fries;
    if (z === "projekt") {
      const p = k.projekte[S.projekt];
      const gl = A.glieder ? null : null;
      fries = `<div class="zps-chips">${k.projekte.map((x, i) => `<button class="zps-chip zps-klick" data-projekt="${i}" ${i === S.projekt ? 'data-ton="gold"' : ""}>${esc(x.projekt)}</button>`).join("")}</div>
        ${KetteFries({ engpass: p.engpass, glieder: p.glieder.map((x) => ({ ...A.glied(x.nr), ...x })) })}
        <p class="zps-klein">Diese Baustelle: ${A.zahl(p.luecke)} Std. fehlen auf dem Weg · LV-Hülle und „Nachweis rechtzeitig“: nicht gelesen in der Maquette.</p>`;
    } else if (z === "schicht") fries = SchichtZoom();
    else fries = KetteFries(k);
    return `<section class="zps-karte zps-held" id="plan-a">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Plan A · Die Stunde</span><h2>Wohin die Stunden gehen — und wo sie verloren gehen</h2></div>
      <p>Die sieben Glieder der Kette der Stunde, von links nach rechts. Auf jedem Pfeil steht, was verloren geht; der rote Pfeil bremst am stärksten. Ein grauer Strich heißt: nicht gemessen.</p></div>
      ${Kreis()}
      <div class="zps-fries-buehne">${fries}</div>
      ${z === "schicht" ? "" : GliedDetail(S.glied)}
      <h3>Die 8 Bedingungen, jede in ihrer eigenen Einheit</h3>
      ${Bedingungen()}
      ${S.bed ? BedDetail(S.bed) : ""}
    </section>`;
  }
  function BedDetail(key) {
    const b = A.bedingungen().find((x) => x.key === key);
    const ab = A.rattachement().tabelle[BED_GRUPPE[key]] || [];
    return `<div class="zps-detail"><h3>${esc(b.label)} <span class="zps-pille">${esc(pname(b.profil))}</span></h3>
      <div class="zps-frage"><span>Regeln der Liste</span><p>${b.regeln.length ? b.regeln.map(schoen).join(" · ") : "keine Regel"}</p></div>
      <div class="zps-frage"><span>Offen</span><p>${b.key === "system" ? "nicht gemessen" : `${b.offen} ${esc(b.einheit)} ${ERF}`}</p></div>
      <div class="zps-frage"><span>Abläufe darunter (Vorschlag)</span><p>${ab.length ? ab.map(schoen).join(" · ") : "keiner"}</p></div>
      ${woher("planA.bedingung")}</div>`;
  }
  function SchichtZoom() {
    const zeilen = [["Abgedeckt", "ja", "ok"], ["Bestätigt", "nein — wartet seit 2 Werktagen", "warn"], ["Person in Regel", "ja", "ok"], ["Eingewiesen", "ja", "ok"], ["Fahrzeug & Fahrer", "ja", "ok"], ["Fahrt", "neu zu bilden nach Planänderung", "warn"], ["Unterkunft", "Bett gebucht", "ok"], ["Material", "bereit", "ok"]];
    return `<div class="zps-detail"><h3>Eine Schicht: Mo 14.12., 06:00–14:00 · Baustelle B ${ERF}</h3>
      ${zeilen.map(([t, v, ton]) => `<div class="zps-frage"><span>${t}</span><p><i class="zps-punkt" data-ton="${ton === "ok" ? "" : ton}"></i> ${v}</p></div>`).join("")}
      <div class="zps-frage"><span>Ersatz, den die App schon vorschlägt</span><p>3 Personen (gezählt, nie benannt) · aus besetzungVorschlag</p></div>
      ${woher("undwenn.leitstand", "Ersatz: src/modules/projektierung/besetzungVorschlag.js")}</div>`;
  }

  // ————————————————————————————————————————————— PlanB
  function PlanB() {
    const t = A.rattachement().tabelle;
    const gruppen = Object.keys(t);
    const profileVon = (g) => { const nr = Object.entries(GLIED_GRUPPE).filter(([, v]) => v === g).map(([k]) => +k); if (nr.length) return [...new Set(nr.flatMap((n) => GLIED_PROFIL[n]))]; const b = Object.entries(BED_GRUPPE).find(([, v]) => v === g); return b ? [A.bedingungen().find((x) => x.key === b[0]).profil] : []; };
    const fn = A.funktionen();
    const ergaenzt = A.ablaeufe().filter((a) => a.ergaenzung).length;
    return `<section class="zps-karte" id="plan-b">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Plan B · Die Organisation</span><h2>Wer hält was</h2></div>
      <p>15 Profile, dazu Mitarbeiter und Sakra vor Ort; 17 Funktionen; 53 Abläufe, jeder unter dem Glied oder der Bedingung, die er voranbringt.</p></div>
      <div class="zps-steuer"><div class="zps-seg" role="group" aria-label="Netz oder Abhängigkeiten">
        <button class="zps-klick" data-netz="netz" aria-pressed="${S.netz === "netz"}">Netz (Dinge)</button><button class="zps-klick" data-netz="abh" aria-pressed="${S.netz === "abh"}">Abhängigkeiten</button></div></div>
      <div class="zps-spalten">${gruppen.map((g) => `<div class="zps-spalte">
        <h3><span>${esc(g)}</span><span class="zps-klein">${t[g].length}</span></h3>
        <div class="zps-chips">${profileVon(g).map((p) => `<button class="zps-chip zps-klick" data-ton="gold" data-profil="${p}" ${S.hell.includes("p" + p) ? "data-hell" : ""}>${esc(pname(p))}</button>`).join("")}</div>
        <div class="zps-chips">${t[g].map((id) => { const d = dossierVon(id); return `<button class="zps-chip zps-klick" ${SCHUTZ[id] ? 'data-ton="schutz"' : ""} data-ablauf="${id}">${d ? `<i class="zps-punkt" data-ton="${d.ton === "ok" ? "" : d.ton}"></i>` : ""}${esc(schoen(id))}${SCHUTZ[id] ? ` <i>${esc(SCHUTZ[id])}</i>` : ""}</button>`; }).join("")}</div>
      </div>`).join("")}</div>
      <h3>Die 17 Funktionen des Netzes</h3>
      <div class="zps-chips">${fn.map((f, i) => `<span class="zps-chip">${esc(schoen(f.id))} <i>${f.abteilung ? esc(pname(f.abteilung === "einsatzleiter" ? "einsatzleiter" : f.abteilung)) : "ohne Profil"} · Vertretung ${i % 5 === 3 ? "fehlt" : "gesetzt"}</i></span>`).join("")}</div>
      <p class="zps-klein">Inhaber und Vertretung: gezählt, nie benannt · Vertretung ${ERF} · 2 Funktionen haben in der Datei kein Profil (siehe Abweichungen).</p>
      <h3>Die Verbindungen</h3>
      <div class="zps-raster">
        <div class="zps-feld"><b>startet — ${A.starter().filter((s) => s.wirkung === "startet").length} Signale starten einen Ablauf</b><span>${A.starter().map((s) => `${esc(s.quelle)} → ${esc(schoen(s.ablauf))} (${esc(s.wirkung)})`).join("<br>")}</span></div>
        <div class="zps-feld"><b>meldet — ${A.zaehler().signale.ist} Signaltypen</b><span>${A.signale().slice(0, 8).map((s) => esc(schoen(s.typ))).join(" · ")} …</span></div>
        <div class="zps-feld"><b>ergänzt — ${ergaenzt} Abläufe ergänzen eine Kette</b><span>${A.ablaeufe().filter((a) => a.ergaenzung).map((a) => esc(schoen(a.id))).join(" · ")}</span></div>
      </div>
      ${woher("planB.link")}
    </section>`;
  }

  // ————————————————————————————————————————————— PlanC
  const DINGE = [
    ["Baustellen und Projekte", 3, "mit 14 LV-Positionen", ["g1", "g7"]], ["Schichten der Woche", 41, "Mo–So", ["g2", "g3", "g4", "bperson_regel", "beinweisung", "bfahrzeug", "bfahrt", "bunterkunft", "bmaterial", "peinsatzleiter"]],
    ["Personen", 23, "gezählt, nie benannt", ["g4", "bperson_regel", "beinweisung", "pverwaltung"]], ["Fahrzeuge", 6, "2 mit TÜV in 30 Tagen", ["bfahrzeug", "pfuhrpark"]],
    ["Unterkünfte", 4, "19 Betten", ["bunterkunft", "punterkunft"]], ["Material", 38, "Artikel im Einsatz", ["bmaterial", "pmaterial"]],
    ["Nachweise", 57, "2 laufen bald ab", ["bperson_regel", "pverwaltung"]], ["Leistungsnachweise", 12, "diese Woche", ["g5", "plnb"]],
  ];
  function PlanC() {
    return `<section class="zps-karte" id="plan-c">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Plan C · Die Dinge</span><h2>Was vor Ort ist, in diesem Moment</h2></div>
      <p>Tippe ein Ding an: seine Glieder, Bedingungen und Profile leuchten in Plan A und B auf.</p></div>
      <div class="zps-raster">${DINGE.map(([t, n, s, h], i) => `<button class="zps-feld zps-klick zps-ding" data-ding="${i}" ${S.ding === i ? "data-an" : ""}><b>${n} · ${t}</b><span>${s} · erfunden</span></button>`).join("")}</div>
      ${woher("planC.dinge")}
    </section>`;
  }

  // ————————————————————————————————————————————— AblaeufeSicht
  function AblaeufeSicht() {
    const t = A.rattachement().tabelle, R = A.rattachement();
    const a = A.ablaeufe().find((x) => x.id === S.ablauf) || A.ablaeufe()[0];
    const d = dossierVon(a.id);
    const probleme = DOSSIERS.filter((x) => x.ton !== "ok");
    const alle = Object.keys(t).length, ok = Object.keys(S.bestaetigt).length;
    return `<section class="zps-karte" id="ablaeufe">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Sicht · Abläufe</span><h2>53 Abläufe, als Wege von Funktion zu Funktion</h2></div>
      <p>Jedes Dossier ist ein Punkt auf seinem Schritt. Grün läuft, orange ist verspätet, rot steht. Der Grund steht immer daneben. Verspätung bleibt in Tagen und Schritten — nie in Stunden umgerechnet.</p></div>
      <div class="zps-zeile4">
        <div class="zps-zahlbox"><b>${DOSSIERS.length}</b><span>Läuft gerade ${ERF}</span></div>
        <div class="zps-zahlbox"><b>${DOSSIERS.filter((x) => x.grund === "Wartet auf einen Menschen").length}</b><span>Wartet auf dich</span></div>
        <div class="zps-zahlbox"><b>${probleme.length}</b><span>Probleme: ${[...new Set(probleme.map((x) => x.grund))].join(", ")}</span></div>
        <div class="zps-zahlbox"><b>nicht gelesen</b><span>Der Zwilling macht gerade</span></div>
      </div>
      <div class="zps-detail"><h3>${esc(schoen(a.id))} ${SCHUTZ[a.id] ? `<span class="zps-pille" data-ton="warn">${esc(SCHUTZ[a.id])}</span>` : ""} ${a.ergaenzung ? '<span class="zps-pille">ergänzt eine Kette</span>' : ""}</h3>
        <div class="zps-pfad" style="grid-column:1/-1">${a.schritte.map((s, i) => `${i ? '<span class="zps-pfeil">→</span>' : ""}<span class="zps-schritt" ${d && d.schritt === s.nr ? "data-dossier" : ""}><b>${s.nr}. ${esc(schoen(s.f))}</b><span>Frist ${s.frist == null ? "—" : s.frist} Werktag${s.frist === 1 ? "" : "e"}</span>${d && d.schritt === s.nr ? `<span><i class="zps-punkt" data-ton="${d.ton === "ok" ? "" : d.ton}"></i> ${esc(d.grund)} · ${esc(d.rest)}</span>` : ""}</span>`).join("")}</div>
        <div class="zps-frage"><span>Vergleich mit dem Modell</span><p>Schritt übersprungen · verspätet · Inhaber ohne Vertretung · gemessene gegen erklärte Frist — wie die Ablauf-Kontrolle es heute macht</p></div>
        <div class="zps-frage"><span>Pro Schritt</span><p>Funktion, Frist, Ende-Bedingung, Handlung (vorbereiten, starten, weitergeben, erinnern, schließen), Stufe, Schutz — Ende-Bedingung und Stufe: nicht gelesen in der Maquette</p></div>
        ${woher("ablaeufe.dossier")}
      </div>
      <div class="zps-vorschlag"><b>Vorschlag — bitte bestätigen:</b> Welcher Ablauf sitzt unter welchem Glied oder welcher Bedingung? Das ist nur eine Zuordnung fürs Bild (Konzept §5). Alle 53 Abläufe des Codes haben einen Platz${R.imCodeAberNichtImKonzept.length ? "" : " — keiner fehlt, keiner ist zu viel"}. <b>${ok} von ${alle}</b> Zeilen bestätigt (nur in dieser Maquette gemerkt).</div>
      <div class="zps-scroll"><table class="stack"><thead><tr><th>Glied / Bedingung</th><th>Abläufe</th><th>Zahl</th><th></th></tr></thead><tbody>
      ${Object.entries(t).map(([g, ids]) => `<tr><td><b>${esc(g)}</b></td><td><div class="zps-chips">${ids.map((id) => `<button class="zps-chip zps-klick" data-ablauf="${id}" ${S.ablauf === id ? 'data-ton="gold"' : SCHUTZ[id] ? 'data-ton="schutz"' : ""}>${esc(schoen(id))}</button>`).join("")}</div></td><td class="n">${ids.length}</td>
        <td><button class="zps-knopf zps-klick" data-art="${S.bestaetigt[g] ? "" : "ghost"}" data-bestaetige="${esc(g)}">${S.bestaetigt[g] ? "Bestätigt ✓" : "Passt"}</button></td></tr>`).join("")}
      </tbody></table></div>
      <h3>Die 10 Ketten, die ein Ereignis weitergeben</h3>
      <div class="zps-chips">${A.ketten().map((k) => `<span class="zps-chip" title="${esc(k.schritte.join(" › "))}">${esc(schoen(k.code))} <i>${k.schritte.length} Schritte</i></span>`).join("")}</div>
      ${woher("ablaeufe.ketten")}
    </section>`;
  }

  // ————————————————————————————————————————————— UndWenn (§6) — jede Frage an IHREN Simulator
  let SIMS_C = null;
  const sims = () => SIMS_C || (SIMS_C = {
    frist: { t: "Eine Frist oder Vertretung ändern", sim: "simulieren (Frist, Vertretung, gemeinsam, gemischt, Q6)", reg: "undwenn.frist", geste: "Frist einstellen",
      zeilen: [["Bestätigt · Frist", "2 Werktage", "1 Werktag"], ["Abläufe verspätet", "2", "1"], ["Funktion ohne Vertretung", "1", "0"]] },
    plan: { t: "Den Wochenplan ändern, vor dem Speichern", sim: "Wirkung vor Speichern", reg: "undwenn.plan", geste: "Plan speichern",
      zeilen: [["Betroffene Personen", "—", "2 (gezählt)"], ["Geplant", A.std(A.glied(2).stunden), "nur der Unterschied wird gezeigt"], ["Fahrt neu zu bilden", "3", "4"]] },
    abwesenheit: { t: "Jemand ist krank", sim: "Kette Abwesenheit + Ersatz vorbereiten", reg: "undwenn.abwesenheit", geste: "Ersatz bestätigen",
      zeilen: [["Geplant", A.std(A.glied(2).stunden), "−8 Std. (1 Schicht, geschätzt)"], ["Bestätigt", A.std(A.glied(3).stunden), "unverändert, bis der Ersatz bestätigt"], ["Profile, die aufleuchten", "—", "Einsatzleitung, Lohnbuchhaltung, Fahrgemeinschaft, Unterkunft, LN-Management"], ["Ersatz vorgeschlagen", "—", "3 Personen (gezählt)"]] },
    baustelle: { t: "Neue Baustelle — wie wirkt der Bedarf?", sim: "q2 Neue Baustelle · Machbarkeit prüfen", reg: "undwenn.baustelle", geste: "Variante merken",
      zeilen: [["Personen pro Tag", "—", "jede Person einmal pro Tag (Korrektur 1)"], ["Betten Nacht für Nacht", "—", "Korrektur 2"], ["Material je Artikel", "—", "4 gebraucht, 2 frei — 2 fehlen (Korrektur 3)"]], hinweis: "Nur die Weitergabe eines schon angenommenen Auftrags. Nie „Können wir ihn annehmen?“." },
    ketten: { t: "Ein anderes Ereignis (TÜV, Führerschein, Baustellenende …)", sim: "die bestehende Kette des Ereignisses", reg: "undwenn.ketten", geste: "Kette starten",
      zeilen: [["Funktionen, die starten", "—", "je nach Kette (2 bis 6 Schritte)"], ["Abläufe, die starten", "—", "aus den 8 Startsignalen"]] },
    regler: { t: "Eine Einstellung auf 4 Wochen durchspielen", sim: "Durchspielen (Regler) und Rejeu", reg: "undwenn.regler", geste: "Einstellung übernehmen",
      zeilen: [["KW 48", "nicht gelesen", "nicht gelesen"], ["KW 49", "nicht gelesen", "nicht gelesen"], ["KW 50", "nicht gelesen", "nicht gelesen"], ["KW 51", A.std(A.kette().luecke) + " fehlen", "nicht gelesen"]] },
    uebung: { t: "Üben ohne Risiko", sim: "Übungswelt · Übung „Vorwoche“", reg: "undwenn.uebung", geste: "nichts wird behalten",
      zeilen: [["Was gespeichert wird", "—", "nichts"]] },
  });
  function UndWenn() {
    const SIMS = sims(), s = SIMS[S.sim];
    return `<section class="zps-karte" id="undwenn">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Spielen · Und wenn …?</span><h2>Jede Frage geht an ihren eigenen Simulator</h2></div>
      <p>Die Simulatoren werden nicht vermischt. Eine Simulation schreibt nichts. Passt das Ergebnis, erscheint der Knopf der Geste, die es schon gibt — mit den heutigen Rechten und im Verlauf.</p></div>
      <div class="zps-zwei">
        <div class="zps-liste">${Object.entries(SIMS).map(([k, v]) => `<button class="zps-klick" data-sim="${k}" aria-pressed="${S.sim === k}"><b>${esc(v.t)}</b><span>${esc(v.sim)}</span></button>`).join("")}</div>
        <div class="zps-detail" style="align-content:start"><h3>${esc(s.t)} <span class="zps-pille">${esc(s.sim)}</span></h3>
          <div class="zps-scroll" style="grid-column:1/-1"><table><thead><tr><th>Was</th><th>heute</th><th>simuliert</th></tr></thead><tbody>
          ${s.zeilen.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td><span class="zps-delta">${esc(c)}</span></td></tr>`).join("")}</tbody></table></div>
          ${s.hinweis ? `<p class="zps-vorschlag" style="grid-column:1/-1">${esc(s.hinweis)}</p>` : ""}
          <p class="zps-klein" style="grid-column:1/-1">Spalte „simuliert“: Beispielwerte der Übungswelt (erfunden), bis der Simulator angeschlossen ist.</p>
          <div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.5rem"><button class="zps-knopf" disabled>${esc(s.geste)}</button><span class="zps-klein" style="align-self:center">in der Maquette ohne Wirkung</span></div>
          ${woher(s.reg)}</div>
      </div>
      <p class="zps-klein">Mehrere Szenarien nebeneinander: der bestehende Reiter „Vergleich“.</p>
    </section>`;
  }

  // ————————————————————————————————————————————— MontagMorgen (ch. 16, in der Übungswelt)
  const MONTAG = [
    ["05:40", "Ein Sipo meldet sich krank", [["Meldung in der App des Mitarbeiters", true]]],
    ["05:40", "Was berührt ist", [["Schicht und Plan (Kette Abwesenheit, Schritt „Plan ersetzen“)", true], ["Fahrt und Bett (Schritt „Unterkunft und Fahrt“)", true], ["Leistungsnachweis unvollständig", false]]],
    ["05:41", "Ersatz vorbereiten", [["Ersatz-Vorschläge; bestätigte Schichten bleiben fest", true], ["drei Optionen nach Wirkung gereiht", false]]],
    ["05:43", "Eine Karte für die Einsatzleitung", [["Signal „Abwesenheit offen“ an die Einsatzleitung", true], ["eine einzige Karte mit Wirkung, Optionen und einem Knopf", false]]],
    ["05:44", "Alles wird gemeinsam aktualisiert", [["Schritte der Kette nach dem „Ja“, einer nach dem anderen", true], ["alles zugleich durch eine einzige Hand", false]]],
    ["05:52", "Zurück auf Grün", [["Ersatz bestätigt; der Leitstand liest beim nächsten Lauf (alle 15 Min.)", true], ["sofort grün; das Ereignis fließt in die Prognose", false]]],
  ];
  function MontagMorgen() {
    return `<section class="zps-karte" id="montag">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Übungswelt · Kapitel 16</span><h2>Montagmorgen, Schritt für Schritt</h2></div>
      <p>Was der Zwilling wirklich tut, wird gespielt. Was er noch nicht tut, steht als „noch nicht programmiert“ da — nie vorgetäuscht.</p></div>
      <div class="zps-steuer"><button class="zps-knopf zps-klick" data-montag="weiter">${S.montag >= MONTAG.length ? "Nochmal von vorn" : S.montag === 0 ? "Abspielen" : "Nächster Schritt"}</button><span class="zps-klein">${Math.min(S.montag, MONTAG.length)} von ${MONTAG.length} Schritten · Baustelle B (erfunden)</span></div>
      <div class="zps-zeit">${MONTAG.map(([z, t, ps], i) => `<div class="zps-zt" ${i < S.montag ? "data-an" : ""}><b>${z}</b><div><h3>${esc(t)}</h3><ul class="zps-mo">${ps.map(([p, ja]) => `<li ${ja ? "data-ja" : ""}>${ja ? "" : '<span class="zps-mo-nein">noch nicht programmiert</span>'}${esc(p)}</li>`).join("")}</ul></div></div>`).join("")}</div>
      ${woher("montag.schritte")}
    </section>`;
  }

  // ————————————————————————————————————————————— FaehigkeitenOrgane (§7, §8)
  const FAEH = [["1", "Sehen", "Leitstand, Kette, Messung"], ["2", "Verstehen", "„Warum?“ wo die App ihn schon gibt"], ["3", "Ablauf prüfen", "Ablauf-Kontrolle"], ["4", "Vorausschauen", "Vorausblick, Abdeckung KW, Bedarfsprognose"],
    ["5", "Erkennen", "LN-Prüfscore, Lohn-Prüfassistent (nur Art), Kraftstoff-Wächter"], ["6", "Vorschlagen", "Netz-Vorschläge, Planungsassistent, Besetzung, Vertretung"], ["7", "Simulieren", "die Simulatoren von „Und wenn“"], ["8", "Optimieren", null],
    ["9", "Handeln", "Katalog (1535), Autopiloten, Entscheidungscenter"], ["10", "Nachspielen, belegen", "Verlauf, verlaufEhrlich, Rejeu"], ["11", "Lernen", "lernen.js, Q6 — oder „Noch zu wenig Verlauf“"], ["12", "Antworten, üben", "Frage an Josan, Übungswelt, Übung Vorwoche"]];
  const GESTEN = ["Zwilling-Band", "Wirkung vor Speichern", "Sortierung im Leitstand", "„Warum?“", "„Und wenn?“", "Faden des Objekts (Verlauf)"];
  const ORGANE = [["Sinne", "Kompass, Radar, LN-Prüfscore, Lohn-Prüfassistent, Kraftstoff, LV-Wächter"], ["Vorausschau", "Bedarfsprognose, Vorschau, Machbarkeit"], ["Vorschläge", "Planungsassistent, Fahrgemeinschaft, Netz"], ["Simulation", "Was wäre wenn, Vergleich, Einstellung testen, Übungswelt"],
    ["Hände", "Aufträge, Ketten, Daueraufträge, Netz-Stufen 0–3"], ["Gedächtnis", "Erfahrung, Gedächtnis, Dossier, Bilanz"], ["Stimme und Gesicht", "Josan-Knopf, Frage an Josan, Lage, Mein Zwilling"]];
  const ANSCHL = [["1", "Ein einziger Zustand", false, "zwilling:ein_zustand_1213 — noch nicht fertig"], ["2", "Alle Sinne schreiben hinein", true, "zwilling:alle_sinne_1213"], ["3", "Eine einzige Reihung", true, "zwilling:raccord_36_1213"], ["4", "Ein einziger Simulator", false, "nicht gebaut"],
    ["5", "Eine einzige Hand", false, "nur teilweise (alle_sinne)"], ["6", "Ein einziges Gedächtnis", true, "zwilling:raccord_36_1213"], ["7", "Eine einzige Stimme", true, "zwilling:raccord_7_1213"]];
  function FaehigkeitenOrgane() {
    return `<section class="zps-karte" id="faehigkeiten">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Was der Zwilling kann</span><h2>12 Fähigkeiten, 6 Gesten, 7 Organe, 7 Anschlüsse</h2></div>
      <p>Nur was es schon gibt. Die Fähigkeit 8 hat keinen Baustein und ist deshalb nicht drin — gestrichelt.</p></div>
      <div class="zps-raster">${FAEH.map(([n, t, b]) => `<div class="zps-feld" ${b ? "" : "data-leer"}><b>${n}. ${t}</b><span>${b ? esc(b) : "kein Baustein — nicht im Planspiel"}</span></div>`).join("")}</div>
      <h3>6 Gesten auf jedem Punkt</h3><div class="zps-chips">${GESTEN.map((g) => `<span class="zps-chip" data-ton="gold">${esc(g)}</span>`).join("")}</div>
      <h3>7 Organe</h3><div class="zps-raster">${ORGANE.map(([t, b]) => `<div class="zps-feld"><b>${t}</b><span>${esc(b)}</span></div>`).join("")}</div>
      <h3>7 Anschlüsse — so wie heute</h3>
      <div class="zps-raster">${ANSCHL.map(([n, t, ja, k]) => `<div class="zps-feld" ${ja ? "" : "data-leer"}><b><span class="zps-strich" ${ja ? "" : "data-leer"}></span>${n}. ${t}</b><span>${ja ? "verbunden" : "noch nicht"} · ${esc(k)} · Schlüssel in Prod: nicht gelesen</span></div>`).join("")}</div>
      ${woher("organe.anschluesse")}
    </section>`;
  }

  // ————————————————————————————————————————————— ModuleVerteilung (§9, §10)
  function ModuleVerteilung() {
    const mod = A.module(), z = A.zaehler(), k = A.katalog(), sch = A.schalter();
    const bereiche = [...new Set(mod.map((m) => m.bereich))];
    const lad = Object.entries(k.ladungJeProfil).sort((a, b) => b[1] - a[1]);
    const max = lad[0][1];
    const offen = S.modulBereich || bereiche[0];
    return `<section class="zps-karte" id="module">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Module, Katalog, Verteilung</span><h2>${z.module.ist} Module · ${z.katalog.ist} Einträge · ${A.zahl(sch.gesamt)} Schalter</h2><span class="zps-klein">gezählt im Code · Konzept: ${z.module.konzept} / ${A.zahl(z.schalter.konzept)}</span></div>
      <p>Die Einträge des Katalogs sind die Hebel. Jeder trägt seine Profile. Die Verteilung wird so gezeigt, wie sie heute läuft: vier Wege nebeneinander, nicht verschmolzen.</p></div>
      <div class="zps-zeile4">
        <div class="zps-zahlbox"><b>${k.nachArt.entscheidung}</b><span>Entscheidungen</span></div><div class="zps-zahlbox"><b>${k.nachArt.aktion}</b><span>Aktionen</span></div>
        <div class="zps-zahlbox"><b>${k.nachArt.meldung}</b><span>Meldungen</span></div><div class="zps-zahlbox"><b>${k.inhaberin}</b><span>von der Inhaberin gewählt</span></div>
      </div>
      <div class="zps-chips">${bereiche.map((b) => `<button class="zps-chip zps-klick" data-bereich="${esc(b)}" ${b === offen ? 'data-ton="gold"' : ""}>${esc(b)} <i>${mod.filter((m) => m.bereich === b).length}</i></button>`).join("")}</div>
      <div class="zps-raster">${mod.filter((m) => m.bereich === offen).map((m) => `<div class="zps-feld"><b>${esc(m.modul)}</b><span>${esc(m.satz)}</span><span class="zps-klein">Ansicht „${esc(m.view)}“${m.simulator ? " · " + esc(m.simulator) : ""}${m.schutz ? " · Lohn: nur Fortschritt" : ""}</span></div>`).join("")}</div>
      <div class="zps-zwei">
        <div><h3>Wie viele Einträge jedes Profil bekommt</h3><div class="zps-balken">${lad.map(([p, n]) => `<div class="zps-bz"><span>${esc(pname(p === "cockpit" ? "cockpit" : p) === "cockpit" ? "Alle Cockpit-Profile" : pname(p))}</span><i><s style="width:${(n / max) * 100}%"></s></i><em>${n}</em></div>`).join("")}</div>
          <p class="zps-klein">Gezählt aus dem Katalog. Ein Eintrag kann an mehrere Profile gehen. Ist ein Inhaber abwesend, gehen seine Einträge an die Vertretung.</p></div>
        <div><h3>Die 4 Wege der Verteilung, wie sie heute nebeneinander bestehen</h3>
          <div class="zps-raster">${["Kompass", "Band „Josan denkt mit“", "„Meine Schritte“", "Motor der Abläufe"].map((t) => `<div class="zps-feld"><b>${t}</b><span>eigener Weg · nicht verschmolzen</span></div>`).join("")}</div>
          <h3 style="margin-top:1rem">Schalter</h3><p>${A.zahl(sch.gesamt)} Schalter · ${sch.mitFiche} mit Fiche · ${sch.ohneFiche} ohne Fiche · ${sch.ohneRueckweg} ohne Rückweg</p>
          <h3 style="margin-top:1rem">15 Profil-Schleifen</h3><p class="zps-klein">Ziel, Ist, Abstand und Hebel je Profil kommen aus profilRegelkreis — in der Maquette nicht gerechnet. „Alles erledigt“ nur, wenn es stimmt (${A.korrektur(11).stand === "in Arbeit" ? "Korrektur 11 in Arbeit" : "Korrektur 11"}).</p></div>
      </div>
      ${woher("katalog")}
    </section>`;
  }

  function NichtImPlanspiel() {
    const raus = ["Ein Simulator für Plan, Unterkunft, Fahrten und Fristen auf einer Kopie der Minute", "Eine einzige Hand, die genau das Simulierte ausführt", "Eine einzige Verteilungstabelle", "Das Ende des „einen Zustands“ und der alten Karten",
      "Alle Abstände in Stunden, exakt addiert", "Wechselwirkungen zwischen Gliedern", "Sofort-Prognose: „was heute rot wird“", "Neue Erkennung von Auffälligkeiten", "Optimierung (Ersatz, Fahrt, Bett, Fahrzeug)", "Empfehlung nach freigemachten Stunden", "Messung der Wirkung jeder Geste"];
    return `<section class="zps-karte" id="nicht">
      <div class="zps-karte-kopf"><div><span class="zps-plan">Nicht in diesem Planspiel</span><h2>Auf Wunsch der Inhaberin herausgenommen</h2></div>
      <p>Diese Teile behalten ihren Platz auf demselben Bild, gestrichelt. Sie kommen später, mit eigener Entscheidung. Kein Machbarkeits-Motor, keine Service-Zusage, keine Simulation „Können wir einen Auftrag annehmen?“.</p></div>
      <div class="zps-raster">${raus.map((r) => `<div class="zps-raus">${esc(r)}</div>`).join("")}</div>
    </section>`;
  }

  // ————————————————————————————————————————————— PlanspielSchema (racine)
  function Sichtzeile() {
    if (S.sicht === "meinteil") return `<div class="zps-vorschlag"><b>Mein Teil</b> — das Planspiel, gefiltert auf ein Profil, mit denselben Daten wie „Mein Zwilling“.
      <div class="zps-chips" style="margin-top:.5rem">${Object.keys(A.profile()).map((p) => `<button class="zps-chip zps-klick" data-meinteil="${p}" ${S.profil === p ? 'data-ton="gold"' : ""}>${esc(pname(p))} <i>${A.katalog().ladungJeProfil[p] || 0}</i></button>`).join("")}</div></div>`;
    if (S.sicht === "regler") return `<div class="zps-vorschlag"><b>Regler</b> — die Stellschrauben: Frist pro Schritt, Schwelle pro Glied, Autonomie-Stufe pro Eintrag (Herkunft z. B. „aus Fristen“). Personen, Lohn, Unterschriften, Kunde, Geld und Unumkehrbares bleiben höchstens auf Stufe 1. Lexoffice nie automatisch.</div>`;
    return `<div class="zps-vorschlag"><b>Ausnahmen</b> — was der Leitstand zeigt: nur Rotes und Oranges, jedes mit Grund, Verantwortlichem und Knopf. Der direkte Alarm (Arbeitsunfall, Sicherheit) steht immer oben, bei der Geschäftsführung.</div>`;
  }
  function PlanspielSchema() {
    const w = A.welt(), z = A.zaehler();
    const seg = (name, wert, label, aktiv) => `<button class="zps-klick" data-${name}="${wert}" aria-pressed="${aktiv}">${label}</button>`;
    return `<div class="zps ${S.hell.length ? "zps-hell" : ""}">
      <header class="zps-hero">
        <div class="zps-kopf"><div class="zps-kopf-l">
          <span class="zps-marke">Zwilling-Steuerung · Planspiel</span>
          <h1>Das ganze Unternehmen als eine Schleife</h1>
          <div class="zps-welt"><span class="zps-pille">${esc(w.name)}</span><span>${esc(w.kw)} · ${esc(w.von)}–${esc(w.bis)} · Stand ${esc(w.stand)} · ${esc(w.basis)}</span></div>
        </div>
        <div class="zps-steuer">
          <div><div class="zps-label">Sicht</div><div class="zps-seg" role="group" aria-label="Sicht">${seg("sicht", "ausnahmen", "Ausnahmen", S.sicht === "ausnahmen")}${seg("sicht", "meinteil", "Mein Teil", S.sicht === "meinteil")}${seg("sicht", "regler", "Regler", S.sicht === "regler")}</div></div>
          <div><div class="zps-label">Zoom</div><div class="zps-seg" role="group" aria-label="Zoom">${["unternehmen", "projekt", "profil", "schicht"].map((x) => seg("zoom", x, schoen(x), S.zoom === x)).join("")}</div></div>
        </div></div>
        ${KopfKacheln()}
        ${Sichtzeile()}
      </header>
      <nav class="zps-nav" aria-label="Abschnitte">${[["plan-a", "Die Stunde"], ["plan-b", "Organisation"], ["plan-c", "Dinge"], ["ablaeufe", "Abläufe"], ["undwenn", "Und wenn?"], ["montag", "Montagmorgen"], ["faehigkeiten", "Fähigkeiten"], ["module", "Module"], ["nicht", "Nicht drin"]].map(([h, t]) => `<a href="#${h}">${t}</a>`).join("")}</nav>
      ${PlanA()}${PlanB()}${PlanC()}${AblaeufeSicht()}${UndWenn()}${MontagMorgen()}${FaehigkeitenOrgane()}${ModuleVerteilung()}${NichtImPlanspiel()}
      <p class="zps-fuss">Listen aus dem Code: ${z.katalog.ist} Katalog-Einträge · ${z.ablaeufe.ist} Abläufe · ${z.signale.ist} Signale · ${z.profile.ist} Profile · ${z.funktionen.ist} Funktionen · ${z.module.ist} Module · ${z.ketten.ist} Ketten · ${A.zahl(z.schalter.ist)} Schalter <span>(Konzept: ${z.module.konzept} Module / ${A.zahl(z.schalter.konzept)} Schalter)</span>.<br>Zahlen der Kette: gerechnet von stundenKette.js auf der Übungswelt (erfunden). Kein echter Name, kein Lohnbetrag.</p>
    </div>`;
  }

  // ————————————————————————————————————————————— Ereignisse
  const app = document.getElementById("app");
  function zeichne(scroll) { const y = window.scrollY; app.innerHTML = PlanspielSchema(); if (!scroll) window.scrollTo(0, y); }
  app.addEventListener("click", (e) => {
    const b = e.target.closest(".zps-klick"); if (!b) return;
    const d = b.dataset;
    if (d.geh) { document.getElementById(d.geh)?.scrollIntoView({ behavior: "smooth" }); return; }
    if (d.sicht) { S.sicht = d.sicht; if (d.sicht === "meinteil") S.zoom = "profil"; }
    if (d.zoom) { S.zoom = d.zoom; if (d.zoom === "profil") S.sicht = "meinteil"; }
    if (d.glied) S.glied = +d.glied;
    if (d.bed) S.bed = S.bed === d.bed ? null : d.bed;
    if (d.projekt) S.projekt = +d.projekt;
    if (d.ablauf) S.ablauf = d.ablauf;
    if (d.sim) S.sim = d.sim;
    if (d.netz) S.netz = d.netz;
    if (d.bereich) S.modulBereich = d.bereich;
    if (d.meinteil) { S.profil = d.meinteil; S.hell = ["p" + d.meinteil, ...Object.entries(GLIED_PROFIL).filter(([, v]) => v.includes(d.meinteil)).map(([k]) => "g" + k), ...A.bedingungen().filter((x) => x.profil === d.meinteil).map((x) => "b" + x.key)]; }
    if (d.profil) S.hell = ["p" + d.profil];
    if (d.ding) { const i = +d.ding; S.ding = S.ding === i ? null : i; S.hell = S.ding == null ? [] : DINGE[i][3]; }
    if (d.bestaetige) { if (S.bestaetigt[d.bestaetige]) delete S.bestaetigt[d.bestaetige]; else S.bestaetigt[d.bestaetige] = true; try { localStorage.setItem("zps-bestaetigt", JSON.stringify(S.bestaetigt)); } catch {} }
    if (d.montag) S.montag = S.montag >= MONTAG.length ? 0 : S.montag + 1;
    zeichne();
  });
  try { S.bestaetigt = JSON.parse(localStorage.getItem("zps-bestaetigt") || "{}") || {}; } catch {}
  A.laden().then(() => zeichne(true)).catch((err) => { app.textContent = "Daten konnten nicht geladen werden: " + err.message; });
})();
