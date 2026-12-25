// ============================================================
//  ZIEL → PLAN · LES TRAJETS DU MÊME « JA » (ZWILLING-SMART-4, T4, 24.12.2026 ; décision de COORD) : seulement des VORSCHLÄGE.
//  Les Schichten d'un plan neuf ne sont pas confirmées : une voiture ne l'est donc pas non plus. Le calcul et l'écriture sont ceux de la
//  maison Fahrgemeinschaft (assistent/voll1224/haus-fahrten.js : `vorschlaegeFuer`, `fahrtenPlanen` avec `fest: false`). Aucune personne
//  n'est prévenue : seul le bureau voit les Vorschläge. Calculés après les lits, parce qu'un lit change le point de départ.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);
const haus = () => import("../assistent/voll1224/haus-fahrten.js");
const hausDarf = async (drole, schreibRechte) => (await import("../../lib/roles.js")).darfSchreiben("fahrgemeinschaft", drole, schreibRechte) === true;
const isoTag = (montag, d) => new Date(Date.parse(`${montag}T12:00:00Z`) + d * 864e5).toISOString().slice(0, 10);

/** L'ordre (lits compris) → le même avec les trajets à proposer, ou la phrase qui dit pourquoi il n'y en a pas. N'écrit rien. */
export async function mitFahrten(a, stand, { drole = "", schreibRechte = null, rechnen = null, darf = hausDarf } = {}) {
  if (!a || !a.ok) return a;
  const [{ einsetzen }, { montagVon }, { wocheEntpacken }] = await Promise.all([import("./uebernehmenTuer.js"), import("./uebernehmen.js"), import("../v2/ziel/lesen/wocheEntpacken.js")]);
  const w = wocheEntpacken(L(stand && stand.weeks).find((x) => x && x.tag === a.args.weekTag)), montag = montagVon(w); if (!w || !montag) return a;
  //  une voiture à plusieurs demande deux personnes le même jour (règle de la maison)
  const tage = a.args.tage.filter((d) => a.args.zeilen.filter((z) => z.perDay[d] && z.perDay[d].maId).length > 1).map((d) => isoTag(montag, d)); const bericht = (stand, text) => ({ ...a.nachJa, fahrten: { stand, text } }); if (!tage.length) return { ...a, nachJa: bericht("nichts", "Je Tag höchstens eine Person: kein gemeinsames Auto nötig") };
  const sagen = (s) => ({ ...a, nachJa: bericht("offen", s), offen: [s, ...a.offen] });
  if (!(await darf(drole, schreibRechte).catch(() => false))) return sagen("Dein Profil darf keine Fahrten vorschlagen. Das macht die Fahrgemeinschaft.");
  const danach = JSON.parse(JSON.stringify(w)); einsetzen(danach, a.args);   // la semaine telle que le « Ja » la laissera
  let r; try { r = await (rechnen || (await haus()).vorschlaegeFuer)({ weekTag: a.args.weekTag, baustelle: a.args.baustelle, tage, weeks: [{ ...w, monday: w.monday || montag, blocks: danach.blocks }], stamm: (stand && stand.sd) || {}, betten: L(a.args.betten) }); } catch (e) { console.warn("[ziel] Fahrten", e); r = null; }
  if (!r) return sagen("Die Fahrten sind nicht gelesen: es wird keine vorgeschlagen.");
  if (!r.autos) return sagen(`Es lässt sich kein gemeinsames Auto vorschlagen${r.ohne.length ? `: ${r.ohne[0]}${r.ohne.length > 1 ? ` und ${r.ohne.length - 1} weitere` : ""}` : ""}.`);
  return { ...a, nachJa: bericht("macht", `${r.autos} ${r.autos === 1 ? "Vorschlag" : "Vorschläge"}, noch nicht bestätigt`), args: { ...a.args, fahrten: { tage, profil: drole, schreibRechte } },
    zeilen: [...a.zeilen, ["Fahrten", `${r.autos} ${r.autos === 1 ? "Vorschlag" : "Vorschläge"}, noch nicht bestätigt`]],
    offen: a.offen.map((s) => s.replace("Unterkunft, Fahrzeug und Fahrt trägst du danach ein.", "Unterkunft trägst du danach ein, die Fahrten bestätigst du in der Fahrgemeinschaft.").replace("Fahrzeug und Fahrt trägst du danach ein.", "Die Fahrten bestätigst du in der Fahrgemeinschaft.")) };
}

/** Les portes de la maison, chargées au premier oui. */
export const hausFahrten = async () => { const m = await haus(); return { tueren: m.fgTueren(), rechnen: m.vorschlaegeFuer }; };

/** Après le Kasten et les lits : le calcul refait sur ce qui est vraiment écrit, puis proposé. → { ok, ergebnis } | { ok: false, text, ergebnis } */
export async function fahrtenVorschlagen({ weekTag, baustelle, fahrten }, { tueren, rechnen, von }) {
  let r; try { r = await rechnen({ weekTag, baustelle, tage: fahrten.tage }); } catch (e) { return { ok: false, text: txt(e && e.message) }; }
  if (!r) return { ok: false, text: "Die Fahrten sind nicht gelesen." };
  if (!r.ziele.length) return { ok: true, ergebnis: null };
  let x; try { x = await tueren.fahrtenPlanen({ fest: false, ziele: r.ziele, profil: fahrten.profil, schreibRechte: fahrten.schreibRechte, von }); } catch (e) { return { ok: false, unklar: true, text: txt(e && e.message) }; }
  if (x && x.ok) return { ok: true, ergebnis: x };
  return { ok: false, unklar: !x || (x.refus && x.refus.code === "antwort_fehlt"), text: (x && x.refus && x.refus.text) || "", ergebnis: x && L(x.ziele).length ? x : null };
}
/** Reprendre les Vorschläge. Rien n'avait été écrit : c'est fait. */
export async function fahrtenZurueck(ergebnis, { tueren, von }) {
  if (!ergebnis || !(L(ergebnis.neu).length || L(ergebnis.ziele).length)) return { ok: true };
  let r; try { r = await tueren.fahrtenPlanenZurueck({ ergebnis, von }); } catch (e) { r = { ok: false, refus: { text: txt(e && e.message) } }; }
  return r && r.ok ? { ok: true } : { ok: false, code: r && r.refus && r.refus.code, text: (r && r.refus && r.refus.text) || "Die Antwort des Servers fehlt." };
}
