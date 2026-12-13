/* ---------- Teema 2: koordinaadid ja digikaardid (õpik lk 30–37) ---------- */
const KITEMS = [
  { key: 'k:laius', name: 'Geograafiline laius' },
  { key: 'k:pikkus', name: 'Geograafiline pikkus' },
  { key: 'k:poolkerad', name: 'Poolkerad ja tähised' },
  { key: 'k:kaardivork', name: 'Kaardivõrk ja koordinaadid' },
  { key: 'k:gps', name: 'GPS' },
  { key: 'k:aadress', name: 'Aadress ja haldusüksused' },
  { key: 'k:ruudud', name: 'Aadressiruudud' },
  { key: 'k:kihid', name: 'Kaardikihid' },
  { key: 'k:interaktiivne', name: 'Interaktiivne kaart' },
  { key: 'k:gis', name: 'GIS ja digikaartide kasutus' }
];
KITEMS.forEach(i => { i.type = 'k'; BY[i.key] = i; });

// kohad (laius, pikkus kraadides; lõuna- ja läänepoolkera negatiivsed)
const PLACES = [
  { id: 'pakri', name: 'Pakri tuletorn', lat: 59 + 23 / 60 + 15 / 3600, lon: 24 + 2 / 60 + 16 / 3600, note: 'Õpiku lk 31 näide: 59° 23′ 15″ pl ja 24° 02′ 16″ ip.' },
  { id: 'greenwich', name: 'Greenwichi tähetorn', lat: 51.4778, lon: -0.0015, note: 'Siit läbib nullmeridiaan ehk algmeridiaan.' },
  { id: 'quito', name: 'Ekvaatori monument (Ecuador)', lat: -0.0022, lon: -78.4558, note: 'Ecuadori riiginimi tuleneb ekvaatorist.' },
  { id: 'tallinn', name: 'Tallinn', lat: 59.44, lon: 24.75 },
  { id: 'reykjavik', name: 'Reykjavík', lat: 64.15, lon: -21.94 },
  { id: 'newyork', name: 'New York', lat: 40.71, lon: -74.01 },
  { id: 'losangeles', name: 'Los Angeles', lat: 34.05, lon: -118.24 },
  { id: 'mehhiko', name: 'Mehhiko', lat: 19.43, lon: -99.13 },
  { id: 'rio', name: 'Rio de Janeiro', lat: -22.91, lon: -43.17 },
  { id: 'buenosaires', name: 'Buenos Aires', lat: -34.6, lon: -58.38 },
  { id: 'kaplinn', name: 'Kaplinn', lat: -33.92, lon: 18.42 },
  { id: 'kairo', name: 'Kairo', lat: 30.04, lon: 31.24 },
  { id: 'nairobi', name: 'Nairobi', lat: -1.29, lon: 36.82 },
  { id: 'moskva', name: 'Moskva', lat: 55.76, lon: 37.62 },
  { id: 'mumbai', name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { id: 'peking', name: 'Peking', lat: 39.9, lon: 116.41 },
  { id: 'tokyo', name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { id: 'singapur', name: 'Singapur', lat: 1.35, lon: 103.82 },
  { id: 'sydney', name: 'Sydney', lat: -33.87, lon: 151.21 },
  { id: 'auckland', name: 'Auckland', lat: -36.85, lon: 174.76 },
  { id: 'honolulu', name: 'Honolulu', lat: 21.31, lon: -157.86 },
  { id: 'anchorage', name: 'Anchorage', lat: 61.22, lon: -149.9 }
];
const GAME_PLACES = PLACES.filter(p => !['pakri', 'greenwich', 'quito'].includes(p.id));

// mõisteküsimused: k = oskus, q = küsimus, a = õige, w = valed, why = selgitus
const KQ = [
  { k: 'k:laius', q: 'Mis on geograafiline laius?', a: 'Nurkkaugus ekvaatorist', w: ['Nurkkaugus nullmeridiaanist', 'Kaugus Greenwichist kilomeetrites', 'Koha kõrgus merepinnast'], why: 'Laius näitab paiknemist ekvaatori ja pooluste suhtes. Seda mõõdetakse nurgana ekvaatoritasapinna suhtes.' },
  { k: 'k:laius', q: 'Mis on ekvaatori geograafiline laius?', a: '0°', w: ['90°', '180°', '45°'], why: 'Ekvaatoril on laius 0°, ekvaatorist kaugeimates punktides ehk poolustel 90°.' },
  { k: 'k:laius', q: 'Mis on põhjapooluse geograafiline laius?', a: '90° pl', w: ['0°', '180° pl', '90° ip'], why: 'Poolused on ekvaatorist kõige kaugemal, nende laius on 90°.' },
  { k: 'k:laius', q: 'Kuidas nimetatakse jooni, mis ühendavad sama geograafilise laiusega punkte?', a: 'Paralleelid ehk rööbikud', w: ['Meridiaanid ehk keskpäevajooned', 'Samakõrgusjooned', 'Ekvaatoritasapinnad'], why: 'Need jooned on paralleelsed nii ekvaatori kui ka üksteisega, seepärast on nende nimi paralleelid.' },
  { k: 'k:laius', q: 'Mis on poolused?', a: 'Punktid, kus maakera pöörlemistelg ristub maapinnaga', w: ['Maa kõige külmemad linnad', 'Kohad, kus ekvaator ja nullmeridiaan ristuvad', 'Maailma kõrgeimad mäetipud'], why: 'Poolused on punktid Maa vastaskülgedel, kus pöörlemistelg ristub maapinnaga.' },
  { k: 'k:laius', q: 'Mis on ekvaator?', a: 'Maakera poolitav kujuteldav joon, mis on mõlemast poolusest võrdsel kaugusel', w: ['Joon, mis ühendab pooluseid ja läbib Greenwichi', 'Kõige kuumem riik maailmas', 'Põhjapolaarjoone teine nimi'], why: 'Ekvaator on kujuteldav joon, mis jagab Maa põhja- ja lõunapoolkeraks.' },
  { k: 'k:pikkus', q: 'Mis on geograafiline pikkus?', a: 'Nurkkaugus nullmeridiaanist', w: ['Nurkkaugus ekvaatorist', 'Meridiaani pikkus kilomeetrites', 'Kaugus põhjapoolusest'], why: 'Pikkus näitab, kui kaugel ida või lääne pool nullmeridiaanist koht asub.' },
  { k: 'k:pikkus', q: 'Miks nimetatakse meridiaane ka keskpäevajoonteks?', a: 'Kogu joone ulatuses saabub keskpäev ühel ja samal hetkel', w: ['Need on joonistatud kaardi keskele', 'Need läbivad ekvaatorit alati keskpäeval', 'Päike on nende kohal alati seniidis'], why: 'Meridiaan ühendab pooluseid ja kogu tema ulatuses on keskpäev samal ajal.' },
  { k: 'k:pikkus', q: 'Kust läbib nullmeridiaan ehk algmeridiaan?', a: 'Greenwichi tähetornist Londonis', w: ['Pariisi Eiffeli tornist', 'Ecuadori ekvaatorimonumendist', 'Pakri tuletornist'], why: 'Nullmeridiaan on kokkuleppeline joon, mis läbib Londonis olevat Greenwichi tähetorni.' },
  { k: 'k:pikkus', q: 'Kui suur saab geograafiline pikkus kõige rohkem olla?', a: '180°', w: ['90°', '360°', '60°'], why: 'Ida- ja läänepikkusi loetakse kumbagi 0–180°. Kokku annavad need täisringi ehk 360°.' },
  { k: 'k:pikkus', q: 'Mille suhtes määratakse geograafilisi koordinaate?', a: 'Ekvaatori ja nullmeridiaani suhtes', w: ['Põhjapooluse ja Tallinna suhtes', 'Päikese ja Kuu suhtes', 'Mere ja maismaa piiri suhtes'], why: 'Laius on nurkkaugus ekvaatorist, pikkus nurkkaugus nullmeridiaanist.' },
  { k: 'k:poolkerad', q: 'Mida tähendab tähis „ll“?', a: 'Lõunalaius', w: ['Läänepikkus', 'Lõunapikkus', 'Läänelaius'], why: 'pl = põhjalaius, ll = lõunalaius, ip = idapikkus, lp = läänepikkus.' },
  { k: 'k:poolkerad', q: 'Mida tähendab tähis „ip“?', a: 'Idapikkus', w: ['Idalaius', 'Ingliskeelne pikkus', 'Ida poolus'], why: 'Nullmeridiaanist ida poole loetakse idapikkusi 0–180° (ip või E).' },
  { k: 'k:poolkerad', q: 'Mida tähendab ingliskeelne tähis W?', a: 'Läänepikkus (lp)', w: ['Lõunalaius (ll)', 'Idapikkus (ip)', 'Põhjalaius (pl)'], why: 'W = west, lääs. Ingliskeelsed tähised on N, S, E ja W.' },
  { k: 'k:poolkerad', q: 'Mis jagab Maa põhja- ja lõunapoolkeraks?', a: 'Ekvaator', w: ['Nullmeridiaan', 'Põhjapolaarjoon', '180. meridiaan'], why: 'Ekvaator on kummastki poolusest võrdsel kaugusel ja jagab Maa pooleks.' },
  { k: 'k:poolkerad', q: 'Mis jagab Maa ida- ja läänepoolkeraks?', a: 'Nullmeridiaan', w: ['Ekvaator', 'Põhjapöörijoon', 'Lõunapolaarjoon'], why: 'Nullmeridiaaniga on Maa jagatud ida- ja läänepoolkeraks.' },
  { k: 'k:poolkerad', q: 'Millistel poolkeradel asub Eesti?', a: 'Põhja- ja idapoolkeral', w: ['Põhja- ja läänepoolkeral', 'Lõuna- ja idapoolkeral', 'Lõuna- ja läänepoolkeral'], why: 'Eesti asub umbes 58–60° pl ja 22–28° ip, seega ekvaatorist põhjas ja nullmeridiaanist idas.' },
  { k: 'k:kaardivork', q: 'Mis on kaardivõrk?', a: 'Kaardile joonistatud paralleelide ja meridiaanide võrgustik', w: ['Kaardile joonistatud teede võrk', 'Satelliitide võrk ümber Maa', 'Ruudustik, mille ruutudel on tähed ja numbrid'], why: 'Kaardivõrk aitab määrata koha geograafilisi koordinaate.' },
  { k: 'k:kaardivork', q: 'Mitmeks minutiks jaotatakse üks kraad?', a: '60', w: ['100', '10', '360'], why: 'Kraadi saab jaotada 60 minutiks (′) ja minuti omakorda 60 sekundiks (″).' },
  { k: 'k:kaardivork', q: 'Pakri tuletorni laius on 59° 23′ 15″ pl. Mida tähistab 23′?', a: '23 minutit', w: ['23 sekundit', '23 kraadi', '23 kilomeetrit'], why: 'Märk ′ tähistab minutit ja märk ″ sekundit.' },
  { k: 'k:kaardivork', q: 'Kui tihti on kaardivõrgu jooned tavaliselt tõmmatud?', a: 'Iga 5°, 10° või 15° järel', w: ['Iga 1° järel', 'Iga 100 km järel', 'Iga 90° järel'], why: 'Iga täiskraadi ei näidata. Kui on vaja leida punkti joonte vahel, jaotatakse vahe silma järgi või joonlauaga.' },
  { k: 'k:kaardivork', q: 'Kumb kirjutatakse koordinaatides tavaliselt esimesena?', a: 'Geograafiline laius', w: ['Geograafiline pikkus', 'Kõrgus merepinnast', 'Kellaaeg'], why: 'Näiteks Pakri tuletorn: 59° 23′ 15″ pl (laius), 24° 02′ 16″ ip (pikkus).' },
  { k: 'k:gps', q: 'Mida tähendab lühend GPS?', a: 'Üleilmne asukoha määramise süsteem (Global Positioning System)', w: ['Geograafiline paralleelide süsteem', 'Geoinfosüsteem', 'Globaalne pildistamise satelliit'], why: 'GPS on satelliidisignaalidele toetuv üleilmne asukoha määramise süsteem.' },
  { k: 'k:gps', q: 'Mitu navigatsioonisatelliiti peab taevas olema, et GPS-i vastuvõtja saaks oma asukoha määrata?', a: 'Vähemalt neli', w: ['Üks', 'Kaks', 'Vähemalt kakskümmend'], why: 'Seade peab saama vähemalt neljalt satelliidilt segamatult signaale. Enamasti on neid rohkemgi.' },
  { k: 'k:gps', q: 'Mitu navigatsioonisatelliiti tiirleb kokku ümber Maa?', a: 'Üle 100', w: ['Neli', 'Umbes 10', 'Üle miljoni'], why: 'Õpiku järgi tiirleb ümber Maa üle 100 navigatsioonisatelliidi.' },
  { k: 'k:gps', q: 'Mida teeb GPS-i vastuvõtja?', a: 'Võtab satelliitidelt raadiosignaale ja arvutab nende põhjal oma koordinaadid', w: ['Saadab satelliidile fotosid', 'Joonistab paberkaardi', 'Mõõdab õhutemperatuuri'], why: 'Vastuvõtjad moodustavad süsteemi maapealse osa. Enamasti on vastuvõtja mobiiltelefonis.' },
  { k: 'k:aadress', q: 'Milleks jagunevad Eesti maakonnad?', a: 'Valdadeks ja linnadeks', w: ['Ainult küladeks', 'Osariikideks', 'Saarteks'], why: 'Eesti territoorium on jagatud maakondadeks, need omakorda valdadeks ja linnadeks.' },
  { k: 'k:aadress', q: 'Millisteks asulateks jaguneb valla territoorium?', a: 'Alevid, alevikud ja külad', w: ['Maakonnad', 'Linnaosad ja riigid', 'Talud ja tänavad'], why: 'Valla territoorium jaguneb väiksemateks asulateks: alevid, alevikud ja külad.' },
  { k: 'k:aadress', q: 'Miks kasutatakse igapäevaelus asukoha määramiseks enamasti aadressi?', a: 'Kohanimed jäävad kergemini meelde kui numbritest koosnev koordinaadipaar', w: ['Aadress on alati täpsem kui koordinaadid', 'Koordinaate ei saa kaardile kanda', 'Aadressis ei ole kunagi numbreid'], why: 'Aadressi järgi kannab postiljon kirju laiali ja taksojuht sõidab õige maja juurde.' },
  { k: 'k:aadress', q: 'Aadressis „Ute talu, Podmotsa küla, Setomaa vald, Võru maakond, Eesti“ – mis on Setomaa?', a: 'Vald', w: ['Küla', 'Maakond', 'Talu'], why: 'Podmotsa küla asub Setomaa vallas, mis kuulub Võru maakonda.' },
  { k: 'k:ruudud', q: 'Mis on aadressiruut?', a: 'Kaardi ruudustiku ruut, mille aadress on rea ja veeru tähis (nt C3)', w: ['Maja postiaadress', 'Kaardi mõõtkava', 'Geograafiliste koordinaatide paar'], why: 'Ala jaotatakse malelauataoliseks ruudustikuks ja igal ruudul on oma aadress.' },
  { k: 'k:ruudud', q: 'Kuidas leida atlasest kiiresti koht, kui tead selle nime?', a: 'Kasuta atlase lõpus olevat tähestikulist kohanimede registrit', w: ['Loe kõik kaardid läbi', 'Vaata atlase esikaant', 'Otsi kõige suuremalt kaardilt'], why: 'Registrist näed, millisel kaardilehel, millises reas ja veerus otsitav koht asub.' },
  { k: 'k:ruudud', q: 'Õpiku Tallinna kaardil asub Niguliste kirik aadressiruudus C3. Mida tähendab C?', a: 'Veergu', w: ['Rida', 'Kirikut', 'Koordinaate'], why: 'Täht näitab veergu ja number rida.' },
  { k: 'k:kihid', q: 'Mida sisaldab üks kaardikiht?', a: 'Sama tüüpi objektide paiknemist, näiteks ainult teid', w: ['Ühe riigi kõiki andmeid', 'Ainult kaardi pealkirja', 'Ühe kuu ilmaandmeid'], why: 'Iga kaardikiht sisaldab andmeid sama tüüpi objektide paiknemise kohta.' },
  { k: 'k:kihid', q: 'Kuidas saadakse digikaardil lõplik kaardipilt?', a: 'Kõik kihid pannakse õiges järjekorras üksteise peale', w: ['Kõik kihid joonistatakse käsitsi uuesti', 'Valitakse ainult üks kiht', 'Kihid trükitakse eraldi lehtedele'], why: 'Kihiline ülesehitus teeb digikaartide kujundamise mugavaks ja nendega töötamise hõlpsaks.' },
  { k: 'k:kihid', q: 'Mis kiht on õpiku Hiiumaa näites kõige peal?', a: 'Kaardikirjad', w: ['Reljeefi rasterpilt', 'Meri', 'Piirid'], why: 'Kirjad on kõige peal, et need jääksid loetavaks. Kõige all on reljeefi rasterpilt.' },
  { k: 'k:interaktiivne', q: 'Mis on interaktiivne kaart?', a: 'Kaart, millega kasutaja saab suhelda: anda käsklusi, mida ja kuidas näidata', w: ['Seinale riputatud paberkaart', 'Ainult satelliidifoto', 'Kaart, mida ei saa muuta'], why: 'Peaaegu kõik digikaardid on vähem või rohkem interaktiivsed. See on nende oluline eelis trükikaartide ees.' },
  { k: 'k:gis', q: 'Millised on GIS-i neli komponenti?', a: 'Ruumiandmed, riistvara, tarkvara ja väljaõppinud inimesed', w: ['Satelliidid, kaardid, atlased ja globused', 'Laius, pikkus, kõrgus ja aeg', 'Teed, asulad, veestik ja piirid'], why: 'Nende komponentide koosluses nimetatakse geoinfosüsteemiks ehk GIS-iks.' },
  { k: 'k:gis', q: 'Mis on digikaartide suurim väärtus?', a: 'Geograafilised andmed ehk ruumiandmed', w: ['Ilusad värvid', 'Arvutiekraan', 'Kaardi pealkiri'], why: 'Just ruumiandmed on digikaartide suurim väärtus.' },
  { k: 'k:gis', q: 'Kuidas nimetatakse tegevusvaldkonda, mis kasutab GIS-i geograafiliste ülesannete lahendamiseks ja kaartide koostamiseks?', a: 'Geoinformaatika', w: ['Astronoomia', 'Geoloogia', 'Meteoroloogia'], why: 'Geoinformaatikud kasutavad ruumiandmete analüüsimiseks ja kaartide tegemiseks keerukaid GIS-programme.' },
  { k: 'k:gis', q: 'Kuidas nimetatakse digikaarti, millel info liigub ajalises järjestuses nagu videoklipis?', a: 'Animeeritud kaart', w: ['Trükikaart', 'Kontuurkaart', 'Reljeefikaart'], why: 'Nii saab näidata näiteks rändlindude teekonda, õhusaaste levikut või merejää liikumist.' },
  { k: 'k:gis', q: 'Milleks kasutatakse reaalajas digikaarte?', a: 'Parajasti toimuvate protsesside jälgimiseks', w: ['Vanade kaartide hoidmiseks', 'Ainult arvutimängudes', 'Mägede kõrguse mõõtmiseks'], why: 'Näiteks saab jälgida sajupilvi, toidukulleri teekonda või elektrivõrgu rikkeid.' },
  { k: 'k:gis', q: 'Mis on trükikaardi eelis digikaardi ees?', a: 'Seda saab kasutada ilma lisaseadmeteta peaaegu igal pool', w: ['Seda saab suumida', 'Selle kihte saab sisse ja välja lülitada', 'See näitab reaalajas sajupilvi'], why: 'Trükikaart on ka ekraanist suurem ja ülevaatlikum ning paljud riputavad selle kui kunstiteose seinale.' },
  { k: 'k:gis', q: 'Kellele on mõeldud GIS-programmid?', a: 'Väljaõppinud spetsialistidele', w: ['Ainult algklassidele', 'Ainult taksojuhtidele', 'Kõigile, kes otsivad aadressi'], why: 'GIS-programmides saab töödelda suurt hulka andmeid ja leida vastuseid keerukatele küsimustele. Kaardirakendused on lihtsamad.' },
  { k: 'k:gis', q: 'Miks tekib ruumiandmeid ka siis, kui keegi kaarti ei tee?', a: 'Paljud seadmed ja süsteemid talletavad muu hulgas asukohta', w: ['Satelliidid joonistavad kaarte ise', 'Kaardid tekivad looduses iseenesest', 'Ruumiandmed tulevad ainult atlastest'], why: 'Näiteks pangakaardi kasutamisel jääb maha jälg, kus seda kasutati, ja selle saab kaardile kanda.' }
];

// interaktiivse kaardi tegevused (õpik lk 35)
const ACTIONS = ['Mõõtkava muutmine', 'Andmete sisse-väljalülitamine', 'Andmete otsimine', 'Lisateabe hankimine', 'Kaarditööriistade kasutamine', 'Kaardi täiendamine', 'Eriülesanded'];
const ACT_EX = [
  ['Suumid digikaarti sisse, et näha üksikuid tänavaid.', 0],
  ['Lülitad Maa-ameti X-GIS-is aluskaardi peale üleujutusohtlike alade kihi.', 1],
  ['Otsid Google Mapsist või OpenStreetMapist aadressi.', 2],
  ['Avad Transpordiameti Tark Tee kaardil teelõigu infoakna, et näha teekatte seisundit.', 3],
  ['Mõõdad kaardil kahe linna vahemaad või küsid teekonnajuhiseid.', 4],
  ['Joonistad Delfi kaardile oma matkaraja ja lisad leppemärke.', 5],
  ['Vaatad Maa-ameti 3D-kaardil, kuhu langeb päeva jooksul teletorni vari.', 6]
];
const ACT_DESC = [
  'Kaarti saab suumida sisse ja välja: pilt muutub täpsemaks ja üksikasjalikumaks või ülevaatlikumaks.',
  'Kasutaja valib ise, milliseid andmekihte ta parajasti kaardil näha tahab.',
  'Otsinguga leiab kaardilt objekti, kohanime või aadressi.',
  'Kaardi objektide kohta saab teavet, mida kaardipildil ei kujutata.',
  'Saab mõõta vahemaid või pindala, määrata punkti koordinaate, näha enda asukohta ja küsida teekonnajuhiseid.',
  'Kasutaja saab kaardile lisada oma leppemärke, kujundeid ja teekondi.',
  'Sõltuvalt digikaardi otstarbest võib sel olla erilisi funktsioone.'
];

// kaardikihid ülevalt alla (õpik lk 34, Hiiumaa näide)
const KLAYERS = ['Kaardikirjad', 'Asulad', 'Teed', 'Veestik', 'Meri', 'Piirid', 'Reljeefi rasterpilt'];
const KLAYER_COL = ['#13213b', '#e2694e', '#f2f2f2', '#3b78b0', '#b7dbef', '#c0392b', '#4f6b4a'];
// aadressid väiksemast suuremani
const ADDRESSES = [
  ['Ute talu', 'Podmotsa küla', 'Setomaa vald', 'Võru maakond', 'Eesti'],
  ['Misso alevik', 'Rõuge vald', 'Võru maakond', 'Eesti'],
  ['Raekoja plats 1', 'Tallinn', 'Harju maakond', 'Eesti'],
  ['Kärdla linn', 'Hiiu vald', 'Hiiu maakond', 'Eesti']
];
const TRICKS2 = [
  { t: 'Laius enne pikkust', p: 'Koordinaatides kirjutatakse esimesena laius, siis pikkus: Pakri tuletorn asub 59° 23′ 15″ pl, 24° 02′ 16″ ip.' },
  { t: 'Laius – põhja ja lõuna, pikkus – ida ja lääs', p: 'Laiuse tähised on pl ja ll, pikkuse tähised ip ja lp. Laius ei saa olla „ida“ ja pikkus ei saa olla „põhja“.' },
  { t: 'Paralleelid on nagu redelipulgad', p: 'Paralleelid on rõhtsad ja omavahel paralleelsed nagu redelipulgad. Meridiaanid koonduvad poolustel kokku nagu apelsini lõigud.' },
  { t: '90 ja 180', p: 'Laius on kõige rohkem 90° (poolusel), pikkus kõige rohkem 180°.' },
  { t: 'Eesti koordinaadid', p: 'Eesti asub umbes 58–60° pl ja 22–28° ip – põhja- ja idapoolkeral.' },
  { t: 'Kraad, minut, sekund', p: '1° = 60′ ja 1′ = 60″ – täpselt nagu kellal tunnid, minutid ja sekundid.' },
  { t: 'Kihid ülevalt alla', p: 'Kirjad on kõige peal, et need jääksid loetavaks. Reljeefi pilt on kõige all nagu põrand.' }
];
const DIGIMAPS = ['Google Maps', 'OpenStreetMap', 'Maa-ameti X-GIS', 'Maa-ameti 3D-kaart', 'Tark Tee', 'Delfi kaart', 'Ilmakaart', 'Autonavigatsioon', 'Takso või toidukulleri rakendus', 'Kaart arvutimängus'];
