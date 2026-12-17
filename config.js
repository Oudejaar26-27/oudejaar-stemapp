/* Instellingen van de stemapp. Pas hier namen, gerechten en de koppeling aan.
   Let op: gasten, gerechten en punten staan ook in google-sheets/Code.gs.
   Wijzig je ze hier, wijzig ze dan ook daar. */
window.STEMAPP = {
  titel: 'Oudejaar bij de Megancks',

  // URL van de Google Apps Script web-app (eindigt op /exec).
  // Leeg = demomodus: stemmen blijven dan enkel op het eigen toestel.
  apiUrl: 'https://script.google.com/macros/s/AKfycbxLX1rVyneq9Tx0xb5hDOyFlaI6Uf_iyVbmPQh7KQHRCmLjNSJp0-S2PeIReCA9re44/exec',

  gasten: ['Evy', 'Lowie', 'Soraya', 'Meganck', 'Emelie', 'Kints'],
  aantalWinnaars: 1,
  punten: [5, 4, 3, 2, 1], // elke gast kiest een top 5: plaats 1 tot 5

  // De volgorde van de categorieën op het stemscherm.
  categorieen: [
    { cat: 'Vlees', titel: 'Vlees' },
    { cat: 'Stoofpotje', titel: 'Stoofpotjes' },
    { cat: 'Vis', titel: 'Vis' }
  ],

  gerechten: [
    { id: 'v1', cat: 'Vis', naam: "Gebakken zalm met kruidenkorst dugléré" },
    { id: 'v2', cat: 'Vis', naam: "Noordzeevispannetje" },
    { id: 'v3', cat: 'Vis', naam: "Duet van tongrolletjes en coquille sancerre garnaalsaus" },
    { id: 'v4', cat: 'Vis', naam: "Stoofpotje van vis en langoustine met kreeftensaus" },
    { id: 'm1', cat: 'Vlees', naam: "Italiaans varkenshaasje met mascarpone" },
    { id: 'm2', cat: 'Vlees', naam: "Winters varkenshaasje met fijne groenten en willy good mosterd" },
    { id: 'm3', cat: 'Vlees', naam: "Orloff van de chef" },
    { id: 'm4', cat: 'Vlees', naam: "Varkenshaasje in jachtsaus" },
    { id: 'm5', cat: 'Vlees', naam: "Parelhoenfilet met porto en druifjes" },
    { id: 'm6', cat: 'Vlees', naam: "Winterse gevulde kalkoenrollade porto-veenbessensaus" },
    { id: 'm7', cat: 'Vlees', naam: "Gegrilde kipfilet met suprême saus" },
    { id: 'm8', cat: 'Vlees', naam: "Kalkoenfilet met romige champignonsaus" },
    { id: 'm9', cat: 'Vlees', naam: "Hertenkalffilet grand veneur" },
    { id: 'm10', cat: 'Vlees', naam: "Iberico gebraad porto-veenbessensaus" },
    { id: 'm11', cat: 'Vlees', naam: "Speenvarken in jachtsaus" },
    { id: 'm12', cat: 'Vlees', naam: "Kalfsfilet mignon fine champagne" },
    { id: 'm13', cat: 'Vlees', naam: "Beenham koude groenten" },
    { id: 'm14', cat: 'Vlees', naam: "Beenham warme groenten" },
    { id: 's1', cat: 'Stoofpotje', naam: "Hertenstoofpotje" },
    { id: 's2', cat: 'Stoofpotje', naam: "Varkenswangetjes op wijze van de chef" },
    { id: 's3', cat: 'Stoofpotje', naam: "Kalkoenstoofpotje" },
    { id: 's4', cat: 'Stoofpotje', naam: "Oosters kippenstoofpotje" },
    { id: 's5', cat: 'Stoofpotje', naam: "Goulash" },
    { id: 's6', cat: 'Stoofpotje', naam: "Balletjes in tomatensaus" },
    { id: 's7', cat: 'Stoofpotje', naam: "Balletjes in madeirasaus" },
    { id: 's8', cat: 'Stoofpotje', naam: "Vol-au-vent" },
    { id: 's9', cat: 'Stoofpotje', naam: "Vol-au-vent van hoevekip met mousseline en kalfzwezerik" },
    { id: 's10', cat: 'Stoofpotje', naam: "Boeuf bourguignon" }
  ]
};
