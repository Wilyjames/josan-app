// ============================================================
//  ZIEL → PLAN · zielPlan1224/uebernehmenTuer.js (ZWILLING-SMART-4, 24.12.2026) — T4 lot 3 : LES DEUX PORTES (aller, retour).
//  Chargé à la demande seulement (uebernehmen.js `zielPlanTuerenFaul`) : ce fichier importe lib/woche.js (la forme d'un Kasten).
//  Voir uebernehmen.js pour le contrat.
// ============================================================
import { emptyBlock } from "../../lib/woche.js";
import { hausBetten, bettenReservieren, bettenZurueck } from "./betten.js";
import { hausFahrten, fahrtenVorschlagen, fahrtenZurueck, zusteigen, zusteigenZurueck } from "./fahrten.js";
import { hausSenden, leuteAus, teamSenden } from "./nachJa.js"; import { platzVerteilen } from "./platz.js"; import { normOrt } from "../../lib/schichtNorm.js";
import { ZP_TUER, wocheBild, kastenBild, montagVon } from "./uebernehmen.js"; import { versprochenAus } from "./planStunden1225.js"; import { hausSchlange, wartetNoch, wartetSatz } from "./wartet1225.js";

const NICHT = "Der Plan ist nicht gelesen. Es wird nichts geändert.";
const GEAENDERT = "Im Plan wurde inzwischen etwas geändert. Es wird nichts überschrieben. Rechne die Pläne bitte neu.";
const FEHLT = { code: "antwort_fehlt", text: "Die Antwort des Servers fehlt. Sieh bitte im Plan nach, ob die Baustelle eingetragen ist." };
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const nein = (code, text) => ({ ok: false, refus: { code, text } });

/** Le Kasten à poser : une ligne de Baustelle, une Schicht par jour, une ligne par poste. */
export function kastenAus({ baustelle, uhrzeit, tage, zeilen, material = [], adresse = "" }) {
  const b = emptyBlock(); if (txt(adresse)) b.addr = txt(adresse);
  for (const d of tage) { b.titles[d] = baustelle; b.days[d] = { ...b.days[d], uhrzeit }; }
  for (const z of zeilen) b.pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) && z.perDay[d] ? { gemeldet: txt(z.perDay[d] && z.perDay[d].name), funktion: z.funktion, abgerechnet: "", maId: txt(z.perDay[d] && z.perDay[d].maId) } : {})) });
  for (const m of liste(material)) if (m && txt(m.name)) for (const d of tage) b.mat.push({ tag: d, name: txt(m.name), menge: txt(m.menge), status: "", standort: "", ...(txt(m.artikelId) ? { artikelId: txt(m.artikelId) } : {}), ...(txt(m.einheit) ? { einheit: txt(m.einheit) } : {}) });
  return b;
}
const zelleBild = (z) => [txt(z && z.funktion), txt(z && z.gemeldet), txt(z && z.abgerechnet), txt(z && z.maId)].join("|");
/** Le plan entre dans la semaine `w` (modifiée sur place) : les places ouvertes d'abord, un Kasten pour le reste. → { neu | null, gefuellt } */
export function einsetzen(w, a) {
  const p = platzVerteilen(w, a), gefuellt = [], zeileNeu = new Map();
  for (const f of p.fuellen) {
    const b = w.blocks[f.block]; let pi = f.pi;
    if (pi == null) { const k = `${f.block}|${f.zeile}`; if (!zeileNeu.has(k)) { b.pers = liste(b.pers); b.pers.push({ perDay: Array.from({ length: 7 }, () => ({})) }); zeileNeu.set(k, b.pers.length - 1); } pi = zeileNeu.get(k); }
    const vorher = b.pers[pi].perDay[f.tag] || {}, z = { ...vorher, funktion: txt(vorher.funktion) || f.funktion, gemeldet: f.name, abgerechnet: "", maId: f.maId };
    b.pers[pi].perDay[f.tag] = z; gefuellt.push({ block: f.block, pi, tag: f.tag, maId: f.maId, vorher, bild: zelleBild(z), ...(f.pi == null ? { zeileNeu: true } : {}) });
  }
  if (!p.rest.tage.length) return { neu: null, gefuellt };
  w.blocks.push(kastenAus({ ...a, tage: p.rest.tage, zeilen: p.rest.zeilen })); return { neu: w.blocks.length - 1, gefuellt };
}
/** Les places remplies se libèrent : la cellule d'avant revient, une ligne ajoutée repart si elle est vide. */
function leeren(w, gefuellt) {
  for (const g of gefuellt) w.blocks[g.block].pers[g.pi].perDay[g.tag] = g.vorher;
  for (const g of [...gefuellt].filter((x) => x.zeileNeu).sort((x, y) => y.pi - x.pi)) { const l = w.blocks[g.block].pers; if (l.length - 1 === g.pi && l[g.pi].perDay.every((z) => !z || zelleBild(z) === "|||")) l.pop(); }
}

