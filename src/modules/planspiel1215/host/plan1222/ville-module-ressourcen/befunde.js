// ============================================================
//  PLANSPIEL 1222 · ville-module-ressourcen/ — les Befunde que l'app calcule mais ne mettait pas dans la forme commune (purs).
//  Chacun s'appuie sur la règle existante (faktVorschlaege, kontenPruefung, traegerOhneRecht, tagesBuendeln, wartendeVorbereitungen,
//  lektionenFuerLage, diagnose) ; ici, seulement leur mise en lignes. Jamais le texte d'un message privé, jamais une donnée de paie.
// ============================================================
const l = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const t = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t(iso)); return m ? `${m[3]}.${m[2]}.` : ""; };
export const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const bau = (zeilen, { titel, ruhig, sub = "", zahl }) => ({ titel, sub, ruhig: !zeilen.length, ruhigText: ruhig, zeilen,
  zahlen: [{ n: zeilen.length, text: zahl, ton: zeilen.some((z) => z.ton === "rot") ? "rot" : zeilen.length ? "orange" : "ok" }] });

/** Notation : des points PROPOSÉS depuis les faits enregistrés ; la décision reste humaine. */
export function notationBefund(vorschlaege, namen = new Map()) {
  const z = l(vorschlaege).map((x) => ({ key: x.key, tag: tag(x.seit), klein: "seit", wer: namen.get(x.mitarbeiterId) || "Eine Person", was: "Punkt vorgeschlagen", grund: `${x.notiz}: ${x.delta} Punkte vorgeschlagen, noch nicht entschieden`, warum: ["Aus einem erfassten Fakt, mit seiner Quelle.", "Gebucht wird erst nach einer Entscheidung mit Begründung."], ton: "orange" }));
  return bau(z, { titel: n1(z.length, "Punkt aus erfassten Fakten vorgeschlagen", "Punkte aus erfassten Fakten vorgeschlagen"), ruhig: "Kein erfasster Fakt ohne Vorschlag", zahl: "Vorschläge offen" });
}

/** Un compte de l'app sans dossier personnel : `faelle` de kontoOhneAkteMessen (jamais une adresse). */
export function kontoBefund(messung) {
  if (!messung || !Array.isArray(messung.faelle)) return null;
  const z = messung.faelle.map((f, i) => ({ key: f.id, tag: "", klein: "Konto", wer: `Konto ${i + 1}`, was: "ohne Personalakte", grund: t(f.text) || "Konto ohne Personalakte", ton: "orange" }));
  return bau(z, { titel: n1(z.length, "Konto ohne Personalakte", "Konten ohne Personalakte"), ruhig: "Jedes Konto hat seine Personalakte", zahl: "Konten ohne Akte" });
}
/** Titulaire ou Vertretung sans le droit : la liste de traegerOhneRechtListe. */
export function traegerBefund(liste) {
  if (!Array.isArray(liste)) return null;
  const z = liste.map((x) => ({ key: x.id, tag: "", klein: x.stand === "vertretung" ? "Vertretung" : "Hauptträger", wer: x.person, was: x.funktion, grund: `Das Recht „${x.rechtLabel}“ fehlt`, warum: x.ablaeufe && x.ablaeufe.length ? [`Betrifft: ${x.ablaeufe.slice(0, 5).join(", ")}${x.ablaeufe.length > 5 ? ` und ${x.ablaeufe.length - 5} weitere Abläufe` : ""}`] : [], ton: x.stand === "vertretung" ? "orange" : "rot" }));
  return bau(z, { titel: n1(z.length, "Zuständigkeit ohne das nötige Recht", "Zuständigkeiten ohne das nötige Recht"), ruhig: "Jeder Träger und jede Vertretung hat das nötige Recht", zahl: "ohne Recht" });
}

/** Les cloches du profil : regroupées par sujet et par jour (tagesBuendeln), triées ; seules celles à traiter arrêtent. */
export function glockenBefund(glocken, { tagesBuendeln, istOffen }) {
  const offen = l(glocken).filter(istOffen), zeilen = tagesBuendeln(offen);
  const z = zeilen.map((x, i) => { const n = Number(x.anzahl) || 1, k = x.prioritaet === "kritisch"; return { key: t(x.id || x.key) || `g${i}`, tag: tag(x.created_at || x.ts || x.tag), klein: n > 1 ? `${n} gleiche zusammengefasst` : "", wer: t(x.titel || x.typ) || "Mitteilung", was: "", grund: k ? "Wartet auf „Zur Kenntnis genommen“" : "Noch nicht gelesen", warum: ["Eine Mitteilung je Ereignis und Profil. Ist die Abweichung erledigt, geht sie von allein aus."], ton: k ? "rot" : "orange" }; });
  return { ...bau(z, { titel: n1(z.length, "Mitteilung wartet auf dich", "Mitteilungen warten auf dich"), ruhig: "Keine Mitteilung wartet auf dich", zahl: "zu erledigen" }),
    zahlen: [{ n: z.length, text: "zu erledigen", ton: z.some((x) => x.ton === "rot") ? "rot" : z.length ? "orange" : "ok" }, { n: offen.length - z.length, text: "durch Zusammenfassen gespart", ton: "ok" }, { n: l(glocken).length - offen.length, text: "gelesen oder erledigt", ton: "ok" }] };
}

