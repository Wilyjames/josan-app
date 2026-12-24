// MA-3 (24.12.2026) — LES PORTES DE LA JOURNÉE (ma3.js) : les gestes de la carte de la Schicht (planGesten.js) et la feuille Bautagebuch (repository.js). Tout se charge au « Ja ».
import { nein, txt } from "../handelnBueroHilfe.js";

export function ma3Tueren(K, tuer, finde, WEG) {
  /** Le « Ja » donné sans réseau (jaWarten1224.js) arrive plus tard avec SON heure (`am`) : par la file des statuts, qui la porte au serveur. */
  const nachgereicht = async (x, a) => {
    const [{ statusParken, statusWartende }, { wartendeStatusSenden, fehlerWort }, { checkinRef }, { supabase }] = await Promise.all([import("../../antraege/statusWarteschlange.js"), import("../../antraege/checkinStatus.js"), import("../../antraege/logic.js"), import("../../../supabase.js")]);
    const s = await supabase.auth.getSession(), konto = s && s.data && s.data.session && s.data.session.user && s.data.session.user.id, ref = checkinRef(x.week, x.e, K.me && K.me.id); if (!konto) return nein("nicht_bereit", "Du bist gerade nicht angemeldet. Es ist nichts gemeldet.");
    if (a.st === "feierabend" && a.anw && a.anw.st === "vorort" && a.anw.ts) statusParken({ konto, ref, status: "vorort", am: a.anw.ts }); if (!statusParken({ konto, ref, status: a.st, am: a.am })) return nein("kein_platz", "Auf dem Telefon ist kein Platz. Es ist nichts gemeldet.");
    await wartendeStatusSenden(); const z = statusWartende().find((y) => y.konto === konto && y.ref === ref && y.status === a.st); if (z && z.abgelehnt) return nein("nicht_gemeldet", fehlerWort(z.abgelehnt) || "Der Server hat diese Meldung nicht angenommen.");
    await K.mutiereAnwesen(x.e.id, { st: a.st, ts: a.am, name: K.name }).catch(() => {}); return { ok: true };
  };
  /** « Vor Ort », « Feierabend » : `praesenz` ne rend rien, elle dit à l'écran ; ce qu'elle dit d'un refus revient sur la carte. */
  const praesenz = async (a) => {
    const x = finde(a); if (!x) return WEG; if (typeof K.mutiereAnwesen !== "function") return nein("nicht_bereit", "Deine Schicht ist gerade nicht bereit. Es ist nichts gemeldet."); if (a.am) return nachgereicht(x, a); const { praesenz: P } = await import("../../maDesign2/plan/planGesten.js"); let warn = "", wort = "", gerufen = false;
    const { statusMelden } = await import("../../antraege/checkinStatus.js"); await P({ e: x.e, s: a.st, week: x.week, me: K.me, name: K.name, mutiereAnwesen: K.mutiereAnwesen, anw: a.anw || null, statusMelden: (z) => { gerufen = true; return (K.statusMelden || statusMelden)(z); }, toast: (t, art) => { if (art === "warn" || art === "err") warn = txt(t); else wort = txt(t); } });
    if (!gerufen) return nein("laeuft", "Diese Meldung läuft gerade schon."); return warn ? nein("nicht_gemeldet", warn) : { ok: true, ...(wort ? { hinweis: wort } : {}) };
  };
  /** L'annonce du Sakra, collègue par collègue, attendue : un refus se dit, avec ce qui est déjà parti. */
  const team = async (a) => {
    const x = finde(a); if (!x) return WEG; if (typeof K.mutiereAnwesen !== "function") return nein("nicht_bereit", "Deine Schicht ist gerade nicht bereit. Es ist nichts gemeldet."); const [{ weekEinsaetze }, { durchfuehrungRepository }, { isoDay }] = await Promise.all([import("../../../lib/woche.js"), import("../../durchfuehrung/repository.js"), import("../../../lib/dates.js")]);
    const leute = weekEinsaetze(x.week).filter((k) => (a.leute || []).includes(k.id) && k.block === x.e.block && k.tag === x.e.tag); if (leute.length !== (a.leute || []).length) return WEG; const da = [];
    for (const k of leute) {
      const ts = a.am || new Date().toISOString();
      try { await K.mutiereAnwesen(k.id, { st: "anwesend", ts, name: K.name, von: "sakra", grund: null }, { heute: isoDay(new Date(ts)), melderTeam: x.e.baustelle || "" });
        await durchfuehrungRepository.sakraMeldung({ weekTag: x.week.tag, bi: x.e.block, d: x.e.tag, pi: k.pi, schichtDatum: x.tag, baustelle: x.e.baustelle, name: k.name, melder: K.name, status: "anwesend", vorher: null }); da.push(txt(k.name)); }
      catch (e) { return nein("nicht_gemeldet", `${da.length ? `Gemeldet: ${da.join(", ")}. ` : ""}${txt(k.name)} ist nicht gemeldet. Bitte melde den Rest auf der Schichtkarte.`); }
    }
    return { ok: true };
  };
  /** La feuille du jour est relue, la ligne s'ajoute à la Leistung ; rien d'autre ne change. Une première entrée reprend le Personal du plan, comme la feuille. */
  const buch = async (a) => {
    const x = finde(a); if (!x) return WEG; const [{ bautagebuchRepository: R, ausstehend, ortSchluessel }, L, { weekEinsaetze }] = await Promise.all([import("../../bautagebuch/repository.js"), import("../../bautagebuch/logic.js"), import("../../../lib/woche.js")]); const ort = { weekTag: x.week.tag, block: x.e.block, tag: x.e.tag };
    try {
      const wartet = ausstehend().find((y) => ortSchluessel(y) === ortSchluessel(ort)), dort = wartet ? { ...wartet.eintrag, id: wartet.id } : await R.schichtLesen(ort); const team = weekEinsaetze(x.week).filter((k) => k.block === x.e.block && k.tag === x.e.tag && k.id !== x.e.id).map((k) => ({ id: k.maId, name: k.name, funktion: k.funktion }));
      const alt = dort ? { wetter: dort.wetter, temperatur: dort.temperatur, leistung: dort.leistung, behinderungen: dort.behinderungen, maengel: dort.maengel, fotos: dort.fotos, personal: dort.personal } : { personal: L.personalAusSchicht({ funktion: x.e.funktion, team }, K.me) }; const basis = L.eintragFormen(alt), zeilen = basis.leistung ? basis.leistung.split("\n") : [];
      if (zeilen.includes(a.text)) return { ok: true, schon: true }; const r = await R.speichern({ id: (dort && dort.id) || L.neueEintragId(), ...ort, eintrag: { ...basis, leistung: [...zeilen, a.text].join("\n") }, basis }); return r && (r.gespeichert || r.wartet) ? { ok: true } : nein("nicht_gespeichert", "Der Eintrag ist nicht gespeichert. Bitte versuch es gleich noch einmal.");
    } catch (e) { return nein("nicht_gespeichert", e && e.ohneNetz ? "Ohne Netz kann Wily den Eintrag von heute nicht lesen. Öffne bitte das Bautagebuch, dort wartet dein Text auf das Netz." : `${txt(e && e.message) || "Der Eintrag ist nicht gespeichert"}. Es ist nichts geschrieben.`); }
  };
  return { maPraesenz: tuer(praesenz), maTeamDa: tuer(team), maBautagebuch: tuer(buch) };
}