const hausRepo = async () => (await import("../../data/repositories/planung.js")).planungRepository;
const hausVerlauf = async (e) => { try { await (await import("../../lib/verlauf.js")).logEreignis({ domaene: "plan", ...e }); } catch { /* la trace de l'ordre reste */ } };
const hausMonatZu = async (monate) => {
  const [{ ersterGesperrterMonat }, { abschlussRepository }, { monthLabel }] = await Promise.all([import("../../lib/bugs947/monatsgarde.js"), import("../abschluss/repository.js"), import("../../lib/dates.js")]);
  const m = await ersterGesperrterMonat(monate, (k) => abschlussRepository.istGeschlossen(k));
  return m ? `${monthLabel(m)}: Monat abgeschlossen, keine Änderung mehr möglich.` : null;
};
/** Un plan déjà envoyé qui repart : la règle du Wochenplan (planPorten.js `nichtMehrDabei`) — la demande de confirmation tombe chez tous, l'avis « nicht mehr eingeplant » va à qui avait zugesagt. */
const hausPersonen = async () => {
  const [{ bestaetigungRepository }, { wochenStatus }, { schichtenGlockenErledigen }, { nichtMehrDabei }] = await Promise.all([import("../bestaetigung/repository.js"), import("../bestaetigung/logic.js"), import("../notifications/repository.js"), import("../planspiel1215/host/plan1222/hand/planPorten.js")]);
  return { zugesagt: async (w) => { const d = (await bestaetigungRepository.list(w.tag)) || {}, st = wochenStatus(w, d.conf || {}, d.conf2 || {}); return (z) => { const x = st.get(`${w.tag}_${z.block}_${z.tag}_${z.pi}`); return !!x && (x.st === "bestaetigt" || x.st === "geaendert"); }; },
    sagen: async (zellen) => { await schichtenGlockenErledigen(zellen.map((z) => ({ maId: z.maId, ziel: { weekTag: z.weekTag, block: z.block, tag: z.tag } }))); for (const z of zellen.filter((x) => x.zugesagt)) await nichtMehrDabei(z); } };
};
const gesendetDa = (b) => liste(b && b.days).some((d) => d && d.gesendet && typeof d.gesendet === "object" && Object.keys(d.gesendet).length > 0);
/** Qui tenait une place du Kasten, et qui l'avait confirmée : lu AVANT le retrait (après, la place n'a plus de nom). */
async function zellenLesen(w, { neu, gefuellt }, baustelle, haus) {
  const b = neu == null ? null : w.blocks[neu], sagte = await (await haus()).zugesagt(w);
  return [...gefuellt.map((g) => ({ maId: g.maId, weekTag: w.tag, block: g.block, tag: g.tag, pi: g.pi, baustelle })), ...liste(b && b.pers).flatMap((p, pi) => liste(p && p.perDay).map((z, tag) => ({ maId: txt(z && z.maId), weekTag: w.tag, block: neu, tag, pi, baustelle })))].filter((z) => z.maId).map((z) => ({ ...z, zugesagt: sagte(z) }));
}
/** L'écran relit la semaine après la fenêtre anti-écho, comme après « Plan senden » (haus-plan.js `nachlesen`). */
const hausNachlesen = (tag) => { setTimeout(async () => { try { await (await import("../../lib/leseFehler.js")).zustandNeuLesen([`plan:week:${tag}`]); } catch { /* l'écran relira au prochain signal */ } }, 1800); };

