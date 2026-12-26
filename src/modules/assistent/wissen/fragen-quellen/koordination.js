// JOSAN · source des questions KOORDINATION (S1-FRAGEN) : la même lecture que Aufgaben, Überwachung et Ziele. Lecture seule ; une lecture tombée rend null.
import { verlaufAkteur } from "../../../../lib/verlauf.js";

export const QUELLEN = {
  /** Z1 25.12 : die Tagesberichte des Teams, mit der Rechnung des Leitwerks (teamKennzahlen) ; nur die Leitung, der Server hält die Grenze. */
  async tagesberichte(ctx, f) {
    if (ctx && ctx.drole === "qm") {   // S2 26.12 : das QM liest seinen Schirm « Tagesbericht · Stand » ; der Server hält die Grenze (höchstens 62 Tage)
      const [{ tagesberichtRepository, istFehler }, { standListe }, { kontenNamenLesen }, { berichtZeit }] = await Promise.all([import("../../../tagesbericht/repository.js"), import("../../../tagesbericht/erinnerung.js"), import("../../../tagesbericht/kontenNamen.js"), import("../../../../lib/assistent/wissen/fragen/leser/leitwerk1225.js")]);
      const z = berichtZeit(f), [st, namen] = await Promise.all([tagesberichtRepository.standLesen({ von: z.von, bis: z.bis }), kontenNamenLesen()]); if (!st || istFehler(st) || !Array.isArray(st.personen)) return null;
      const g = standListe(st, namen || {}), alle = [...g.verzug, ...g.aktuell], sum = (k) => alle.reduce((n, p) => n + (k === "offen" ? p.offen.length : p[k]), 0), soll = sum("soll");
      return { gesamt: { offen: sum("offen"), soll, erfasst: sum("erfasst"), quote: soll ? sum("erfasst") / soll : null }, personen: alle.map((p) => ({ name: p.name, offen: p.offen.length, offeneTage: p.offen })) };
    }
    if (!ctx || !["chefin", "master"].includes(ctx.drole)) return null;
    const [{ tagesberichtRepository, istFehler }, { teamKennzahlen }, { kontenNamenLesen }, { nameAusEmail }, { berlinTag }, { berichtZeit }] = await Promise.all([import("../../../tagesbericht/repository.js"), import("../../../tagesbericht/logic.js"), import("../../../tagesbericht/kontenNamen.js"),
      import("../../../../lib/roles.js"), import("../../../../lib/dates.js"), import("../../../../lib/assistent/wissen/fragen/leser/leitwerk1225.js")]);
    const z = berichtZeit(f), [team, namen] = await Promise.all([tagesberichtRepository.team({ von: z.von, bis: z.bis }), kontenNamenLesen()]);
    if (!team || istFehler(team) || !Array.isArray(team.personen)) return null;
    const k = teamKennzahlen(team, z.von, z.bis, berlinTag(new Date()));
    return { gesamt: k.gesamt, personen: k.personen.map((p) => ({ name: (namen || {})[p.profil_id] || nameAusEmail(p.email || "") || "ohne Namen", offen: p.offen, offeneTage: p.offeneTage })) };
  },
  async kooListe(ctx) {
    const { koordinationRepository } = await import("../../../koordination/repository.js"), a = verlaufAkteur() || {};
    const d = await koordinationRepository.uebersicht({ drole: ctx.drole || "", akteur: a.name || "" });
    return d && !d.leseFehler && Array.isArray(d.todos) && Array.isArray(d.ziele) ? { todos: d.todos, ziele: d.ziele } : null;
  },
  /** Z1 25.12 : der Vertretungsplan des Leitwerks, mit der Rechnung seines Schirms (planProjizieren) ; je Zelle der Name statt der Kennung. */
  async vertretungsplan(ctx, f) {
    if (!ctx || !["chefin", "master"].includes(ctx.drole)) return null;
    const [{ vertretungRepository, tagesberichtRepository, istFehler }, { planProjizieren }, { kontenNamenLesen }, { nameAusEmail }, { berlinTag }, { vertretungZeit }] = await Promise.all([import("../../../tagesbericht/repository.js"), import("../../../tagesbericht/vertretungQuelle.js"), import("../../../tagesbericht/kontenNamen.js"),
      import("../../../../lib/roles.js"), import("../../../../lib/dates.js"), import("../../../../lib/assistent/wissen/fragen/leser/leitwerk1225.js")]);
    const z = vertretungZeit(f), heute = berlinTag(new Date()), [plan, namen, team] = await Promise.all([vertretungRepository.planLesen({ von: z.von, bis: z.bis }), kontenNamenLesen(), tagesberichtRepository.team({ von: heute, bis: heute })]);
    const p = !plan || istFehler(plan) ? null : planProjizieren(plan, { heute }); if (!p) return null;
    const mail = new Map((team && Array.isArray(team.personen) ? team.personen : []).map((m) => [m.profil_id, nameAusEmail(m.email || "")])), wer = (id) => (namen || {})[id] || mail.get(id) || "";
    return { tage: p.tage, funktionen: p.funktionen.map((x) => ({ name: x.name, zellen: Object.fromEntries(Object.entries(x.zellen).map(([d, c]) => [d, { art: c.art, wer: c.traeger[0] ? wer(c.traeger[0].profil_id) : "" }])) })) };
  },
  /** Z1 25.12 : was in « Entscheidungen & Abläufe » steht : laufende Abläufe, wartende Weitergaben, heute von selbst erledigt. Dieselben Karten (netzCockpit.js, kommAutopilot.js). */
  async netzAblaeufe(ctx) {
    if (!ctx || !["chefin", "master"].includes(ctx.drole)) return null;
    const [{ ablaufGesten, istFehler }, { laufKarte, problemKarten, autopilotSicht, automatikErledigt }, { automatikRepository }, { kommHeuteLesen }, { berlinTag }] = await Promise.all([import("../../../tagesbericht/ablaufRepository.js"), import("../../../tagesbericht/netzCockpit.js"), import("../../../tagesbericht/netzVorschlaege.js"),
      import("../../../tagesbericht/kommAutopilot.js"), import("../../../../lib/dates.js")]);
    const still = (p) => Promise.resolve().then(p).catch(() => null), [l, a, k] = await Promise.all([still(() => ablaufGesten.liste()), still(() => automatikRepository.heute()), still(() => kommHeuteLesen())]);
    if (!l || istFehler(l) || !Array.isArray(l.ketten)) return null;
    const auto = a && !istFehler(a) ? a : null, ap = auto && autopilotSicht(auto), komm = k && k.an === true ? k : null;
    return { laufen: l.ketten.map(laufKarte).filter(Boolean), wartet: problemKarten({ laufend: l.ketten, heute: berlinTag(new Date()) }).filter((p) => p.art === "weitergeben").map((p) => p.satz), selbst: ap ? ap.automatisch : auto ? automatikErledigt(auto) : null,
      komm: komm ? Number(komm.automatisch_heute) || 0 : null, kommWartet: komm && komm.wartet ? Number(komm.wartet.weitergaben) || 0 : 0 };
  },
  /** MA-3 26.12 (Vier Apps) : jeder offene Schritt der laufenden Abläufe, mit der Rechnung von « Wer ist dran? » (ville-passation/ergebnisse.js) : ein Schritt, der erst auf die Weitergabe wartet, hat noch keine Aufgabe.
   *  Was der Lohnbuchhaltung gehört, bleibt draußen, wie dort. Lesung gefallen : null. */
  async ablaufSchritte(ctx) {
    if (!ctx || !ctx.drole || ctx.drole === "mitarbeiter") return [];
    const [{ ablaufGesten, istFehler }, { ergebnisseVon }, { ohneZusatz }, { berlinTag }] = await Promise.all([import("../../../tagesbericht/ablaufRepository.js"), import("../../../planspiel1215/host/plan1222/ville-passation/ergebnisse.js"), import("../../../../lib/ablaufZusatz.js"), import("../../../../lib/dates.js")]);
    const l = await ablaufGesten.liste(), heute = berlinTag(new Date()); if (!l || istFehler(l) || !Array.isArray(l.ketten)) return null;
    return l.ketten.filter((e) => e && e.kette && !e.kette.abgebrochen).flatMap((e) => { const E = ergebnisseVon(e, heute), von = new Set(E.map((x) => x.nr)).size, name = ohneZusatz(String((e.kette.kontext.folge.modell || {}).name || "")) || "Ablauf";
      return E.filter((x) => x.stand !== "erledigt" && !["storniert", "verworfen"].includes(x.status) && x.profil !== "lohn").map((x) => ({ titel: x.titel, ablauf: name, nr: x.nr, von, stand: x.stand, frist: x.frist || "", profil: x.profil || "", grund: x.grund || "" })); });
  },
  /** RECHT 8 (Chef, 24.12.2026, 18:44) — was auf die Geschäftsführung wartet : je Titel die Zahl, vom SERVER (zwilling_wartet_auf_gf_1224, Migration 20261224010600 : nie Lohn, nie Gesundheit, kein Inhalt).
   *  Gelesen für die vier Profile, die der Server erlaubt : dieselbe Zahl für alle. Lesung gefallen, Funktion nicht da, nicht erlaubt : null. */
  async gfWartet(ctx) {
    if (!ctx || !["teamleiter", "chefin", "master", "qm"].includes(ctx.drole)) return null;
    try { const { supabase } = await import("../../../../supabase.js"); const { data, error } = await supabase.rpc("zwilling_wartet_auf_gf_1224"); if (error || !Array.isArray(data)) return null;
      return data.map((z) => ({ titel: String(z.titel || ""), anzahl: Number(z.anzahl) || 1, frist: z.frist ? String(z.frist).slice(0, 10) : "" })).filter((z) => z.titel); } catch { return null; }
  },
};
