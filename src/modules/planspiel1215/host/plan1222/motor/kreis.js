// ============================================================
//  PLANSPIEL 1222 · MOTOR — l'écart suivi jusqu'à la mesure (audit AU-3.10, 9.7, 4.2l) : pour chacun des sept maillons,
//  gemessen → Ziel → Regel → Schritt → Kontrolle, puis « darf das Ziel sich anpassen ? » et pourquoi. PUR.
//   · les nombres : l'état commun (app.stunde, contrat stunde/_vertrag.js) ; ici aucun Soll, aucun Ist, aucun écart n'est calculé ;
//   · les gestes et ce qui court : stoerungen.js ; l'adaptation après quatre semaines : la recommandation du morceau regler/ ;
//   · un objectif n'est proposé que si la mesure est récente, qu'un geste aide, et que rien ne court déjà (jamais de relance double) ;
//   · Lohn : montré, jamais proposé. Estimé et « en vue » ont leur propre trait (linie), dit par la légende.
// ============================================================
import { obj, arr, txt, zeitMs, zeitDe, dauerDe, mehrzahl, platz, REGEL_PLATZ, STUNDE } from "./_form.js";

export const FRISCH_STUNDEN = 24;   // une mesure plus vieille ne porte aucun objectif nouveau
export const LINIEN = Object.freeze([{ id: "voll", text: "gemessen" }, { id: "gestrichelt", text: "geschätzt" }, { id: "gepunktet", text: "kommt erst oder ist nicht gelesen" }]);
const F = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }), std = (n) => `${F.format(n)} Std.`;
const zahl = (v) => typeof v === "number" && Number.isFinite(v);
/** La recommandation de regler/ qui vient de l'histoire (tenu quatre semaines, jamais atteint) ; une simple reprise de la valeur dérivée n'en est pas une. */
const AUS_VERLAUF = /vier Wochen in Folge|noch nie erreicht/;

function zielUrteil(g, { mess, da, laeuft, regler, jetzt, unter, wartet, anders }) {
  if (g.nr === 1) return { art: "bleibt", text: "Nein. Hier zählt der Auftrag, und den ändert nur der Kunde mit euch." };
  if (g.nr === 6) return { art: "mensch", text: "Den Lohn macht immer ein Mensch. Der Zwilling schlägt hier kein Ziel vor." };
  if (!zahl(mess.ist)) return { art: "nein", text: "Kein neues Ziel: Es gibt hier noch keine Messung." };
  const t = zeitMs(mess.istZeit); if (t == null) return { art: "nein", text: "Kein neues Ziel: Die Uhrzeit der Messung ist nicht gelesen." };
  if (mess.geschaetzt) return { art: "nein", text: "Kein neues Ziel: Der Wert ist nur geschätzt." };
  if (jetzt - t > FRISCH_STUNDEN * STUNDE) return { art: "nein", text: `Kein neues Ziel: Die letzte Messung ist älter als ${FRISCH_STUNDEN} Stunden.` };
  if (unter && laeuft.length) return { art: "warten", text: `Warten: ${mehrzahl(laeuft.length, "Ablauf läuft", "Abläufe laufen")} hier schon. Erst messen, dann neu anstoßen.` };
  const e = regler && obj(regler.empfohlen) && AUS_VERLAUF.test(txt(regler.empfohlen.warum)) ? regler.empfohlen : null;
  if (e) return { art: "vorschlag", text: `Vorschlag: ${txt(e.text)}. ${txt(e.warum)}`, darf: obj(regler.darf) && regler.darf.ja === true };
  if (unter) return { art: "bleibt", text: da.length || anders ? "Das Ziel bleibt. Erst den Schritt oben erledigen." : "Das Ziel bleibt. Der Zwilling kennt hier gerade keinen Schritt, der hilft." };
  if (wartet) return { art: "bleibt", text: "Das Ziel bleibt. Erst zählen, wenn die offenen Stunden gemessen sind." };
  return { art: "bleibt", text: regler ? "Das Ziel bleibt. Für ein höheres Ziel muss es vier Wochen in Folge gehalten werden." : "Das Ziel bleibt. Der Verlauf der letzten Wochen ist nicht gelesen." };
}

