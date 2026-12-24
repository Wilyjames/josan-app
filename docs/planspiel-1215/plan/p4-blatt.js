// ============================================================
//  Planspiel 1215 · V19 — LA FICHE : la même pour tous les objets du dessin.
//  Quatre questions, toujours dans le même ordre : « Was ist das? » · « Was passiert hier? » · « Einstellen » · « Was wäre, wenn? ».
//  En bas, les trois gestes : « Warum? » · « Verlauf » · « Fenster der App ».
//  « Einstellen » règle sur place, en deux temps : essayer (Probe, rien n'est gardé), puis « Ja, so einstellen ». L'effet est calculé
//  par le vrai moteur de l'app quand il sait le faire ; sinon la fiche le dit.
// ============================================================
(() => {
  const PL = window.PL, A = PL.A, M = PL.motor, K = PL.karte, esc = PL.esc;
  let wurzel = null, ID = null, ZEILE = null, REITER = "was", OFFEN = new Set(), PROBE = null, SUCHE = "", GEMERKT = null;
  const ic = (n, g) => K.bild(n, g || 18);
  const EINFACH = () => !!(window.PL_APP && window.PL_APP.einfach);   // PLAN 1222 (planspiel:plan_konzept_1222) : aucun texte de technique à l'écran ; AUS : absent, les textes d'hier
  const WER = { zwilling: ["hand", "Hier handelt der Zwilling"], mensch: ["person", "Hier handelst du"], beide: ["hand", "Der Zwilling schlägt vor, du entscheidest"] };
  const Z_KLASSE = { ok: "gut", zb: "wartet", eng: "hakt", nm: "grau", blau: "stoer" };
  const pille = (t, k) => `<span class="pl-pille ${k || ""}">${esc(t)}</span>`;
  const knopf = (t, daten, k) => `<button class="pl-kn ${k || ""}" ${Object.entries(daten || {}).map(([a, b]) => `data-${a}="${esc(b)}"`).join(" ")}>${t}</button>`;
  const zeile = (id, extra) => { const i = PL.info(id); if (!i) return ""; return i.lohn ? `<div class="pl-z lohn"><span>${esc(i.name)}</span><em>Lohn · nur sichtbar</em></div>` : `<button class="pl-z" data-geh="${esc(id)}"><span>${esc(i.name)}</span>${extra ? `<em>${esc(extra)}</em>` : i.zustandText ? `<em>${esc(PL.kurz(i.zustandText, 26))}</em>` : ""}</button>`; };
  const fach = (schl, titel, n, inhalt, offen) => { const o = OFFEN.has(schl) || (offen && !OFFEN.has(`-${schl}`)); return `<section class="pl-fach${o ? " offen" : ""}"><button class="pl-fach-k" data-fach="${esc(schl)}" aria-expanded="${o}"><span>${esc(titel)}</span>${n != null ? `<em>${esc(n)}</em>` : ""}<i></i></button>${o ? `<div class="pl-fach-i">${inhalt}</div>` : ""}</section>`; };
  const liste = (ids, max) => { const l = ids.slice(0, max || 40); return `<div class="pl-liste">${l.map((x) => zeile(x)).join("")}</div>${ids.length > l.length ? `<p class="pl-hinweis">und ${ids.length - l.length} weitere: über „Alles finden“.</p>` : ""}`; };
  const dl = (paare) => `<dl class="pl-dl">${paare.filter((p) => p && p[1] != null && p[1] !== "").map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
  // « Für die Technik » : les noms exacts des clés, des tables et des fichiers — à part, fermé, jamais nécessaire pour comprendre
  const technik = (paare) => window.PL_APP ? "" : fach("technik", "Für die Technik", paare.length, `<div class="pl-tech"><p class="pl-hinweis">Die genauen Namen im Code. Zum Verstehen brauchst du sie nicht.</p>${dl(paare)}</div>`);
  const katZeile = (z) => `<div class="pl-kz"><b>${esc(PL.klar(z.e))}</b><span>${esc(PL.klar(z.b))}</span></div>`;
  const katListe = (l, max) => `${l.slice(0, max || 6).map(katZeile).join("")}${l.length > (max || 6) ? `<p class="pl-hinweis">${l.length - (max || 6)} weitere.</p>` : ""}`;

  // ---------- 1 · Was ist das? ----------
  function wasIst(id, i) {
    const o = PL.ORT.get(id), heim = PL.heim(id), teile = [];
    teile.push(`<p class="pl-satz">${esc(i.satz || "")}</p>`);
    if (i.lohn) teile.push(`<p class="pl-schutz">${ic("schloss", 16)} Lohn bleibt außen: nur sichtbar. Der Zwilling spielt ihn nie durch und stellt ihn nie ein.</p>`);
    if (o && o.typ === "bahnhof") teile.push(kreisBlock(o.n));
    if (id === "zw.tuerme") teile.push(kreisBlock(null));
    if (i.wer && WER[i.wer]) teile.push(`<p class="pl-wer">${ic(WER[i.wer][0], 16)} ${esc(WER[i.wer][1])}.</p>`);
    if (!o && heim && heim !== id) teile.push(`<p class="pl-ortim">Sein Haus steht im Viertel ${knopf(esc(PL.name(heim)), { geh: heim }, "klein")}${K.haus(id) ? knopf("Haus zeigen", { haus: id }, "klein leise") : ""}</p>`);
    const gebaut = i.programmiert === false ? ["Noch nicht gebaut (im Konzept vorgesehen)", "grau"] : i.programmiert === "teil" ? ["Teilweise gebaut", "wartet"] : ["Gebaut und in der App", "gut"];
    const sch = PL.schluessel(i.schluessel) || [], alle = (i.fakten || []).filter((x) => !/Fenster|^Organ$/.test(x[0])), f = alle.slice(0, OFFEN.has("fakten") ? 40 : 6);
    const sw = sch.length ? [...new Set(sch.map((x) => PL.schluesselWort(x.z)))] : [];
    teile.push(dl([["Stand", gebaut[0]], ...(sch.length && !EINFACH() ? [["Schalter", `hinter ${sch.length === 1 ? "einem Schalter" : `${sch.length} Schaltern`} der App · in der Produktion ${sw.length === 1 ? sw[0] : "teils an, teils aus"}`]] : []), ...f]));
    if (alle.length > 6 && !OFFEN.has("fakten")) teile.push(knopf("Mehr zeigen", { fach: "fakten" }, "leise"));
    const tech = [...sch.map((x) => [`Schalter ${x.k}`, `${PL.schluesselWort(x.z)}${x.z ? ` · Produktion, ${PL.schluesselStand}` : ""}`]), ...(i.technik || [])];
    if (tech.length) teile.push(technik(tech));
    return teile.join("");
  }
  // PLAN 1222 (planspiel:plan_konzept_1222) : les quatre mêmes mots, lus dans l'état commun — jours comptés, origine du Ziel, temps mort
  const dauer = (h) => (h == null ? null : h >= 48 ? `${PL.zahl(Math.round(h / 2.4) / 10)} Tage` : PL.std(h));
  function kreisStunde(S, n, eng, hal) {
    const x = S.glieder[n - 1], m = x.messung, tage = S.fenster.text || "", uhr = m.istZeit ? new Date(m.istZeit) : null, stand = uhr && !isNaN(uhr) ? `Stand ${uhr.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" })}` : "";
    const ziel = n === 1 && m.soll == null ? ["kein Ziel", "Anfang der Kette"] : x.nochNichtFaellig ? ["noch nicht fällig", ""] : m.soll != null ? [PL.std(m.soll), (m.sollHerkunft && m.sollHerkunft.text) || ""] : ["nicht gelesen", ""];
    const abst = m.ist == null ? ["nicht gemessen", ""] : x.nochNichtFaellig ? ["noch nicht fällig", ""] : m.abstandStunden == null ? ["kein Vergleich", ""] : m.abstandStunden > 0 ? [`${PL.zahl(m.abstandStunden)} Std. unter dem Ziel`, "hakt"] : ["im Ziel", "gut"];
    const t = x.totzeit, warte = t && t.wartend ? `${t.wartend} ${t.wartend === 1 ? "wartet" : "warten"} noch${t.aeltesteStunden != null ? `, am längsten ${dauer(t.aeltesteStunden)}` : ""}` : "";
    const tot = t ? [t.text, t.medianStunden != null ? `im Mittel ${dauer(t.medianStunden)}` : "noch kein Fall gemessen", warte].filter(Boolean).join(" · ") : x.totzeitFehlt;
    return `<div class="pl-kreis"><div><span>Ziel</span><b>${esc(ziel[0])}</b><em>${esc(ziel[1])}</em></div><div><span>Gemessen</span><b class="${m.ist != null ? "" : "grau"}">${esc(m.ist != null ? PL.std(m.ist) : "nicht gemessen")}</b><em>${esc(m.ist != null ? [m.geschaetzt ? "geschätzt" : "", tage, stand].filter(Boolean).join(" · ") : "keine falsche 0")}</em></div><div><span>Abstand</span><b class="${abst[1]}">${esc(abst[0])}</b><em>${n === eng ? "hier hakt es am stärksten" : ""}</em></div><div><span>Wer handelt</span><b>${esc(hal(n))}</b><em>${n === 6 ? "Lohn bleibt außen" : "hält diesen Bahnhof"}</em></div></div>`
      + (tot ? `<p class="pl-hinweis" data-totzeit="${n}">Zeit bis zur Messung: ${esc(tot)}</p>` : "");
  }
  // la boucle sur l'objet : Ziel · Gemessen · Abstand · Wer handelt (les mêmes quatre mots partout)
  function kreisBlock(n) {
    const k = M.ketteJetzt(), eng = k.engpass, hal = (nr) => { const g = nr == null ? null : A.glied(nr); return g ? PL.pname(g.profil) : "nicht gelesen"; };   // HOTFIX 19.12. : goulot non lu → « nicht gelesen »
    if (n == null) { const e = k.glieder[eng - 1], gw = A.goldwert ? A.goldwert("Z-MON-04") : null;
      return `<div class="pl-kreis"><div><span>Ziel</span><b>${esc(A.stadt().konzept.sollSatz ? "Jede beauftragte Stunde kommt an" : "")}</b><em>${e && e.zielAnteil != null ? `${PL.zahl(Math.round(e.zielAnteil * 1000) / 10)} % bei „${esc(e.label)}“` : ""}</em></div><div><span>Gemessen</span><b>${esc(PL.std(k.glieder[0].ist))} beauftragt</b><em>${esc(PL.std(e ? e.ist : null))} bei „${esc(e ? e.label : "")}“</em></div><div><span>Abstand</span><b class="hakt">${esc(gw ? gw.ziel : k.luecke == null ? "nicht gelesen" : `${PL.zahl(k.luecke)} Std.`)}</b><em>${eng == null ? "Engpass: nicht gelesen" : `hier hakt es: Bahnhof ${eng}`}</em></div><div><span>Wer handelt</span><b>${esc(hal(eng))}</b><em>der Zwilling schlägt vor</em></div></div>`; }
    const g = k.glieder[n - 1], a = A.glied(n);
    const S = PL.appStunde && !PROBE ? PL.appStunde() : null;
    if (S) return kreisStunde(S, n, eng, hal);   // PLAN 1222 : l'état commun ; clé AUS : null
    const ziel = g.zielAnteil != null ? `${PL.zahl(Math.round(g.zielAnteil * 1000) / 10)} %` : "nicht gelesen", zielStd = g.zielStd != null ? PL.std(g.zielStd) : k.echt ? "" : "wird in der App gerechnet";
    const abst = !g.gemessen ? ["nicht gemessen", ""] : g.unterZiel == null ? ["nicht gelesen", ""] : g.unterZiel > 0 ? [`${PL.zahl(g.unterZiel)} Std. unter dem Ziel`, "hakt"] : ["im Ziel", "gut"];
    return `<div class="pl-kreis"><div><span>Ziel</span><b>${esc(ziel)}</b><em>${esc([zielStd, g.quelle].filter(Boolean).join(" · "))}</em></div><div><span>Gemessen</span><b class="${g.gemessen ? "" : "grau"}">${esc(g.gemessen ? PL.std(g.ist) : "nicht gemessen")}</b><em>${esc(g.gemessen ? (A.welt() ? `Stand ${A.welt().stand}` : "aus dem Leitstand gelesen") : "keine falsche 0")}</em></div><div><span>Abstand</span><b class="${abst[1]}">${esc(abst[0])}</b><em>${n === eng ? "hier hakt es am stärksten" : ""}</em></div><div><span>Wer handelt</span><b>${esc(hal(n))}</b><em>${n === 6 ? "Lohn bleibt außen" : "hält diesen Bahnhof"}</em></div></div>`;
  }

  // ---------- 2 · Was passiert hier? ----------
  const bewohnerFaecher = (id, ohne) => { const B = PL.bewohner(id); return [...B.entries()].filter(([g]) => !(ohne || []).includes(g)).sort((a, b) => b[1].length - a[1].length).map(([g, l]) => fach(`bw:${g}`, grp(g), l.length, liste(l, 60))).join(""); };
  const ablaufZeile = (aid, extra) => `<button class="pl-z" data-spiel="abl:${esc(aid)}"><span>${esc(PL.ablaufName(aid))}</span><em>${esc(extra || "abspielen")}</em></button>`;
  function passiert(id, i, opt) {
    const o = PL.ORT.get(id), T = [], zu = !o && PL.spiel && PL.spiel.zusatz ? PL.spiel.zusatz(id) : "";
    if (zu) T.push(zu);
    if (o && o.typ === "bahnhof") { const n = o.n, g = A.glied(n), abl = PL.ablaeufeAm(n);
      if (g.jeProjekt && g.jeProjekt.length) T.push(fach("bs", "Je Baustelle", null, dl(A.kette().projekte.map((p) => { const x = p.glieder[n - 1]; return [p.projekt, x.gemessen ? `${PL.std(x.stunden)}${x.verlust ? ` · es fehlen ${PL.zahl(x.verlust)} Std.` : ""}` : "nicht gemessen"]; })), true));
      const wer = { 3: "Der Mitarbeiter bestätigt hier seine Schicht in der Mitarbeiter-App.", 4: "Der Mitarbeiter arbeitet auf der Baustelle; der Sakra vor Ort meldet, wer wirklich da war.", 5: "Der Sakra vor Ort reicht den Leistungsnachweis ein; das LN-Management prüft ihn." }[n];
      if (wer) T.push(`<p class="pl-satz klein">${esc(wer)}</p>`);
      T.push(fach("halt", "Wer diesen Bahnhof hält", null, `<div class="pl-liste">${PL.PROFILE.filter((p) => PL.profil(p).bahnhoefe.includes(n)).map((p) => zeile(`prof.${p}`, "hält ihn")).join("")}</div>`, true));
      if (abl.length) T.push(fach("abl", "Abläufe, die hier durchfahren", abl.length, `<div class="pl-liste">${abl.map((a) => ablaufZeile(a)).join("")}</div><p class="pl-hinweis">Zuordnung zum Bahnhof: Vorschlag, von der Inhaberin zu bestätigen.</p>`));
      T.push(bewohnerFaecher(id));
    } else if (o && (o.typ === "profil") && !i.lohn) T.push(meinZwilling(o.p, opt && opt.ohneDran));
    else if (o && o.typ === "profil") T.push(`<p class="pl-schutz">${ic("schloss", 16)} Die Lohnbuchhaltung bleibt außen. Der Zwilling zeigt ihre Schritte grau und handelt dort nie.</p>`, fach("lz", "Sichtbar, nie gespielt", null, dl([["Bahnhof", "6 · Freigegeben"], ["Selbstständigkeit", "immer Stufe 1"], ["Autopilot", "keine Domäne für den Lohn"]]), true));
    else if (id === "prof.mitarbeiter") T.push(mitarbeiter());
    else if (id === "prof.sakra") { const l = PL.zeilenAn("sakra"); T.push(fach("sk", "Was der Sakra in der App tut", l.length, katListe(l, 22), true)); }
    else if (id === "ort.kanal") T.push(kanal());
    else if (o && o.typ === "bedingung") { const b = A.bedingungen().find((x) => x.key === o.key);
      T.push(dl([["Heute", PL.bedOffen(b) == null ? "nicht gemessen" : PL.bedOffen(b) > 0 ? `${PL.anzahl(PL.bedOffen(b), b.einheit)}` : "in Ordnung"], ["In Stunden", b.stundenText], ["Liefert", PL.pname(b.profil)]]));
      T.push(fach("br", "Woran der Zwilling es erkennt", b.regeln.length, `<div class="pl-liste">${b.regeln.map((r) => `<button class="pl-z" data-spiel="sig:${esc(r)}"><span>${esc(PL.signalName(r))}</span><em>Signal</em></button>`).join("")}</div>`, true));
      T.push(`<div class="pl-liste">${zeile(`prof.${b.profil}`, "liefert diese Bedingung")}</div>`, bewohnerFaecher(id));
    } else if (o && o.typ === "baustelle") { const pr = A.kette().projekte.find((x) => x.projekt.startsWith(i.name)); if (pr) T.push(dl(pr.glieder.map((x) => [`${x.nr} · ${A.glied(x.nr).label}`, x.gemessen ? `${PL.std(x.stunden)}${x.verlust ? ` · es fehlen ${PL.zahl(x.verlust)} Std.` : ""}` : "nicht gemessen"]))); T.push(`<p class="pl-hinweis">Erfundene Baustelle der Übungswelt.</p>`, bewohnerFaecher(id)); }
    else if (id === "rk.stoerung") { const ev = A.stadt().konzept.ereignisse; T.push(fach("ev", "Die 8 Ereignisse, die der Zwilling kennt", ev.length, `<div class="pl-liste">${ev.map((e) => `<button class="pl-z" data-spiel="ev:${esc(e.id)}"><span>${esc(e.t)}</span><em>${e.an.length} Profile zugleich</em></button>`).join("")}</div>`, true), bewohnerFaecher(id, ["Ereignisse"])); }
    else if (id === "netz") T.push(netzInhalt());
    else if (id === "kat") { const kz = A.katalog(); T.push(dl([["Meldungen", kz.nachArt.meldung], ["Entscheidungen", kz.nachArt.entscheidung], ["Aktionen", kz.nachArt.aktion]]), fach("kd", "Nach Bereich", null, dl(Object.entries(kz.nachDomaene).map(([d, n]) => [(M.BEREICHE[d] || d), `${n} Zeilen`])), true), bewohnerFaecher(id)); }
    else if (id === "ort.umsetzung") T.push(...(window.PL_APP ? [] : [schalterInhalt()]), bewohnerFaecher(id));   // KORREKTUR 16.12 : dans l'app, aucune liste de clés
    else if (id === "zw.tuerme") { const s = A.stadt().konzept;
      T.push(fach("blick", "Drei Fenster in der App", 3, dl(s.sichten.map((x) => [x.t, PL.klar(x.s)])), true), fach("tempo", "Vier Geschwindigkeiten", 4, dl(s.geschwindigkeiten.map((x) => [`${x.t} · je ${x.takt}`, x.hebel]))), fach("rang", "Woher ein Ziel kommt (Rangfolge)", s.sollRang.length, `<ol class="pl-ol">${s.sollRang.map((x) => `<li>${esc(x === "Gesamt-Soll" ? "Gesamt-Ziel" : x)}</li>`).join("")}</ol>`), bewohnerFaecher(id));
    } else if (o && o.typ === "organ") { const as = PL.bewohner(id).get("Assistenten") || [], nach = { verbunden: [], teilweise: [], allein: [] }; as.forEach((x) => { const h = PL.fakt(PL.roh(x), "heute") || "allein"; (nach[/teil/.test(h) ? "teilweise" : /verbunden/.test(h) ? "verbunden" : "allein"]).push(x); });
      if (as.length) T.push(`<p class="pl-satz klein">${as.length} Assistenten arbeiten hier: ${nach.verbunden.length} mit dem Zwilling verbunden, ${nach.teilweise.length} teilweise, ${nach.allein.length} noch allein in ihrem Fenster.</p>`, fach("as1", "Verbunden", nach.verbunden.length, liste(nach.verbunden, 60)), fach("as2", "Teilweise verbunden", nach.teilweise.length, liste(nach.teilweise, 60)), fach("as3", "Noch allein", nach.allein.length, liste(nach.allein, 60)));
      T.push(bewohnerFaecher(id, ["Assistenten"]));
    } else if (o) T.push(bewohnerFaecher(id));
    // les liens de l'élément : tout ce qui lui est relié, par famille
    const rel = PL.inv && PL.inv.an() ? [...new Set([...PL.bezug(id), ...PL.inv.rueck(id)])] : PL.bezug(id), GR = {};   // planspiel:inventar_1222 : les deux sens
     rel.forEach((x) => { const ix = PL.info(x); if (!ix) return; (GR[ix.gruppe] = GR[ix.gruppe] || []).push(x); });
    const gr = Object.entries(GR).sort((a, b) => b[1].length - a[1].length);
    if (gr.length) T.push(`<h4 class="pl-h4">Verbunden mit</h4>`, gr.map(([g, l]) => fach(`bz:${g}`, grp(g), l.length, liste(l, 60), !o && gr.length <= 3)).join(""));
    return T.join("") || `<p class="pl-hinweis">Für dieses Element ist nichts weiter hinterlegt.</p>`;
  }
  // ---------- « Du bist dran » : ce qui attend un profil MAINTENANT, puis ce qui lui arrive ensuite ----------
  //  un train arrêté devant son bâtiment = un dossier à son pas ; une carte = une décision que le Zwilling lui propose ;
  //  une barrière jaune ou une gare sous son Ziel = ce qu'il doit regarder. La Leitung lit la même chose pour chaque profil.
  const fristWort = (n) => (n == null ? "" : n === 0 ? "Frist: heute" : `Frist: ${n} ${n === 1 ? "Werktag" : "Werktage"}`);
  function offenBei(p) {
    const pr = PL.profil(p), k = M.ketteJetzt(), out = [];
    pr.bedingungen.forEach((b) => { if (PL.bedOffen(b) > 0) out.push({ id: `bed.${b.key}`, titel: `${b.label}: ${PL.anzahl(PL.bedOffen(b), b.einheit)}`, art: "Bedingung" }); });
    pr.bahnhoefe.forEach((n) => { const g = k.glieder[n - 1]; if (g.gemessen && g.unterZiel > 0) out.push({ id: `g${n}`, titel: `Bahnhof ${n} · ${g.label}: ${PL.zahl(g.unterZiel)} Std. unter dem Ziel`, art: "Bahnhof" }); });
    return out;
  }
  function dran(p) {
    if (!PL.spiel || !PL.spiel.anstehend || p === "lohn" || !PL.ORT.has(`prof.${p}`)) return "";
    const a = PL.spiel.anstehend(p), du = M.rolle() === p, wer = PL.pname(p), off = offenBei(p), n = a.dran.length + a.karten.length + off.length, T = [];
    const zug = (d) => `<button class="pl-dz${d.zustand === "eng" ? " eng" : d.zustand === "zb" ? " spaet" : ""}" data-geh="${esc(d.id)}"><i class="zug"></i><span><b>${esc(d.name)}</b><span>${d.startName && d.start !== p ? `Ablauf der ${esc(d.startName)} · ` : ""}${du ? "Dein Schritt" : "Schritt"} ${d.nr} von ${d.von}: ${esc(d.schritt)}${d.ps.length > 1 ? ` (zusammen mit ${esc(d.ps.filter((x) => x !== p).map(PL.pname).join(", "))})` : ""}</span><em>${esc([fristWort(d.frist), d.zustand === "ok" ? "" : d.text].filter(Boolean).join(" · "))}</em></span></button>`;
    const karte = (x) => `<button class="pl-dz karte" data-geh="g${x.glied}"><i class="karte"></i><span><b>Der Zwilling schlägt ${du ? "dir " : ""}vor: „${esc(x.text)}“</b><span>Für Bahnhof ${x.glied} · ${esc(A.glied(x.glied).label)}. ${du ? "Du entscheidest" : `${esc(wer)} entscheidet`}, ob es gemacht wird.</span><em>Entscheidung</em></span></button>`;
    const blick = (x) => `<button class="pl-dz blick" data-geh="${esc(x.id)}"><i class="blick"></i><span><b>${esc(x.titel)}</b><span>${x.art === "Bedingung" ? (du ? "Eine Bedingung, die du lieferst." : `Eine Bedingung, die ${esc(wer)} liefert.`) : (du ? "Ein Bahnhof, den du hältst." : `Ein Bahnhof, den ${esc(wer)} hält.`)}</span><em>ansehen</em></span></button>`;
    // dans l'app : d'abord TES pas réels, lus au serveur comme « Mein Zwilling » (window.PL_APP.meineSchritte) ; jamais inventés
    const AP = window.PL_APP || null;
    if (AP && du && AP.meineSchritte !== undefined) {
      const L = AP.meineSchritte, datum = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
      T.push(`<section class="pl-dran echt"><h4>Deine offenen Schritte · aus der App<em>${Array.isArray(L) ? L.length : "?"}</em></h4>${!Array.isArray(L) ? `<p class="pl-hinweis">Nicht gelesen.</p>` : !L.length ? `<p class="pl-hinweis">Im Moment wartet kein Schritt auf dich.</p>`
        : `<div class="pl-liste">${L.slice(0, 8).map((z) => `<button class="pl-dz" data-mz="1"><i class="zug"></i><span><b>${esc(z.titel || z.name || "Schritt")}</b><span>${esc(z.name || "")}${z.nr ? ` · Schritt ${esc(z.nr)} von ${esc(z.anzahl)}` : ""}${z.frist ? ` · Frist ${esc(datum(z.frist))}` : ""}</span></span></button>`).join("")}${L.length > 8 ? `<p class="pl-hinweis">${L.length - 8} weitere.</p>` : ""}</div>`}${AP.zuMeinZwilling ? `<button class="pl-kn breit" data-mz="1">In „Mein Überblick“ erledigen</button>` : ""}</section>`);
    }
    T.push(`<section class="pl-dran${n ? "" : " leer"}"><h4>${du ? "Du bist dran" : `${esc(wer)} ist dran`}<em>${n || "nichts"}</em></h4>${n ? `<div class="pl-liste">${a.dran.map(zug).join("")}${a.karten.map(karte).join("")}${off.map(blick).join("")}</div>` : `<p class="pl-hinweis">${du ? "Im Moment wartet nichts auf dich." : "Im Moment wartet hier nichts."}</p>`}</section>`);
    if (a.bald.length) T.push(`<section class="pl-dran bald"><h4>${du ? "Kommt bald zu dir" : "Kommt bald hierher"}<em>${a.bald.length}</em></h4><div class="pl-liste">${a.bald.map((d) => `<button class="pl-dz bald" data-geh="${esc(d.id)}"><i class="zug"></i><span><b>${esc(d.name)}</b><span>Jetzt bei ${esc(d.profil)}, Schritt ${d.nr} von ${d.von}. Danach ${du ? "bei dir" : "hier"}: ${esc(d.weiter.schritt)}</span><em>${esc(fristWort(d.weiter.frist))}</em></span></button>`).join("")}</div></section>`);
    // la Leitung n'a pas de pas à elle : elle voit où ça attend chez les autres
    if (du && M.darfStellen() && PL.spiel.werIstDran) { const W = PL.spiel.werIstDran(), alle = W.reduce((s2, w) => s2 + w.liste.length, 0), eng = W.reduce((s2, w) => s2 + w.eng, 0); if (alle) T.push(`<button class="pl-kn breit leise" data-frage="ueberblick">Bei deinen Profilen warten ${alle} Dossiers${eng ? `, ${eng} davon blockiert` : ""}: im Überblick ansehen</button>`); }
    T.push(`<p class="pl-hinweis">Ein kleiner Zug vor einem Gebäude ist ein Dossier, das dort wartet. Beispiele der Übungswelt (erfunden).</p>`);
    return T.join("");
  }

  // « Mein Zwilling » d'un profil : ce qui l'attend, ses Ziele, ses Hebel, ses pas, ses signaux, sa Vertretung, ses échanges
  function meinZwilling(p, ohneDran) {
    const pr = PL.profil(p), T = [], k = M.ketteJetzt(), aus = PL.austausch(p), gw = M.gewichte();
    if (!ohneDran) T.push(dran(p));
    if (gw && gw[p]) T.push(`<p class="pl-satz klein">Anteil am Abstand zum Ziel: ${esc(PL.zahl(Math.round(gw[p].gewicht * 100)))} % · Ziel ${esc(PL.std(gw[p].soll_h))}, gemessen ${esc(PL.std(gw[p].ist_h))}.</p>`);
    T.push(fach("mz1", "Meine Ziele", pr.ziele.length, pr.ziele.map((z, n) => `<div class="pl-ziel${z.messbar ? "" : " leer"}"><i></i><div><b>${esc(z.text)}</b><span>${z.messbar ? "wird gemessen" : "noch nicht messbar"}${(z.hebel || []).length ? ` · Hebel: ${esc(z.hebel.join(" · "))}` : " · ohne Hebel: dafür gibt es noch keine Aktion"}</span></div></div>`).join("") || `<p class="pl-hinweis">Für dieses Profil sind keine Ziele hinterlegt.</p>`, true));
    if (pr.bahnhoefe.length) T.push(fach("mz2", "Meine Bahnhöfe", pr.bahnhoefe.length, `<div class="pl-liste">${pr.bahnhoefe.map((n) => zeile(`g${n}`, k.glieder[n - 1].gemessen ? PL.std(k.glieder[n - 1].ist) : "nicht gemessen")).join("")}</div>`, true));
    T.push(fach("mz3", "Meine Schritte in den Abläufen", pr.schritte.length, pr.ablaeufe.length ? `<div class="pl-liste">${pr.ablaeufe.map((a) => ablaufZeile(a, `${pr.schritte.filter((s) => s.ablauf === a).length} Schritt(e)`)).join("")}</div>` : `<p class="pl-hinweis">Dieses Profil trägt keinen Schritt eines Ablaufs.</p>`));
    T.push(fach("mz4", "Meine Signale", pr.signale.length, pr.signale.length ? `<div class="pl-liste">${pr.signale.map((s) => `<button class="pl-z" data-spiel="sig:${esc(s.typ)}"><span>${esc(PL.signalName(s.typ))}</span><em>${esc(s.aufgabe ? PL.kurz(s.aufgabe, 24) : "Signal")}</em></button>`).join("")}</div>` : `<p class="pl-hinweis">Kein Signal ist diesem Profil zugeordnet.</p>`));
    T.push(fach("mz5", "Vom Mitarbeiter", aus.vomMa.length, aus.vomMa.length ? `<p class="pl-satz klein">Das schickt der Mitarbeiter aus seiner App, und es kommt bei ${esc(pr.name)} an:</p>${katListe(aus.vomMa, 12)}` : `<p class="pl-hinweis">In der App kommt keine Meldung des Mitarbeiters direkt bei ${esc(pr.name)} an.</p>`));
    T.push(fach("mz5b", "An den Mitarbeiter", aus.anMa.length, aus.anMa.length ? `<p class="pl-satz klein">Das schickt ${esc(pr.name)} dem Mitarbeiter in seine App:</p>${katListe(aus.anMa, 12)}` : `<p class="pl-hinweis">${esc(pr.name)} schickt dem Mitarbeiter in der App nichts direkt.</p>`));
    // à qui ce profil passe ses dossiers (les pas qui se suivent dans les Abläufe)
    const nach = {}; A.ablaeufe().forEach((a) => { const w = PL.ablaufWeg(a); for (let n = 1; n < w.length; n += 1) if (w[n - 1].p === p && w[n].p && w[n].p !== p) nach[w[n].p] = (nach[w[n].p] || 0) + 1; });
    const nl = Object.entries(nach).sort((a, b) => b[1] - a[1]);
    T.push(fach("mz6", "Gibt Dossiers weiter an", nl.length, nl.length ? `<div class="pl-liste">${nl.map(([q, n]) => zeile(`prof.${q}`, `${n}-mal`)).join("")}</div>` : `<p class="pl-hinweis">Kein Übergang an ein anderes Profil.</p>`));
    const v = pr.vertretung; T.push(fach("mz7", "Vertretung", v ? PL.pname(v) : "keine", v ? `<div class="pl-liste">${zeile(`prof.${v}`, "Vorschlag")}</div><p class="pl-hinweis">Vorschlag aus dem Code. Erst eine Geste der Leitung setzt die Vertretung ein.</p>` : `<p class="pl-hinweis">Keine Vertretung hinterlegt.</p>`));
    T.push(bewohnerFaecher(`prof.${p}`, ["Ziele", "Hebel", "Vertretung"]));
    return T.join("");
  }
  function mitarbeiter() {
    const an = PL.zeilenAn("mitarbeiter"), T = [], ter = PL.bewohner("prof.mitarbeiter").get("Terrain") || [], aus = M.ausloeser().filter((d) => d.quelle === "glocke" && d.wirkung === "startet" && /antrag|absage|ma_|krank|unfall/.test(d.typ));
    T.push(fach("ma0", "In der Mitarbeiter-App", ter.length, liste(ter, 20), true));
    const start = A.starter().filter((s) => s.wirkung === "startet" && /^glocke:antrag_neu/.test(s.quelle));
    T.push(fach("ma1", "Was er meldet, und was der Zwilling daraus macht", start.length + aus.length, `<p class="pl-satz klein">Der Zwilling erkennt die Meldung und startet von allein den passenden Ablauf:</p><div class="pl-liste">${[...new Map([...start.map((s) => [`${s.art}|${s.ablauf}`, [s.art, s.ablauf]]), ...aus.map((d) => [`${d.art || d.typ}|${d.nach}`, [d.art || d.typ, d.nach]])]).values()].map(([art, abl]) => `<button class="pl-z" data-spiel="abl:${esc(abl)}"><span>${esc(MELDUNG[art] || PL.klar(art))}</span><em>→ ${esc(PL.kurz(PL.ablaufName(abl), 34))}</em></button>`).join("")}</div>`, true));
    const mit = PL.PROFILE.map((p) => [p, PL.austausch(p).vomMa.length]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...mit.map((x) => x[1]));
    if (window.PL_APP && window.PL_APP.heute) { const H = window.PL_APP.heute, la = H.vonProfil("mitarbeiter"), ls = H.signaleFuer("mitarbeiter");   // PLAN 1222 : l'app Mitarbeiter du jour
      T.push(fach("ma5", "Was er heute in der App tun kann", la.length, `<div class="pl-liste">${la.map((a) => ablaufZeile(a.id, a.schritte.length === 1 ? "1 Schritt" : `${a.schritte.length} Schritte`)).join("")}</div>`), fach("ma6", "Welche Signale er bekommt", ls.length, `<div class="pl-liste">${ls.map((s) => `<button class="pl-z" data-spiel="sig:${esc(s.typ)}"><span>${esc(s.name)}</span><em>${esc(PL.kurz(s.wann || "Signal", 28))}</em></button>`).join("")}</div>`)); }
    T.push(fach("ma2", "Mit welchen Profilen er zu tun hat", mit.length, `<p class="pl-satz klein">So viele Zeilen des Katalogs löst der Mitarbeiter aus, die bei einem Profil ankommen:</p>${mit.map(([p, n]) => `<button class="pl-balken" data-geh="prof.${esc(p)}"><span>${esc(PL.pname(p))}</span><i><u style="width:${Math.round((n / mx) * 100)}%"></u></i><em>${n}</em></button>`).join("")}`, true));
    const KG = {}; an.forEach((z) => { const kk = PL.kanalVon(z).name; (KG[kk] = KG[kk] || []).push(z); });
    T.push(fach("ma3", "Was bei ihm ankommt", an.length, Object.entries(KG).sort((a, b) => b[1].length - a[1].length).map(([kn, l]) => `<h5 class="pl-h5">${esc(kn)} · ${l.length}</h5>${katListe(l, 4)}`).join("")));
    T.push(fach("ma4", "Die 8 Bedingungen betreffen ihn", 8, `<div class="pl-liste">${A.bedingungen().map((b) => { const of = PL.bedOffen(b); return zeile(`bed.${b.key}`, of == null ? "nicht gemessen" : of > 0 ? `${of} offen` : "in Ordnung"); }).join("")}</div>`));
    T.push(bewohnerFaecher("prof.mitarbeiter", ["Terrain"]));
    return T.join("");
  }
  const MELDUNG = { krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss: "Vorschuss", gespraech: "Gesprächswunsch", ma_absage: "Absage einer Schicht", antrag_neu: "Neuer Antrag" };
  function kanal() {
    const komm = PL.KOMM(), T = [];
    PL.KANAELE.forEach((kn) => { const l = komm.filter((z) => PL.kanalVon(z) === kn); T.push(fach(`kn:${kn.id}`, kn.name, l.length, `<p class="pl-satz klein">${esc(kn.satz)}</p>${katListe(l, 6)}`, kn.id === "glocke")); });
    const mit = PL.PROFILE.map((p) => [p, PL.austausch(p).vomMa.length]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...mit.map((x) => x[1]));
    T.push(fach("kn:ma", "Mitarbeiter → Büro", mit.reduce((s, x) => s + x[1], 0), mit.map(([p, n]) => `<button class="pl-balken" data-geh="prof.${esc(p)}"><span>${esc(PL.pname(p))}</span><i><u style="width:${Math.round((n / mx) * 100)}%"></u></i><em>${n}</em></button>`).join("")));
    const R = A.stadt().konzept.verteilung; T.push(fach("kn:reg", "Die 11 Regeln: wer bekommt was", R.length, `<ol class="pl-ol">${R.map((r) => `<li>${esc(r)}</li>`).join("")}</ol>`), bewohnerFaecher("ort.kanal"));
    return T.join("");
  }
  function netzInhalt() {
    const T = [], au = M.ausloeser(), q = SUCHE.trim().toLowerCase(), abl = A.ablaeufe().filter((a) => !q || PL.ablaufName(a.id).toLowerCase().includes(q));
    const QW = { glocke: "eine Meldung aus der App", regel: "eine Regel schlägt an", kalender: "ein fester Termin", ereignis: "ein Ereignis in der App", kette: "eine Handlungskette", ende: "das Ende eines anderen Ablaufs", schritt: "ein Schritt eines Ablaufs", frist: "eine Frist läuft ab" };
    if (au.length) { const Q = {}; au.forEach((d) => { Q[d.quelle] = (Q[d.quelle] || 0) + 1; }); T.push(fach("nz0", "Was der Zwilling von allein erkennt", au.length, `<p class="pl-satz klein">${au.length} Auslöser sind verdrahtet. Tritt einer ein, wählt der Zwilling den Ablauf selbst:</p>${dl(Object.entries(Q).sort((a, b) => b[1] - a[1]).map(([k, n]) => [QW[k] || k, `${n} Auslöser`]))}${knopf("Ausprobieren: ein Signal spielen", { frage: "laeuft" }, "leise")}`, true)); }
    T.push(fach("nz1", window.PL_APP && window.PL_APP.heute ? "Die Abläufe von heute" : "Die 53 Abläufe", abl.length, `<input class="pl-such" type="search" placeholder="Ablauf suchen …" value="${esc(SUCHE)}" data-such="netz" aria-label="Ablauf suchen"><div class="pl-liste">${abl.map((a) => ablaufZeile(a.id, `${a.schritte.length} Schritte`)).join("")}</div>`, true));
    T.push(fach("nz2", "Die 17 Funktionen", A.funktionen().length, `<div class="pl-liste">${A.funktionen().map((f) => zeile(`fn.${f.id}`, f.abteilung ? PL.pname(f.abteilung) : "noch ohne Abteilung")).join("")}</div>`), bewohnerFaecher("netz", ["Abläufe", "Funktionen"]));
    return T.join("");
  }
  function schalterInhalt() {
    const Z = (PL.GEN.schluessel && PL.GEN.schluessel.zustand) || {}, l = Object.entries(Z), an = l.filter((x) => x[1] === "an" || x[1] === "ein").length, sch = A.schalter();
    return fach("sch", "Schalter: Stand in der Produktion", `${an} an · ${l.length - an} aus`, `<p class="pl-satz klein">Gelesen am ${esc(PL.schluesselStand || "")}. Die App hat ${esc(sch.gesamt)} Schalter; hier stehen die ${l.length}, die dieses Bild nennt. Kein Schalter wird von hier aus verändert.</p>${dl(l.filter((x) => /^zwilling:|^autopilot:|^netz:/.test(x[0])).slice(0, OFFEN.has("schalle") ? 400 : 14).map(([k, z]) => [PL.schluesselName(k), PL.schluesselWort(z)]))}${OFFEN.has("schalle") ? "" : knopf("Alle zeigen", { fach: "schalle" }, "leise")}`, true) + technik(l.map(([k, z]) => [k, PL.schluesselWort(z)]));
  }

  // ---------- 3 · Stellen ----------
  const stListe = (id) => { const o = PL.ORT.get(id); return o ? M.fuer(id) : []; };
  // FIX TEXTE 1219 (clé fix:planspiel_texte_1219 ; AUS : la liste telle quelle, à l'octet) — audit 390 : jamais un nom interne dans
  // « Einstellen » (« MA1 · Mein Stand (Zwilling MA) », « Regel 10 · Terrain », « mitarbeitergespraech »). Le code d'un Ablauf
  // devient son nom allemand LU (PL_APP.lesen.ablaeufe) ; sans nom lu, la ligne n'est pas montrée.
  const ST_CODE = (s) => /^[a-z0-9]+(?:[_-][a-z0-9]+)+$/.test(s) || (/^[a-z]{8,}$/.test(s) && /ae|oe|ue/.test(s));
  const ablName = (code) => { try { const L = (window.PL_APP && window.PL_APP.lesen) || {}, e = [...((L.ablaeufe && L.ablaeufe.eintraege) || []), ...((L.signale && L.signale.eintraege) || [])].find((x) => x && (x.art === "ablauf" || x.art === "signal") && x.id === code), n = e && e.name ? String(e.name).trim() : ""; return n && !ST_CODE(n) ? n : null; } catch { return null; } };   // Ablauf ou Signal : le nom allemand LU
  const stName = (n) => {
    let t = String(n == null ? "" : n).trim().replace(/^[A-Z]{1,4}\d+[a-z]?\s*·\s*/, "").replace(/^Regel \d+\s*·\s*/, "");
    t = t.replace(/\s*\(([^()]*)\)\s*$/, (m, innen) => (/Zwilling|Tiroir|Bande|raccord|[a-z][A-Z]|_|\.jsx?\b/.test(innen) ? "" : m));
    const teile = t.split(/\s*·\s*/).map((x) => (ST_CODE(x) ? ablName(x) : x));
    if (!t || teile.some((x) => !x)) return null;
    t = teile.join(" · ");
    return /^[A-Z][a-z]+[A-Z][A-Za-z]*$/.test(t) || t === "nicht gelesen" ? null : t;
  };
  const stLesbar = (l) => (l || []).map((e) => { const n = stName(e && (e.name != null ? e.name : e.n)); return n ? { ...e, name: n, n } : null; }).filter(Boolean);
  function regler(s) {
    const v = PROBE && PROBE.k === s.k ? PROBE.v : M.wert(s), ist = M.wert(s), offen = PROBE && PROBE.k === s.k, E = einst(), art = E ? E.art(s.k) : null, sperre = s.art === "sperre" || s.zu || art === "grau", np = s.prog === false, lesen = !sperre && (!M.darfStellen() || (art === "geste" && !E.darf(s.k)));
    let c = "";
    if (sperre) c = `<span class="pl-wertfest">${ic("schloss", 15)} ${esc(s.art === "geste" ? "wird hier nicht ausgeführt" : M.text(s, ist))}</span>`;
    else if (lesen) c = `<span class="pl-wertfest lesen${s.live ? " pl-echt" : ""}">${esc(s.art === "geste" ? "führt die Leitung aus" : ist == null && s.k === "soll.gesamt" ? "noch keins" : M.text(s, ist))}</span>`;   // tous voient ; seuls la Geschäftsführung et l'Administrator règlent
    else if (s.art === "zahl") { const min = s.min != null ? s.min : 0, max = s.max != null ? s.max : Math.max(100, (typeof ist === "number" ? ist : 0) * 2), w = typeof v === "number" ? v : typeof s.s === "number" ? s.s : min, pos = Math.max(0, Math.min(1, (w - min) / ((max - min) || 1))), pi = typeof ist === "number" ? Math.max(0, Math.min(1, (ist - min) / ((max - min) || 1))) : null;
      c = `<div class="pl-stell"><button class="pl-pm" data-pm="-1" data-k="${esc(s.k)}" aria-label="weniger">−</button><div class="pl-schiene" data-schiene="${esc(s.k)}" data-min="${min}" data-max="${max}" role="slider" tabindex="0" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${w}" aria-label="${esc(s.n)}"><i style="width:${(pos * 100).toFixed(1)}%"></i>${pi != null && offen ? `<s style="left:${(pi * 100).toFixed(1)}%"></s>` : ""}<b class="${offen ? "probe" : ""}" style="left:${(pos * 100).toFixed(1)}%"></b></div><button class="pl-pm" data-pm="1" data-k="${esc(s.k)}" aria-label="mehr">+</button><output class="${offen ? "probe" : ""}">${esc(v == null ? (s.k === "soll.gesamt" ? "noch keins" : "nicht gelesen") : M.text(s, v))}</output></div>`; }
    else if (s.art === "schalter") c = `<button class="pl-schalter${v === true ? " an" : ""}${offen ? " probe" : ""}" data-schalt="${esc(s.k)}" role="switch" aria-checked="${v === true}" aria-label="${esc(s.n)}"><i></i><span>${esc(v == null ? "nicht gelesen" : v === true ? "an" : "aus")}</span></button>`;
    else if (s.art === "stufe" || s.art === "wahl") { const opt = s.opt.filter((x) => x.w !== ""); c = `<div class="pl-wahl${opt.length > 5 ? " viele" : ""}" role="radiogroup" aria-label="${esc(s.n)}">${opt.map((x) => { const zu = M.optSperre(x); return zu ? `<button role="radio" aria-checked="false" aria-disabled="true" class="zu" disabled title="${esc(zu)}">${ic("schloss", 13)} ${esc(PL.kurz(PL.klar(x.n), 28))}</button>` : `<button role="radio" aria-checked="${String(x.w) === String(v)}" class="${String(x.w) === String(v) ? (offen ? "an probe" : "an") : ""}" data-wahl="${esc(s.k)}" data-w="${esc(x.w)}">${esc(PL.kurz(PL.klar(x.n), 30))}</button>`; }).join("")}</div>`; }
    else if (s.art === "geste") c = `<button class="pl-kn geste" data-geste="${esc(s.k)}">${ic("hand", 15)} Ausführen (Übung)</button>`;
    const hin = [E && !sperre && !lesen ? (art === "geste" ? "„Ja“ speichert in der App, mit ihren Rechten und ihrem Verlauf" : "hier nur zum Ausprobieren · eingestellt wird in der App") : "", s.prod ? (EINFACH() ? (ist == null ? "nicht gelesen" : "") : `Stand Produktion ${PL.schluesselStand}${ist == null ? ": nicht gelesen" : ""}`) : "", np ? "noch nicht gebaut" : "", schalterWort(s), !sperre && (s.fn || []).includes("personal_lohn") ? "Schritte der Lohnbuchhaltung bleiben immer bei dir" : "", sperre ? PL.kurz(PL.klar(s.reg[0] || ""), 130) : ""].filter(Boolean).join(" · ");
    return `<div class="pl-st${s.live ? " pl-echt" : ""}${sperre ? " fest" : ""}${lesen ? " lesen" : ""}${np ? " leer" : ""}${M.hat(s) ? " geaendert" : ""}" data-st="${esc(s.k)}"><div class="pl-st-k"><b>${esc(PL.klar(s.n))}</b>${M.hat(s) ? `<em class="neu">von dir eingestellt</em>` : s.herkunft ? `<em class="pl-herkunft">${esc(s.herkunft)}</em>` : ""}<button class="pl-info" data-stinfo="${esc(s.k)}" aria-label="Erklärung">i</button></div>${c}${hin ? `<p class="pl-st-h">${esc(hin)}</p>` : ""}${OFFEN.has(`si:${s.k}`) ? stInfo(s) : ""}${offen ? probeBlock(s) : ""}</div>`;
  }
  // « derrière une clé » : dit simplement (allumée, éteinte, non lue en production) ; les noms des clés sont dans le « i »
  const schalterWort = (s) => { if (EINFACH()) return ""; const l = s.sch ? PL.schluessel(s.sch) || [] : []; if (!l.length) return ""; const w = [...new Set(l.map((x) => PL.schluesselWort(x.z)))]; return `hinter ${l.length === 1 ? "einem Schalter" : `${l.length} Schaltern`} der App · in der Produktion ${w.length === 1 ? w[0] : "teils an, teils aus"}`; };
  const stInfo = (s) => { const sch = s.sch ? PL.schluessel(s.sch) || [] : [];
    return `<div class="pl-st-i">${s.reg.slice(0, 5).map((r) => `<p>${esc(PL.klar(r))}</p>`).join("")}${dl([["Wer darf", s.wer.length ? s.wer.map(PL.pname).join(", ") : "nach den Rechten der App"], ["In der App", PL.klar(s.fen)], ["Wirkt auf", s.wg.length ? s.wg.map((n) => `Bahnhof ${n}`).join(", ") : ""]])}${(sch.length || s.code) && !EINFACH() ? `<div class="pl-tech"><p class="pl-hinweis">Für die Technik:</p>${dl([...sch.map((x) => [`Schalter ${x.k}`, `${PL.schluesselWort(x.z)}${x.z ? ` · Produktion, ${PL.schluesselStand}` : ""}`]), ["Name im Code", s.k]])}</div>` : ""}</div>`; };
  // l'essai : avant → après, le refus du moteur s'il y en a un, l'effet calculé par le vrai moteur
  function probeBlock(s) {
    const v = PROBE.v, nein = M.pruefen(s, v), vor = M.wert(s), T = [`<div class="pl-probe"><p class="pl-probe-k">Probe · nichts wird gespeichert</p><p class="pl-vn"><span>${esc(M.text(s, vor))}</span><i>→</i><b>${esc(M.text(s, v))}</b></p>`];
    const E = einst(), art = E ? E.art(s.k) : null, ap = E && art === "geste" && !nein ? E.probe(s.k, v) : null;
    if (nein) T.push(`<p class="pl-nein">${esc(nein)}</p>`);
    else { if (ap && ap.satz) T.push(`<p class="pl-satz klein">${esc(ap.satz)}</p>`); const w = wirkung(s, v); if (w) T.push(w); }
    if (PROBE.server) T.push(`<p class="pl-nein">${esc(PROBE.server)}</p>`);
    const jaKn = nein || (E && art !== "geste") || (ap && !ap.ok) ? "" : PROBE.laeuft ? `<button class="pl-kn haupt" disabled>Wird gespeichert …</button>` : knopf(E ? "Ja, in der App einstellen" : "Ja, so einstellen", { ja: s.k }, "haupt");
    if (E && art !== "geste" && !nein) T.push(`<p class="pl-satz klein">Das stellst du in der App ein; hier wird es nur ausprobiert.</p>`);
    T.push(`<div class="pl-probe-kn">${jaKn}${knopf("Verwerfen", { nein: s.k }, "")}</div></div>`);
    return T.join("");
  }
  function wirkung(s, v) {
    const m = /^soll\.(gesamt|glied\.(\d))$/.exec(s.k);
    if (m && typeof v === "number") { const vor = M.ketteJetzt(), nach = M.kette({ [s.k]: v }); if (!nach.echt) return `<p class="pl-hinweis">Die Wirkung in Stunden wird in der App gerechnet.</p>`;
      const z = nach.glieder.filter((g, n) => g.nr > 1 && (g.zielAnteil !== vor.glieder[n].zielAnteil || g.unterZiel !== vor.glieder[n].unterZiel)).map((g) => { const a = vor.glieder[g.nr - 1]; return `<tr><th>${g.nr} · ${esc(g.label)}</th><td>${esc(PL.zahl(Math.round(a.zielAnteil * 1000) / 10))} → <b>${esc(PL.zahl(Math.round(g.zielAnteil * 1000) / 10))} %</b></td><td>${esc(PL.zahl(a.zielStd))} → <b>${esc(PL.zahl(g.zielStd))}</b></td><td>${g.gemessen ? `${a.unterZiel == null ? "nicht gemessen" : esc(PL.zahl(a.unterZiel))} → <b>${g.unterZiel == null ? "nicht gemessen" : esc(PL.zahl(g.unterZiel))}</b>` : `<span class="grau">nicht gemessen</span>`}</td></tr>`; });
      const e1 = vor.engpassZiel, e2 = nach.engpassZiel;
      return `<table class="pl-wirk vier"><thead><tr><th>Bahnhof</th><th>Ziel</th><th>Ziel in Std.</th><th>Std. darunter</th></tr></thead><tbody>${z.join("") || `<tr><td colspan="4">Kein Bahnhof ändert sich.</td></tr>`}</tbody></table><p class="pl-satz klein">${e1 !== e2 ? `Es hakt dann am stärksten bei Bahnhof ${e2 || "keinem"} statt ${e1 || "keinem"}.` : e2 ? `Es hakt weiter am stärksten bei Bahnhof ${e2}: ${esc(PL.zahl(nach.unterZiel))} Std. unter dem Ziel (heute ${esc(PL.zahl(vor.unterZiel))}).` : "Kein gemessener Bahnhof liegt unter seinem Ziel."}</p><p class="pl-hinweis">Gerechnet mit den Funktionen der App, auf der Übungswelt (erfunden).</p>`; }
    if (/^selbst\.(global|bereich\.)/.test(s.k) && PL.spiel) { const eigen = +String(v)[0] || +v || 0, n = eigen || M.selbstGlobal(); return `<p class="pl-satz klein"><b>${eigen ? "" : "Wie überall: "}Stufe ${n} · ${esc((M.STUFEN[n - 1] || {}).satz || "")}.</b> ${esc(M.DU[n] || "")}</p>${PL.spiel.stufeWirkung ? PL.spiel.stufeWirkung(s, n) : ""}`; }
    const orte = [...s.wirkt, ...s.orte.filter((x) => x !== ID)].slice(0, 6);
    return `<p class="pl-satz klein">${orte.length ? `Wirkt auf: ${orte.map((x) => esc(PL.name(x))).join(", ")}. ` : ""}Die Wirkung in Stunden misst die App erst nach der nächsten Messung.</p>`;
  }
  function stellen(id) {
    const l = stListe(id); if (PL.info(id).lohn) return `<p class="pl-schutz">${ic("schloss", 16)} Hier wird nichts eingestellt: Lohn bleibt außen.</p>`;
    if (!PL.ORT.has(id)) { const h = PL.heim(id); return `<p class="pl-hinweis">Eingestellt wird am Ort im Bild.</p>${knopf(`Einstellungen bei „${esc(PL.name(h))}“`, { geh: h, reiter: "stellen" }, "leise")}`; }
    if (!l.length) return `<p class="pl-hinweis">An diesem Ort gibt es nichts einzustellen.</p>`;
    const q = SUCHE.trim().toLowerCase(), gef = q ? l.filter((s) => `${PL.klar(s.n)} ${s.n} ${s.g}`.toLowerCase().includes(q)) : l, GR = new Map(); gef.forEach((s) => { if (!GR.has(s.g)) GR.set(s.g, []); GR.get(s.g).push(s); });
    const INAPP = PL.app && PL.app.an(), anz = INAPP ? "Die Einstellungen" : `${l.length} ${l.length === 1 ? "Einstellung" : "Einstellungen"}`;
    const kopf = M.darfStellen() ? `<p class="pl-satz klein">${anz} an diesem Ort. Du stellst als <b>${esc(PL.pname(M.rolle()))}</b> ein. Erst probieren, dann „Ja“.</p>` : `<p class="pl-nurlesen">${ic("schloss", 15)}<span>${esc(PL.nurLesen && PL.nurLesen() ? PL.NUR_JETZT : M.NUR_LEITUNG)} Du siehst hier, was eingestellt ist: ${INAPP ? "die Einstellungen" : `${l.length} ${l.length === 1 ? "Einstellung" : "Einstellungen"}`} an diesem Ort.</span></p>`, such = l.length > 12 ? `<input class="pl-such" type="search" placeholder="Einstellung suchen …" value="${esc(SUCHE)}" data-such="stellen" aria-label="Einstellung suchen">` : "";
    const haupt = q ? "" : hauptRegler(id);
    return kopf + haupt + such + [...GR.entries()].map(([g, ss], n) => fach(`sg:${g}`, PL.klar(g), INAPP ? "" : `${ss.filter(M.hat).length ? `${ss.filter(M.hat).length} geändert · ` : ""}${ss.length}`, ss.slice(0, OFFEN.has(`sga:${g}`) ? 400 : 24).map(regler).join("") + (ss.length > 24 && !OFFEN.has(`sga:${g}`) ? knopf(INAPP ? "Alle zeigen" : `Alle ${ss.length} zeigen`, { fach: `sga:${g}` }, "leise") : ""), !!q || (GR.size <= 2) || (PROBE && ss.some((s) => s.k === PROBE.k)) || (!haupt && n === 0))).join("");
  }
  // le réglage principal du lieu, tout en haut : le Ziel d'une halte, le Gesamt-Ziel au Regler, la Stufe aux Hände
  function hauptRegler(id) {
    const o = PL.ORT.get(id), k = o && o.typ === "bahnhof" ? `soll.glied.${o.n}` : id === "zw.tuerme" ? "soll.gesamt" : id === "org.haende" ? "selbst.global" : null, s = k ? M.eins(k) : null;
    return s ? `<div class="pl-haupt"><p class="pl-haupt-k">${o && o.typ === "bahnhof" ? "Das Ziel dieses Bahnhofs" : id === "zw.tuerme" ? "Das Gesamt-Ziel: ein Wert für den ganzen Betrieb" : "Wie selbstständig arbeitet dein Zwilling?"}</p>${regler(s)}</div>` : "";
  }

  // ---------- 4 · Was wäre, wenn? ----------
  function wenn(id, i) {
    if (i.lohn) return `<p class="pl-schutz">${ic("schloss", 16)} Lohn wird nie durchgespielt.</p>`;
    const o = PL.ORT.get(id), T = [], ev = A.stadt().konzept.ereignisse, ort = o ? id : PL.heim(id);
    const trifft = ev.filter((e) => (o && o.typ === "bahnhof" && e.glieder.includes(o.n)) || (o && o.p && e.an.includes(o.p)) || (o && o.typ === "bedingung" && (e.bed || []).includes(o.key)) || id === "rk.stoerung" || id === "org.sim" || id === "prof.mitarbeiter");
    if (trifft.length) T.push(fach("w0", "Eine Störung trifft ein", trifft.length, `<div class="pl-liste">${trifft.map((e) => `<button class="pl-z" data-spiel="ev:${esc(e.id)}"><span>${esc(e.t)}</span><em>abspielen</em></button>`).join("")}</div>`, true));
    if (o && o.typ === "profil") { const pr = PL.profil(o.p); const A2 = pr.funktionen.map((f) => [f, M.ausfall(f)]).filter((x) => x[1] && x[1].betroffen && x[1].betroffen.length), n = A2.reduce((s, x) => s + x[1].betroffen.length, 0);
      T.push(fach("w1", `Wenn ${pr.name} ausfällt`, M.echt ? `${n} Abläufe halten an` : "wird in der App gerechnet", M.echt ? (A2.length ? A2.map(([f, a]) => `<h5 class="pl-h5">Funktion ${esc(PL.funktionName(f))}</h5><div class="pl-liste">${a.betroffen.slice(0, 30).map((b) => `<button class="pl-z" data-spiel="abl:${esc(b.ablauf)}"><span>${esc(PL.ablaufName(b.ablauf))}</span><em>hält bei Schritt ${b.nr} · ${b.dahinter} dahinter</em></button>`).join("")}</div>`).join("") + (pr.vertretung ? `<p class="pl-satz klein">Vorgeschlagene Vertretung: <b>${esc(PL.pname(pr.vertretung))}</b>.</p>${knopf("Ausfall abspielen", { spiel: `ausfall:${o.p}` }, "leise")}` : "") : `<p class="pl-hinweis">Dieses Profil trägt keinen Schritt: kein Ablauf hält an.</p>`) : `<p class="pl-hinweis">Welche Abläufe anhalten, rechnet die App.</p>`, true)); }
    if (o && o.typ === "bahnhof" && o.n > 1 && o.n !== 6) T.push(`<div class="pl-liste">${knopf(`${ic("zw.tuerme", 16)} Und wenn das Ziel dieses Bahnhofs anders wäre?`, { reiter: "stellen" }, "pl-z breit")}</div>`);
    const sz = PL.Z.SZENARIEN.filter((s) => (s.schritte || []).some((x) => [...(x.licht || []), ...(x.effekte || []).flatMap((f) => (f ? [f.von, f.nach] : []))].some((y) => y === id || (o && y && PL.gibt(y) && PL.heim(y) === id && /^(g\d|bed\.|prof\.|bs\.)/.test(y)))));
    if (sz.length) T.push(fach("w2", "Szenarien, die hier vorbeikommen", sz.length, `<div class="pl-liste">${sz.map((s) => `<button class="pl-z" data-spiel="sz:${esc(s.id)}"><span>${esc(PL.klar(s.titel))}</span><em>${s.schritte.length} Schritte</em></button>`).join("")}</div>`, !trifft.length));
    const u = PL.geste("undWenn", id); if (u && u.text) T.push(fach("w3", "Und wenn?", null, `<p class="pl-satz klein">${esc(PL.klar(u.text))}</p>${u.simulator && PL.info(u.simulator) ? `<div class="pl-liste">${zeile(u.simulator, "der Simulator")}</div>` : ""}<p class="pl-hinweis">Eine Probe schreibt nichts in den Betrieb.</p>`, !trifft.length && !sz.length));
    if (!T.length && PL.inv && PL.inv.an()) return PL.inv.wennNicht(id, ort);   // planspiel:inventar_1222 : la raison et le geste possible
    return T.join("") || `<p class="pl-hinweis">Für dieses Element ist kein „Was wäre, wenn?“ hinterlegt.</p>${ort !== id ? knopf(`Bei „${esc(PL.name(ort))}“ nachsehen`, { geh: ort, reiter: "wenn" }, "leise") : ""}`;
  }

  // ---------- la fiche ----------
  const REITER_LISTE = [["was", "Was ist das?"], ["passiert", "Was passiert hier?"], ["stellen", "Einstellen"], ["wenn", "Was wäre, wenn?"]];
  // une ligne du catalogue : ce que la ligne dit, qui la reçoit, par quel chemin, et à quel cran le Zwilling peut la faire
  const ART_WORT = { aktion: ["Aktion", "gold"], entscheidung: ["Entscheidung", "wartet"], meldung: ["Meldung", "gut"] };
  const DOM_VON = Object.fromEntries(Object.entries(M.DOM_BEREICH).map(([d, b]) => [b, d]));
  function zeileMalen() {
    const z = PL.kat()[ZEILE], name = PL.klar(String(z.e || "").replace(/^[^\p{L}\p{N}„(]+/u, "")), lohn = (z.v || [])[0] === "lohn" || z.d === "lohn" || /lohn/i.test(z.m || ""), art = ART_WORT[z.art] || ["Zeile", ""], ber = M.BEREICHE[z.d] || z.d, kn = PL.kanalVon(z), dom = DOM_VON[z.d], st = dom && !lohn ? M.domStand(dom) : null;
    const wer = (z.v || []).map((p) => (p === "cockpit" ? "chefin" : p)).filter((p, n, l) => l.indexOf(p) === n && PL.ORT.has(`prof.${p}`));
    const stufe = lohn ? "Lohn: immer Stufe 1, bleibt bei dir" : z.eig ? "Zeile der Inhaberin: bleibt immer bei dir" : z.art !== "aktion" ? "" : st ? `Bereich „${st.name}“ · Stufe ${st.stufe} · ${({ allein: "der Zwilling macht es selbst", ja: "der Zwilling wartet auf dein Ja", vorschlag: "der Zwilling schlägt nur vor", aus: "Autopilot aus: wie heute" })[st.art] || "entscheidet die App"}` : "Dieser Bereich läuft nicht automatisch";
    // dans l'app (REPRISE 16.12., Chefin) : « Wie selbstständig bei dieser Zeile », le geste autonomie de l'app (O5) ; hors app : rien
    const PA = window.PL_APP, ZO5 = !!(PA && typeof PA.einstellenMontieren === "function" && typeof PA.einstellenZusatz === "function" && z.id && PA.einstellenZusatz(`kat.${z.id}`, { lohn }).length);
    const ZNL = ZO5 && !!(PL.nurLesen && PL.nurLesen());   // ZEIT 1218 : hors « Jetzt », la ville dit « Nur lesen » à la place des gestes (AUS : faux)
    wurzel.hidden = false;
    wurzel.innerHTML = `<header class="pl-blatt-k"><div class="pl-blatt-t"><span class="pl-fam">Zeile im Katalog · ${esc(ber)}</span><h2>${esc(name)}</h2></div>${lohn ? pille("Lohn · nur sichtbar", "grau") : pille(art[0], art[1])}<button class="pl-zu" data-zu="1" aria-label="Schließen">×</button></header>
<div class="pl-blatt-i" tabindex="0"><p class="pl-satz">${esc(z.art === "aktion" ? "Eine Aktion der App: jemand führt sie aus, oder der Zwilling, wenn du es erlaubst." : z.art === "entscheidung" ? "Eine Entscheidung: sie wartet im Entscheidungsfeld des Profils, das sie treffen darf." : "Eine Meldung: sie sagt dem Profil, was passiert ist.")}</p>
${lohn ? `<p class="pl-schutz">${ic("schloss", 16)} Lohn bleibt außen: nur sichtbar. Der Zwilling spielt diese Zeile nie durch und führt sie nie aus.</p>` : ""}
${dl([["Fenster der App", PL.klar(z.b)], ["Kommt über", kn.name], ["Ausgelöst durch", PL.klar(z.a)], ["Heute zuständig", PL.klar(String(z.h || "").replace(/\b([a-z_]+)\b/g, (w) => (PL.A.profilName(w) ? PL.pname(w) : w)))], ["Selbstständigkeit", stufe]])}
${ZNL ? `<p class="pl-nurlesen" data-zeit-nur-lesen="1">${ic("schloss", 15)}<span>${esc(PL.NUR_JETZT)}</span></p>` : ZO5 ? `<div class="pl-o5" data-anker="planspiel-1215.einstellen"></div>` : ""}
${wer.length ? `<h4 class="pl-h4">Wer es bekommt</h4><div class="pl-liste">${wer.map((p) => zeile(`prof.${p}`, p === wer[0] ? "zuerst" : "auch")).join("")}</div>` : ""}
<div class="pl-liste">${knopf("Haus dieser Zeile zeigen", { haus: `kat:${ZEILE}` }, "pl-z breit")}${st && !lohn && z.art === "aktion" ? knopf("Selbstständigkeit einstellen", { geh: "org.haende", reiter: "stellen" }, "pl-z breit") : ""}</div>
<p class="pl-hinweis">Eine von ${PL.kat().length} Zeilen des Katalogs: die eine Verteiltabelle der App.</p>
${technik([["Ausgelöst durch", PL.klarRoh(z.a)], ["Zuständig", PL.klarRoh(z.h)], ["Modul", z.m], ["Zeile", z.id]])}</div>`;
    if (PL.sauber) PL.sauber(wurzel);   // dans l'app : les mots de la ville, avant toute lecture
    if (ZO5 && !ZNL) PA.einstellenMontieren(wurzel.querySelector(".pl-o5"), { id: `kat.${z.id}`, name, einstellungen: [], lohn });
    else if (PA && typeof PA.einstellenMontieren === "function") PA.einstellenMontieren(null);
  }
  function malen() { zeichnen(); PL.ruf("stand"); }
  function zeichnen() {
    if (!wurzel) return; if (ZEILE != null) return zeileMalen(); if (!ID) { wurzel.hidden = true; wurzel.innerHTML = ""; GEMERKT = null; return; }
    let i = PL.info(ID); if (!i) { ID = null; return zeichnen(); }
    if (PL.appBaustellen && PL.appBaustellen() !== undefined && PL.app && PL.app.an()) { const ab0 = PL.app.blatt(ID, REITER); if (ab0 && Array.isArray(ab0.reiter) && ab0.reiter.length && !ab0.reiter.includes(REITER)) REITER = ab0.reiter[0]; }   // BAUSTELLEN 1218 : une fiche aux onglets choisis (clé AUS : jamais)
    let o = PL.ORT.get(ID), nSt = o && !i.lohn ? stListe(ID).length : 0, zk = i.lohn ? "grau" : Z_KLASSE[i.zustand] || ""; let zw = i.lohn ? "Lohn · nur sichtbar" : o && o.typ === "bahnhof" ? (M.ketteJetzt().engpass === o.n ? "hier hakt es" : (PL.ohneFakezahlen && PL.ohneFakezahlen() ? M.ketteJetzt().glieder[o.n - 1].gemessen : A.glied(o.n).gemessen) ? "läuft" : "nicht gemessen") : i.zustand ? PL.ZUSTAND_WORT[i.zustand] : "";
    const scroll = wurzel.querySelector(".pl-blatt-i"), st = scroll ? scroll.scrollTop : 0, gleich = GEMERKT === `${ID}|${REITER}`; GEMERKT = `${ID}|${REITER}`;
    // dans l'app (REPRISE 16.12., Chefin) : un élément hors du dessin (un signal « sig.* ») reçoit aussi O5 quand l'app y ajoute une ligne
    const ZUS = REITER === "stellen" && !PL.ORT.has(ID) && window.PL_APP && typeof window.PL_APP.einstellenZusatz === "function" ? window.PL_APP.einstellenZusatz(ID) : [];
    const O5 = REITER === "stellen" && window.PL_APP && typeof window.PL_APP.einstellenMontieren === "function" && !PL.info(ID).lohn && (PL.ORT.has(ID) || ZUS.length > 0);   // dans l'app : l'onglet « Einstellen » = le composant O5 (gestes existants)
    const NL5 = O5 && !!(PL.nurLesen && PL.nurLesen());   // ZEIT 1218 : hors « Jetzt », la ville dit « Nur lesen » à la place des gestes (AUS : faux)
    let inhalt = O5 ? `${NL5 ? `<p class="pl-nurlesen" data-zeit-nur-lesen="1">${ic("schloss", 15)}<span>${esc(PL.NUR_JETZT)}</span></p>` : `<div class="pl-o5" data-anker="planspiel-1215.einstellen"></div>`}${PL.ORT.has(ID) ? "" : stellen(ID)}` : REITER === "stellen" ? stellen(ID) : null;
    const AB = PL.app && PL.app.an() ? PL.app.blatt(ID, REITER) : null;   // dans l'app : uniquement les lecteurs (O7 fiche, O4)
    if (AB) { if (inhalt == null) inhalt = AB.inhalt; i = { ...i, name: AB.name || i.name, kurz: AB.kurz, gruppe: AB.familie || i.gruppe, fakten: [] }; zw = AB.pille || ""; zk = AB.lohn ? "grau" : AB.pilleKlasse || ""; }   /* BAUSTELLEN 1218 : pilleKlasse (clé AUS : jamais posée) */
    else if (inhalt == null) inhalt = REITER === "was" ? wasIst(ID, i) : REITER === "passiert" ? passiert(ID, i) : wenn(ID, i);
    wurzel.hidden = false;
    wurzel.innerHTML = `<header class="pl-blatt-k"><div class="pl-blatt-t"><span class="pl-fam">${esc(o ? ORT_WORT[o.typ] || grp(i.gruppe) : grp(i.gruppe))}</span><h2>${esc(i.name)}</h2>${i.kurz ? `<p>${esc(i.kurz)}</p>` : ""}</div>${zw ? pille(zw, zk) : ""}<button class="pl-zu" data-zu="1" aria-label="Schließen">×</button></header>
<nav class="pl-reiter" role="tablist">${(AB && Array.isArray(AB.reiter) ? REITER_LISTE.filter(([k]) => AB.reiter.includes(k)) : REITER_LISTE).map(([k, t]) => `<button role="tab" aria-selected="${REITER === k}" class="${REITER === k ? "an" : ""}" data-reiter="${k}">${esc(t)}${k === "stellen" && nSt && !AB ? `<em>${nSt}</em>` : ""}</button>`).join("")}</nav>
<div class="pl-blatt-i" tabindex="0">${inhalt}</div>
<footer class="pl-blatt-f">${i.lohn || AB ? "" : `${knopf("Warum?", { spiel: `warum:${ID}` }, "leise")}${knopf("Verlauf", { spiel: `verlauf:${ID}` }, "leise")}${i.oeffnen ? `<span class="pl-app" title="In der App">${ic("ort.fenster", 15)} ${esc(PL.kurz(PL.klar(i.oeffnen.label), 40))}</span>` : ""}`}</footer>`;
    if (PL.sauber) PL.sauber(wurzel);   // dans l'app : les mots de la ville, avant toute lecture
    if (gleich) { const neu = wurzel.querySelector(".pl-blatt-i"); if (neu) neu.scrollTop = st; }
    if (O5 && !NL5) window.PL_APP.einstellenMontieren(wurzel.querySelector(".pl-o5"), PL.textFix && PL.textFix() ? { id: ID, name: i.name, einstellungen: stLesbar(stListe(ID)), textFix: true } : { id: ID, name: i.name, einstellungen: stListe(ID) });
    else if (window.PL_APP && typeof window.PL_APP.einstellenMontieren === "function") window.PL_APP.einstellenMontieren(null);
    if (AB && REITER === "stellen" && !O5) PL.app.textOhneZahl(wurzel.querySelector(".pl-blatt-i"));   // dans l'app : les réglages de la maquette sans quantité non lue
  }
  const GRUPPE_WORT = { Regelkreis: "Der Regelkreis", "Regelkreis · Kette": "Der Regelkreis · Bahn" };
  const grp = (g) => GRUPPE_WORT[g] || PL.klar(g);
  const ORT_WORT = { organ: "Der Zwilling", turm: "Der Zwilling", profil: "Profil", bahnhof: "Bahnhof", mensch: "Mensch", kanal: "Kommunikation", baustelle: "Baustelle", bedingung: "Bedingung", aussen: "Von außen", boden: "Fundament", sammel: "Bedingungen" };
  function oeffnen(id, reiter, o) { if (!PL.info(id)) return; ID = id; ZEILE = null; REITER = reiter || "was"; probeAus(); SUCHE = (o && o.suche) || ""; OFFEN = new Set((o && o.offen) || []); malen(); PL.ruf("blatt", ID, null); }
  function zeileOeffnen(n) { if (!PL.kat()[n]) return; ID = null; ZEILE = n; probeAus(); SUCHE = ""; OFFEN = new Set(); malen(); PL.ruf("blatt", null, n); }
  function schliessen() { if (!ID && ZEILE == null) return; ID = null; ZEILE = null; probeAus(); malen(); PL.ruf("blatt", null, null); }
  function probeZeigen() {
    const s = PROBE ? M.eins(PROBE.k) : null; if (!s) { K.karteProbe(null); K.probeZeilen(null); return; } const v = PROBE.v;
    if (/^soll\./.test(s.k) && typeof v === "number") { K.karteProbe(M.kette({ [s.k]: v })); K.probeZeilen(s.k === "soll.gesamt" ? { "zw.tuerme": `Probe · Gesamt-Ziel ${M.text(s, v)}` } : null); return; }
    K.karteProbe(null); const t = s.art === "stufe" ? `Probe · ${+String(v)[0] ? `Stufe ${+String(v)[0]}` : M.text(s, v)}` : `Probe · ${PL.kurz(PL.klar(s.n), 22)}: ${M.text(s, v)}`, orte = s.k === "selbst.global" ? ["org.haende"] : s.orte.filter((x) => x !== "prof.lohn").slice(0, 3);
    K.probeZeilen(Object.fromEntries(orte.map((x) => [x, t])));
  }
  const probeAus = () => { PROBE = null; probeZeigen(); };
  const einst = () => (window.PL_APP && window.PL_APP.einstellen) || null;   // dans l'app : le pont vers les gestes existants
  function probeSetzen(s, v) { if (!M.darfStellen()) { PL.ruf("sagen", PL.nurLesen && PL.nurLesen() ? PL.NUR_JETZT : M.NUR_LEITUNG, "nein"); return; }   /* ZEIT 1218 : le bon refus hors « Jetzt » */ PROBE = { k: s.k, v }; probeZeigen(); malen(); }
  function klick(e) {
    const t = e.target.closest("[data-zu],[data-haus],[data-reiter],[data-fach],[data-geh],[data-spiel],[data-pm],[data-schalt],[data-wahl],[data-geste],[data-ja],[data-nein],[data-stinfo],[data-frage]"); if (!t) return; const d = t.dataset;
    if (d.zu) return schliessen();
    if (d.geh) return PL.ruf("geh", d.geh, d.reiter);
    if (d.haus) return PL.ruf("haus", d.haus);
    if (d.reiter) { if (!ID) return; REITER = d.reiter; probeAus(); SUCHE = ""; return malen(); }
    if (d.fach) { const offen = t.getAttribute("aria-expanded") === "true"; if (offen) { OFFEN.delete(d.fach); OFFEN.add(`-${d.fach}`); } else { OFFEN.add(d.fach); OFFEN.delete(`-${d.fach}`); } return malen(); }
    if (d.spiel) return PL.ruf("spiel", d.spiel, ID);
    if (d.frage) return PL.ruf("frage", d.frage);
    if (d.stinfo) { const k = `si:${d.stinfo}`; if (OFFEN.has(k)) OFFEN.delete(k); else OFFEN.add(k); return malen(); }
    if (d.pm) { const s = M.eins(d.k), v0 = PROBE && PROBE.k === s.k ? PROBE.v : M.wert(s), basis = typeof v0 === "number" ? v0 : typeof s.s === "number" ? s.s : s.min || 0; return probeSetzen(s, Math.round((basis + (+d.pm) * M.schritt(s)) * 100) / 100); }
    if (d.schalt) { const s = M.eins(d.schalt), v0 = PROBE && PROBE.k === s.k ? PROBE.v : M.wert(s); return probeSetzen(s, !(v0 === true)); }
    if (d.wahl) { const s = M.eins(d.wahl), o = s.opt.find((x) => String(x.w) === d.w); return probeSetzen(s, o ? o.w : d.w); }
    if (d.geste) { const s = M.eins(d.geste), nein = M.pruefen(s, null); if (nein) { PL.ruf("sagen", nein, "nein"); return; } M.speichern(s, null, "Geste im Bild", true); PL.ruf("sagen", `„${PL.klar(s.n)}“: ausgeführt in der Übung. In der App löst derselbe Knopf die echte Geste aus.`); return malen(); }
    if (d.ja) { const s = M.eins(d.ja); if (!PROBE || PROBE.k !== s.k) return; const v = PROBE.v, vor = M.wert(s); if (M.pruefen(s, v)) return;
      const E = einst(); if (E) {   // dans l'app : le geste existant, puis l'hôte relit (la valeur vient du serveur)
        if (E.art(s.k) !== "geste" || !E.darf(s.k) || PROBE.laeuft) return; const P = PROBE; P.laeuft = true; P.server = ""; malen();
        Promise.resolve(E.ja(s.k, v)).then((r) => { P.laeuft = false; if (r && r.ok) { if (PROBE === P) probeAus(); s.orte.forEach((x) => K.marke(x, `${PL.kurz(PL.klar(s.n), 20)}: ${M.text(s, vor)} → ${M.text(s, v)}`)); PL.ruf("sagen", "In der App gespeichert.", "ok"); } else P.server = (r && r.satz) || "Nicht gespeichert."; malen(); }, () => { P.laeuft = false; P.server = "Nicht gespeichert — bitte erneut versuchen."; malen(); });
        return; } const e2 = M.speichern(s, v, "Im Bild eingestellt"); probeAus(); M.neu(); K.neuZeichnen(); if (e2) { s.orte.forEach((x) => K.marke(x, `${PL.kurz(PL.klar(s.n), 20)}: ${M.text(s, vor)} → ${M.text(s, v)}`)); PL.ruf("gespeichert", s, e2); } return malen(); }
    if (d.nein) { probeAus(); return malen(); }
  }
  // tirer le repère d'un réglage sur sa barre
  function ziehen(e) {
    const sc = e.target.closest("[data-schiene]"); if (!sc) return; const s = M.eins(sc.dataset.schiene), min = +sc.dataset.min, max = +sc.dataset.max, st = M.schritt(s); e.preventDefault();
    const lesen = (ev) => { const r = sc.getBoundingClientRect(), q = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); return Math.round((min + q * (max - min)) / st) * st; };
    let v = lesen(e); const b = sc.querySelector("b"), f = sc.querySelector("i"), out = sc.parentNode.querySelector("output"); const zeig = () => { const q = ((v - min) / ((max - min) || 1)) * 100; b.style.left = `${q}%`; f.style.width = `${q}%`; out.textContent = M.text(s, v); };
    zeig(); try { sc.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    const mv = (ev) => { v = lesen(ev); zeig(); }, up = () => { sc.removeEventListener("pointermove", mv); sc.removeEventListener("pointerup", up); sc.removeEventListener("pointercancel", up); probeSetzen(s, v); };
    sc.addEventListener("pointermove", mv); sc.addEventListener("pointerup", up); sc.addEventListener("pointercancel", up);
  }
  function taste(e) { const sc = e.target.closest && e.target.closest("[data-schiene]"); if (sc && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); const s = M.eins(sc.dataset.schiene), v0 = PROBE && PROBE.k === s.k ? PROBE.v : M.wert(s), b = typeof v0 === "number" ? v0 : typeof s.s === "number" ? s.s : 0; const wz = e.currentTarget && e.currentTarget.querySelector ? e.currentTarget : wurzel; probeSetzen(s, b + (e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 1) * M.schritt(s)); const n = wz.querySelector(`[data-schiene="${s.k}"]`); if (n) n.focus(); } if (e.key === "Escape" && (ID || ZEILE != null)) { e.stopPropagation(); schliessen(); } }
  function eingabe(e) { const s = e.target.closest("[data-such]"); if (!s) return; SUCHE = s.value; const wo = s.dataset.such, pos = s.selectionStart; malen(); const n = wurzel.querySelector(`[data-such="${wo}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { /* */ } } }

  function bauen(el) { wurzel = el; wurzel.hidden = true; wurzel.addEventListener("click", klick); wurzel.addEventListener("pointerdown", ziehen); wurzel.addEventListener("keydown", taste); wurzel.addEventListener("input", eingabe); M.an(() => { if (ID) malen(); }); }
  PL.blatt = { bauen, oeffnen, zeileOeffnen, schliessen, malen, id: () => ID, zeile: () => ZEILE, reiter: () => REITER, probe: () => PROBE, probeBlock, probeSetzen, probeAus, klick, ziehen, taste, dran, offenBei,
    stListe, regler, fach, zeileKnopf: zeile, dl, knopf, pille, katListe, hauptRegler, kreisBlock, passiert, wenn };
})();
