const { leseplanBauen } = await import("/root/wt-gel/scripts/v10/lauf4/ecran/leseplan.mjs");
const r = leseplanBauen();
console.log("passagen=" + r.anzahl.passagen + " lesungen=" + r.anzahl.lesungen + " tage=" + r.anzahl.tage);
