/* Alle pop-upteksten van de stemapp. Pas ze hier gerust aan.
   - eerste: de pop-up wanneer een gast dat gerecht op plaats 1 zet.
     Vlees en stoofpotjes krijgen lof. Vis krijgt de kop "visKop" en wat plagerij.
   - combos: de pop-up wanneer de top 5 aan een voorwaarde voldoet.
     "ids" + "min": minstens zoveel van deze gerechten staan in de top 5.
     "cat" + "min": minstens zoveel gerechten van die categorie staan in de top 5.
     De eerste combo in de lijst die past, wint. Elke pop-up komt maar één keer per gast. */
window.STEMAPP_GRAPPEN = {
  visKop: 'Vis, meent ge da nu?!',
  knoppen: ['Ik sta erachter', 'Laat mij gerust', 'Zwijg en noteer', 'Dat is democratie'],

  eerste: {
    // Vis: plagen
    v1: 'Zalm op 1. Ge weet dat er ook vlees op de kaart staat?',
    v2: 'Een vispannetje. Op oudejaar. Wie heeft u dat aangedaan?',
    v3: 'Tongrolletjes en coquille: chique vis, maar het blijft vis.',
    v4: 'Vis in een stoofpotje. Twee fouten in één gerecht.',
    // Vlees: lof
    m1: 'Mamma mia, wat een keuze! De chef geeft u een kus.',
    m2: 'Willy Good op 1. Good, Willy. Zeer good.',
    m3: 'Orloff! Een klassieker voor mensen met klasse.',
    m4: 'Jachtsaus. Wie hier tegen stemt, heeft geen hart.',
    m5: 'Parelhoen met druifjes. Zo, zo, hier zit een fijnproever.',
    m6: 'Kalkoenrollade! Bij u is het elke dag Kerstmis. Terecht.',
    m7: 'Kip met suprême saus: simpel en altijd raak. Gelijk hebt ge.',
    m8: 'Romige champignonsaus. Gij hebt het leven begrepen.',
    m9: 'Hertenkalf grand veneur. Een keuze van adel. Buig, volk.',
    m10: 'Iberico! ¡Olé! Smaak hebt ge, dat is nu bewezen.',
    m11: 'Speenvarken! Een feest is pas een feest met een varken erbij.',
    m12: 'Fine champagne! Pinkje omhoog, ge hebt het verdiend.',
    m13: 'Beenham! Altijd goed. Zelfs met koude groenten.',
    m14: 'Beenham met warme groenten: de knuffel onder de gerechten.',
    // Stoofpotjes: lof
    s1: 'Hertenstoofpotje: de winter in een potje. Schoon gekozen.',
    s2: 'Wangetjes! Hier spreekt een kenner.',
    s3: 'Kalkoenstoofpotje. Origineel! De chef is ontroerd.',
    s4: 'Oosters op oudejaar. De wereldreiziger van de tafel.',
    s5: 'Goulash! Egészségedre! Dat warmt het hart.',
    s6: 'Balletjes in tomatensaus. Het kind in u heeft gelijk.',
    s7: 'Balletjes in madeira: balletjes met een diploma.',
    s8: 'Vol-au-vent. Klassiek. De bomma is fier op u.',
    s9: 'Vol-au-vent de luxe. Gij weet wat goed is.',
    s10: 'Boeuf bourguignon. Oh là là, un connaisseur.'
  },

  // De pop-up wanneer een gast zijn flop kiest: het gerecht dat hij absoluut niet wil.
  // Vis als flop krijgt lof. Vlees of een stoofpotje als flop krijgt plagerij.
  // Per categorie kiest de app willekeurig één van de teksten.
  flop: {
    Vis: { kop: 'Vis als flop. Goed zo!', teksten: ['Eindelijk iemand met gezond verstand.', 'Weg met de vis. De chef knikt goedkeurend.', 'Geen vis voor u. Zo kennen we u.'] },
    Vlees: { kop: 'Amai, vlees als flop?', teksten: ['Dat arme gerecht heeft u niets misdaan.', 'De slager leest mee, hé.', 'Ge moogt het zeggen, maar we noteren het.'] },
    Stoofpotje: { kop: 'Een stoofpotje als flop?', teksten: ['Een stoofpotje afwijzen op oudejaar. Koud hart.', 'De bomma is in haar eer gekrenkt.', 'Daar is uren op geroerd, hé.'] }
  },
  // Een eigen flop-tekst voor één gerecht gaat voor op de tekst van de categorie.
  flopGerecht: {
    m13: 'Koude groenten als flop. Begrijpelijk, we zeggen niets.',
    s6: 'Tegen balletjes stemmen. Wie doet nu zoiets?',
    s9: 'Bang van kalfszwezerik? Toegegeven, het klinkt eng.'
  },

  // Combinaties verschijnen als korte melding onderaan, zonder knop.
  combos: [
    { sleutel: 'noordzee', cat: 'Vis', min: 4, kop: 'Ahoi, kapitein', tekst: 'Heel de Noordzee zit in uw top 5. Moeten we iemand bellen?' },
    { sleutel: 'stoof5', cat: 'Stoofpotje', min: 5, kop: 'Vijf stoofpotjes', tekst: 'Gezelligheid kent geen tijd. Schoon.' },
    { sleutel: 'beenham2', ids: ['m13', 'm14'], min: 2, kop: 'Twee keer beenham', tekst: 'Een mens met een plan.' },
    { sleutel: 'balletjes2', ids: ['s6', 's7'], min: 2, kop: 'Balletjes en balletjes', tekst: 'Het kind in u regeert. En het regeert goed.' },
    { sleutel: 'volauvent2', ids: ['s8', 's9'], min: 2, kop: 'Dubbel vol-au-vent', tekst: 'Gij weet wat ge wilt. Respect.' },
    { sleutel: 'hert2', ids: ['m9', 's1'], min: 2, kop: 'De jager is thuis', tekst: 'Hertenkalf en hertenstoofpotje in één top 5.' },
    { sleutel: 'kalkoen3', ids: ['m6', 'm8', 's3'], min: 3, kop: 'Drie keer kalkoen', tekst: 'Kerstmis heeft gewonnen.' },
    { sleutel: 'kip3', ids: ['m7', 's4', 's9'], min: 3, kop: 'Kip, kip en kip', tekst: 'Tok tok. Goed gekozen.' },
    { sleutel: 'porto3', ids: ['m5', 'm6', 'm10'], min: 3, kop: 'Drie keer porto', tekst: 'Schol!' },
    { sleutel: 'jacht2', ids: ['m4', 'm11'], min: 2, kop: 'Twee keer jachtsaus', tekst: 'De jager in u is wakker.' },
    { sleutel: 'varken4', ids: ['m1', 'm2', 'm4', 'm10', 'm11', 'm13', 'm14', 's2'], min: 4, kop: 'Knor van geluk', tekst: 'Vier keer varken in uw top 5.' },
    { sleutel: 'europa', ids: ['s5', 's10'], min: 2, kop: 'Europese top', tekst: 'Goulash en boeuf bourguignon: Europa is het eens.' },
    { sleutel: 'vis2', cat: 'Vis', min: 2, kop: 'De visclub vergadert', tekst: 'Twee vissen in de top 5. Zonder ons, als het kan.' },
    { sleutel: 'vlees5', cat: 'Vlees', min: 5, kop: 'Zo hoort het', tekst: 'Vijf keer vlees, nul vis.' }
  ]
};
