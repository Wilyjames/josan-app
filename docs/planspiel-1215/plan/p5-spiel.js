// ============================================================
//  Planspiel 1215 · V19 — LES HISTOIRES : ce qui se passe, pas à pas, sur le dessin.
//  Une histoire = une suite de pas. Chaque pas éclaire les lieux concernés, joue les signes (train = dossier, lumière = signal,
//  carte = décision, main = le Zwilling agit, éclair = Störung) et dit QUI agit selon le cran de Selbstständigkeit réglé.
//  Rien n'est inventé : les Abläufe, leurs pas et leurs Fristen viennent du relevé ; ce que le Zwilling reconnaît et démarre
//  est demandé au vrai moteur de l'app (netz.reaktion, 183 liens) ; la boucle de réglage est celle de l'app (regelschleife).
//  La paie reste grise et n'est jamais jouée. Aucune réponse de faisabilité. Rien n'est écrit en production.
// ============================================================
(() => {
  const PL = window.PL, A = PL.A, M = PL.motor, K = PL.karte, esc = PL.esc;
  const hat = (p) => !!p && PL.ORT.has(`prof.${p}`), pn = PL.pname, std = PL.std, zahl = PL.zahl;
  const info = (id) => PL.info(id), nm = (id) => PL.name(id);
  const da = (l) => [...new Set((l || []).filter((x) => x && PL.gibt(x)))];
  const ablauf = (aid) => A.ablaeufe().find((x) => x.id === aid) || (window.PL_APP && window.PL_APP.heute && window.PL_APP.heute.ersatz(aid)) || null;   // PLAN 1222 : clé AN, un ancien id joue son remplaçant ; AUS : comme hier
  const lohnAblauf = (a) => a.lohn === true || /lohn/.test(a.id) || a.schritte.every((s) => PL.abtVon(s.f) === "lohn");   // T5 TROUS 22.12 : a.lohn posé par le catalogue 1217 (bereich lohn) ; les Modelle v1 ne le portent pas
  const sig = (a, b, o) => { const x = K.ortVon(a), y = K.ortVon(b || "zw.tuerme"); if (x && y && x !== y) K.fxSignal(a, b || "zw.tuerme", o); };
  const liste = (l, max) => `${l.slice(0, max).join(" · ")}${l.length > max ? ` und ${l.length - max} weitere` : ""}`;

  // ---------- les mots simples des déclencheurs ----------
  const QUELLE_WORT = { glocke: "Meldung aus der App", regel: "Eine Regel schlägt an", kalender: "Fester Termin", ereignis: "Ereignis in der App", kette: "Handlungskette", ende: "Ende eines Ablaufs", schritt: "Schritt eines Ablaufs" };
  const ANTRAG = { krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss: "Antrag auf Vorschuss", gespraech: "Gespräch oder sonstiger Antrag" };
  const TAKT = { woechentlich: "Jede Woche", monatlich: "Jeden Monat", jaehrlich: "Jedes Jahr", halbjaehrlich: "Jedes halbe Jahr" };
  const SCHUTZ_WORT = { paie: "Lohn", person: "Entscheidung über eine Person", geld: "Geld", kunde: "geht zum Kunden", unumkehrbar: "nicht umkehrbar", signatur: "Unterschrift" };
  const emojiWeg = (s) => String(s || "").replace(/^[^A-Za-zÄÖÜäöüß0-9„(]+/, "").trim();
  const wennKlar = (w) => PL.klar(String(w || "").replace(/^Relance : /, "").split(/ \(| ; | — | : die /)[0].trim());
  const menschlich = (typ) => PL.wort(String(typ).replace(/^[a-z]+:/, "").replace(/:/g, "_"));
  const GLOCKE = new Map();
  function glockeName(typ) { if (GLOCKE.has(typ)) return GLOCKE.get(typ); const re = new RegExp(`(^|[^a-z_])${typ}([^a-z_]|$)`), kat = PL.kat(), z = kat.find((x) => (x.a || "").includes(`„${typ}“`)) || kat.find((x) => re.test(x.a || "")); const n = z ? emojiWeg(z.e) : null; GLOCKE.set(typ, n); return n; }
  const sigName = (typ) => (PL.GEN.namen && PL.GEN.namen.signale && PL.GEN.namen.signale[typ]) || glockeName(typ) || menschlich(typ);
  function faktName(d) {
    if (d.quelle === "glocke" && d.typ === "antrag_neu" && ANTRAG[d.art]) return ANTRAG[d.art];
    if (d.quelle === "regel") return sigName(d.typ);
    if (d.quelle === "glocke") return glockeName(d.typ) || (d.wenn && wennKlar(d.wenn)) || menschlich(d.typ);
    if (d.quelle === "kette") { const i = info(`kette.${d.typ}`); return i ? `Handlungskette „${i.name.replace(/^Kette · /, "")}“` : menschlich(d.typ); }
    if (d.quelle === "kalender") return `${TAKT[d.typ] || menschlich(d.typ)}: ${PL.ablaufName(d.nach)}`;
    if (d.quelle === "ende") return `Ende von „${PL.ablaufName(d.typ)}“`;
    if (d.quelle === "schritt") { const [a, n] = d.typ.split("#"); return `Schritt ${n} von „${PL.ablaufName(a)}“`; }
    return (d.wenn && wennKlar(d.wenn)) || menschlich(d.typ);
  }
  const VOM_MA = /^(antrag_neu|ma_|material_verlust_ma)/;
  function faktOrt(d) {   // d'où part la lumière : le lieu réel où le fait naît
    if (d.quelle === "glocke") return VOM_MA.test(d.typ) ? "prof.mitarbeiter" : /^bautagebuch/.test(d.typ) ? "prof.sakra" : "ort.kanal";
    if (d.quelle === "regel") { const b = A.bedingungen().find((x) => (x.regeln || []).includes(d.typ)); if (b) return `bed.${b.key}`; const s = A.signale().find((x) => x.typ === d.typ), p = s && s.funktion_id ? PL.abtVon(s.funktion_id) : null; return hat(p) ? `prof.${p}` : "org.sinne"; }
    if (d.quelle === "kalender") return "ort.zeit"; if (d.quelle === "kette") return "org.haende"; if (d.quelle === "ereignis") return "ort.fenster";
    if (d.quelle === "ende" || d.quelle === "schritt") { const [aid, n] = d.typ.split("#"), a = ablauf(aid); if (a) { const w = PL.ablaufWeg(a).filter((s) => s.ort), s = n ? PL.ablaufWeg(a)[+n - 1] : w[w.length - 1]; if (s && s.ort) return s.ort; } return "netz"; }
    return "org.sinne";
  }
  const ausloeser = () => M.ausloeser().filter((d) => !/machbarkeit/.test(d.typ));   // jamais le fait « Machbarkeit » comme geste

  // ---------- qui agit : le cran de Selbstständigkeit, demandé au vrai moteur ----------
  const ART_SATZ = { allein: "macht es selbst", ja: "wartet auf dein Ja", vorschlag: "schlägt nur vor", aus: "Autopilot aus: wie heute" };
  function startArt(d) {
    const sch = (d && d.schutz) || [];
    if (sch.includes("paie")) return { art: "lohn", satz: "Lohn bleibt außen: hier startet der Zwilling nichts und spielt nichts durch." };
    const netz = M.domStand("netz");
    if (sch.length) return { art: "schutz", stufe: netz.stufe, satz: `Geschützt (${sch.map((x) => SCHUTZ_WORT[x] || x).join(", ")}): hier handelt der Zwilling nie allein. Starten musst du.` };
    if (netz.art === "allein") return { art: "allein", stufe: netz.stufe, satz: `„${netz.name}“ steht auf Stufe ${netz.stufe}: der Zwilling startet den Ablauf selbst. Du kannst widersprechen.` };
    if (netz.art === "ja") return { art: "ja", stufe: netz.stufe, satz: `„${netz.name}“ steht auf Stufe ${netz.stufe}: der Zwilling hat den Start vorbereitet und wartet auf dein Ja.` };
    if (netz.art === "vorschlag") return { art: "vorschlag", stufe: netz.stufe, satz: `„${netz.name}“ steht auf Stufe ${netz.stufe}: der Zwilling ${netz.stufe <= 1 ? "meldet es nur" : "schlägt den Start vor"}. Starten musst du.` };
    if (netz.art === "aus") return { art: "vorschlag", stufe: netz.stufe, satz: "Der Autopilot ist aus: der Zwilling schlägt den Start vor, wie heute. Starten musst du." };
    return { art: "vorschlag", stufe: null, satz: "Ob der Zwilling selbst startet, entscheidet die App nach deiner Einstellung." };
  }
  const entVon = (sa) => ({ art: sa.art, satz: sa.satz, ja: sa.art === "ja" ? "Ja, starten" : sa.art === "allein" ? "Laufen lassen" : "Ich starte selbst", nein: sa.art === "allein" ? "Widersprechen" : sa.art === "ja" ? "Nein" : "Offen lassen" });

  // ---------- un Ablauf : le dossier roule de profil en profil ----------
  function ablaufTeil(aid, nurIdx) {
    const a = ablauf(aid); if (!a) return [];
    const name = PL.ablaufName(aid), texte = PL.ablaufTexte(aid), weg = PL.ablaufWeg(a), aus = ausloeser(), out = []; let vor = null;
    if (lohnAblauf(a)) return [{ titel: name, text: "Dieser Ablauf gehört zur Lohnbuchhaltung. Er bleibt außen: sichtbar, aber nie gespielt.", licht: ["prof.lohn"], grau: true, nur: nurIdx, fx: () => {} }];
    weg.forEach((s, n) => {
      const roh = texte[n] || "", m = /^(.*?)\s*\((\d+) WT\):\s*(.*)$/.exec(roh), was = (m ? m[3] : roh).replace(/\.$/, ""), fname = s.f == null && s.titel ? s.titel : PL.funktionName(s.f), fr = s.frist == null ? "nicht gelesen" : `${s.frist} ${s.frist === 1 ? "Werktag" : "Werktage"}`;   /* T5 TROUS 22.12 : le catalogue 1217 ne donne ni Funktion ni Frist (les Modelle v1 les donnent toujours) */
      const meldet = aus.filter((d) => d.wirkung === "meldet" && d.nach === aid && d.nr === s.nr && !(d.schutz || []).includes("paie")), startet = aus.filter((d) => d.quelle === "schritt" && d.typ === `${aid}#${s.nr}` && d.wirkung === "startet" && ablauf(d.nach));
      const zus = `${meldet.length ? ` Erledigt erkennt die App selbst: ${meldet.map((d) => `„${faktName(d)}“`).join(", ")}.` : ""}${startet.length ? ` Dieser Schritt kann auch starten: ${startet.map((d) => `„${PL.ablaufName(d.nach)}“${d.wenn ? ` (wenn: ${wennKlar(d.wenn)})` : ""}`).join(", ")}.` : ""}`;
      if (s.lohn) { out.push({ titel: `Schritt ${s.nr} · Lohnbuchhaltung`, text: "Dieser Schritt gehört zur Lohnbuchhaltung. Lohn bleibt außen: nur sichtbar, nie gespielt.", licht: ["prof.lohn"], grau: true, nur: nurIdx, fx: () => {} }); return; }
      if (!s.ort && (a.schritte[n] || {}).jedes) { out.push({ titel: `Schritt ${s.nr} · Jeder für sich`, text: `${was}.`, licht: vor ? [vor] : ["netz"], nur: nurIdx, fx: () => {} }); return; }   // T5/PLAN 1222 : un pas que chaque profil fait lui-même
      if (!s.ort) { out.push({ titel: `Schritt ${s.nr} · ${fname}`, text: `${was || fname}. Diese Funktion gehört noch zu keinem Profil: das Dossier hat hier keinen Halt.`, licht: vor ? [vor] : ["netz"], gestrichelt: true, nur: nurIdx, fx: () => {} }); return; }
      const von = vor; vor = s.ort;
      const ziele = startet.map((d) => { const w = PL.ablaufWeg(ablauf(d.nach)).find((x) => x.ort); return w ? w.ort : null; }).filter(Boolean);
      out.push({ titel: `Schritt ${s.nr} · ${s.p ? pn(s.p) : "Der Zwilling (App)"}`, text: `${was || fname}. Frist: ${fr}.${zus}`, licht: [s.ort, ...ziele], ziel: s.ort, nur: nurIdx,
        folge: startet.map((d) => ({ spiel: `abl:${d.nach}`, name: PL.ablaufName(d.nach) })), fx: () => { K.fxZug(von, s.ort); K.fxFrist(s.ort, `Frist · ${fr}`); ziele.forEach((z, i) => sig(s.ort, z, { spaeter: 0.5 + i * 0.3 })); } });
    });
    const fw = aus.filter((d) => d.quelle === "ende" && d.typ === aid && d.wirkung === "startet" && ablauf(d.nach) && !(d.schutz || []).includes("paie")), r = M.erkennen({ quelle: "ende", typ: aid }), ids = new Set(((r && r.vorschlaege) || []).map((v) => v.draht)), folg = r ? fw.filter((d) => ids.has(d.id)) : fw;
    out.push({ titel: "Ende des Ablaufs", text: `Das Dossier ist geschlossen und bleibt im Verlauf.${folg.length ? ` Der Zwilling erkennt das Ende und kann von allein starten: ${folg.map((d) => `„${PL.ablaufName(d.nach)}“${d.wenn ? ` (wenn: ${wennKlar(d.wenn)})` : ""}`).join(" · ")}.` : ""}`, licht: vor ? [vor, "org.gedaechtnis"] : ["org.gedaechtnis"], nur: nurIdx, fx: () => { if (vor) sig(vor, "org.gedaechtnis"); },
      folge: folg.map((d) => ({ spiel: `abl:${d.nach}`, name: PL.ablaufName(d.nach) })) });
    return out;
  }
  function ablaufGeschichte(aid) {
    const a = ablauf(aid); if (!a) return null; const name = PL.ablaufName(aid), profs = [...new Set(PL.ablaufWeg(a).map((s) => s.ort).filter(Boolean))];
    const st = ausloeser().filter((d) => d.nach === aid && d.wirkung === "startet" && !(d.schutz || []).includes("paie"));
    const intro = { titel: name, text: lohnAblauf(a) ? "Ein Ablauf der Lohnbuchhaltung." : `${a.schritte.length} Schritte über ${profs.length} ${profs.length === 1 ? "Profil" : "Profile"}. Ein Zug ist ein Dossier: er hält bei jedem Profil, das einen Schritt trägt. Der Zwilling gibt weiter, erinnert und eskaliert.${st.length ? ` Er startet, wenn: ${liste(st.map(faktName), 4)}.` : ""}`, licht: profs.length ? profs : ["netz"], fx: () => K.fxHand("org.haende") };
    return { titel: name, art: "Ablauf", schritte: [intro, ...ablaufTeil(aid)] };
  }

  // ---------- une Handlungskette : chaque pas par une porte existante de l'app, jamais sans Ja ----------
  const TRAEGER = { Einsatzleitung: "einsatzleiter", Unterkunft: "unterkunft", Teamleiter: "teamleiter", Verwaltung: "verwaltung", Materialwirtschaft: "material", "LN-Management": "lnb", Projektmanager: "projektmanager", Qualitätsmanagement: "qm", Fuhrpark: "fuhrpark", Lohnbuchhaltung: "lohn", Geschäftsführung: "chefin", Administrator: "master", Fahrgemeinschaft: "fahrgemeinschaft" };
  const KETTE_VON = { abwesenheit: "abwesenheit", neuerAuftrag: "neuer_auftrag", baustellenende: "baustellenende", aufnahme: "aufnahme", erneuerung: "erneuerung_nachweis" };
  function ketteTeil(code, nurIdx) {
    const def = A.ketten().find((x) => x.code === code); if (!def) return []; const ki = info(`kette.${code}`), name = ki ? ki.name.replace(/^Kette · /, "") : code, out = [];
    out.push({ titel: `Handlungskette „${name}“`, text: `${def.schritte.length} Schritte. Jeder geht durch ein bestehendes Fenster der App, keiner ohne dein ausdrückliches Ja. Ein Ja für alle auf einmal gibt es nicht.`, licht: ["org.haende"], nur: nurIdx, fx: () => K.fxHand("org.haende") });
    def.schritte.forEach((_, n) => {
      const si = PL.roh(`kette.${code}.${n + 1}`), tr = PL.fakt(si, "Träger"), p = TRAEGER[tr] || null, id = hat(p) ? `prof.${p}` : "org.haende";
      const was = si ? String(si.satz || "").replace(/^Schranke \d+ von „[^“]*“:\s*/, "").split(". Träger")[0] : "Schritt der Kette", fest = PL.fakt(si, "Umkehrbar") === "nein";
      if (p === "lohn") { out.push({ titel: `Schritt ${n + 1} · Lohnbuchhaltung`, text: "Lohn bleibt außen: nur sichtbar, nie gespielt.", licht: ["prof.lohn"], grau: true, nur: nurIdx, fx: () => {} }); return; }
      if (/machbarkeit/i.test(was)) { out.push({ titel: `Schritt ${n + 1} · ${tr || ""}`, text: `${was}. Das entscheidet ${tr ? `der ${tr}` : "ein Mensch"} selbst. Der Zwilling spielt es nicht durch.`, licht: [id], ziel: id, nur: nurIdx, fx: () => K.fxKarte(id) }); return; }
      out.push({ titel: `Schritt ${n + 1} · ${tr || "Zwilling"}`, text: `${was}.${fest ? " Dieser Schritt ist nicht umkehrbar." : ""}`, licht: [id, "org.haende"], ziel: id, nur: nurIdx, ent: { art: "ja", satz: "Der Zwilling setzt es um, aber erst nach deinem Ja.", ja: "Ja, ausführen", nein: "Nein" }, fx: () => K.fxHand(id) });
    });
    return out;
  }
  function ketteGeschichte(code) { const s = ketteTeil(code); if (!s.length) return null; const ki = info(`kette.${code}`); return { titel: ki ? ki.name.replace(/^Kette · /, "") : code, art: "Handlungskette", schritte: s }; }

  // ---------- reconnaître : le vrai moteur dit ce qu'il ferait pour ce fait ----------
  function erkennenTeil(out, d, name, ortId) {
    const lohn = (d.schutz || []).includes("paie"), a = ablauf(d.nach), an = a ? PL.ablaufName(d.nach) : d.nach;
    if (lohn) { out.push({ titel: "Lohn bleibt außen", text: "Dieser Fall gehört zur Lohnbuchhaltung. Der Zwilling zeigt ihn grau und handelt hier nie.", licht: ["prof.lohn"], grau: true, fx: () => {} }); return; }
    const r = M.erkennen({ quelle: d.quelle, typ: d.typ, art: d.art || undefined }), v = r ? (r.vorschlaege || []).find((x) => x.draht === d.id) || (r.vorschlaege || [])[0] : null;
    out.push({ titel: "Der Zwilling erkennt es", text: `Die Sinne melden „${name}“ an den Regler.${d.wirkung === "startet" ? ` Er wählt von allein den passenden Ablauf: „${an}“.` : d.wirkung === "meldet" ? ` Er erkennt: das gehört zum laufenden Ablauf „${an}“, Schritt ${d.nr}.` : ` Er erkennt: der Ablauf „${an}“ ist damit zu Ende.`}${M.echt ? ` Das entscheidet das Netz der App (Verbindung ${d.id}).` : ""}`,
      licht: [ortId, "org.sinne", "zw.tuerme"], fx: () => { sig(ortId, "org.sinne"); sig("org.sinne", "zw.tuerme", { spaeter: 0.7 }); } });
    if (!a) return;
    if (d.wirkung === "startet") { const sa = startArt(d), idx = out.length;
      out.push({ titel: `Ablauf starten: ${an}`, text: sa.satz, licht: ["org.haende", "netz"], ent: entVon(sa), fx: () => K.fxHand("org.haende", { gestrichelt: sa.art !== "allein" }) });
      out.push(...ablaufTeil(d.nach, idx));
      out.push({ titel: "Ohne Start", text: "Der Ablauf startet nicht. Der Vorschlag bleibt offen und steht weiter in der Liste, bis jemand ihn aufnimmt.", licht: ["org.vorschlag"], wennNein: idx, fx: () => {} });
    } else if (d.wirkung === "meldet") { const s = PL.ablaufWeg(a)[d.nr - 1], o = s && s.ort ? s.ort : "netz"; out.push({ titel: `Schritt ${d.nr} ist erledigt`, text: `Der Zwilling hakt den Schritt ${d.nr} von „${an}“ ab. Niemand muss es eintragen: die App hat es selbst erkannt. Das Dossier fährt weiter.`, licht: [o, "netz"], ziel: o, fx: () => { sig("zw.tuerme", o); K.fxZug(null, o); } });
    } else out.push({ titel: "Der Ablauf endet", text: `Der Zwilling schließt das Dossier „${an}“. Es bleibt im Verlauf.`, licht: ["netz", "org.gedaechtnis"], fx: () => sig("netz", "org.gedaechtnis") });
    void v;
  }
  function drahtGeschichte(id) {
    const d = ausloeser().find((x) => x.id === id); if (!d) return null; const name = faktName(d), o = faktOrt(d), out = [], w = d.wenn ? wennKlar(d.wenn) : "";
    out.push({ titel: name, text: `${QUELLE_WORT[d.quelle] || "Etwas passiert"}: ${name}.${w && w !== name ? ` Bedingung: ${w}.` : ""}`, licht: [o, ...(o === "prof.mitarbeiter" ? ["ort.kanal"] : [])], zustand: { [o]: ["passiert jetzt", "blau"] }, fx: () => { if (o === "prof.mitarbeiter") sig(o, "ort.kanal"); else if (d.quelle === "glocke" || d.quelle === "ereignis" || d.quelle === "regel") K.fxBlitz(o); } });
    erkennenTeil(out, d, name, o);
    return { titel: name, art: QUELLE_WORT[d.quelle] || "Auslöser", schritte: out };
  }

  // ---------- une Störung (les 8 Ereignisse du concept) ----------
  const FAKT_VON = { krank: ["glocke", "antrag_neu", "krank"], planaenderung: ["regel", "fahrt_nach_planaenderung"], auftrag: ["kette", "neuer_auftrag"], baustellenende: ["kette", "baustellenende"], aufnahme: ["kette", "aufnahme"], ablauf: ["kette", "erneuerung_nachweis"], ln_abgelehnt: ["glocke", "ln_abgelehnt"], unfall: ["glocke", "arbeitsunfall"] };
  const drahtVon = (evId) => { const f = FAKT_VON[evId]; return f ? ausloeser().find((d) => d.quelle === f[0] && d.typ === f[1] && (d.art || null) === (f[2] || null)) || null : null; };
  function stoerungGeschichte(evId) {
    const ev = A.stadt().konzept.ereignisse.find((e) => e.id === evId); if (!ev) return null;
    const gl = (ev.glieder || []).map((n) => `g${n}`), bed = (ev.bed || []).map((b) => `bed.${b}`).filter((x) => PL.ORT.has(x)), an = (ev.an || []).filter(hat), anOhne = an.filter((p) => p !== "lohn"), out = [], d = drahtVon(evId), vomMa = !!d && d.quelle === "glocke" && VOM_MA.test(d.typ);
    out.push({ titel: `Störung: ${ev.t}`, text: `${vomMa ? "Der Mitarbeiter meldet es in seiner App. " : ""}Die Störung trifft ${gl.length ? `${gl.length === 1 ? "den Bahnhof" : "die Bahnhöfe"} ${ev.glieder.map((n) => `„${A.glied(n).label}“`).join(", ")}` : "den Betrieb"}${bed.length ? ` und ${bed.length === 1 ? "die Bedingung" : "die Bedingungen"} ${bed.map((x) => `„${nm(x)}“`).join(", ")}` : ""}.`,
      licht: ["rk.stoerung", ...(vomMa ? ["prof.mitarbeiter", "ort.kanal"] : []), ...gl, ...bed], zustand: Object.fromEntries([...gl, ...bed].map((x) => [x, ["getroffen", "blau"]])), fx: () => { gl.concat(bed).slice(0, 6).forEach((x) => K.fxBlitz(x)); if (vomMa) sig("prof.mitarbeiter", "ort.kanal"); } });
    if (ev.alarm && hat("chefin")) out.push({ titel: "Alarm direkt an die Geschäftsführung", text: "Ein Arbeitsunfall geht ohne Stufen und ohne Umweg direkt an die Geschäftsführung, mit Glocke.", licht: ["bs.B", "prof.chefin", "g4"], ziel: "prof.chefin", fx: () => K.fxAlarm("bs.B", "prof.chefin") });
    out.push({ titel: `${anOhne.length} Profile erfahren es zugleich`, text: `Der Zwilling schickt jedem Profil seine Karte: ${anOhne.map(pn).join(", ")}. Jeder bekommt nur seinen Teil.${an.includes("lohn") ? " Die Lohnbuchhaltung sieht es, bleibt aber außen." : ""}`, licht: ["org.vorschlag", "org.stimme", ...an.map((p) => `prof.${p}`)], fx: () => anOhne.forEach((p, i) => K.fxKarte(`prof.${p}`, { spaeter: i * 0.3 })) });
    const code = KETTE_VON[ev.kette];
    if (code && A.ketten().some((x) => x.code === code)) out.push(...ketteTeil(code));
    else out.push({ titel: "Keine Handlungskette", text: "Für diese Störung führt der Zwilling noch keine Schritte selbst aus. Die Profile entscheiden und handeln in ihren Fenstern.", gestrichelt: true, licht: ["org.haende", ...anOhne.map((p) => `prof.${p}`)], fx: () => K.fxHand("org.haende", { gestrichelt: true }) });
    if (d) erkennenTeil(out, d, ev.t, vomMa ? "prof.mitarbeiter" : gl[0] || "rk.stoerung");
    out.push({ titel: "Neue Messung", text: `Der Zwilling misst neu${gl.length ? `: ${ev.glieder.map((n) => `„${A.glied(n).label}“`).join(", ")}` : ""}. Was geschehen ist und was es gebracht hat, bleibt im Gedächtnis.`, licht: ["org.sinne", "org.gedaechtnis", ...gl], fx: () => { gl.forEach((g, i) => sig(g, "org.sinne", { spaeter: i * 0.2 })); sig("org.sinne", "org.gedaechtnis", { spaeter: 0.9 }); } });
    return { titel: ev.t, art: "Störung", schritte: out };
  }

  // ---------- un Signal ----------
  function signalGeschichte(typ) {
    const H = window.PL_APP && window.PL_APP.heute, h = H && H.signalSchritte ? H.signalSchritte(typ) : null;   // PLAN 1222 : un signal d'aujourd'hui (clé AUS : la suite)
    if (h) { const z = da(h.ziele), b = A.bedingungen().find((x) => (x.regeln || []).includes(typ)), o = b ? `bed.${b.key}` : "org.sinne";
      return { titel: h.name, art: "Signal", schritte: h.schritte.map((s) => ({ titel: s.titel, text: s.text, licht: s.art === "sinn" ? da([o, "org.sinne", "zw.tuerme"]) : s.art === "ablauf" ? ["netz", ...z] : z.length ? z : ["org.sinne"], ...(s.art === "karte" && z.length ? { ziel: z[0] } : {}), ...(s.spiel ? { folge: [{ spiel: s.spiel, name: s.name }] } : {}),
        fx: () => { if (s.art === "sinn") { if (b) K.fxBlitz(o); sig("org.sinne", "zw.tuerme", { spaeter: 0.4 }); } else if (s.art === "karte") z.slice(0, 6).forEach((x) => K.fxKarte(x)); else if (s.art === "ablauf") K.fxHand("netz"); } })) }; }
    const sg = A.signale().find((s) => s.typ === typ), i = info(`sig.${typ}`); if (!sg && !i) return null;
    const name = sigName(typ), abt = sg && sg.funktion_id ? PL.abtVon(sg.funktion_id) : null, id = hat(abt) ? `prof.${abt}` : null, lohn = (sg && sg.stand === "paie") || abt === "lohn", b = A.bedingungen().find((x) => (x.regeln || []).includes(typ)), o = b ? `bed.${b.key}` : "org.sinne", out = [];
    out.push({ titel: `Signal: ${name}`, text: `Die Sinne erkennen: ${name}.${b ? ` Das gehört zur Bedingung „${b.label}“.` : ""}`, licht: [o, "org.sinne", "zw.tuerme"], zustand: { [o]: ["Signal", "blau"] }, fx: () => { if (b) K.fxBlitz(o); sig(o, "org.sinne"); sig("org.sinne", "zw.tuerme", { spaeter: 0.6 }); } });
    if (lohn) { out.push({ titel: "Lohn bleibt außen", text: "Dieses Signal gehört zur Lohnbuchhaltung. Der Zwilling zeigt es grau und handelt hier nie.", licht: ["prof.lohn"], grau: true, fx: () => {} }); return { titel: name, art: "Signal", schritte: out }; }
    if (sg && sg.stand === "zugeordnet" && id) out.push({ titel: `Die Karte geht an: ${pn(abt)}`, text: `Der Zwilling ordnet das Signal zu: Funktion „${PL.funktionName(sg.funktion_id)}“${sg.aufgabe ? `, Aufgabe „${sg.aufgabe}“` : ""}.`, licht: ["org.vorschlag", id], ziel: id, fx: () => K.fxKarte(id) });
    else out.push({ titel: "Noch nicht zugeordnet", gestrichelt: true, text: "Das Signal kommt beim Zwilling an, aber es geht noch keine Karte hinaus: es ist noch keiner Funktion oder Aufgabe zugeordnet.", licht: ["zw.tuerme"], fx: () => K.fxHand("zw.tuerme", { gestrichelt: true }) });
    const dr = ausloeser().filter((d) => d.quelle === "regel" && d.typ === typ), d = dr.find((x) => x.wirkung === "startet") || dr[0];
    if (d) erkennenTeil(out, d, name, o); else out.push({ titel: "Kein Ablauf verdrahtet", text: "Für dieses Signal startet kein Ablauf. Es bleibt eine Meldung im Entscheidungsfeld des Profils.", licht: id ? [id] : ["zw.tuerme"], gestrichelt: true, fx: () => {} });
    return { titel: name, art: "Signal", schritte: out };
  }

  // ---------- un Szenario du concept (ZS.SZENARIEN) ----------
  function szenGeschichte(id) {
    const sz = PL.Z.SZENARIEN.find((s) => s.id === id); if (!sz) return null; const titel = PL.klar(sz.titel);
    return { titel, art: "Szenario", schritte: (sz.schritte || []).map((x) => { const alle = da([...(x.licht || []), ...(x.effekte || []).flatMap((f) => (f ? [f.von, f.nach] : []))]), eff = (x.effekte || []).filter(Boolean);
      return { titel: x.t && !/^[—–-]$/.test(String(x.t).trim()) ? PL.klar(x.t) : titel, text: PL.klar(x.text || ""), licht: alle, alle, fx: () => eff.slice(0, 5).forEach((f, n) => { const a = f.von && PL.gibt(f.von) ? f.von : null, b = f.nach && PL.gibt(f.nach) ? f.nach : null; if (f.art === "blitz" && (b || a)) K.fxBlitz(b || a); else if (f.art === "hand" && (b || a)) K.fxHand(b || a); else if (f.art === "karte" && b) K.fxKarte(b); else if (f.art === "zug" && b) K.fxZug(a, b); else if (a && b) sig(a, b, { spaeter: n * 0.25 }); else if (a) sig(a, "zw.tuerme", { spaeter: n * 0.25 }); }) }; }) };
  }

  // ---------- Warum? · Verlauf · Und wenn? (les gestes du relevé) ----------
  function gesteGeschichte(art, id) {
    const satz = (x) => { const i = info(x); return i ? i.satz : ""; }; if (!info(id) || info(id).lohn) return null;
    if (art === "warum") { const w = da(PL.geste("warum", id) || []), voll = w.length > 1, weg = voll ? w : da([id, ...PL.bezug(id)]).slice(0, 6);
      return { titel: `Warum? ${nm(id)}`, art: "Warum?", schritte: weg.map((x, n) => ({ titel: n === 0 ? nm(x) : n === weg.length - 1 && voll ? `Die erste Ursache: ${nm(x)}` : `${voll ? "Ursache" : "Verbunden mit"}: ${nm(x)}`, text: `${satz(x)}${!voll && n === 0 ? " Für dieses Element ist kein eigener Weg der Ursachen hinterlegt: du siehst, womit es verbunden ist." : ""}`, licht: weg.slice(0, n + 1), alle: weg.slice(0, n + 1), fx: () => { if (n > 0) sig(weg[n - 1], x); else sig(x, "zw.tuerme"); } })) }; }
    if (art === "verlauf") { const v = PL.geste("verlauf", id) || []; const mein = M.MOTOR.v.filter((e) => { const s = M.eins(e.k); return s && s.orte.includes(K.ortVon(id)); }).slice(0, 6);
      const s1 = v.map((e) => { const l = da(e.ids); return { titel: `${e.t ? `${PL.klar(e.t)} · ` : ""}${nm(id)}`, text: PL.klar(e.text || ""), licht: [id, ...l], alle: l, fx: () => l.slice(0, 3).forEach((y) => sig(y, id)) }; });
      const s2 = mein.map((e) => { const s = M.eins(e.k); return { titel: `Von dir eingestellt: ${PL.klar(e.n)}`, text: e.geste ? "In der Übung ausgeführt." : `Vorher: ${M.text(s, e.vorher)} · jetzt: ${M.text(s, e.nachher)}. Eingestellt als ${pn(e.wer)}.`, licht: [id], fx: () => {} }; });
      const alle = [...s2, ...s1]; return { titel: `Verlauf: ${nm(id)}`, art: "Verlauf", schritte: alle.length ? alle : [{ titel: nm(id), text: "Für dieses Element ist noch kein Verlauf hinterlegt.", licht: [id], fx: () => {} }] }; }
    const u = PL.geste("undWenn", id) || {}, l = da([...(u.ids || []), u.simulator]);
    return { titel: `Und wenn? ${nm(id)}`, art: "Und wenn?", schritte: [{ titel: nm(id), text: u.text ? PL.klar(u.text) : "Für dieses Element ist kein eigenes „Und wenn?“ hinterlegt.", licht: [id, ...l], alle: l, fx: () => l.slice(0, 4).forEach((y) => K.fxHand(y, { gestrichelt: true })) },
      ...(u.simulator && info(u.simulator) ? [{ titel: `Die Probe: ${nm(u.simulator)}`, text: `${satz(u.simulator)} Eine Probe schreibt nichts in den Betrieb.`, licht: [u.simulator, "org.sim"], alle: [u.simulator], fx: () => K.fxHand("org.sim", { gestrichelt: true }) }] : [])] };
  }

  // ---------- le Regelkreis, pas à pas, avec la vraie boucle de l'app ----------
  function kreisGeschichte() {
    const k = M.ketteJetzt(), eng = k.engpassZiel || k.engpass, g = k.glieder[eng - 1], gem = k.glieder.filter((x) => x.gemessen), st = (id) => { const i = info(id); return i ? i.satz : ""; }, sl = M.schleife(), hp = sl && sl.hebel ? sl.hebel.profil : eng == null ? null : A.glied(eng).profil, hid = hp && hat(hp) ? `prof.${hp}` : "zw.tuerme", gid = eng == null ? "zw.tuerme" : `g${eng}`, pnh = hp ? pn(hp) : "das Profil am Engpass (nicht gelesen)";   // HOTFIX 19.12. : goulot non lu
    const zielZ = Object.fromEntries(k.glieder.filter((x) => x.nr > 1 && x.zielAnteil != null).map((x) => [`g${x.nr}`, [`Ziel ${zahl(Math.round(x.zielAnteil * 1000) / 10)} %`, "gold"]]));
    const unter = g && g.unterZiel != null ? `${zahl(g.unterZiel)} Std. unter dem Ziel` : "Abstand wird in der App gerechnet", out = [];
    out.push({ titel: "1 · Das Ziel", text: `${A.stadt().konzept.sollSatz} Für jeden Bahnhof gilt ein Ziel in Prozent der beauftragten Stunden. Die Geschäftsführung gibt es vor, der Regler hält es.`, licht: ["prof.chefin", "zw.tuerme", "g1", "g2", "g3", "g4", "g5", "g6", "g7"], zustand: zielZ, fx: () => sig("prof.chefin", "zw.tuerme") });
    out.push({ titel: "2 · Messen", text: `Die Sinne messen jeden Bahnhof: ${gem.map((x) => `${x.label} ${std(x.ist)}`).join(" · ")}. ${7 - gem.length} Bahnhöfe sind noch nicht gemessen: sie bleiben grau, ohne falsche 0.`, licht: ["org.sinne", ...gem.map((x) => `g${x.nr}`)], zustand: Object.fromEntries(gem.map((x) => [`g${x.nr}`, [std(x.ist), "blau"]])), fx: () => gem.forEach((x, n) => sig(`g${x.nr}`, "org.sinne", { spaeter: n * 0.25 })) });
    out.push(!g ? { titel: "3 · Vergleichen", text: "Der Regler legt Ziel und Messung nebeneinander. Wo es am stärksten hakt, ist in der App nicht gelesen: keine Stunde wird erfunden.", licht: ["zw.tuerme", "org.sinne"], fx: () => sig("org.sinne", "zw.tuerme") } : { titel: "3 · Vergleichen", text: `Der Regler legt Ziel und Messung nebeneinander. Bei „${g.label}“ sind ${std(g.ist)} von ${std(k.glieder[0].ist)} angekommen${g.zielStd != null ? `; das Ziel wären ${std(g.zielStd)}` : ""}. Das sind ${unter}: hier hakt es am stärksten.`, licht: ["zw.tuerme", gid, "org.sinne"], ziel: gid, zustand: { [gid]: [unter, "rot"] }, fx: () => { sig("org.sinne", "zw.tuerme"); sig(gid, "zw.tuerme", { spaeter: 0.5 }); } });
    out.push({ titel: "4 · Vorschlagen", text: sl && sl.hebel ? `Der Zwilling schlägt den Hebel vor, der hier am meisten hilft: „${sl.hebel.text}“. Die Karte geht an ${pnh}: das Profil, das den Bahnhof hält.` : `Der Zwilling schickt eine Karte an ${pnh}: das Profil, das den Bahnhof hält.`, licht: ["zw.tuerme", "org.vorschlag", hid, gid], zustand: { [gid]: [unter, "rot"] }, fx: () => K.fxKarte(hid) });
    const idx = out.length;
    out.push({ titel: "5 · Handeln", text: `Den Hebel startet ein Mensch: ${pnh} öffnet das Fenster der App und führt ihn aus.`, licht: [hid, gid, "org.haende"], ziel: hid, zustand: { [gid]: [unter, "rot"] }, ent: { art: "ja", satz: "Starten muss ein Mensch. Der Zwilling schlägt vor und misst danach.", ja: "Hebel starten", nein: "Nicht starten" }, fx: () => K.fxHand(hid) });
    out.push({ titel: "6 · Wirkung messen", nur: idx, text: `Der Hebel läuft. Ob er wirkt, zeigt erst die nächste Messung${sl ? `, frühestens nach ${zahl(sl.messAbstandStd)} Std.` : "."} Wirkt er nicht, schlägt der Zwilling von allein den nächsten Hebel vor. So schließt sich der Kreis.`, licht: [hid, gid, "org.sinne", "zw.tuerme"], zustand: { [gid]: ["wird neu gemessen", "blau"] }, fx: () => { sig(hid, gid); sig(gid, "org.sinne", { spaeter: 0.8 }); } });
    out.push({ titel: "6 · Ohne Start", wennNein: idx, text: "Ohne Start bleibt der Abstand offen. Er steht weiter in der Liste, und der Bahnhof bleibt rot.", licht: [gid, "zw.tuerme"], zustand: { [gid]: [unter, "rot"] }, fx: () => {} });
    out.push({ titel: "Vorwarnen", text: PL.klar(st("rk.vorsteuerung")), licht: ["org.voraus", "bed.gleis", "rk.stoerung", "zw.tuerme"], fx: () => { sig("rk.stoerung", "org.voraus"); sig("bed.gleis", "org.voraus", { spaeter: 0.4 }); } });
    out.push({ titel: "Lernen", text: PL.klar(st("rk.lernen")), licht: ["g7", "org.gedaechtnis", "zw.tuerme", "prof.chefin"], fx: () => { sig("g7", "org.gedaechtnis"); sig("org.gedaechtnis", "zw.tuerme", { spaeter: 0.8 }); } });
    out.push({ titel: "Du stellst den Kreis ein", text: "Das Ziel, die Fristen und die Selbstständigkeit stellst du selbst ein: tippe den Turm, einen Bahnhof oder die Hände an und wähle „Einstellen“. Erst als Probe, dann mit „Ja“.", licht: ["zw.tuerme", "org.haende", gid], fx: () => {}, folge: [{ geh: "zw.tuerme", reiter: "stellen", name: "Gesamt-Ziel einstellen" }, ...(g ? [{ geh: gid, reiter: "stellen", name: `Ziel von „${g.label}“ einstellen` }] : []), { geh: "org.haende", reiter: "stellen", name: "Selbstständigkeit einstellen" }] });
    return { titel: "Der Regelkreis", art: "Regelkreis", schritte: out };
  }

  // ---------- le chemin de l'heure ----------
  function stundeGeschichte() {
    const k = M.ketteJetzt(), eng = k.engpass, e = eng == null ? null : A.glied(eng), gw = A.goldwert ? A.goldwert("Z-MON-04") : null, alle = [1, 2, 3, 4, 5, 6, 7].map((n) => `g${n}`), offen = A.bedingungen().filter((b) => PL.bedOffen(b) > 0), ungelesen = A.bedingungen().filter((b) => PL.bedOffen(b) == null);
    return { titel: "Der Weg der Stunde", art: "Die Stunde", schritte: [
      { titel: "Jede Stunde fährt durch 7 Bahnhöfe", text: "Ein goldenes Licht ist eine Stunde. Sie fährt die Bahn entlang, in einem großen V um die Insel: beauftragt, geplant, bestätigt, durchgeführt, nachgewiesen, freigegeben, Bilanz. Nur was am Ende ankommt, ist verdient.", licht: alle, fx: () => {} },
      { titel: "Was gemessen ist", text: `${k.glieder.filter((g) => g.gemessen).map((g) => `${g.label}: ${std(g.ist)}`).join(" · ")}. Graue Bahnhöfe sind nicht gemessen: keine falsche 0.`, licht: k.glieder.filter((g) => g.gemessen).map((g) => `g${g.nr}`), zustand: Object.fromEntries(k.glieder.map((g) => [`g${g.nr}`, g.gemessen ? [std(g.ist), "blau"] : ["nicht gemessen", "kommt"]])), fx: () => {} },
      !e ? { titel: "Wo es hakt: nicht gelesen", text: "Den Engpass liest die App im Leitstand; hier ist er nicht gelesen, und keine Stunde wird erfunden.", licht: alle, fx: () => {} } : { titel: `Hier hakt es: ${e.label}`, text: `Vor diesem Bahnhof warten die meisten Stunden: ${gw ? gw.ziel : k.luecke == null ? "nicht gelesen" : `${zahl(k.luecke)} Std.`}. Sie sind noch nicht verloren.`, licht: [`g${eng}`, `prof.${e.profil}`], ziel: `g${eng}`, fx: () => sig(`g${eng}`, "org.sinne") },
      { titel: "Der Mitarbeiter macht die Stunde", text: "Er bestätigt seine Schicht, arbeitet auf der Baustelle, und der Sakra vor Ort meldet das Team und reicht den Leistungsnachweis ein. Ohne ihn fährt keine Stunde weiter.", licht: ["prof.mitarbeiter", "prof.sakra", "g3", "g4", "g5", "bs.A", "bs.B", "bs.C"], fx: () => { sig("prof.mitarbeiter", "g3"); sig("prof.mitarbeiter", "g4", { spaeter: 0.3 }); sig("prof.sakra", "g5", { spaeter: 0.6 }); } },
      { titel: "Was dafür nötig ist", text: `Für jede geplante Schicht prüft der Zwilling 8 Bedingungen, 28 Tage im Voraus. ${offen.length ? `Heute offen: ${offen.map((b) => `${b.label} (${PL.bedOffen(b)})`).join(" · ")}.` : ungelesen.length ? "Was heute offen ist: nicht gemessen." : "Heute ist alles in Ordnung."}`, licht: ["bed.gleis", ...A.bedingungen().map((b) => `bed.${b.key}`)], zustand: Object.fromEntries(offen.map((b) => [`bed.${b.key}`, [`${PL.bedOffen(b)} offen`, "rot"]])), fx: () => offen.slice(0, 4).forEach((b, n) => sig(`bed.${b.key}`, "org.voraus", { spaeter: n * 0.25 })) },
      !e ? { titel: "Wer den Bahnhof hält", text: "Welcher Bahnhof gerade hakt, ist in der App nicht gelesen.", licht: ["org.vorschlag"], fx: () => {}, folge: [{ spiel: "kreis", name: "Den Regelkreis ansehen" }] } : { titel: "Wer den Bahnhof hält", text: `${pn(e.profil)} hält „${e.label}“. Dorthin schickt der Zwilling seinen Vorschlag: wenige Optionen, eine Karte, ein Knopf.`, licht: [`g${eng}`, `prof.${e.profil}`, "org.vorschlag"], ziel: `prof.${e.profil}`, fx: () => K.fxKarte(`prof.${e.profil}`), folge: [{ spiel: "kreis", name: "Den Regelkreis ansehen" }] },
    ] };
  }

  // ---------- « Mein Platz » : un profil, ou le Mitarbeiter ----------
  function maGeschichte() {
    const st = ausloeser().filter((d) => d.quelle === "glocke" && VOM_MA.test(d.typ) && d.wirkung === "startet" && !(d.schutz || []).includes("paie")), mit = PL.PROFILE.map((p) => [p, PL.austausch(p).vomMa.length]).filter((x) => x[1] > 0 && x[0] !== "lohn").sort((a, b) => b[1] - a[1]), offen = A.bedingungen().filter((b) => PL.bedOffen(b) > 0), ungelesen = A.bedingungen().filter((b) => PL.bedOffen(b) == null);
    return { titel: "Der Mitarbeiter", art: "Mein Platz", schritte: [
      { titel: "Der Mitarbeiter steht in der Mitte", text: "Ohne ihn gibt es keine Stunde. Alles im Betrieb dient dazu, dass er zur richtigen Zeit am richtigen Ort arbeiten kann. Personen werden gezählt, nie genannt.", licht: ["prof.mitarbeiter", "g3", "g4"], fx: () => {} },
      { titel: "Er bekommt seinen Plan", text: "Die Einsatzleitung plant. Josan und die Glocke bringen ihm den Plan in seine App: er sieht nur, was ihn betrifft.", licht: ["prof.einsatzleiter", "g2", "ort.kanal", "org.stimme", "prof.mitarbeiter"], fx: () => { sig("prof.einsatzleiter", "ort.kanal"); K.fxKarte("prof.mitarbeiter", { von: "ort.kanal", spaeter: 0.6 }); } },
      { titel: "Er bestätigt seine Schicht", text: "Erst mit seiner Bestätigung ist die Stunde sicher besetzt. Bleibt sie aus, erinnert der Zwilling, und die Stunde wartet vor dem Bahnhof „Bestätigt“.", licht: ["prof.mitarbeiter", "g3"], ziel: "g3", fx: () => sig("prof.mitarbeiter", "g3") },
      { titel: "Er arbeitet, der Sakra meldet", text: "Auf der Baustelle wird die Stunde geleistet. Der Sakra vor Ort meldet, wer wirklich da war, und reicht den Leistungsnachweis ein.", licht: ["prof.mitarbeiter", "prof.sakra", "g4", "g5", "bs.A", "bs.B", "bs.C"], fx: () => { sig("prof.mitarbeiter", "g4"); sig("prof.sakra", "g5", { spaeter: 0.5 }); } },
      { titel: "Er meldet, was passiert", text: `Meldet er etwas in seiner App, erkennt der Zwilling es und wählt von allein den Ablauf: ${liste(st.map((d) => `${faktName(d)} → „${PL.ablaufName(d.nach)}“`), 5)}.`, licht: ["prof.mitarbeiter", "ort.kanal", "org.sinne", "netz"], fx: () => { sig("prof.mitarbeiter", "ort.kanal"); sig("ort.kanal", "org.sinne", { spaeter: 0.6 }); }, folge: st.slice(0, 4).map((d) => ({ spiel: `dr:${d.id}`, name: faktName(d) })) },
      { titel: "Mit wem er zu tun hat", text: `Seine Meldungen kommen bei den Profilen an, die sie brauchen: ${liste(mit.map(([p, n]) => `${pn(p)} (${n})`), 6)}. Die Zahl sagt, wie viele Zeilen des Katalogs er dort auslöst.`, licht: ["prof.mitarbeiter", "ort.kanal", ...mit.slice(0, 6).map(([p]) => `prof.${p}`)], fx: () => mit.slice(0, 5).forEach(([p], n) => K.fxKarte(`prof.${p}`, { von: "ort.kanal", spaeter: n * 0.25 })) },
      { titel: "Was er braucht", text: `Damit er arbeiten kann, müssen 8 Bedingungen stimmen: Papiere, Einweisung, Fahrzeug, Fahrt, Unterkunft, Material, Kraftstoff, System. ${offen.length ? `Heute offen: ${offen.map((b) => `${b.label} (${PL.bedOffen(b)})`).join(" · ")}.` : ungelesen.length ? "Was heute offen ist: nicht gemessen." : ""}`, licht: ["prof.mitarbeiter", "bed.gleis", ...A.bedingungen().map((b) => `bed.${b.key}`)], zustand: Object.fromEntries(offen.map((b) => [`bed.${b.key}`, [`${PL.bedOffen(b)} offen`, "rot"]])), fx: () => {} },
    ] };
  }
  function profilGeschichte(p) {
    if (p === "mitarbeiter") return maGeschichte(); if (!hat(p)) return null; const pr = PL.profil(p), id = `prof.${p}`;
    if (p === "lohn") return { titel: pr.name, art: "Mein Platz", schritte: [{ titel: pr.name, text: "Die Lohnbuchhaltung bleibt außen. Der Zwilling zeigt ihren Bahnhof grau, spielt dort nichts durch und stellt dort nichts ein.", licht: [id, "g6"], grau: true, fx: () => {} }] };
    const hl = pr.bahnhoefe.map((n) => `g${n}`), bd = pr.bedingungen.map((b) => `bed.${b.key}`), k = M.ketteJetzt(), out = [], aus = PL.austausch(p);
    out.push({ titel: `Ich bin: ${pr.name}`, text: `${pr.rolle}${hl.length ? ` Du hältst ${hl.length === 1 ? "den Bahnhof" : "die Bahnhöfe"} ${pr.bahnhoefe.map((n) => `„${A.glied(n).label}“`).join(" und ")}.` : ""}${bd.length ? ` Du lieferst die Bedingung ${bd.map((x) => `„${nm(x)}“`).join(", ")}.` : ""}`, licht: [id, ...hl, ...bd], zustand: Object.fromEntries([...hl, ...bd].map((x) => [x, ["dein Teil", "blau"]])), fx: () => [...hl, ...bd].forEach((x, n) => sig(id, x, { spaeter: n * 0.2 })) });
    const zuerst = [...pr.bedingungen.filter((b) => PL.bedOffen(b) > 0).map((b) => [`bed.${b.key}`, `${b.label}: ${PL.anzahl(PL.bedOffen(b), b.einheit)}`]), ...pr.bahnhoefe.filter((n) => k.glieder[n - 1].gemessen && k.glieder[n - 1].unterZiel > 0).map((n) => [`g${n}`, `„${A.glied(n).label}“: ${zahl(k.glieder[n - 1].unterZiel)} Std. unter dem Ziel`])];
    out.push({ titel: "Was du jetzt zuerst ansiehst", text: zuerst.length ? `${zuerst.map((x) => x[1]).join(" · ")}.` : PL.ohneFakezahlen && PL.ohneFakezahlen() ? "Was bei dir gerade wartet: nicht gemessen." : "In der Übungswelt wartet bei dir gerade nichts.",   /* HOTFIX 19.12. : clé AN, aucune Übungswelt */ licht: [id, ...zuerst.map((x) => x[0])], zustand: Object.fromEntries(zuerst.map((x) => [x[0], ["braucht dich", "rot"]])), fx: () => zuerst.forEach((x, n) => sig(x[0], id, { spaeter: n * 0.25 })) });
    if (pr.ziele.length) out.push({ titel: `Deine ${pr.ziele.length} Ziele`, text: `${pr.ziele.filter((z) => z.messbar).length} davon misst die App schon. ${liste(pr.ziele.map((z) => z.text), 3)}. Jedes Ziel ist ein Haus in deinem Viertel.`, licht: [id, "zw.tuerme"], fx: () => sig("zw.tuerme", id) });
    const nach = {}; A.ablaeufe().forEach((a) => { const w = PL.ablaufWeg(a); for (let n = 1; n < w.length; n += 1) if (w[n - 1].p === p && w[n].p && w[n].p !== p && w[n].p !== "lohn" && hat(w[n].p)) nach[w[n].p] = (nach[w[n].p] || 0) + 1; }); const nl = Object.entries(nach).sort((a, b) => b[1] - a[1]);
    out.push({ titel: "Deine Abläufe", text: pr.ablaeufe.length ? `Du trägst ${pr.schritte.length} Schritte in ${pr.ablaeufe.length} Abläufen.${nl.length ? ` Deine Dossiers gehen weiter an: ${liste(nl.map(([q, n]) => `${pn(q)} (${n})`), 5)}.` : ""}` : "Du trägst keinen Schritt eines Ablaufs.", licht: [id, "netz", ...nl.slice(0, 5).map(([q]) => `prof.${q}`)], fx: () => nl.slice(0, 4).forEach(([q], n) => K.fxZug(id, `prof.${q}`, { spaeter: n * 0.4 })), folge: pr.ablaeufe.slice(0, 3).map((a) => ({ spiel: `abl:${a}`, name: PL.ablaufName(a) })) });
    out.push({ titel: "Du und der Mitarbeiter", text: `${aus.vomMa.length ? `${aus.vomMa.length === 1 ? "Eine Meldung" : `${aus.vomMa.length} Meldungen`} aus der App des Mitarbeiters ${aus.vomMa.length === 1 ? "kommt" : "kommen"} bei dir an, zum Beispiel: ${liste(aus.vomMa.slice(0, 3).map((z) => emojiWeg(PL.klar(z.e))), 3)}.` : "Aus der App des Mitarbeiters kommt nichts direkt bei dir an."}${aus.anMa.length ? ` Du schickst ihm: ${liste(aus.anMa.slice(0, 2).map((z) => emojiWeg(PL.klar(z.e))), 2)}.` : ""}`, licht: [id, "prof.mitarbeiter", "ort.kanal"], fx: () => { sig("prof.mitarbeiter", "ort.kanal"); K.fxKarte(id, { von: "ort.kanal", spaeter: 0.6 }); } });
    if (pr.vertretung) out.push({ titel: "Deine Vertretung", text: `Fällst du aus, schlägt der Zwilling ${pn(pr.vertretung)} als Vertretung vor. Einsetzen muss sie die Leitung.`, licht: [id, `prof.${pr.vertretung}`, "prof.chefin"], fx: () => sig(id, `prof.${pr.vertretung}`), folge: [{ spiel: `ausfall:${p}`, name: "Was passiert, wenn ich ausfalle?" }] });
    return { titel: `Mein Platz: ${pr.name}`, art: "Mein Platz", schritte: out };
  }
  function ausfallGeschichte(p) {
    if (!hat(p) || p === "lohn") return null; const pr = PL.profil(p), id = `prof.${p}`, A2 = pr.funktionen.map((f) => [f, M.ausfall(f)]).filter((x) => x[1] && x[1].betroffen && x[1].betroffen.length), bet = A2.flatMap((x) => x[1].betroffen), sgn = [...new Set(A2.flatMap((x) => x[1].signale || []))], out = [], v = pr.vertretung;
    out.push({ titel: `${pr.name} fällt aus`, text: `Angenommen, bei ${pr.name} ist heute niemand da.${pr.bahnhoefe.length ? ` Das Profil hält ${pr.bahnhoefe.map((n) => `„${A.glied(n).label}“`).join(" und ")}.` : ""}`, licht: [id, ...pr.bahnhoefe.map((n) => `g${n}`)], zustand: { [id]: ["fällt aus", "rot"] }, fx: () => K.fxBlitz(id) });
    out.push({ titel: M.echt ? (bet.length ? `${bet.length} Abläufe halten an` : "Kein Ablauf hält an") : "Welche Abläufe anhalten", text: !M.echt ? "Das rechnet die App." : bet.length ? `Das rechnet das Netz der App: ${liste(bet.map((b) => `„${PL.ablaufName(b.ablauf)}“ bei Schritt ${b.nr}`), 5)}. Dahinter warten ${bet.reduce((s, b) => s + b.dahinter, 0)} weitere Schritte.${sgn.length ? ` ${sgn.length} Signale finden heute niemanden.` : ""}` : "Dieses Profil trägt keinen Schritt eines Ablaufs.", licht: [id, "netz"], zustand: { [id]: [bet.length ? `${bet.length} Dossiers warten` : "kein Dossier wartet", bet.length ? "rot" : "ok"] }, fx: () => { if (bet.length) K.fxZug(null, id); }, folge: bet.slice(0, 3).map((b) => ({ spiel: `abl:${b.ablauf}`, name: PL.ablaufName(b.ablauf) })) });
    if (v && hat(v)) { const idx = out.length;
      out.push({ titel: `Vertretung: ${pn(v)}`, text: `Der Zwilling schlägt ${pn(v)} als Vertretung vor. Das ist ein Vorschlag aus der App: einsetzen muss sie die Leitung.`, licht: [id, `prof.${v}`, "prof.chefin", "org.vorschlag"], ziel: `prof.${v}`, ent: { art: "ja", satz: "Die Leitung entscheidet.", ja: "Vertretung einsetzen", nein: "Nicht einsetzen" }, fx: () => K.fxKarte("prof.chefin") });
      out.push({ titel: "Die Dossiers fahren weiter", nur: idx, text: `Die Schritte von ${pr.name} gehen heute an ${pn(v)}. Die Dossiers fahren weiter.`, licht: [id, `prof.${v}`, "netz"], zustand: { [id]: ["vertreten", "ok"] }, fx: () => K.fxZug(id, `prof.${v}`) });
      out.push({ titel: "Ohne Vertretung", wennNein: idx, text: "Die Dossiers bleiben stehen. Der Zwilling zeigt sie als blockiert: heute ohne Zuständigen.", licht: [id, "netz"], zustand: { [id]: ["blockiert", "rot"] }, fx: () => {} });
    } else out.push({ titel: "Keine Vertretung hinterlegt", gestrichelt: true, text: "Für dieses Profil ist keine Vertretung hinterlegt. Die Dossiers bleiben stehen, bis jemand übernimmt.", licht: [id], fx: () => {} });
    return { titel: `${pr.name} fällt aus`, art: "Was wäre, wenn?", schritte: out };
  }

  // ---------- le tour guidé : comment lire le dessin ----------
  function tourGeschichte() {
    const k = M.ketteJetzt(), eng = k.engpass, e = eng == null ? null : A.glied(eng), n = K.haeuser ? K.haeuser().length : 0;
    return { titel: "So liest du die Stadt", art: "Rundgang", schritte: [
      { titel: "Die Bahn ist der Weg der Stunde", text: "Jede beauftragte Stunde fährt diese Bahn entlang, in einem großen V um die Insel: durch 7 Bahnhöfe, vom Auftrag bis zur Bilanz. Ein goldenes Licht ist eine Stunde. Wo Lichter warten, hakt es.", licht: ["g1", "g2", "g3", "g4", "g5", "g6", "g7"], fx: () => {} },
      !e ? { titel: "Wo es hakt: nicht gelesen", text: "Der Engpass ist in der App nicht gelesen. Graue Bahnhöfe sind noch nicht gemessen: sie zeigen keine falsche 0.", licht: ["g1", "g2", "g3", "g4", "g5", "g6", "g7"], fx: () => {} } : { titel: `Hier hakt es: ${e.label}`, text: `Der rote Bahnhof pulsiert: vor „${e.label}“ warten gerade die meisten Stunden. Graue Bahnhöfe sind noch nicht gemessen: sie zeigen keine falsche 0.`, licht: [`g${eng}`, `prof.${e.profil}`], ziel: `g${eng}`, fx: () => sig(`g${eng}`, "org.sinne") },
      { titel: "Auf der Insel: der Mitarbeiter", text: "Er macht die Stunde: er bestätigt seine Schicht und arbeitet auf der Baustelle. Über die Kommunikation spricht er mit dem Büro und mit dem Zwilling: Glocke, Chat, Josan, Entscheidungen.", licht: ["prof.mitarbeiter", "prof.sakra", "prof.teamleiter", "ort.kanal", "bs.A", "bs.B", "bs.C"], fx: () => sig("prof.mitarbeiter", "ort.kanal") },
      { titel: "Die 8 Brücken sind die 8 Bedingungen", text: "Damit der Mitarbeiter arbeiten kann, müssen 8 Dinge stimmen: Papiere, Einweisung, Fahrzeug, Fahrt, Unterkunft, Material, Kraftstoff, System. Jede ist eine Brücke zur Insel. Grüne Lampe: in Ordnung. Gelbe Lampe und Schranke zu: etwas ist offen.", licht: ["bed.gleis", ...A.bedingungen().map((b) => `bed.${b.key}`), "prof.mitarbeiter"], fx: () => {} },
      { titel: "Am Fluss arbeitet das Büro", text: "Jedes Profil hat ein Gebäude mit seiner Farbe. Es steht neben dem Bahnhof, den es hält, oder vor der Brücke, die es liefert. Die Gleise dazwischen tragen die Dossiers: ein kleiner Zug ist ein Ablauf, der gerade unterwegs ist.", licht: PL.ORTE().filter((o) => o.typ === "profil").map((o) => o.id), fx: () => K.fxZug("org.stimme", "prof.einsatzleiter") },
      { titel: "Oben denkt der Zwilling", text: "Um den Turm liegt ein Ring: das ist der Regelkreis. Sinne messen, die Vorausschau warnt, der Turm vergleicht mit dem Ziel, Vorschläge und Hände handeln, die Stimme spricht mit dir, das Gedächtnis lernt.", licht: ["org.sinne", "org.voraus", "zw.tuerme", "org.vorschlag", "org.sim", "org.haende", "org.stimme", "org.gedaechtnis"], fx: () => { sig("org.sinne", "zw.tuerme"); }, folge: [{ spiel: "kreis", name: "Den Regelkreis Schritt für Schritt" }] },
      { titel: "Jedes Haus ist etwas Echtes", text: `Die ${zahl(n)} kleinen Häuser sind keine Kulisse: jedes ist ein Baustein des Zwillings oder eine Zeile des Katalogs der App. Es steht im Viertel des Gebäudes, zu dem es gehört. Gestrichelt heißt geplant, grau heißt Lohn: bleibt außen.`, licht: ["kat", "netz", "ort.fenster", "ort.zeit", "ort.umsetzung"], fx: () => {} },
      { titel: "Tippe ein Gebäude an", text: "Dann zeigt die Stadt seine Verbindungen: wer welchen Bahnhof hält, wohin die Dossiers gehen, was der Mitarbeiter meldet. Daneben öffnet sich seine Karte mit vier Fragen: Was ist das? Was passiert hier? Einstellen. Was wäre, wenn?", licht: ["g3", "prof.einsatzleiter", "zw.tuerme"], fx: () => {} },
      { titel: "Einstellen: erst Probe, dann Ja", text: "Alles, was der Zwilling einstellen kann, stellst du am Ort in der Stadt ein. Du siehst zuerst die Wirkung als Probe: nichts wird gespeichert. Erst „Ja, so einstellen“ übernimmt. Lohn bleibt immer außen.", licht: ["zw.tuerme", "g3", "org.haende", "prof.lohn"], fx: () => K.fxHand("zw.tuerme", { gestrichelt: true }), folge: [{ geh: "g3", reiter: "stellen", name: "Ausprobieren: Ziel von „Bestätigt“" }] },
    ] };
  }

  // ---------- quelle histoire pour quelle clé ----------
  function bauen(kennung) {
    const i = String(kennung).indexOf(":"), art = i < 0 ? kennung : kennung.slice(0, i), id = i < 0 ? "" : kennung.slice(i + 1);
    try {
      if (art === "abl") return ablaufGeschichte(id); if (art === "kette") return ketteGeschichte(id); if (art === "ev") return stoerungGeschichte(id); if (art === "sig") return signalGeschichte(id);
      if (art === "dr") return drahtGeschichte(id); if (art === "sz") return szenGeschichte(id); if (art === "warum" || art === "verlauf" || art === "undwenn") return /machbar/i.test(id) ? null : gesteGeschichte(art, id);   // la faisabilité ne se joue jamais
      if (art === "kreis") return kreisGeschichte(); if (art === "stunde") return stundeGeschichte(); if (art === "profil") return profilGeschichte(id); if (art === "ausfall") return ausfallGeschichte(id); if (art === "tour") return tourGeschichte();
    } catch (e) { console.error(e); }
    return null;
  }

  // ---------- le lecteur ----------
  let wurzel = null, LAUF = null, timer = null, auto = false;
  const sichtbar = (i) => { const s = LAUF.schritte[i]; if (s.nur != null && LAUF.ja[s.nur] === false) return false; if (s.wennNein != null && LAUF.ja[s.wennNein] !== false) return false; return true; };
  const naechster = (i, r) => { let j = i + r; while (j >= 0 && j < LAUF.schritte.length && !sichtbar(j)) j += r; return j >= 0 && j < LAUF.schritte.length ? j : -1; };
  const sichtbare = () => LAUF.schritte.map((_, n) => n).filter(sichtbar);
  function zustaende() {
    const zs = {}, S = LAUF.schritte, i = LAUF.i, st = S[i];
    for (let n = S.length - 1; n > i; n -= 1) if (S[n].ziel && sichtbar(n)) zs[S[n].ziel] = ["kommt", "kommt"];
    for (let n = 0; n < i; n += 1) if (S[n].ziel && sichtbar(n)) zs[S[n].ziel] = S[n].ent && LAUF.ja[n] === false ? ["offen", "rot"] : ["erledigt", "ok"];
    Object.assign(zs, st.zustand || {});
    if (st.ziel) zs[st.ziel] = st.ent ? (LAUF.ja[i] === true ? ["ausgeführt", "ok"] : LAUF.ja[i] === false ? ["offen", "rot"] : st.ent.art === "allein" ? ["macht der Zwilling selbst", "gold"] : ["wartet auf dich", "gold"]) : st.grau ? ["Lohn · außen", "kommt"] : ["jetzt", "jetzt"];
    return zs;
  }
  function planen() {
    clearTimeout(timer); timer = null; if (!auto || !LAUF) return; const st = LAUF.schritte[LAUF.i], wartet = !!st.ent && LAUF.ja[LAUF.i] == null;
    if (wartet && st.ent.art !== "allein") return;
    const fertig = () => { if (LAUF && LAUF.dauer) { PL.ruf("spielfertig", LAUF); return; } auto = false; malen(); };
    if (naechster(LAUF.i, 1) < 0 && !wartet) { if (LAUF.dauer) timer = setTimeout(fertig, 3200); else fertig(); return; }
    timer = setTimeout(() => { if (!LAUF) return; if (wartet) LAUF.ja[LAUF.i] = true; const j = naechster(LAUF.i, 1); if (j < 0) { zeigen(LAUF.i, true); } else zeigen(j); }, Math.max(4200, Math.min(11000, 2600 + st.text.length * 42)) * (LAUF.tempo || 1));
  }
  function zeigen(i, ohneFx) {
    LAUF.i = i; const st = LAUF.schritte[i], licht = [...new Set(da(st.licht).map((x) => K.ortVon(x)).filter(Boolean))];
    malen(); PL.ruf("schritt", LAUF, i);
    K.fxLeeren(); K.fokus(licht.length ? licht : null); K.zustand(zustaende()); if (licht.length) K.zeigen(licht, { nurWennNoetig: true, kMax: 1.1, rand: 120 });
    if (!ohneFx && st.fx) { try { st.fx(); } catch (e) { console.error(e); } }
    planen();
  }
  function malen() {
    if (!wurzel) return; if (!LAUF) { wurzel.hidden = true; wurzel.innerHTML = ""; return; }
    const S = LAUF.schritte, i = LAUF.i, st0 = S[i], st = PL.app && PL.app.an() ? PL.app.stOhneZahl(st0) : st0, sb = sichtbare(), nr = sb.indexOf(i) + 1, letzter = naechster(i, 1) < 0, ja = LAUF.ja[i];
    let ent = "";
    if (st.ent) ent = ja == null ? `<div class="pl-sp-ent"><p>${K.bild(st.ent.art === "allein" ? "hand" : "person", 17)} ${esc(st.ent.satz)}</p><div><button class="pl-kn haupt" data-sp="ja">${esc(st.ent.ja)}</button><button class="pl-kn" data-sp="nein">${esc(st.ent.nein)}</button></div></div>`
      : `<p class="pl-sp-erg ${ja ? "gut" : "hakt"}">${ja ? (st.ent.art === "allein" ? "Der Zwilling hat es selbst gemacht." : st.ent.art === "ja" ? "Dein Ja: der Zwilling führt es aus." : "Du hast es selbst gemacht.") : st.ent.art === "allein" ? "Du hast widersprochen: es geschieht nicht." : "Es bleibt offen."} <button class="pl-kn leise klein" data-sp="neu">ändern</button></p>`;
    const alle = da(st.alle || []).filter((x) => !PL.ORT.has(x)).slice(0, 8), folge = st.folge || [];
    wurzel.hidden = false;
    wurzel.innerHTML = `<div class="pl-sp-k"><span class="pl-fam">${esc(LAUF.dauer ? "Zusehen · der Zwilling arbeitet" : LAUF.art)}</span><b>${esc(PL.kurz(PL.app && PL.app.an() ? PL.app.ohneZahl(LAUF.titel) : LAUF.titel, 64))}</b><span class="pl-sp-nr">Schritt ${nr} von ${sb.length}</span><button class="pl-zu" data-sp="zu" aria-label="Schließen">×</button></div>
<div class="pl-sp-leiste" aria-hidden="true">${sb.map((n) => `<i class="${n < i ? "war" : n === i ? "ist" : ""}"></i>`).join("")}</div>
<div class="pl-sp-i"><h3 class="${st.gestrichelt ? "leer" : st.grau ? "grau" : ""}">${esc(st.titel)}</h3><p>${esc(st.text)}</p>${st.gestrichelt ? `<p class="pl-hinweis">Gestrichelt: im Konzept vorgesehen, noch nicht gebaut.</p>` : ""}${ent}
${alle.length ? `<div class="pl-sp-chips">${alle.map((x) => `<button class="pl-chip" data-geh="${esc(x)}">${esc(PL.kurz(nm(x), 34))}</button>`).join("")}</div>` : ""}
${folge.length ? `<div class="pl-sp-chips">${folge.map((f) => `<button class="pl-chip weiter" ${f.spiel ? `data-spiel="${esc(f.spiel)}"` : `data-geh="${esc(f.geh)}" data-reiter="${esc(f.reiter || "")}"`}>${esc(PL.kurz(f.name, 44))} →</button>`).join("")}</div>` : ""}</div>
<div class="pl-sp-f"><button class="pl-kn" data-sp="zurueck" ${naechster(i, -1) < 0 ? "disabled" : ""}>Zurück</button><button class="pl-kn leise" data-sp="auto" aria-pressed="${auto}">${auto ? "Anhalten" : "Von allein abspielen"}</button><button class="pl-kn haupt" data-sp="${letzter ? "zu" : "weiter"}">${letzter ? "Fertig" : "Weiter"}</button></div>`;
    if (PL.sauber) PL.sauber(wurzel);   // dans l'app : les mots de la ville, avant toute lecture
  }
  function start(kennung, von, o) {
    const g = bauen(kennung); if (!g || !g.schritte || !g.schritte.length) { PL.ruf("sagen", "Dafür gibt es hier nichts abzuspielen.", "nein"); return false; }
    clearTimeout(timer); LAUF = { kennung, titel: g.titel, art: g.art, schritte: g.schritte, i: 0, ja: {}, von: von || null, dauer: !!(o && o.dauer), tempo: (o && o.tempo) || 1 }; auto = !!(o && o.auto);
    PL.ruf("spielstart", LAUF); zeigen(0); return true;
  }
  function ende() { if (!LAUF) return; const von = LAUF.von; clearTimeout(timer); timer = null; LAUF = null; auto = false; K.fxLeeren(); K.fokus(null); K.zustand({}); malen(); PL.ruf("spielende", von); }
  function klick(e) {
    const t = e.target.closest("[data-sp],[data-geh],[data-spiel]"); if (!t || !LAUF) return; const d = t.dataset;
    if (d.spiel) { const von = LAUF.von; start(d.spiel, von); return; }
    if (d.geh) { const id = d.geh, r = d.reiter; ende(); PL.ruf("geh", id, r || undefined); return; }
    if (d.sp === "zu") return ende();
    if (d.sp === "weiter") { const j = naechster(LAUF.i, 1); if (j >= 0) zeigen(j); return; }
    if (d.sp === "zurueck") { const j = naechster(LAUF.i, -1); if (j >= 0) zeigen(j); return; }
    if (d.sp === "auto") { auto = !auto; malen(); planen(); return; }
    if (d.sp === "ja" || d.sp === "nein") { LAUF.ja[LAUF.i] = d.sp === "ja"; K.zustand(zustaende()); malen(); if (auto) planen(); return; }
    if (d.sp === "neu") { delete LAUF.ja[LAUF.i]; K.zustand(zustaende()); malen(); }
  }
  function taste(e) { if (!LAUF) return false; if (e.key === "Escape") { ende(); return true; } if (e.key === "ArrowRight" || e.key === "PageDown") { const j = naechster(LAUF.i, 1); if (j >= 0) zeigen(j); return true; } if (e.key === "ArrowLeft" || e.key === "PageUp") { const j = naechster(LAUF.i, -1); if (j >= 0) zeigen(j); return true; } return false; }
  function spielBauen(el) { wurzel = el; wurzel.hidden = true; wurzel.addEventListener("click", klick); }

  // ---------- les dossiers en route (exemples du monde d'exercice, inventés) : des trains posés devant leur bâtiment ----------
  // le texte d'un pas, sans son en-tête « Funktion (n WT): »
  const schrittWort = (roh) => { const mm = /^(.*?)\s*\((\d+) WT\):\s*(.*)$/.exec(roh || ""); return PL.kurz(mm ? mm[3] || mm[1] : roh || "", 96); };
  function dossiers() {
    return PL.ids().filter((id) => /^dossier\./.test(id)).map((id) => { const aid = id.slice(8), a = ablauf(aid), r = PL.roh(id); if (!a || !r) return null; const m = /Schritt (\d+)/.exec(r.satz || ""), nr = m ? +m[1] : 1, w = PL.ablaufWeg(a), s = w[nr - 1], t = PL.ablaufTexte(aid), nx = w[nr] || null;
      const ps = s && !s.lohn ? s.ps || (s.p ? [s.p] : []) : [], st = w[0] && w[0].p && w[0].p !== "lohn" ? w[0].p : null;
      return { id, ablauf: aid, name: PL.ablaufName(aid), nr, von: w.length, ort: s && s.ort ? s.ort : "netz", p: ps[0] || null, ps, start: st, startName: st ? pn(st) : "", profil: ps.length ? ps.map(pn).join(" + ") : PL.funktionName(a.schritte[nr - 1].f), zustand: r.zustand || "ok", text: PL.klar(r.zustandText || "läuft"),
        schritt: schrittWort(s && s.titel ? s.titel : t[nr - 1]), frist: s ? s.frist : null, weiter: nx ? { p: nx.lohn ? "lohn" : nx.p || null, ps: nx.lohn ? ["lohn"] : nx.ps || (nx.p ? [nx.p] : []), nr: nr + 1, schritt: nx.lohn ? "" : schrittWort(nx.titel || t[nr]), frist: nx.frist } : null }; }).filter(Boolean);
  }
  // ---------- ce qui attend un profil : « Du bist dran » ----------
  //  dran   = les dossiers arrêtés à SON pas (le train est devant son bâtiment) ;
  //  bald   = les dossiers dont le pas SUIVANT est le sien (le train est encore chez un autre) ;
  //  karten = la proposition du Regler qui lui est adressée (une carte = une décision).
  //  Rien n'est compté ici : ce sont les dossiers du monde (dans l'app : la lecture « Läuft gerade » du Netz) et la boucle de réglage de l'app.
  function anstehend(p) {
    const D = dossiers(), karten = []; let sl = null; try { sl = M.schleife(); } catch (e) { sl = null; }
    if (sl && sl.stand === "vorschlag" && sl.hebel && sl.hebel.profil === p) karten.push({ glied: sl.glied, text: sl.hebel.text });
    const rang = (d) => (d.zustand === "eng" ? 0 : d.zustand === "zb" ? 1 : 2), ord = (l) => l.slice().sort((a, b) => rang(a) - rang(b));
    return { dran: ord(D.filter((d) => d.ps.includes(p))), bald: ord(D.filter((d) => !d.ps.includes(p) && d.weiter && d.weiter.ps.includes(p))), karten };
  }
  // tous les profils à la fois (la vue de la Leitung) : qui a quoi devant sa porte
  function werIstDran() {
    const je = new Map(); dossiers().forEach((d) => (d.ps.length ? d.ps : ["?"]).forEach((k) => { if (!je.has(k)) je.set(k, []); je.get(k).push(d); }));
    return [...je.entries()].map(([p, l]) => ({ p: p === "?" ? null : p, name: p === "?" ? l[0].profil : pn(p), liste: l, eng: l.filter((d) => d.zustand === "eng").length })).sort((a, b) => b.eng - a.eng || b.liste.length - a.liste.length);
  }

  // ---------- ce qu'un élément ajoute à sa fiche : jouer, et qui démarre quoi ----------
  const spielKnopf = (k, t) => `<button class="pl-kn haupt breit" data-spiel="${esc(k)}">▶ ${esc(t)}</button>`;
  const drahtZeile = (d, text) => `<button class="pl-z" data-spiel="dr:${esc(d.id)}"><span>${esc(text)}</span><em>${esc(d.wirkung === "startet" ? "startet" : d.wirkung === "meldet" ? `meldet Schritt ${d.nr}` : "beendet")}</em></button>`;
  function zusatz(id) {
    let m; const B = PL.blatt;
    if ((m = /^(?:abl|dossier)\.(.+)$/.exec(id))) { const aid = m[1], a = ablauf(aid); if (!a) return ""; if (lohnAblauf(a)) return `<p class="pl-schutz">${K.bild("schloss", 16)} Ein Ablauf der Lohnbuchhaltung: sichtbar, aber nie gespielt.</p>`;
      const aus = ausloeser(), rein = aus.filter((d) => d.nach === aid && !(d.schutz || []).includes("paie")), raus = aus.filter((d) => (d.quelle === "ende" && d.typ === aid) || (d.quelle === "schritt" && d.typ.startsWith(`${aid}#`))).filter((d) => ablauf(d.nach) && !(d.schutz || []).includes("paie")), texte = PL.ablaufTexte(aid);
      return `${spielKnopf(`abl:${aid}`, "Ablauf abspielen")}<ol class="pl-schritte">${PL.ablaufWeg(a).map((s, n) => { const roh = texte[n] || "", mm = /^(.*?)\s*\((\d+) WT\):\s*(.*)$/.exec(roh); return `<li class="${s.lohn ? "lohn" : ""}"><b>${esc(s.lohn ? "Lohnbuchhaltung" : s.p ? pn(s.p) : (a.schritte[n] || {}).system ? "Die App selbst" : (a.schritte[n] || {}).jedes ? "Jeder für sich" : PL.funktionName(s.f))}</b><span>${esc(s.lohn ? "Lohn · nur sichtbar" : mm ? mm[3] : roh)}</span><em>${s.frist == null ? "" : `${s.frist} ${s.frist === 1 ? "Werktag" : "Werktage"}`}</em></li>`; }).join("")}</ol>
${B.fach("zr", "Was diesen Ablauf startet, weiterbringt, beendet", rein.length, rein.length ? `<div class="pl-liste">${rein.map((d) => drahtZeile(d, faktName(d))).join("")}</div>` : `<p class="pl-hinweis">Kein Auslöser verdrahtet: dieser Ablauf wird von Hand gestartet.</p>`, true)}
${B.fach("za", "Was danach von allein starten kann", raus.length, raus.length ? `<div class="pl-liste">${raus.map((d) => `<button class="pl-z" data-spiel="abl:${esc(d.nach)}"><span>${esc(PL.ablaufName(d.nach))}</span><em>${esc(d.quelle === "ende" ? "nach dem Ende" : `nach Schritt ${d.typ.split("#")[1]}`)}${d.wenn ? ` · ${esc(PL.kurz(wennKlar(d.wenn), 26))}` : ""}</em></button>`).join("")}</div>` : `<p class="pl-hinweis">Danach startet nichts von allein.</p>`, true)}`; }
    if ((m = /^kette\.([a-z_]+)$/.exec(id)) && A.ketten().some((x) => x.code === m[1])) return spielKnopf(`kette:${m[1]}`, "Handlungskette abspielen");
    if ((m = /^kette\.([a-z_]+)\.\d+$/.exec(id)) && A.ketten().some((x) => x.code === m[1])) return spielKnopf(`kette:${m[1]}`, "Die ganze Kette abspielen");
    if ((m = /^sig\.(.+)$/.exec(id)) && (A.signale().some((s) => s.typ === m[1]))) return spielKnopf(`sig:${m[1]}`, "Signal abspielen");
    if ((m = /^(?:ev|stoer)\.(.+)$/.exec(id)) && A.stadt().konzept.ereignisse.some((e) => e.id === m[1])) return spielKnopf(`ev:${m[1]}`, "Störung abspielen");
    if ((m = /^start\.(\d+)$/.exec(id))) { const r = PL.roh(id), mm = r && /Draht ([A-Z]\d+)/.exec(r.satz || ""), d = mm && ausloeser().find((x) => x.id === mm[1]); if (d && !(d.schutz || []).includes("paie")) return spielKnopf(`dr:${d.id}`, "Abspielen: was der Zwilling daraus macht"); }
    if ((m = /^weiche\.(.+)$/.exec(id))) { const l = ausloeser().filter((d) => { const a = ablauf(d.nach); return a && a.schritte.some((s) => s.f === m[1]) && !(d.schutz || []).includes("paie"); }); return l.length ? B.fach("zw", "Auslöser, die hier ankommen", l.length, `<div class="pl-liste">${l.slice(0, 60).map((d) => drahtZeile(d, `${faktName(d)} → ${PL.ablaufName(d.nach)}`)).join("")}</div>`, true) : ""; }
    if (/^auto\.|^ap\.|^hand\./.test(id)) return `<button class="pl-kn breit" data-geh="org.haende" data-reiter="stellen">Selbstständigkeit einstellen</button>`;
    if (/^rk\./.test(id)) return spielKnopf("kreis", "Den Regelkreis abspielen");
    if ((m = /^ver\.([a-z_]+)\./.exec(id)) && hat(m[1]) && m[1] !== "lohn") return spielKnopf(`ausfall:${m[1]}`, `Abspielen: ${pn(m[1])} fällt aus`);
    return "";
  }

  // ---------- ce qu'un cran de Selbstständigkeit change : demandé au vrai moteur, avant → après ----------
  function stufeWirkung(s, n) {
    const probe = { [s.k]: n }, D = M.DOMAENEN.map((d) => [M.domStand(d), M.domStand(d, probe)]), z = D.filter(([a, b]) => a.art !== b.art || a.stufe !== b.stufe);
    if (!M.echt) return `<p class="pl-hinweis">Was sich ändert, entscheidet die App.</p>`;
    return `<table class="pl-wirk"><thead><tr><th>Bereich</th><th>heute</th><th>dann</th></tr></thead><tbody>${z.map(([a, b]) => `<tr><th>${esc(a.name)}</th><td>Stufe ${a.stufe} · ${esc(ART_SATZ[a.art] || "")}</td><td><b>Stufe ${b.stufe} · ${esc(ART_SATZ[b.art] || "")}</b></td></tr>`).join("") || `<tr><td colspan="3">In keinem Bereich ändert sich, was der Zwilling tut.</td></tr>`}</tbody></table><p class="pl-hinweis">Lohn bleibt immer Stufe 1. Geld: der Autopilot ist aus. Wie viele Aktionen dann von allein laufen dürfen, zählt die App nach deinem Ja.</p>`;
  }

  // ---------- « Was läuft? » : le Zwilling au travail, selon le cran réglé ----------
  function laeuft(F) {
    const B = PL.blatt, T = [], sG = M.eins("selbst.global"), pr = B.probe(), probt = pr && pr.k === "selbst.global", g = probt ? +String(pr.v)[0] || +pr.v : M.selbstGlobal(), reg = A.goldwert ? A.goldwert("Z-REG-01") : null, D = dossiers(), aus = ausloeser();
    const darf = M.darfStellen();   // seuls la Geschäftsführung et l'Administrator règlent ; les autres profils voient le cran
    T.push(`<p class="pl-satz">Der Zwilling erkennt, was passiert, wählt von allein den Ablauf und handelt so weit, ${darf ? "wie du es erlaubst" : "wie die Leitung es erlaubt"}.</p>`);
    T.push(`<h4 class="pl-h4">Wie selbstständig arbeitet ${darf ? "dein" : "der"} Zwilling?</h4><div class="pl-leiter${darf ? "" : " lesen"}" role="radiogroup" aria-label="Selbstständigkeit">${M.STUFEN.map((st) => `<button role="radio" aria-checked="${st.n === g}" class="${st.n === g ? (probt ? "an probe" : "an") : ""}" ${darf ? `data-wahl="selbst.global" data-w="${st.n}"` : `disabled aria-disabled="true"`}><b>${st.n}</b><span><strong>${esc(st.satz)}</strong><em>${esc(M.DU[st.n])}</em></span></button>`).join("")}</div>${darf ? "" : `<p class="pl-nurlesen">${K.bild("schloss", 15)}<span>${esc(M.NUR_LEITUNG)} Du siehst hier die Stufe, die gilt.</span></p>`}`);
    if (probt && sG) T.push(B.probeBlock(sG));
    else if (reg) T.push(`<p class="pl-satz klein">${esc(reg.anzeige || reg.ziel)}</p><p class="pl-hinweis">Stand der App${sG && M.hat(sG) ? ". Nach deiner Änderung zählt die App neu." : "."}</p>`);
    const gr = ["selbst.lohn", "autonomie.garde_fous", "autonomie.grenze.geld", "autonomie.lexoffice_nie", "autonomie.verlauf.stufe3", "autonomie.verlauf.stufe4", "autonomie.grenze.stufe5"].map((k) => M.eins(k)).filter(Boolean);
    T.push(F("lg", "Grenzen, die immer gelten", gr.length, gr.map((s) => `<div class="pl-grenze">${K.bild("schloss", 15)}<div><b>${esc(PL.klar(s.n))}</b><span>${esc(PL.klar(s.reg[0] || ""))}</span></div></div>`).join("")));
    // par Bereich : ce que le Zwilling a le droit de faire, dit par le vrai moteur
    const zeilen = M.DOMAENEN.map((d) => { const st = M.domStand(d), s = M.eins(`selbst.bereich.${st.bereich}`), ap = M.eins(`autopilot.domaene.${d}`), kz = ap ? M.wert(ap) : null;
      return `<div class="pl-ber${st.art === "allein" ? " allein" : ""}"><button class="pl-ber-k" data-fach="lb:${d}" aria-expanded="${F.offen(`lb:${d}`)}"><b>${esc(st.name)}</b><span class="pl-pille ${st.art === "allein" ? "gold" : st.art === "ja" ? "wartet" : "grau"}">Stufe ${st.stufe}${st.eigen ? "" : " · wie überall"}</span><em>${esc(ART_SATZ[st.art] || "wird in der App entschieden")}</em></button>${F.offen(`lb:${d}`) ? `<div class="pl-ber-i">${s ? B.regler(s) : ""}${ap ? B.regler(ap) : ""}<p class="pl-hinweis">Autopilot in der Produktion: ${kz == null ? "nicht gelesen" : kz ? "an" : "aus"} · Stand ${esc(PL.schluesselStand || "")}</p></div>` : ""}</div>`; });
    const ohne = ["projekte", "zentral"].map((b) => { const s = M.eins(`selbst.bereich.${b}`); return s ? `<div class="pl-ber"><button class="pl-ber-k" data-fach="lb:${b}" aria-expanded="${F.offen(`lb:${b}`)}"><b>${esc(M.BEREICHE[b] || b)}</b><span class="pl-pille grau">Stufe ${M.selbstStufe(b)}${M.wert(s) == null || /wie/i.test(String(M.wert(s))) ? " · wie überall" : ""}</span><em>${b === "projekte" ? "Projekte laufen nicht automatisch" : ""}</em></button>${F.offen(`lb:${b}`) ? `<div class="pl-ber-i">${B.regler(s)}</div>` : ""}</div>` : ""; });
    T.push(F("lb", "Für einen Bereich anders", `${M.DOMAENEN.length + 3}`, `${zeilen.join("")}${ohne.join("")}<div class="pl-ber lohn"><div class="pl-ber-k"><b>Lohn</b><span class="pl-pille grau">immer Stufe 1</span><em>${K.bild("schloss", 14)} bleibt bei dir</em></div></div>`, true));
    // les dossiers en route
    T.push(F("ld", "Gerade unterwegs", `${D.length} Dossiers`, `<p class="pl-hinweis">Beispiele der Übungswelt (erfunden). Jeder Zug im Bild ist eines dieser Dossiers.</p><div class="pl-liste">${D.map((d) => `<button class="pl-z${d.zustand === "eng" ? " dringend" : ""}" data-geh="${esc(d.id)}"><span>${esc(d.name)}</span><em>Schritt ${d.nr} · ${esc(d.profil)} · ${esc(PL.kurz(d.text, 30))}</em></button>`).join("")}</div>`, true));
    // déclencher : le Zwilling reconnaît et choisit l'Ablauf
    const st = aus.filter((d) => d.wirkung === "startet" && !(d.schutz || []).includes("paie")), G = [["ma", "Der Mitarbeiter meldet", st.filter((d) => d.quelle === "glocke" && VOM_MA.test(d.typ))], ["app", "Eine Meldung aus der App", st.filter((d) => d.quelle === "glocke" && !VOM_MA.test(d.typ))], ["regel", "Eine Regel schlägt an", st.filter((d) => d.quelle === "regel")], ["ereignis", "Ein Ereignis in der App", st.filter((d) => d.quelle === "ereignis")], ["kalender", "Ein fester Termin", st.filter((d) => d.quelle === "kalender")], ["kette", "Eine Handlungskette", st.filter((d) => d.quelle === "kette")], ["folge", "Ein Ablauf startet den nächsten", st.filter((d) => d.quelle === "ende" || d.quelle === "schritt")]];
    T.push(`<h4 class="pl-h4">Etwas passiert: probier es aus</h4><p class="pl-satz klein">Wähle, was passiert. Der Zwilling erkennt es und wählt den Ablauf von allein. Probe: nichts wird gespeichert.</p>`);
    G.forEach(([k, t, l], n) => { if (l.length) T.push(F(`lt:${k}`, t, l.length, `<div class="pl-liste">${l.map((d) => `<button class="pl-z" data-spiel="dr:${esc(d.id)}"><span>${esc(PL.kurz(faktName(d), 58))}</span><em>→ ${esc(PL.kurz(PL.ablaufName(d.nach), 30))}</em></button>`).join("")}</div>`, n === 0)); });
    const z = { startet: aus.filter((d) => d.wirkung === "startet").length, meldet: aus.filter((d) => d.wirkung === "meldet").length, beendet: aus.filter((d) => d.wirkung === "beendet").length };
    T.push(`<h4 class="pl-h4">Das ganze Netz</h4><p class="pl-satz klein">${A.ablaeufe().length} Abläufe sind miteinander verbunden: ${z.startet} Auslöser starten einen Ablauf, ${z.meldet} haken einen Schritt von allein ab, ${z.beendet} beenden einen Ablauf.</p><button class="pl-kn breit" data-geh="netz" data-reiter="passiert">Alle Abläufe ansehen</button>`);
    return T.join("");
  }

  PL.spiel = { bauen: spielBauen, start, ende, taste, laeuft, zusatz, stufeWirkung, dossiers, anstehend, werIstDran, faktName, faktOrt, ausloeser, aktiv: () => !!LAUF, lauf: () => LAUF, auto: () => auto, geschichte: bauen, startArt, drahtVon, ART_SATZ };
})();