/**
 * Les deux portes. `mit` : injecté par les essais (repo, verlauf, monatZu, nachlesen) ; défaut : ceux de la maison.
 * Aller  : { weekTag, baustelle, uhrzeit, tage, zeilen, gesehen, von } → { ok, neu, inhalt, gefuellt?, offen } | { ok: false, refus }
 * Retour : { weekTag, baustelle, ergebnis, von } → { ok } | { ok: false, refus }
 */
/** Ce que le plan prévoit, par jour : les identifiants des personnes posées (pas de nom). Lu plus tard par planIst.js (prévu → réel). */
export function geplantAus(tage, zeilen) {
  const g = {};
  for (const d of liste(tage)) { const ids = liste(zeilen).map((z) => z && z.perDay && z.perDay[d] && txt(z.perDay[d].maId)).filter(Boolean); if (ids.length) g[d] = ids; }
  return g;
}
export function zielPlanTueren({ repo = hausRepo, verlauf = hausVerlauf, monatZu = hausMonatZu, nachlesen = hausNachlesen, bettHaus = hausBetten, fahrtHaus = hausFahrten, personenHaus = hausPersonen, sendenHaus = hausSenden, mitfahrt = { zusteigen, zurueck: zusteigenZurueck }, schlange = hausSchlange } = {}) {
  const monate = (w, tage) => { const mo = montagVon(w); return mo ? [...new Set(tage.map((d) => { const t = new Date(`${mo}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 7); }))] : []; };
  async function schreiben(weekTag, bauen) {
    const r0 = await repo(); let grund = null;
    try {
      const r = await r0.writeWeekZusammengefuehrt(weekTag, null, { ausServer: (w) => { grund = null; if (!w || !Array.isArray(w.blocks)) { grund = nein("nicht_gelesen", NICHT); return null; } const x = bauen(JSON.parse(JSON.stringify(w))); if (x.refus) { grund = x; return null; } return x; } });
      if (grund) return grund;
      if (!r || r.gespeichert !== true || !r.woche) return nein("nicht_gespeichert", "Der Plan wurde nicht gespeichert.");
      nachlesen(weekTag);
      return { ok: true, woche: r.woche };
    } catch (e) { if (grund) return grund; return nein(FEHLT.code, txt(e && e.message) ? `${FEHLT.text} (${txt(e.message).slice(0, 120)})` : FEHLT.text); }
  }
  /** Ce que le oui a posé repart, s'il est resté tel quel : places libérées et Kasten enlevé, par une écriture. */
  async function kastenWeg({ weekTag, baustelle, neu, inhalt, gefuellt = [], wer }) {
    const w = await (await repo()).readWeek(weekTag, { basis: false });
    if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
    const tage = [...new Set([...gefuellt.map((g) => g.tag), ...(neu != null && w.blocks[neu] ? [0, 1, 2, 3, 4, 5, 6].filter((d) => txt(w.blocks[neu].titles && w.blocks[neu].titles[d])) : [])])];
    if (tage.length) { const zu = await monatZu(monate(w, tage)); if (zu) return nein("monat_geschlossen", zu); }
    const r = await schreiben(weekTag, (s) => { const x = kastenUrteil(s, neu, inhalt, gefuellt, baustelle); if (x) return x; if (neu != null) s.blocks.pop(); leeren(s, gefuellt); return s; });
    if (!r.ok) return r;
    await verlauf({ ...(neu != null ? { aktion: "schicht_geloescht" } : { aktion: "posten_wieder_frei" }), ref: weekTag, vorher: baustelle, details: { woche: weekTag, block: neu != null ? neu : gefuellt[0].block, ...(gefuellt.length ? { gefuellt: gefuellt.length } : {}), ueber: "zwilling", rueckgaengig: true, freigegebenVon: txt(wer) || null } });
    return { ok: true };
  }
  const kastenUrteil = (s, neu, inhalt, gefuellt = [], baustelle = "") => {
    if (neu != null) { const n = s.blocks[neu];
      if (!n || kastenBild(n) !== inhalt) return nein("geaendert", "In der neuen Baustelle wurde schon etwas geändert. Sie wird nicht gelöscht. Sieh bitte im Plan nach.");
      if (s.blocks.length - 1 !== neu) return nein("geaendert", "Danach kam noch eine Baustelle in den Plan. Lösch diese Baustelle bitte dort von Hand."); }
    const fremd = gefuellt.some((g) => { const b = s.blocks[g.block], p = liste(b && b.pers)[g.pi]; return !p || (baustelle && normOrt(liste(b.titles)[g.tag]) !== normOrt(baustelle)) || zelleBild(liste(p.perDay)[g.tag]) !== g.bild; });
    return fremd ? nein("geaendert", "An einem der besetzten Posten wurde schon etwas geändert. Es wird nichts zurückgenommen. Sieh bitte im Plan nach.") : null; };
  return {
    [ZP_TUER.NEHMEN]: async ({ weekTag, baustelle, uhrzeit, tage, zeilen, kaesten = null, material = [], adresse = "", betten = [], fahrten = null, senden = null, gesehen, plan = "", von: wer } = {}) => {
      if (!txt(weekTag) || !txt(baustelle) || !liste(tage).length || !liste(zeilen).length) return nein("unvollstaendig", "Der Plan ist nicht vollständig. Es wird nichts eingetragen.");
      const w = await (await repo()).readWeek(weekTag, { basis: false });
      if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
      if (wocheBild(w) !== gesehen) return nein("geaendert", GEAENDERT);
      const zu = await monatZu(monate(w, tage)); if (zu) return nein("monat_geschlossen", zu);
      let neu = null, gefuellt = [];
      const r = await schreiben(weekTag, (s) => { if (wocheBild(s) !== gesehen) return nein("geaendert", GEAENDERT); ({ neu, gefuellt } = einsetzen(s, { baustelle, uhrzeit, tage, zeilen, kaesten, material, adresse })); return neu == null && !gefuellt.length ? nein("nichts", "Dieser Plan bringt keine Person dazu. Es wird nichts eingetragen.") : s; });
      if (!r.ok) return r;
      const n = neu == null ? null : r.woche.blocks[neu], steht = (g) => zelleBild(liste((liste(r.woche.blocks[g.block] && r.woche.blocks[g.block].pers)[g.pi] || {}).perDay)[g.tag]) === g.bild;
      if ((neu != null && (!n || !liste(n.titles).some((t) => txt(t) === txt(baustelle)))) || !gefuellt.every(steht)) return nein(FEHLT.code, FEHLT.text);
      const inhalt = n ? kastenBild(n) : null, weg = { weekTag, baustelle, neu, inhalt, gefuellt, wer }, was = n ? "Die Baustelle" : "Das Team";
      const offen = zeilen.reduce((s, z) => s + tage.filter((d) => z.perDay[d] && !txt(z.perDay[d].maId || z.perDay[d].name)).length, 0);
      await verlauf({ ...(n ? { aktion: "schichten_angelegt" } : { aktion: "posten_besetzt" }), ref: weekTag, nachher: baustelle, details: { woche: weekTag, block: n ? neu : gefuellt[0].block, neu: n ? [neu] : [], ...(gefuellt.length ? { gefuellt: gefuellt.length, kaesten: [...new Set([...(n ? [neu] : []), ...gefuellt.map((g) => g.block)])], plaetze: gefuellt.map((g) => [g.block, g.pi, g.tag]) } : {}), zielPlan: plan, tage, posten: zeilen.length, offen, geplant: geplantAus(tage, zeilen), ...versprochenAus(uhrzeit, geplantAus(tage, zeilen)), material: n ? liste(material).length : 0, ueber: "zwilling", freigegebenVon: txt(wer) || null } });
      let reserviert = null;
      if (liste(betten).length) {
        //  deuxième pas : les lits. Un refus reprend tout, dans l'ordre inverse, et dit quel pas a manqué.
        const h = await bettHaus(), b = await bettenReservieren(betten, { ...h, von: wer });
        if (!b.ok) {
          const z = b.bleiben.length ? { ok: false } : await kastenWeg(weg);
          const grund = `Unterkunft: ${txt(b.text).replace(/\.?$/, ".")}`;
          return z.ok ? { ...nein("schritt_unterkunft", `${grund} ${b.unklar ? "" : "Nichts bleibt eingetragen: "}${was} ist wieder aus dem Plan genommen.${b.unklar ? " Ob ein Bett doch eingetragen wurde, ist nicht bestätigt: Sieh bitte in der Unterkunft nach." : ""}`), schritt: "unterkunft" }
            : { ...nein("schritt_unterkunft_offen", `${grund} Das Zurücknehmen ging nicht ganz: ${b.bleiben.length ? `${was} und ein Teil der Betten stehen noch.` : `${was} steht noch im Plan.`} Sieh bitte dort nach.`), schritt: "unterkunft", teil: true };
        }
        reserviert = b.betten;
      }
      let vorgeschlagen = null;
      if (fahrten && liste(fahrten.tage).length) {
        //  dernier pas : les trajets, seulement proposés. Même règle : un refus reprend tout, du dernier au premier.
        const h = await fahrtHaus(), f = await fahrtenVorschlagen({ weekTag, baustelle, fahrten }, { ...h, von: wer });
        if (!f.ok) {
          const bleibt = [], grund = `Fahrten: ${(txt(f.text) || "Die Antwort des Servers fehlt").replace(/\.?$/, ".")}`;
          if (!(await fahrtenZurueck(f.ergebnis, { ...h, von: wer })).ok) bleibt.push("Vorschläge für Fahrten");
          if (reserviert && !(await bettenZurueck(reserviert, { ...(await bettHaus()), von: wer })).ok) bleibt.push("Betten");
          if (!(await kastenWeg(weg)).ok) bleibt.push(n ? "die Baustelle im Plan" : "das Team im Plan");
          if (bleibt.length) return { ...nein("schritt_fahrten_offen", `${grund} Das Zurücknehmen ging nicht ganz. Es stehen noch: ${bleibt.join(", ")}. Sieh bitte dort nach.`), schritt: "fahrten", teil: true };
          return { ...nein("schritt_fahrten", `${grund} ${f.unklar ? "Baustelle und Betten sind zurückgenommen. Ob Vorschläge doch gespeichert wurden, ist nicht bestätigt: Sieh bitte in der Fahrgemeinschaft nach." : "Nichts bleibt eingetragen: Alles ist wieder zurückgenommen."}`), schritt: "fahrten" };
        }
        vorgeschlagen = f.ergebnis;
      }
      //  une place dans une voiture déjà inscrite : prise entre-temps, elle se dit et ne défait rien
      const mitfahren = fahrten && liste(fahrten.mit).length ? await mitfahrt.zusteigen(fahrten.mit) : null;
      //  tout est écrit : le Team l'apprend dans le même appui. Un envoi raté ne défait rien, il se dit (nachJa.js `schritteNach`).
      let team = null; if (senden) { try { team = await teamSenden({ weekTag, wi: senden.wi, leute: leuteAus(zeilen), von: wer }, await sendenHaus()); } catch (e) { team = { an: [], ohne: leuteAus(zeilen).map((p) => p.name), grund: txt(e && e.message) || "Der Versand hat nicht geantwortet." }; } }
      const nichtAlle = team && (team.grund || team.ohne.length) ? `Team informieren: ${team.grund || `${team.ohne.length} ${team.ohne.length === 1 ? "Person hat" : "Personen haben"} den Plan nicht bekommen.`}` : "";
      const wartet = await wartetNoch({ betten: reserviert, fahrten: vorgeschlagen, mitfahrt: mitfahren }, schlange);   // à la fin : ce qui est parti entre-temps ne s'annonce plus
      return { ok: true, ...(wartet ? { wartet } : {}), ...(team ? { team } : {}), neu, inhalt, ...(gefuellt.length ? { gefuellt } : {}), offen, ...(vorgeschlagen ? { fahrten: vorgeschlagen } : {}), ...(mitfahren ? { mitfahrt: mitfahren } : {}), ...(reserviert ? { betten: reserviert } : {}), hinweis: [offen ? `${offen} ${offen === 1 ? "Posten ist" : "Posten sind"} offen geblieben.` : "", nichtAlle, wartetSatz(wartet)].filter(Boolean).join(" ") || null };
    },
    [ZP_TUER.ZURUECK]: async ({ weekTag, baustelle, ergebnis, von: wer } = {}) => {
      const e = ergebnis || {}, gefuellt = liste(e.gefuellt), neu = Number.isInteger(e.neu) ? e.neu : null;
      if (neu == null && !gefuellt.length) return nein("nichts", "Hier ist nichts zurückzunehmen.");
      //  d'abord voir si le Kasten peut repartir : sinon trajets et lits restent avec lui ; puis du dernier pas au premier
      const w = await (await repo()).readWeek(weekTag, { basis: false });
      if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
      const x = kastenUrteil(w, neu, e.inhalt, gefuellt, baustelle); if (x) return x;
      const bekam = new Set(liste(e.team && e.team.an).map((p) => txt(p.maId))), gesendet = bekam.size > 0 || [...(neu == null ? [] : [neu]), ...gefuellt.map((g) => g.block)].some((i) => gesendetDa(w.blocks[i])); let zellen = null;
      if (gesendet) { try { zellen = (await zellenLesen(w, { neu, gefuellt }, baustelle, personenHaus)).map((z) => (bekam.has(z.maId) ? { ...z, zugesagt: true } : z)); } catch (f) { console.warn("[ziel] Zusagen", f); return nein("nicht_gelesen", "Der Plan war schon gesendet, und die Zusagen sind gerade nicht lesbar. Es wird nichts zurückgenommen."); } }
      if (e.mitfahrt && e.mitfahrt.ergebnis) { const m = await mitfahrt.zurueck(e.mitfahrt.ergebnis); if (!m.ok) return nein("schritt_fahrten", `Fahrten: ${txt(m.text).replace(/\.?$/, ".")} ${neu == null ? "Das Team" : "Die Baustelle"} bleibt im Plan.`); }
      if (liste(e.betten).length || e.fahrten) {
        const f = e.fahrten ? await fahrtenZurueck(e.fahrten, { ...(await fahrtHaus()), von: wer }) : { ok: true };
        if (!f.ok && f.code !== "teilweise") return nein("schritt_fahrten", `Fahrten: ${txt(f.text).replace(/\.?$/, ".")} ${neu == null ? "Team" : "Baustelle"} und Betten bleiben.`);   // « teilweise » : quelqu'un a déjà de nouveaux Vorschläge, les nôtres sont partis
        const z = !liste(e.betten).length ? { ok: true } : await bettenZurueck(e.betten, { ...(await bettHaus()), von: wer });
        if (!z.ok) return nein("schritt_unterkunft", `Unterkunft: ${txt(z.text).replace(/\.?$/, ".")} ${neu == null ? "Das Team" : "Die Baustelle"} bleibt im Plan.${e.fahrten ? " Die Vorschläge für Fahrten sind schon zurückgenommen." : ""}`);
      }
      const r = await kastenWeg({ weekTag, baustelle, neu, inhalt: e.inhalt, gefuellt, wer });
      if (!r.ok) return r;
      const nochDa = wartetSatz(await wartetNoch(e, schlange)), dazu = nochDa ? `Das Zurücknehmen ist noch nicht überall angekommen. ${nochDa}` : ""; if (!zellen) return dazu ? { ok: true, hinweis: dazu } : { ok: true };
      const ja = new Set(zellen.filter((z) => z.zugesagt).map((z) => z.maId)), ohne = new Set(zellen.filter((z) => !ja.has(z.maId)).map((z) => z.maId));
      try { await (await personenHaus()).sagen(zellen); } catch (f) { console.warn("[ziel] Personen", f); return { ok: true, hinweis: "Der Plan war schon gesendet. Ob alle Personen Bescheid wissen, ist nicht bestätigt: Sag es ihnen bitte selbst." }; }
      const leute = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;
      return { ok: true, hinweis: ["Der Plan war schon gesendet.", ja.size ? `${leute(ja.size)}${bekam.size ? "" : " mit Zusage"} ${ja.size === 1 ? "hat" : "haben"} die Nachricht bekommen, dass der Einsatz entfällt.` : "", ohne.size ? `${leute(ohne.size)}${bekam.size ? "" : " ohne Zusage"} ${ohne.size === 1 ? "bekommt" : "bekommen"} keine eigene Nachricht: Die Schicht steht nicht mehr in ihrem Plan.` : "", dazu].filter(Boolean).join(" ") };
    },
  };
}
