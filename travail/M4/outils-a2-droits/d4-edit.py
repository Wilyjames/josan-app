import sys
p="src/modules/kraftstoff/repository.js"; L=open(p,encoding="utf8").read().split("\n")
def rep(i,old,new):
    assert L[i-1].count(old)>=1, (i,old); L[i-1]=L[i-1].replace(old,new,1)
rep(52,"zuordnungMitStatus }","zuordnungMitStatus, istGenehmigt }")
assert L[2768]=='    const S = norm(await sGet(FUELREQ_KEY, null));'
L[2768]='    const S = norm(await sGet(FUELREQ_KEY, null)); const rgAn = rueckzahlungNurGenehmigtAn(readFromKarte());   // D4 rueckzahlung-garde (train 39, ex-201000, preuve ACCEPTÉ 54d382bcd) : sous read_from["kraftstoff:rueckzahlung_nur_genehmigt"] = "an" ; AUS (défaut) : rien ne change'
assert L[2769]=='    if ((S.rueckzahlungen || []).some((r) => r.anfrageId === anfrageId && r.status === "offen"))'
L[2769]='    if ((S.rueckzahlungen || []).some((r) => (rgAn ? (r && r.anfrageId === anfrageId && r.status !== "storniert") : (r.anfrageId === anfrageId && r.status === "offen"))))   // D4 (T2, C1) sous EIN : une Anfrage, UNE Rückforderung tant qu elle n est pas storniert (= écran rueckzahlungsFaelle « schon », = serveur trg_12)'
assert L[2779]=='    if (!aRueck) throw new Error("Anfrage nicht gefunden");'
L[2779]='    if (!aRueck) throw new Error("Anfrage nicht gefunden"); if (rgAn && !istGenehmigt(aRueck.status)) throw new Error(RUECKZAHLUNG_NUR_GENEHMIGT_TEXT + " (Status " + (aRueck.status || "–") + ")");   // D4 (e4rr) sous EIN : l écran ne propose que les Anfragen genehmigt ; la porte et le serveur (trg_12) aussi'
assert L[3659].startswith("export function belegNurEigeneAn(karte)")
L[3659]+=' export const RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER = "kraftstoff:rueckzahlung_nur_genehmigt"; export const RUECKZAHLUNG_NUR_GENEHMIGT_TEXT = "Rückzahlung nur für eine genehmigte Anfrage"; export function rueckzahlungNurGenehmigtAn(karte) { return !!karte && typeof karte === "object" && karte[RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER] === "an"; }   // D4 rueckzahlung-garde (train 39) : AUS par défaut'
open(p,"w",encoding="utf8").write("\n".join(L))
