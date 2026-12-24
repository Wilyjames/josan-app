// ============================================================
//  ZIEL → PLAN · zielPlan1224/uebernehmenTuer.js (ZWILLING-SMART-4, 24.12.2026) — T4 lot 3 : LES DEUX PORTES (aller, retour).
//  Chargé à la demande seulement (uebernehmen.js `zielPlanTuerenFaul`) : ce fichier importe lib/woche.js (la forme d'un Kasten).
//  Voir uebernehmen.js pour le contrat.
// ============================================================
import { emptyBlock } from "../../lib/woche.js";
import { hausBetten, bettenReservieren, bettenZurueck } from "./betten.js";
import { hausFahrten, fahrtenVorschlagen, fahrtenZurueck } from "./fahrten.js";
import { ZP_TUER, wocheBild, kastenBild, montagVon } from "./uebernehmen.js";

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
  for (const z of zeilen) b.pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet: txt(z.perDay[d] && z.perDay[d].name), funktion: z.funktion, abgerechnet: "", maId: txt(z.perDay[d] && z.perDay[d].maId) } : {})) });
  for (const m of liste(material)) if (m && txt(m.name)) for (const d of tage) b.mat.push({ tag: d, name: txt(m.name), menge: txt(m.menge), status: "", standort: "", ...(txt(m.artikelId) ? { artikelId: txt(m.artikelId) } : {}), ...(txt(m.einheit) ? { einheit: txt(m.einheit) } : {}) });
  return b;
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
async function zellenLesen(w, neu, baustelle, haus) {
  const b = w.blocks[neu], sagte = await (await haus()).zugesagt(w);
  return liste(b && b.pers).flatMap((p, pi) => liste(p && p.perDay).map((z, tag) => ({ maId: txt(z && z.maId), weekTag: w.tag, block: neu, tag, pi, baustelle })).filter((z) => z.maId)).map((z) => ({ ...z, zugesagt: sagte(z) }));
}
/** L'écran relit la semaine après la fenêtre anti-écho, comme après « Plan senden » (haus-plan.js `nachlesen`). */
const hausNachlesen = (tag) => { setTimeout(async () => { try { await (await import("../../lib/leseFehler.js")).zustandNeuLesen([`plan:week:${tag}`]); } catch { /* l'écran relira au prochain signal */ } }, 1800); };

/**
 * Les deux portes. `mit` : injecté par les essais (repo, verlauf, monatZu, nachlesen) ; défaut : ceux de la maison.
 * Aller  : { weekTag, baustelle, uhrzeit, tage, zeilen, gesehen, von } → { ok, neu, inhalt, offen } | { ok: false, refus }
 * Retour : { weekTag, baustelle, ergebnis, von } → { ok } | { ok: false, refus }
 */