/** Les tâches ouvertes nées dans le Team-Chat, seulement celles de MES fils ; le texte reste dans le fil. */
export function chatAufgabenBefund(post, { meine, heute }) {
  const z = l(post).filter((m) => m.art === "aufgabe" && !(m.aufgabe && (m.aufgabe.erledigt === true || m.aufgabe.status === "erledigt")) && !m.zurueckgenommen && meine(m)).map((m) => {
    const f = /^\d{4}-\d{2}-\d{2}/.test(t(m.faellig)) ? t(m.faellig).slice(0, 10) : "", spaet = f && f < heute;
    return { key: t(m.id), tag: tag(f || m.ts), klein: f ? "fällig" : "gesendet", wer: t(m.titel) || "Aufgabe aus dem Chat", was: m.verweis && t(m.verweis.label) ? t(m.verweis.label) : "", grund: spaet ? "Fälligkeit ist vorbei, noch nicht erledigt" : "Noch nicht erledigt", warum: [m.verweis ? "Die Nachricht hängt an diesem Objekt." : "Die Nachricht nennt keine Schicht und keine Baustelle."], ton: spaet ? "rot" : "orange" };
  });
  return bau(z, { titel: n1(z.length, "Aufgabe aus dem Chat offen", "Aufgaben aus dem Chat offen"), ruhig: "Keine Aufgabe aus dem Chat offen", zahl: "Aufgaben offen" });
}

/** Josan (Assistent) : ce qu'il a préparé et qui attend le « Ja ». */
export function assistentBefund(wartend, alle) {
  if (!Array.isArray(wartend)) return null;
  const z = wartend.map((v, i) => ({ key: `${t(v.dauerauftragId) || i}|${t(v.faelligAm)}`, tag: tag(v.faelligAm), klein: "vorbereitet", wer: t(v.satz) || "Vorbereitung", was: "", grund: "Wartet auf dein Ja", warum: ["Josan hat es vorbereitet; ausgeführt wird erst nach deinem Ja."], ton: "orange" }));
  return { ...bau(z, { titel: n1(z.length, "Vorbereitung wartet auf dein Ja", "Vorbereitungen warten auf dein Ja"), ruhig: "Nichts wartet auf dein Ja", zahl: "warten auf dein Ja" }),
    zahlen: [{ n: z.length, text: "warten auf dein Ja", ton: z.length ? "orange" : "ok" }, { n: l(alle).length - z.length, text: "schon beantwortet", ton: "ok" }] };
}

/** Les leçons gardées qui valent pour les chantiers de cette semaine et de la suivante (lektionenFuerLage). */
export function erfahrungBefund(lektionen, gesamt) {
  const z = l(lektionen).map((x) => ({ key: `${x.bereich}|${x.id}`, tag: "", klein: "Lehre", wer: x.baustelle || "Baustelle", was: x.text, grund: x.stand === "treffen" ? "Gilt für diese Baustelle: jetzt daran denken" : `Passt vielleicht: ${x.fehlt.length ? `${x.fehlt.join(", ")} unbekannt` : "nicht sicher"}`, warum: x.kunde ? [`Kunde: ${x.kunde}`] : [], ton: x.stand === "treffen" ? "ok" : "info" }));   // un rappel n'arrête rien : il passe, il est dit
  const gilt = z.filter((x) => x.ton === "ok").length;
  return { titel: gilt ? n1(gilt, "Lehre gilt für die Baustellen dieser und der nächsten Woche", "Lehren gelten für die Baustellen dieser und der nächsten Woche") : "Keine Lehre betrifft die Baustellen dieser und der nächsten Woche",
    sub: "", ruhig: !gilt, ruhigText: gesamt ? "Keine Lehre betrifft die Baustellen dieser und der nächsten Woche" : "Noch keine Lehre festgehalten", zeilen: z, zahlen: [{ n: gesamt, text: "Lehren im Gedächtnis", ton: "ok" }, { n: gilt, text: "gelten jetzt", ton: gilt ? "info" : "ok" }] };
}

/** Diagnose : les contrôles que la ville n'a pas les données pour faire ne sont pas une panne ; ils se font dans l'écran. */
export function nurHierGeprueft(b, ungeprueft = []) {
  const u = new Set(ungeprueft), zeilen = l(b.zeilen).map((z) => (String(z.key).startsWith("n|") && u.has(String(z.key).slice(2)) ? { ...z, tag: "", klein: "", grund: "Wird nur im Modul Diagnose geprüft", ton: "info" } : z));
  const offen = zeilen.filter((z) => z.ton !== "info").length;
  return { ...b, zeilen, titel: offen ? b.titel : "Kein Fehler in 24 Stunden auf diesem Gerät", ruhig: !offen, ruhigText: "Kein Fehler in 24 Stunden auf diesem Gerät", zahlen: l(b.zahlen).map((z) => (z.text === "Kontrollen gemessen" ? { ...z, text: "Kontrollen hier gemessen", ton: "ok" } : z)) };
}
