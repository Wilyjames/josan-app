// ============================================================
//  Planspiel 1215 · BAUSTELLEN 1218 (clé planspiel:baustellen_1218) — toutes les Baustellen réelles, KW par KW.
//  Demande du Chef (18.12.) : « montre-moi toutes les Baustellen dans le Planspiel » ; « les Baustellen varient en fonction
//  du Kalenderwoche … je ne veux pas quelque chose de figé ». Les données : PL.appBaustellen() (lesen/baustellen.js, lu par l'hôte).
//   · le quartier (p3-karte.js bauMalen) : une maison par Baustelle de la KW choisie — orange = au moins une Schicht geplant,
//     sombre = nommée par le plan d'une autre KW, un projet ou le carnet des Stammdaten, mais aucune Schicht cette KW ;
//     le signe ✓ / ! sur le toit dit l'état des confirmations (icône + mot + couleur : CV:1403, R34) ;
//   · l'étiquette du quartier (bs.B) : « Baustellen · KW nn », combien avec et sans Schicht ;
//   · la question « Baustellen » (barre des questions) : le curseur de KW (les semaines lues par le Leitstand) et la liste
//     COMPLÈTE, chaque ligne ouvre la fiche de la Baustelle ; la source et l'heure de lecture en bas (CV:931, CV:953) ;
//   · la fiche d'une Baustelle : « Was ist das? » (la KW choisie) et « Was passiert hier? » (toutes les KW lues).
//  Jamais un nom de personne, jamais une adresse, jamais un montant. Clé AUS : PL.appBaustellen() === undefined → ce fichier
//  ne pose rien, ne dessine rien (la ville d'hier, à l'octet).
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.karte) return;
  const K = PL.karte, esc = PL.esc;
  const D = () => (PL.appBaustellen ? PL.appBaustellen() : undefined);
  const an = () => D() !== undefined;
  const TAG = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const NG = "nicht gelesen";
  const std = (x) => `${PL.zahl(x)} Std.`;
  const schichten = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;
  const uhr = (iso) => { try { const d = new Date(iso); return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Berlin" }).format(d).replace(",", "") : null; } catch { return null; } };
  const heuteIso = () => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date()); } catch { return ""; } };

  // ---------- la KW choisie (curseur) ----------
  let WOCHE = null;   // le lundi choisi ; null = la semaine de la ville (standard)
  const wochen = () => { const d = D(); return d && Array.isArray(d.wochen) ? d.wochen : []; };
  // ZEIT 1218 (planspiel:zeit_1218) : avec le Zeitregler de la ville (host/zeitHost.jsx), UNE seule semaine pour toute la ville —
  // celle du curseur (PL_APP.zeit) ; une semaine que le Leitstand n'a pas lue est dite « nicht gelesen », jamais remplacée par une
  // autre. Sans Zeitregler (clé AUS) : le curseur de KW d'ici, comme avant.
  const ZT = () => { const a = window.PL_APP; return a && a.zeit && typeof a.zeitMontag === "function" ? a : null; };
  const kurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
  const plus7 = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  function woche() {
    const W = wochen(), z = ZT() && ZT().zeit;
    if (z && /^\d{4}-\d{2}-\d{2}$/.test(String(z.montag || ""))) return W.find((x) => x.montag === z.montag) || { montag: z.montag, kw: z.kw || null, von: kurz(z.montag), bis: kurz(plus7(z.montag, 6)), gelesen: false, mit: [], ohne: [], ohneName: null };
    if (!W.length) return null; const d = D();
    const w = W.find((x) => x.montag === WOCHE) || W.find((x) => x.montag === (d && d.standard));
    if (w) return w;
    const h = heuteIso(), vor = W.filter((x) => x.montag <= h);   // sans semaine de la ville : la dernière semaine lue qui a commencé
    return vor.length ? vor[vor.length - 1] : W[0];
  }
  const istDieseWoche = (w) => { const h = heuteIso(); if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(h)) return false; const e = new Date(`${w.montag}T12:00:00Z`); e.setUTCDate(e.getUTCDate() + 6); return w.montag <= h && h <= e.toISOString().slice(0, 10); };
  const kwZeile = (w) => (w ? `${w.kw || "KW ?"} · ${w.von}–${w.bis}${istDieseWoche(w) ? " · diese Woche" : ""}` : "");

  // ---------- les phrases (une seule source pour la carte, la liste et la fiche) ----------
  const tageText = (t) => (Array.isArray(t) && t.length ? t.map((n) => TAG[n] || "").filter(Boolean).join(" ") : "");
  const satzMit = (b, w) => `Baustelle ${b.name} · ${w.kw || ""} · ${schichten(b.schichten)} · ${std(b.stunden)} geplant · ${b.zustand.wort} · ${b.projekt.text}`;
  const satzOhne = (o, w) => `Baustelle ${o.name} · ${w.kw || ""} · keine Schicht${o.zuletzt ? ` · zuletzt ${o.zuletzt}` : ""}${o.naechste ? ` · wieder ${o.naechste}` : ""} · ${o.projekt.text}`;
  const ohneNameEintrag = (w) => (w && w.ohneName ? { id: "bau.ohne-name", name: "Ohne Baustellenname", schichten: w.ohneName.schichten, stunden: w.ohneName.stunden, bestaetigt: w.ohneName.bestaetigt, offen: w.ohneName.offen, tage: [], projekt: { art: "unbekannt", namen: [], text: "Schichten ohne Baustelle im Wochenplan" }, zustand: w.ohneName.offen.schichten > 0 ? { art: "offen", zeichen: "!", wort: `${schichten(w.ohneName.offen.schichten)} nicht bestätigt` } : { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" }, imAdressbuch: null } : null);
  const mitListe = (w) => { if (!w || !w.gelesen) return []; const on = ohneNameEintrag(w); return on ? [...w.mit, on] : w.mit; };

  // ---------- la carte : les maisons et l'étiquette du quartier (appelées par p3-karte.js) ----------
  PL.bauHaeuser = () => {
    if (!an()) return [];
    const w = woche(); if (!w || !w.gelesen) return [];
    return [...mitListe(w).map((b) => ({ id: b.id, name: b.name, art: "mit", zustand: b.zustand.art, schichten: b.schichten, label: satzMit(b, w), titel: satzMit(b, w) })),
      ...w.ohne.map((o) => ({ id: o.id, name: o.name, art: "ohne", label: satzOhne(o, w), titel: satzOhne(o, w) }))];
  };
  PL.bauChip = () => {
    if (!an()) return null;
    const d = D(), w = woche();
    if (!d || d.stand !== "ok" || !w) return { name: "Baustellen", zeilen: [["Wochenplan nicht gelesen", "z-leer"]] };
    if (!w.gelesen) return { name: `Baustellen · ${w.kw || "KW"}`, zeilen: [["Wochenplan dieser KW nicht gelesen", "z-leer"]] };
    const m = mitListe(w).length;
    return { name: `Baustellen · ${w.kw || "KW"}`, zeilen: [[`${m} mit ${m === 1 ? "Schicht" : "Schichten"}`, "z-wert"], [`${w.ohne.length} ohne Schicht in dieser KW`, "z-leise"]] };
  };

  // ---------- la liste complète (question « Baustellen », fiche du quartier) ----------
  const leute = (n) => `${n} Mitarbeiter`;   // BAUSTELLEN · NAMEN (singulier et pluriel identiques en allemand)
  const knopf = (id, haupt, unter, st) => `<button type="button" class="pl-z pl-bau-z" data-bau="${esc(id)}"><span class="pl-bau-n"><b>${esc(haupt)}</b>${unter ? `<small>${esc(unter)}</small>` : ""}</span>${st ? `<em class="pl-bau-st ${esc(st.art)}"><i aria-hidden="true">${esc(st.zeichen)}</i>${esc(st.wort)}</em>` : ""}</button>`;
  function kwLeiste(w) {
    const z = ZT() && ZT().zeit;
    if (z && w) {   // ZEIT 1218 : ‹ › déplacent le Zeitregler de la ville (mêmes bornes) ; « Jetzt » ramène au départ du Leitstand
      const vor = z.n > z.min ? plus7(w.montag, -7) : null, nach = z.n < z.max ? plus7(w.montag, 7) : null;
      return `<div class="pl-bau-kw" role="group" aria-label="Kalenderwoche wählen"><button type="button" class="pl-kn klein" data-bauwoche="${vor ? esc(vor) : ""}" ${vor ? "" : "disabled"} aria-label="Vorige Kalenderwoche">‹</button>`
        + `<span class="pl-bau-kw-t" aria-live="polite"><b>${esc(w.kw || "KW ?")}</b><small>${esc(`${w.von}–${w.bis}${z.jetzt ? "" : z.art === "vorschau" ? " · Vorschau" : " · Vergangenheit"}`)}</small></span>`
        + `<button type="button" class="pl-kn klein" data-bauwoche="${nach ? esc(nach) : ""}" ${nach ? "" : "disabled"} aria-label="Nächste Kalenderwoche">›</button>`
        + `${z.jetzt ? "" : `<button type="button" class="pl-kn klein leise" data-bauwoche="jetzt">Jetzt</button>`}</div>`;
    }
    const W = wochen(), i = w ? W.findIndex((x) => x.montag === w.montag) : -1, d = D(), standard = d && d.standard;
    const vor = i > 0 ? W[i - 1] : null, nach = i >= 0 && i < W.length - 1 ? W[i + 1] : null;
    return `<div class="pl-bau-kw" role="group" aria-label="Kalenderwoche wählen"><button type="button" class="pl-kn klein" data-bauwoche="${vor ? esc(vor.montag) : ""}" ${vor ? "" : "disabled"} aria-label="Vorige Kalenderwoche${vor ? `: ${esc(vor.kw || "")}` : ""}">‹</button>`
      + `<span class="pl-bau-kw-t" aria-live="polite"><b>${esc(w ? w.kw || "KW ?" : NG)}</b><small>${esc(w ? `${w.von}–${w.bis}${istDieseWoche(w) ? " · diese Woche" : ""}` : "")}</small></span>`
      + `<button type="button" class="pl-kn klein" data-bauwoche="${nach ? esc(nach.montag) : ""}" ${nach ? "" : "disabled"} aria-label="Nächste Kalenderwoche${nach ? `: ${esc(nach.kw || "")}` : ""}">›</button>`
      + `${w && standard && w.montag !== standard ? `<button type="button" class="pl-kn klein leise" data-bauwoche="${esc(standard)}">Woche der Stadt</button>` : ""}</div>`;
  }
  function quelleText(d) {
    const W = wochen().filter((w) => w.gelesen), q = (d && d.quellen) || {};
    const plan = q.plan && q.plan.gelesen && W.length ? `Wochenplan wie im Leitstand (Schichten „Geplant“, „Bestätigt“), ${W[0].kw || ""}–${W[W.length - 1].kw || ""} gelesen${d.gelesenAm && uhr(d.gelesenAm) ? ` am ${uhr(d.gelesenAm)}` : ""}` : `Wochenplan: ${NG}`;
    const proj = q.projekte && q.projekte.gelesen ? "Projekte: gelesen (Zuordnung wie im Leitstand)" : `Projekte: ${NG} (für dein Profil nicht freigegeben oder nicht erreichbar)`;
    const buch = q.adressbuch && q.adressbuch.gelesen ? `Baustellen-Adressbuch der Stammdaten (nur Namen): ${q.adressbuch.anzahl} ${q.adressbuch.anzahl === 1 ? "Name" : "Namen"}${d.adressbuchAm && uhr(d.adressbuchAm) ? `, gelesen am ${uhr(d.adressbuchAm)}` : ""}` : `Baustellen-Adressbuch der Stammdaten: ${NG}`;
    const namen = wochen().some((w) => w.leute != null) ? "Namen der Mitarbeiter aus dem Wochenplan (für das Büro)" : "Ohne Personennamen";
    return `<p class="pl-quelle pl-bau-q">Quelle: ${esc(plan)} · ${esc(proj)} · ${esc(buch)}. ${esc(namen)}, ohne Adressen, ohne Beträge, ohne Abwesenheitsgründe.</p>`;
  }
  function liste() {
    const d = D();
    if (!d || d.stand !== "ok") return `<div class="pl-echt"><p class="pl-satz">Die Baustellen kommen aus dem Wochenplan: ${NG}.</p>${quelleText(d)}</div>`;
    const w = woche(), T = [kwLeiste(w)];
    if (!w) return `<div class="pl-echt">${T.join("")}<p class="pl-satz">Keine Woche gelesen.</p>${quelleText(d)}</div>`;
    if (!w.gelesen) return `<div class="pl-echt">${T.join("")}<p class="pl-satz">Wochenplan dieser KW: ${NG}.</p>${quelleText(d)}</div>`;
    const M = mitListe(w), offen = M.reduce((s, b) => s + b.offen.schichten, 0), st = M.reduce((s, b) => s + b.stunden, 0);
    T.push(`<p class="pl-satz">${esc(`${M.length} ${M.length === 1 ? "Baustelle" : "Baustellen"} mit Schichten · ${schichten(M.reduce((s, b) => s + b.schichten, 0))} · ${std(st)} geplant${offen ? ` · ${schichten(offen)} nicht bestätigt` : ""}${w.leute != null ? ` · ${leute(w.leute)} eingeplant` : ""}. ${w.ohne.length} weitere ${w.ohne.length === 1 ? "Baustelle" : "Baustellen"} ohne Schicht in dieser KW.`)}</p>`);
    { const mk = machbarkeitKurz(w); if (mk) T.push(mk); }   // MACHBARKEIT 21.12 (clé AN seulement)
    T.push(`<h4 class="pl-h4">Mit Schichten · ${M.length}</h4>`);
    T.push(M.length ? `<div class="pl-liste">${M.map((b) => knopf(b.id, b.name, `${schichten(b.schichten)} · ${std(b.stunden)}${tageText(b.tage) ? ` · ${tageText(b.tage)}` : ""}${Array.isArray(b.leute) ? ` · ${leute(b.leute.length)}` : ""} · ${b.projekt.text}`, b.zustand)).join("")}</div>` : `<p class="pl-hinweis">In dieser KW ist keine Schicht geplant.</p>`);
    T.push(`<h4 class="pl-h4">Ohne Schicht in dieser KW · ${w.ohne.length}</h4>`);
    T.push(w.ohne.length ? `<div class="pl-liste">${w.ohne.map((o) => knopf(o.id, o.name, [o.zuletzt ? `zuletzt ${o.zuletzt}` : "", o.naechste ? `wieder ${o.naechste}` : "", o.projekt.text, o.quellen.includes("adressbuch") ? "im Adressbuch" : ""].filter(Boolean).join(" · "), { art: "ruhig", zeichen: "–", wort: "keine Schicht" })).join("")}</div>` : `<p class="pl-hinweis">Keine weitere Baustelle bekannt.</p>`);
    T.push(quelleText(d));
    return `<div class="pl-echt pl-bau">${T.join("")}</div>`;
  }

  // ---------- la fiche d'une Baustelle ----------
  const finde = (id) => { const w = woche(); if (!w) return null; const b = mitListe(w).find((x) => x.id === id); if (b) return { w, b, mit: true }; const o = (w.ohne || []).find((x) => x.id === id); return o ? { w, b: o, mit: false } : null; };
  const nameVon = (id) => { for (const w of wochen()) { const x = mitListe(w).find((y) => y.id === id) || (w.ohne || []).find((y) => y.id === id); if (x) return x.name; } return null; };
  const projektKurz = (p) => (p.art === "projekt" ? `${p.namen.join(", ")}${p.ohneSchichten ? ` · ${schichten(p.ohneSchichten)} ohne Projekt` : ""}` : p.art === "ohne" ? "ohne Projekt" : p.art === "nicht_gelesen" ? NG : p.text);
  const dl = (z) => `<dl class="pl-dl">${z.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`;
  function wasIst(f) {
    const { w, b, mit } = f, d = D();
    const z = mit
      ? [["Kalenderwoche", kwZeile(w)], ["Projekt", projektKurz(b.projekt)], ["Schichten (geplant)", schichten(b.schichten)], ["Stunden (geplant)", std(b.stunden)],
        ["Bestätigt", `${schichten(b.bestaetigt.schichten)} · ${std(b.bestaetigt.stunden)}`], ["Nicht bestätigt", b.offen.schichten ? `${schichten(b.offen.schichten)} · ${std(b.offen.stunden)}` : "keine"],
        ...(tageText(b.tage) ? [["Tage", tageText(b.tage)]] : []), ["Im Baustellen-Adressbuch", b.imAdressbuch == null ? NG : b.imAdressbuch ? "ja (nur der Name wird gelesen)" : "nein"]]
      : [["Kalenderwoche", kwZeile(w)], ["Schichten", "keine in dieser KW"], ["Zuletzt", b.zuletzt || "in den gelesenen Wochen nicht"], ["Wieder", b.naechste || "in den gelesenen Wochen nicht"], ["Projekt", projektKurz(b.projekt)],
        ["Genannt von", b.quellen.map((q) => (q === "plan" ? "Wochenplan (andere KW)" : q === "projekt" ? "Projekt" : "Baustellen-Adressbuch")).join(", ")]];
    return `<div class="pl-echt">${kwLeiste(w)}${dl(z)}${mit ? machbarkeitBlock(w, b.name) : ""}${mit ? (innenDa(b.id) ? innenKnopf(b.id) : werArbeitet(w, b)) : ""}${quelleText(d)}</div>`;
  }
  // MACHBARKEIT 21.12 (planspiel:machbarkeit_1221, Chef : « où fait-on la Machbarkeit ? ») : l'hôte pose PL_APP.machbarkeit (non
  //  énumérable) clé AN seulement — le calcul de Wochenplan › « Diese Woche prüfen » sur les postes OUVERTS. AUS : "" (la fiche d'hier).
  const MB = () => { try { return (window.PL_APP && window.PL_APP.machbarkeit) || null; } catch (e) { return null; } };
  const MB_STAND = { laedt: "wird gerechnet … (Fiche gleich neu öffnen)", ng: `Wochenplan: ${NG}`, keineWoche: "diese KW ist in der App nicht geladen", fehler: "konnte nicht gerechnet werden; nichts wird angenommen" };
  function machbarkeitBlock(w, name) {
    const m = MB(); if (!m) return "";
    const r = m.fuer(w.montag, name), kopf = `<h4 class="pl-h4">Machbarkeit · offene Posten</h4>`, wo = `<p class="pl-hinweis">Gerechnet wie in ${esc(m.wo)}. Nur gerechnet: nichts wird eingetragen.</p>`;
    if (r.stand !== "ok") return `${kopf}<p class="pl-satz" data-bau-machbarkeit="${esc(r.stand)}">${esc(MB_STAND[r.stand] || NG)}</p>${wo}`;
    const B = r.baustelle;
    if (!B || !B.gelesen) return `${kopf}<p class="pl-satz" data-bau-machbarkeit="ng">Wochenplan: ${NG}.</p>${wo}`;
    if (!B.zeilen.length) return `${kopf}<p class="pl-satz" data-bau-machbarkeit="voll">Kein offener Posten auf dieser Baustelle in dieser KW.</p>${wo}`;
    return `${kopf}<p class="pl-satz" data-bau-machbarkeit="ok">${esc(`${B.offen == null ? `offene Posten: ${NG}` : `${B.offen} ${B.offen === 1 ? "offener Posten" : "offene Posten"}`}${B.luecken ? ` · ${B.fehlen > 0 ? `${B.fehlen} Posten` : B.luecken} nicht gedeckt` : B.unklar ? "" : " · alle deckbar"}${B.unklar ? ` · ${B.unklar} nicht beurteilbar` : ""}`)}</p><div class="pl-liste">${B.zeilen.map((x) => `<div class="pl-z pl-wenn-z" data-status="${esc(x.status)}"><span>${esc(`${x.wann} · ${x.funktion}`)}</span><p class="pl-wenn-w">${esc(`${x.text}${x.mobilisierbar != null ? ` · verfügbar: ${x.mobilisierbar}` : ""}${x.zuBestaetigen ? ` · zu bestätigen: ${x.zuBestaetigen}` : ""}`)}</p></div>`).join("")}</div>${wo}`;
  }
  function machbarkeitKurz(w) {
    const m = MB(); if (!m) return "";
    const r = m.fuer(w.montag);
    if (r.stand !== "ok" || !r.kurz || !r.kurz.gelesen) return `<p class="pl-hinweis" data-bau-machbarkeit-kw="${esc(r.stand)}">Machbarkeit dieser KW: ${esc(MB_STAND[r.stand] || NG)}.</p>`;
    const k = r.kurz;
    return `<p class="pl-satz" data-bau-machbarkeit-kw="ok">${esc(`Machbarkeit dieser KW: ${k.posten} ${k.posten === 1 ? "offener Posten" : "offene Posten"}, ${k.luecken ? `${k.fehlen > 0 ? `${k.fehlen} Posten` : k.luecken} nicht gedeckt auf ${k.baustellenMitLuecke} ${k.baustellenMitLuecke === 1 ? "Baustelle" : "Baustellen"}` : k.unklar ? "" : "alle deckbar"}${k.unklar ? `${k.luecken ? ", " : ""}${k.unklar} nicht beurteilbar` : ""} (wie in ${m.wo}).`)}</p>`;
  }
  // INTÉRIEURS 1218 (planspiel:innen_ansicht_1218) : la Baustelle a son univers (lesenInnenBaustelle, la règle des noms
  // namenRegel) — la fiche n'en recopie pas les personnes, elle y mène. AUS : PL_APP.innen n'existe pas, « Wer arbeitet hier » reste.
  const innenDa = (id) => { try { const I = window.PL_APP && window.PL_APP.innen, x = I && I.was(id); return !!(x && x.art === "innen"); } catch (e) { return false; } };
  const innenKnopf = (id) => `<h4 class="pl-h4">Wer arbeitet hier</h4><div class="pl-liste"><button type="button" class="pl-z pl-bau-z" data-bauinnen="${esc(id)}"><span class="pl-bau-n"><b>Das Innere der Baustelle öffnen</b><small>Schichten, Personen und Abläufe der KW</small></span></button></div>`;
  // qui travaille sur cette Baustelle dans la KW choisie : le nom (compte du bureau), les jours, Schichten et Std. nettes,
  // bestätigt ou pas — rien d'autre de la personne (ni fonction, ni motif, ni montant)
  function werArbeitet(w, b) {
    if (!Array.isArray(b.leute)) return "";
    const kopf = `<h4 class="pl-h4">Wer arbeitet hier · ${esc(w.kw || "KW")} · ${b.leute.length}</h4>`;
    if (!b.leute.length) return `${kopf}<p class="pl-hinweis">Im Wochenplan steht zu diesen Schichten kein Name.</p>`;
    return `${kopf}<div class="pl-liste pl-bau-leute">${b.leute.map((l) => `<div class="pl-z pl-bau-ma"><span class="pl-bau-n"><b>${esc(l.name)}</b><small>${esc([tageText(l.tage), schichten(l.schichten), std(l.stunden)].filter(Boolean).join(" · "))}</small></span><em class="pl-bau-st ${esc(l.zustand.art)}"><i aria-hidden="true">${esc(l.zustand.zeichen)}</i>${esc(l.zustand.art === "ok" ? "bestätigt" : `${schichten(l.offen.schichten)} offen`)}</em></div>`).join("")}</div>`;
  }
  function verlauf(id) {
    const W = wochen(), d = D(), R = [];
    for (const w of W) {
      if (!w.gelesen) { R.push(`<div class="pl-z"><span><b>${esc(w.kw || "KW ?")}</b> · ${esc(`${w.von}–${w.bis}`)}</span><em>${NG}</em></div>`); continue; }
      const b = mitListe(w).find((x) => x.id === id);
      R.push(`<button type="button" class="pl-z pl-bau-z" data-bauwoche="${esc(w.montag)}" data-bauauf="${esc(id)}"><span class="pl-bau-n"><b>${esc(w.kw || "KW ?")}</b><small>${esc(`${w.von}–${w.bis}${istDieseWoche(w) ? " · diese Woche" : ""}`)}</small></span>${b ? `<em class="pl-bau-st ${esc(b.zustand.art)}"><i aria-hidden="true">${esc(b.zustand.zeichen)}</i>${esc(`${schichten(b.schichten)} · ${std(b.stunden)}`)}</em>` : `<em class="pl-bau-st ruhig"><i aria-hidden="true">–</i>keine Schicht</em>`}</button>`);
    }
    return `<div class="pl-echt"><p class="pl-satz">Diese Baustelle in jeder gelesenen Kalenderwoche. Ein Klick wählt die KW.</p><div class="pl-liste">${R.join("")}</div>${quelleText(d)}</div>`;
  }
  function blattBau(id, reiter) {
    const f = finde(id);
    const name = f ? f.b.name : nameVon(id) || NG;
    if (!f) return { familie: "Baustelle", name, kurz: kwZeile(woche()), pille: null, inhalt: `<div class="pl-echt"><p class="pl-satz">In der gewählten KW nicht gelesen.</p></div>`, reiter: ["was", "passiert"] };
    const st = f.mit ? f.b.zustand : { art: "ruhig", zeichen: "–", wort: "keine Schicht in dieser KW" };
    return { familie: "Baustelle", name, kurz: kwZeile(f.w), pille: `${st.zeichen} ${st.wort}`, pilleKlasse: st.art === "ok" ? "gut" : st.art === "offen" ? "wartet" : "grau",
      inhalt: reiter === "passiert" ? verlauf(id) : wasIst(f), reiter: ["was", "passiert"] };
  }
  function blattViertel(reiter) {   // l'étiquette du quartier (bs.A/B/C) : la liste complète
    const w = woche();
    return { familie: "Baustellen", name: `Baustellen · ${w ? w.kw || "KW" : NG}`, kurz: w ? kwZeile(w) : "", pille: null, inhalt: reiter === "was" ? liste() : liste(), reiter: ["was"] };
  }

  // ---------- les branchements (clé AUS : chaque enveloppe rend la fonction d'hier) ----------
  const info0 = PL.info;
  PL.info = (id) => {
    if (typeof id === "string" && /^bau\./.test(id) && an()) {
      const n = nameVon(id) || (id === "bau.ohne-name" ? "Ohne Baustellenname" : null);
      const f = finde(id), kurz = f ? (f.mit ? `${f.w.kw || ""} · ${schichten(f.b.schichten)} · ${f.b.zustand.zeichen} ${f.b.zustand.wort}` : `${f.w.kw || ""} · keine Schicht`) : "";
      return n ? { id, ort: false, typ: null, name: n, kurz, satz: "", gruppe: "Baustelle", zustand: null, zustandText: "", fakten: [], technik: [], programmiert: true, lohn: false, oeffnen: null, schluessel: null, wer: null, roh: null } : null;
    }
    return info0(id);
  };
  if (PL.app) {
    const blatt0 = PL.app.blatt, frage0 = PL.app.frage;
    PL.app.blatt = (id, reiter) => {
      if (an() && typeof id === "string") { if (/^bau\./.test(id)) return blattBau(id, reiter); if (/^bs\.[ABC]$/.test(id)) return blattViertel(reiter); }
      return blatt0(id, reiter);
    };
    PL.app.frage = (f) => (f === "baustellen" && an() ? ["Baustellen", "Aus der App", liste()] : frage0(f));
  }

  // ---------- les gestes : une ligne ouvre la fiche (et montre la maison), le curseur change la KW ----------
  function neu() {
    K.bauNeu();
    try { const s = window.PL_SEITE && window.PL_SEITE.stand(); if (s && s.frage === "baustellen") window.PL_SEITE.frage("baustellen", true); } catch (e) { /* ville pas prête */ }
    try { const s = window.PL_SEITE && window.PL_SEITE.stand(); if (s && s.karte && /^(bau\.|bs\.)/.test(s.karte)) window.PL_SEITE.oeffne(s.karte, null); } catch (e) { /* ville pas prête */ }
  }
  const wurzel = window.PL_WURZEL;
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("click", (e) => {
    if (!an()) return;
    const t = e.target && e.target.closest ? e.target.closest("[data-bau],[data-bauwoche],[data-bauinnen]") : null; if (!t) return;
    if (t.hasAttribute("data-bauinnen")) { if (window.PL_SEITE && window.PL_SEITE.innen) window.PL_SEITE.innen(t.getAttribute("data-bauinnen")); return; }   // INTÉRIEURS 1218
    if (t.hasAttribute("data-bauwoche")) {
      const m = t.getAttribute("data-bauwoche"); if (!m) return;
      if (ZT()) { if (m === "jetzt") ZT().zeitSetzen(null); else ZT().zeitMontag(m); } else { WOCHE = m; neu(); }   // ZEIT 1218 : une seule semaine pour la ville
      const auf = t.getAttribute("data-bauauf"); if (auf && window.PL_SEITE) window.PL_SEITE.oeffne(auf, "was"); return;
    }
    const id = t.getAttribute("data-bau"); if (!id || !window.PL_SEITE) return;
    if (window.PL_SEITE.innen && window.PL_SEITE.innen(id)) return;   // INTÉRIEURS 1218 : l'univers de la Baustelle (AUS : false, la fiche)
    window.PL_SEITE.oeffne(id, "was");   // la fiche ; p6-seite.js montre la maison si elle n'est pas à l'écran
  });

  // ---------- la légende : deux signes de plus (clé AN) ----------
  function legende() {
    if (!an() || !wurzel || !wurzel.querySelector) return;
    const ul = wurzel.querySelector(typeof window.PL_SCHNELL_1222 === "function" && window.PL_SCHNELL_1222() === true ? ".pl-zeichen>ul" : ".pl-zeichen ul") /* perf:planspiel_schnell_1222 : la liste des signes elle-même ; « la première » (AUS) peut être celle des Flüsse, la légende manquait ou se doublait selon le moment */; if (!ul || ul.querySelector(".pl-bau-leg")) return;
    ul.insertAdjacentHTML("beforeend", `<li class="pl-bau-leg"><i class="z-bau-mit"></i><span><b>Oranges Haus im Baustellen-Viertel</b> · eine Baustelle mit Schichten in der gewählten KW (✓ alle bestätigt, ! nicht alle)</span></li><li class="pl-bau-leg"><i class="z-bau-ohne"></i><span><b>Dunkles Haus im Baustellen-Viertel</b> · eine bekannte Baustelle ohne Schicht in dieser KW</span></li>`);
  }
  // les données arrivent après la ville (appDatenLaden → neuMalen → K.neuZeichnen) : on suit chaque repeinture
  const neuZeichnen0 = K.neuZeichnen;
  K.neuZeichnen = (...x) => { const r = neuZeichnen0(...x); if (an()) { legende(); try { if (window.PL_SEITE && window.PL_SEITE.fragenMalen) window.PL_SEITE.fragenMalen(); } catch (e) { /* ville pas prête */ } } return r; };
  PL.bauWoche = (m) => { if (m === undefined) { const w = woche(); return w ? w.montag : null; } if (ZT()) { ZT().zeitMontag(m || null); const w = woche(); return w ? w.montag : null; } WOCHE = m || null; if (an()) neu(); return WOCHE; };
})();