/** Ce que le plan prévoit, par jour : les identifiants des personnes posées (pas de nom). Lu plus tard par planIst.js (prévu → réel). */
export function geplantAus(tage, zeilen) {
  const g = {};
  for (const d of liste(tage)) { const ids = liste(zeilen).map((z) => z && z.perDay && z.perDay[d] && txt(z.perDay[d].maId)).filter(Boolean); if (ids.length) g[d] = ids; }
  return g;
}
export function zielPlanTueren({ repo = hausRepo, verlauf = hausVerlauf, monatZu = hausMonatZu, nachlesen = hausNachlesen, bettHaus = hausBetten, fahrtHaus = hausFahrten, personenHaus = hausPersonen } = {}) {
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
  /** Le Kasten posé repart, s'il est resté tel quel. */
  async function kastenWeg({ weekTag, baustelle, neu, inhalt, wer }) {
    const w = await (await repo()).readWeek(weekTag, { basis: false });
    if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
    if (w.blocks[neu]) { const tage = [0, 1, 2, 3, 4, 5, 6].filter((d) => txt(w.blocks[neu].titles && w.blocks[neu].titles[d])); const zu = await monatZu(monate(w, tage)); if (zu) return nein("monat_geschlossen", zu); }
    const r = await schreiben(weekTag, (s) => { const x = kastenUrteil(s, neu, inhalt); if (x) return x; s.blocks.pop(); return s; });
    if (!r.ok) return r;
    await verlauf({ aktion: "schicht_geloescht", ref: weekTag, vorher: baustelle, details: { woche: weekTag, block: neu, ueber: "zwilling", rueckgaengig: true, freigegebenVon: txt(wer) || null } });
    return { ok: true };
  }
  const kastenUrteil = (s, neu, inhalt) => { const n = s.blocks[neu];
    if (!n || kastenBild(n) !== inhalt) return nein("geaendert", "In der neuen Baustelle wurde schon etwas geändert. Sie wird nicht gelöscht. Sieh bitte im Plan nach.");
    return s.blocks.length - 1 !== neu ? nein("geaendert", "Danach kam noch eine Baustelle in den Plan. Lösch diese Baustelle bitte dort von Hand.") : null; };
  return {
    [ZP_TUER.NEHMEN]: async ({ weekTag, baustelle, uhrzeit, tage, zeilen, material = [], adresse = "", betten = [], fahrten = null, gesehen, plan = "", von: wer } = {}) => {
      if (!txt(weekTag) || !txt(baustelle) || !liste(tage).length || !liste(zeilen).length) return nein("unvollstaendig", "Der Plan ist nicht vollständig. Es wird nichts eingetragen.");
      const w = await (await repo()).readWeek(weekTag, { basis: false });
      if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
      if (wocheBild(w) !== gesehen) return nein("geaendert", GEAENDERT);
      const zu = await monatZu(monate(w, tage)); if (zu) return nein("monat_geschlossen", zu);
      let neu = null;
      const r = await schreiben(weekTag, (s) => { if (wocheBild(s) !== gesehen) return nein("geaendert", GEAENDERT); s.blocks.push(kastenAus({ baustelle, uhrzeit, tage, zeilen, material, adresse })); neu = s.blocks.length - 1; return s; });
      if (!r.ok) return r;
      const n = r.woche.blocks[neu];
      if (!n || !liste(n.titles).some((t) => txt(t) === txt(baustelle))) return nein(FEHLT.code, FEHLT.text);
      const offen = liste(n.pers).reduce((s, p) => s + tage.filter((d) => !txt(p.perDay && p.perDay[d] && (p.perDay[d].abgerechnet || p.perDay[d].gemeldet))).length, 0);
      await verlauf({ aktion: "schichten_angelegt", ref: weekTag, nachher: baustelle, details: { woche: weekTag, block: neu, neu: [neu], zielPlan: plan, tage, posten: zeilen.length, offen, geplant: geplantAus(tage, zeilen), material: liste(material).length, ueber: "zwilling", freigegebenVon: txt(wer) || null } });
      let reserviert = null;
      if (liste(betten).length) {
        //  deuxième pas : les lits. Un refus reprend tout, dans l'ordre inverse, et dit quel pas a manqué.
        const h = await bettHaus(), b = await bettenReservieren(betten, { ...h, von: wer });
        if (!b.ok) {
          const z = b.bleiben.length ? { ok: false } : await kastenWeg({ weekTag, baustelle, neu, inhalt: kastenBild(n), wer });
          const grund = `Unterkunft: ${txt(b.text).replace(/\.?$/, ".")}`;
          return z.ok ? { ...nein("schritt_unterkunft", `${grund} ${b.unklar ? "" : "Nichts bleibt eingetragen: "}Die Baustelle ist wieder aus dem Plan genommen.${b.unklar ? " Ob ein Bett doch eingetragen wurde, ist nicht bestätigt: Sieh bitte in der Unterkunft nach." : ""}`), schritt: "unterkunft" }
            : { ...nein("schritt_unterkunft_offen", `${grund} Das Zurücknehmen ging nicht ganz: ${b.bleiben.length ? "Baustelle und ein Teil der Betten stehen noch." : "Die Baustelle steht noch im Plan."} Sieh bitte dort nach.`), schritt: "unterkunft", teil: true };
        }
        reserviert = b.betten;
      }
      let vorgeschlagen = null;
      if (fahrten && liste(fahrten.tage).length) {
        //  dernier pas : les trajets, seulement proposés. Même règle : un refus reprend tout, du dernier au premier.
        const h = await fahrtHaus(), f = await fahrtenVorschlagen({ weekTag, baustelle, fahrten }, { ...h, von: wer });
        if (!f.ok) {
          const steht = [], grund = `Fahrten: ${(txt(f.text) || "Die Antwort des Servers fehlt").replace(/\.?$/, ".")}`;
          if (!(await fahrtenZurueck(f.ergebnis, { ...h, von: wer })).ok) steht.push("Vorschläge für Fahrten");
          if (reserviert && !(await bettenZurueck(reserviert, { ...(await bettHaus()), von: wer })).ok) steht.push("Betten");
          if (!(await kastenWeg({ weekTag, baustelle, neu, inhalt: kastenBild(n), wer })).ok) steht.push("die Baustelle im Plan");
          if (steht.length) return { ...nein("schritt_fahrten_offen", `${grund} Das Zurücknehmen ging nicht ganz. Es stehen noch: ${steht.join(", ")}. Sieh bitte dort nach.`), schritt: "fahrten", teil: true };
          return { ...nein("schritt_fahrten", `${grund} ${f.unklar ? "Baustelle und Betten sind zurückgenommen. Ob Vorschläge doch gespeichert wurden, ist nicht bestätigt: Sieh bitte in der Fahrgemeinschaft nach." : "Nichts bleibt eingetragen: Alles ist wieder zurückgenommen."}`), schritt: "fahrten" };
        }
        vorgeschlagen = f.ergebnis;
      }
      return { ok: true, neu, inhalt: kastenBild(n), offen, ...(vorgeschlagen ? { fahrten: vorgeschlagen } : {}), ...(reserviert ? { betten: reserviert } : {}), hinweis: offen ? `${offen} ${offen === 1 ? "Posten ist" : "Posten sind"} offen geblieben.` : null };
    },
    [ZP_TUER.ZURUECK]: async ({ weekTag, baustelle, ergebnis, von: wer } = {}) => {
      const e = ergebnis || {};
      if (!Number.isInteger(e.neu)) return nein("nichts", "Hier ist nichts zurückzunehmen.");
      //  d'abord voir si le Kasten peut repartir : sinon trajets et lits restent avec lui ; puis du dernier pas au premier
      const w = await (await repo()).readWeek(weekTag, { basis: false });
      if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
      const x = kastenUrteil(w, e.neu, e.inhalt); if (x) return x;
      const gesendet = gesendetDa(w.blocks[e.neu]); let zellen = null;
      if (gesendet) { try { zellen = await zellenLesen(w, e.neu, baustelle, personenHaus); } catch (f) { console.warn("[ziel] Zusagen", f); return nein("nicht_gelesen", "Der Plan war schon gesendet, und die Zusagen sind gerade nicht lesbar. Es wird nichts zurückgenommen."); } }
      if (liste(e.betten).length || e.fahrten) {
        const f = e.fahrten ? await fahrtenZurueck(e.fahrten, { ...(await fahrtHaus()), von: wer }) : { ok: true };
        if (!f.ok && f.code !== "teilweise") return nein("schritt_fahrten", `Fahrten: ${txt(f.text).replace(/\.?$/, ".")} Baustelle und Betten bleiben.`);   // « teilweise » : quelqu'un a déjà de nouveaux Vorschläge, les nôtres sont partis
        const z = !liste(e.betten).length ? { ok: true } : await bettenZurueck(e.betten, { ...(await bettHaus()), von: wer });
        if (!z.ok) return nein("schritt_unterkunft", `Unterkunft: ${txt(z.text).replace(/\.?$/, ".")} Die Baustelle bleibt im Plan.${e.fahrten ? " Die Vorschläge für Fahrten sind schon zurückgenommen." : ""}`);
      }
      const r = await kastenWeg({ weekTag, baustelle, neu: e.neu, inhalt: e.inhalt, wer });
      if (!r.ok || !zellen) return r.ok ? { ok: true } : r;
      const ja = new Set(zellen.filter((z) => z.zugesagt).map((z) => z.maId)), ohne = new Set(zellen.filter((z) => !ja.has(z.maId)).map((z) => z.maId));
      try { await (await personenHaus()).sagen(zellen); } catch (f) { console.warn("[ziel] Personen", f); return { ok: true, hinweis: "Der Plan war schon gesendet. Ob alle Personen Bescheid wissen, ist nicht bestätigt: Sag es ihnen bitte selbst." }; }
      const leute = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;
      return { ok: true, hinweis: ["Der Plan war schon gesendet.", ja.size ? `${leute(ja.size)} mit Zusage ${ja.size === 1 ? "hat" : "haben"} die Nachricht bekommen, dass der Einsatz entfällt.` : "", ohne.size ? `${leute(ohne.size)} ohne Zusage ${ohne.size === 1 ? "bekommt" : "bekommen"} keine eigene Nachricht: Die Schicht steht nicht mehr in ihrem Plan.` : ""].filter(Boolean).join(" ") };
    },
  };
}
