const P0 = "/src/modules/planspiel1215/host/plan1222/"; const OZ = await L(P0 + "optimum/zwillingModell.js");
const std = (min) => (min == null ? null : Math.round(min / 6) / 10);
const H = OZ.heuteLesen(EINK); globalThis.HEUTEROT2 = H;
const E = OZ.wocheHolen(EINK).welt.engagements, jm = EINK.jetzt; const mm = (e) => e.posten.reduce((n, p) => n + p.anzahl, 0); const sch = (a, b) => { const l = E.filter((e) => e.segment.von < b && e.segment.bis > a); return [l.length, l.reduce((n, e) => n + mm(e), 0)]; };
const tagEnde = Math.floor(Date.parse("2026-12-22T23:00:00Z") / 60000);
const aus = { jetzt: jm, schluessel: Object.keys(H).join(','), sch1: sch(jm, jm + 60), schHeute: sch(jm, tagEnde), sch7: sch(jm, jm + 7 * 1440), beginnt: E.filter((e) => e.segment.von >= jm && e.segment.von < jm + 60).map((e) => [e.engagementId, e.baustelle, e.segment.von, e.segment.bis]), endet: E.filter((e) => e.segment.bis >= jm && e.segment.bis < jm + 60).length,
  rot: H.punkte.map((p) => ({ titel: p.titel, text: p.text, ab: p.rotText, handeln: p.handelnText, eid: p.engagementIds[0], stunden: std(p.minuten), geste: p.geste ? p.geste.text : null, schonRot: p.schonRot })) };
FS.writeFileSync(S + '/final/echt/app/kommt-1h-neu.json', JSON.stringify(aus));
return { n: aus.rot.length, sch1: aus.sch1, schHeute: aus.schHeute, beginnt: aus.beginnt.length, endet: aus.endet, stunden: aus.rot.map((r) => r.stunden), schonRot: aus.rot.map((r) => r.schonRot ? 1 : 0), ab: aus.rot.map((r) => r.ab) };
