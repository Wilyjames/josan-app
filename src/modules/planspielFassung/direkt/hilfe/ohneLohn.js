// PLANSPIEL-FASSUNG, DIRECT : les coûts des maisons Finanzen, Geschäftsführung et Statistik, SANS la paie (contrat : « Paie d'une personne : ni lue, ni montrée »).
//  L'hôte lit ces maisons par le livre de la Statistik, qui charge les taux, les exceptions et le compte d'heures de chacun. Ici, la même forme
//  { rent, rechnungen, kostenListe } vient de statistik/baustellenKosten1222.js : aucun taux n'est lu, seule entre la somme de travail déjà déposée
//  par Baustelle. Elle manque pour une Baustelle qui a des Schichten ? Ses Kosten sont alors « nicht gelesen », jamais un total trop bas.
//  Le calcul par projet est celui du Teil `wirtschaft` (même K.einmal), relu à chaque passage : l'hôte, lui, le garde toute la journée.
const euro = (ct) => (Number.isFinite(ct) ? ct / 100 : 0);

/** PUR : une ligne de baustellenKostenLesen → la ligne que lit ergebnisseAuszug. */
export function zeileOhneLohn(z) {
  const fehlt = z.arbeitFehlt === true || !Number.isFinite(z.kosten), da = Number.isFinite(z.erloes);
  return { baustelle: z.baustelle, anr: z.anr, kunde: z.kunde, erloes: z.erloes, eingegangen: z.eingegangen, margeBasis: z.margeBasis, pauschalUmlage: euro(z._ct && z._ct.pauschal),
    kosten: fehlt ? null : z.kosten, gewinn: fehlt || !da ? null : Math.round((z.erloes - z.kosten) * 100) / 100, erloesFehlt: z.erloes === 0 && z.kosten > 0, lohnkostenFehlen: fehlt };
}

/** Les lectures de W3 (host/innenW3Lesen1222.js#W3_LESER) que le direct remplace. */
export function leserOhneLohn(K) {
  return {
    statistik: (spanne) => K.einmal("bau:kosten:" + spanne.von.slice(0, 4), async () => {
      const [B, W, S, L, WO, D] = await Promise.all([import("../../../statistik/baustellenKosten1222.js"), import("../../../planspiel1215/host/wirtschaftLesen1222.js"), import("../../../statistik/sammler.js"), import("../../../statistik/logic.js"), import("../../../../lib/woche.js"), import("../../../../lib/dates.js")]);
      const T = W.TUEREN, tags = await B.oder(T.wochenListe), jahr = spanne.von.slice(0, 4); let st = null;
      if (!Array.isArray(tags)) return null;
      const weeks = []; for (let i = 0; i < tags.length; i += 60) weeks.push(...((await B.oder(() => T.wochen(tags.slice(i, i + 60)))) || []));
      if (weeks.filter(Boolean).length < tags.length) return null;   // une semaine manque : une somme de l'année serait trop basse
      const reg = await B.oder(() => T.kv("state:rechnreg", { stand: "", rows: [] }));
      const k = await B.baustellenKostenLesen({ weeks, rechnreg: reg, heute: K.heute, tueren: { ...T, statistik: async () => (st = await T.statistik()) } });
      if (!k || !st || !reg) return null;
      const zeilen = ((k.jahre.find((j) => j.jahr === jahr) || {}).zeilen || []).map(zeileOhneLohn);
      // les Kosten dans l'ordre du livre ; une Unterkunft va à la Baustelle des Schichten de ses jours : chaque Schicht porte donc sa date
      const alle = [...st.abgeleiteteKosten, ...st.fuhrparkKosten, ...st.verwaltungKosten, ...st.eigeneKosten], schichten = WO.allEinsaetze({ weeks }).map((e) => ({ ...e, date: D.dayDate(e.monday, e.tag) })).filter((e) => e.date);
      const kostenListe = L.kostenZuordnungListe({ kostenPositionen: S.unterkunftBelegungenAufloesen(alle, schichten), decisions: st.zuordnungen || {}, einstellungen: st.einstellungen, baustellen: zeilen.map((z) => z.baustelle) });
      return { rent: { zeilen }, rechnungen: reg.rows || [], kostenListe };
    }),
    wirtschaft: async ({ heute, kosten }) => {
      const [{ wirtschaftLesen }, { oder }] = await Promise.all([import("../../../planspiel1215/host/wirtschaftLesen1222.js"), import("../../../statistik/baustellenKosten1222.js")]);
      const r = await K.einmal(`wirtschaft:${kosten}`, () => oder(() => wirtschaftLesen({ heute, kosten }))); return r && r.bild;
    },
  };
}