export function kreisModell({ stunde = null, stoerungen = null, ziele = null } = {}, { jetzt = 0 } = {}) {
  const S = obj(stunde) ? stunde : null, G = S && arr(S.glieder), warten = S && arr(S.wirdGelesen) && S.wirdGelesen.length ? S.wirdGelesen : null;
  if (!G || !G.length || warten) return { gelesen: false, laedt: !!warten, zeilen: null, linien: LINIEN, satz: warten ? `Wird gelesen: ${warten.join(", ")}.` : "Ziele und Messungen: nicht gelesen.", nichtGelesen: warten ? [] : [{ id: "stunde", text: "Ziele und Messungen" }] };
  const s = obj(stoerungen) && stoerungen.gelesen ? stoerungen : null, hier = (l, nr) => (arr(l) || []).filter((x) => x.platz && x.platz.id === `g${nr}`);
  const zeilen = G.map((g) => {
    const mess = obj(g.messung) ? g.messung : {}, istDa = zahl(mess.ist), zielDa = zahl(mess.soll) && !g.nochNichtFaellig, ab = zahl(mess.abstandStunden) ? mess.abstandStunden : null, unter = ab != null && ab > 0,
      fehlt = istDa && zielDa ? mess.soll - mess.ist : 0, wartet = !unter && ab != null && fehlt >= 0.05;   // sous le Ziel, mais le reste est encore en route : ni « erreicht », ni perdu
    const da = s ? hier(s.da, g.nr) : [], laeuft = s ? hier(s.laeuft, g.nr) : [], voraus = s ? hier(s.voraus, g.nr) : [], tun = da.find((x) => x.schirm) || da[0] || null;
    const regler = (arr(ziele) || []).find((r) => r.id === `soll.glied.${g.nr}`) || null, eng = obj(S.engpass) && S.engpass.nr === g.nr ? S.engpass : null;
    const u0 = eng && arr(eng.ursachen) && eng.ursachen.length ? eng.ursachen[0] : null, ursache = u0 ? txt(u0.text) : null, anders = u0 && REGEL_PLATZ.has(u0.regel) ? platz("bedingung", REGEL_PLATZ.get(u0.regel)) : null,   // la cause se règle dans une condition
      t = zeitMs(mess.istZeit), H = obj(mess.sollHerkunft) ? txt(mess.sollHerkunft.text) : "";
    const schritte = [
      { id: "gemessen", name: "Gemessen", linie: !istDa ? "gepunktet" : mess.geschaetzt ? "gestrichelt" : "voll", text: istDa ? `${std(mess.ist)}${mess.geschaetzt ? " (geschätzt)" : ""} ${txt(obj(S.fenster) ? S.fenster.text : "")}`.trim() + "." : zahl(g.nichtErfasstStunden) ? `Noch nicht erfasst, ${std(g.nichtErfasstStunden)} warten.` : "Nicht gelesen.", quelle: istDa ? `${txt(mess.istQuelle) || "Quelle nicht gelesen"}${t != null ? `, ${zeitDe(t)}` : ""}` : txt(mess.nichtGelesen) || null },
      { id: "ziel", name: "Ziel", linie: zahl(mess.soll) ? "voll" : "gepunktet", text: g.nochNichtFaellig ? "Noch nichts fällig." : g.nr === 1 && !zahl(mess.soll) ? "Der Auftrag selbst ist der Anfang. Er hat kein eigenes Ziel." : zielDa ? `${std(mess.soll)}${ab == null ? "" : unter ? `, es fehlen ${std(ab)}` : wartet ? `, ${std(fehlt)} sind noch unterwegs` : ", erreicht"}.` : "Nicht gelesen.", quelle: H || null },
      { id: "regel", name: "Regel", linie: "voll", text: g.nr === 6 ? "Der Zwilling zeigt nur. Ein Mensch gibt frei." : ab == null ? "Ohne Ziel und Messung urteilt der Zwilling nicht." : unter ? `Unter dem Ziel: handeln.${eng ? " Hier gehen gerade die meisten Stunden verloren." : ""}` : wartet ? "Noch ist nichts verloren: auf die offenen Stunden warten." : "Im Ziel: nur beobachten.", quelle: ursache ? `Ursache: ${ursache}` : null },
      { id: "schritt", name: "Schritt", linie: tun || laeuft.length || anders ? "voll" : "gepunktet", text: !s ? "Nicht gelesen." : anders ? `Zuerst die Ursache lösen: ${anders.name}.${tun ? ` Danach: ${tun.titel}.` : ""}` : tun ? `${tun.titel}${da.length > 1 ? ` und ${da.length - 1} weitere` : ""}.` : laeuft.length ? `${mehrzahl(laeuft.length, "Ablauf läuft", "Abläufe laufen")} schon.` : "Gerade ist kein Schritt offen.", quelle: tun ? [tun.verantwortlich && tun.verantwortlich.length ? `Zuständig: ${tun.verantwortlich.join(", ")}` : "Zuständig: niemand eingetragen", laeuft.length ? `${laeuft.length} in Bearbeitung` : null].filter(Boolean).join(" · ") : null, schirm: g.nr === 6 ? null : (tun && tun.schirm) || null, ort: g.nr !== 6 && anders ? { geh: anders.id, name: anders.name } : null },
      ...(voraus.length ? [{ id: "voraus", name: "In Sicht", linie: "gepunktet", text: `${voraus[0].titel}${voraus.length > 1 ? ` und ${voraus.length - 1} weitere` : ""}.`, quelle: voraus[0].wann || null }] : []),
      { id: "kontrolle", name: "Kontrolle", linie: obj(g.totzeit) && zahl(g.totzeit.medianStunden) ? (g.totzeit.beobachter ? "gestrichelt" : "voll") : "gepunktet", text: obj(g.totzeit) && zahl(g.totzeit.medianStunden) ? `Ob es geholfen hat, zeigt die nächste Messung meist nach ${dauerDe(g.totzeit.medianStunden * STUNDE)}.` : `Wie lange es bis zur nächsten Messung dauert, ist nicht gemessen.${txt(g.totzeitFehlt) ? ` ${txt(g.totzeitFehlt)}` : ""}`, quelle: null },
    ];
    return { id: `g${g.nr}`, nr: g.nr, name: txt(g.label), unter, eng: !!eng, ton: ab == null ? "ungelesen" : unter ? "abweichung" : wartet ? "wartet" : "gut", kurz: !istDa ? "nicht gelesen" : zielDa ? `${mess.geschaetzt ? "geschätzt " : ""}${F.format(mess.ist)} von ${std(mess.soll)}` : `${mess.geschaetzt ? "geschätzt " : ""}${std(mess.ist)}`, schritte, anpassen: zielUrteil(g, { mess, da, laeuft, regler, jetzt, unter, wartet, anders }) };
  });
  const u = zeilen.filter((z) => z.unter).length, ng = zeilen.filter((z) => z.ton === "ungelesen" && z.nr !== 1).length;
  return { gelesen: true, laedt: false, zeilen, linien: LINIEN, satz: `${u ? `${mehrzahl(u, "Stufe liegt", "Stufen liegen")} unter dem Ziel.` : "Keine gemessene Stufe liegt unter dem Ziel."}${ng ? ` ${mehrzahl(ng, "Stufe hat", "Stufen haben")} noch kein Urteil.` : ""}`, nichtGelesen: [] };
}
