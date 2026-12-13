/* Hälsokollen – data och ALL text appen SÄGER, inklusive ihopsatta meningar.
   generate.py läser denna fil med node och plockar ut exakt samma strängar som
   appen kommer att tala, så varje mening får en mp3-fil. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var FARG = ['#2F6F8F', '#B4552D', '#4E7A33'];

  /* ------------------------------------------------------------------
     NIVÅ 1 – vad kroppen behöver: sömn, mat, rörelse, vatten, skärm
     ------------------------------------------------------------------ */
  var niva1 = {
    nr: 1, namn: 'Nivå 1', typ: 'behov',
    intro: 'Nivå 1. Vad kroppen behöver. Välj det som är bäst för hälsan.',
    fel1: 'Inte den. Tänk på vad kroppen och hjärnan behöver varje dag.',
    uppgifter: [
      { bild: 'somn',
        q: 'Hur mycket sömn behöver en trettonåring ungefär varje natt?',
        alt: ['Åtta till tio timmar', 'Fyra till fem timmar', 'Tolv till fjorton timmar'],
        svar: 'Åtta till tio timmar',
        bra: 'Rätt! Åtta till tio timmar. Sömnen lagar kroppen och sorterar det du lärt dig under dagen.',
        fel2: 'Åtta till tio timmar – så mycket sömn behöver en trettonåring.' },
      { bild: 'mat',
        q: 'Du hoppar över frukosten och har fyra lektioner före lunch. Vad märker hjärnan av det?',
        alt: ['Det blir svårare att koncentrera sig', 'Hjärnan arbetar snabbare', 'Ingenting alls'],
        svar: 'Det blir svårare att koncentrera sig',
        bra: 'Rätt! Hjärnan får sin energi från maten, så utan frukost blir det svårare att hålla fokus.',
        fel2: 'Det blir svårare att koncentrera sig – hjärnan behöver energi från maten.' },
      { bild: 'rorelse',
        q: 'Hur mycket rörelse rekommenderas för barn och unga, ungefär varje dag?',
        alt: ['Minst sextio minuter', 'Ungefär fem minuter', 'Bara på idrottslektionerna'],
        svar: 'Minst sextio minuter',
        bra: 'Rätt! Minst sextio minuter om dagen, och pulsen ska upp en stund.',
        fel2: 'Minst sextio minuter om dagen – då mår både kropp och hjärna bättre.' },
      { bild: 'vatten',
        q: 'Du har tränat och glömt att dricka. Vad händer först?',
        alt: ['Du får huvudvärk och blir trött', 'Du blir starkare', 'Du behöver inte vatten'],
        svar: 'Du får huvudvärk och blir trött',
        bra: 'Rätt! Kroppen består mest av vatten. För lite vatten ger huvudvärk och sämre koncentration.',
        fel2: 'Du får huvudvärk och blir trött – kroppen behöver vatten.' },
      { bild: 'mobil',
        q: 'Du ligger med mobilen i sängen en timme innan du somnar. Vad gör det med sömnen?',
        alt: ['Det blir svårare att somna', 'Du somnar snabbare', 'Du sover djupare'],
        svar: 'Det blir svårare att somna',
        bra: 'Rätt! Skärmen och alla intryck håller hjärnan vaken. Lägg undan mobilen en stund före sänggåendet.',
        fel2: 'Det blir svårare att somna – lägg undan mobilen före sänggåendet.' }
    ]
  };

  /* ------------------------------------------------------------------
     NIVÅ 2 – vad som händer i kroppen
     ------------------------------------------------------------------ */
  var niva2 = {
    nr: 2, namn: 'Nivå 2', typ: 'kroppen',
    intro: 'Nivå 2. Vad händer i kroppen? Välj rätt förklaring.',
    fel1: 'Inte den. Fundera på vilket organ eller vilken del av kroppen som arbetar.',
    uppgifter: [
      { bild: 'hjarna',
        q: 'Du sover för lite flera nätter i rad. Vad påverkas mest?',
        alt: ['Minne och koncentration', 'Längden på benen', 'Färgen på håret'],
        svar: 'Minne och koncentration',
        bra: 'Rätt! Under sömnen sorterar hjärnan intrycken. För lite sömn gör det svårare att minnas och fokusera.',
        fel2: 'Minne och koncentration – hjärnan sorterar intrycken under sömnen.' },
      { bild: 'hjarta',
        q: 'Du rör dig regelbundet och pulsen går upp. Vad händer med hjärtat?',
        alt: ['Det blir starkare och får lägre vilopuls', 'Det slutar slå snabbare', 'Det blir mindre'],
        svar: 'Det blir starkare och får lägre vilopuls',
        bra: 'Rätt! Ett tränat hjärta pumpar mer blod per slag och behöver slå långsammare i vila.',
        fel2: 'Det blir starkare och får lägre vilopuls – träning bygger hjärtmuskeln.' },
      { bild: 'stress',
        q: 'Du blir plötsligt rädd eller stressad. Vad gör kroppen?',
        alt: ['Den släpper ut adrenalin och pulsen stiger', 'Den stänger av lungorna', 'Den slutar bryta ner mat'],
        svar: 'Den släpper ut adrenalin och pulsen stiger',
        bra: 'Rätt! Adrenalin och kortisol gör kroppen redo att springa. Det är bra en stund, men långvarig stress sliter.',
        fel2: 'Den släpper ut adrenalin och pulsen stiger – kroppen gör sig redo.' },
      { bild: 'lungor',
        q: 'Vad gör nikotinet i en cigarett med kroppen?',
        alt: ['Det drar ihop blodkärlen och gör dig beroende', 'Det ger lungorna mer syre', 'Det sänker pulsen'],
        svar: 'Det drar ihop blodkärlen och gör dig beroende',
        bra: 'Rätt! Nikotin drar ihop blodkärlen och är starkt beroendeframkallande. Röken skadar lungorna.',
        fel2: 'Det drar ihop blodkärlen och gör dig beroende – nikotin är starkt beroendeframkallande.' },
      { bild: 'lever',
        q: 'Vad händer i kroppen när man dricker alkohol?',
        alt: ['Hjärnan påverkas och levern måste bryta ner det', 'Bara magen påverkas', 'Kroppen blir starkare'],
        svar: 'Hjärnan påverkas och levern måste bryta ner det',
        bra: 'Rätt! Alkohol påverkar omdömet och hämningarna, och levern måste bryta ner den. Hjärnan utvecklas ända till ungefär tjugofem års ålder.',
        fel2: 'Hjärnan påverkas och levern måste bryta ner det – hjärnan utvecklas till ungefär tjugofem.' }
    ]
  };

  /* ------------------------------------------------------------------
     NIVÅ 3 – begränsa hälsoproblem, på individ- och samhällsnivå
     ------------------------------------------------------------------ */
  var niva3 = {
    nr: 3, namn: 'Nivå 3', typ: 'samhallet',
    intro: 'Nivå 3. Vad hjälper? Välj det som begränsar hälsoproblemet.',
    fel1: 'Inte den. Fråga dig om det här hjälper en person eller hela samhället.',
    uppgifter: [
      { bild: 'somn',
        q: 'En elev sover dåligt flera veckor. Vad är bäst att göra först?',
        alt: ['Hålla fasta tider och prata med en vuxen', 'Sova ikapp hela helgen', 'Dricka energidryck på morgonen'],
        svar: 'Hålla fasta tider och prata med en vuxen',
        bra: 'Rätt! Fasta tider och stöd från en vuxen är första steget. Energidryck gör sömnen ännu sämre.',
        fel2: 'Hålla fasta tider och prata med en vuxen – det är första steget.' },
      { bild: 'samhalle',
        q: 'Vilket är ett förebyggande arbete mot rökning på samhällsnivå?',
        alt: ['Rökfria skolgårdar och artonårsgräns', 'Billigare cigaretter', 'Rökning på busshållplatsen'],
        svar: 'Rökfria skolgårdar och artonårsgräns',
        bra: 'Rätt! Rökfria miljöer, åldersgräns och höga skatter gör att färre börjar röka.',
        fel2: 'Rökfria skolgårdar och artonårsgräns – det förebygger att unga börjar.' },
      { bild: 'samtal',
        q: 'En kompis mår psykiskt dåligt och orkar inte med skolan. Vad hjälper?',
        alt: ['Prata med någon och söka stöd hos elevhälsan', 'Hålla det hemligt för alla', 'Sluta träffa vänner'],
        svar: 'Prata med någon och söka stöd hos elevhälsan',
        bra: 'Rätt! Att berätta och få stöd av elevhälsa eller ungdomsmottagning är det som hjälper.',
        fel2: 'Prata med någon och söka stöd hos elevhälsan – ingen ska behöva bära det själv.' },
      { bild: 'stod',
        q: 'Du vill sluta med nikotin. Vilket ger bäst chans att lyckas?',
        alt: ['Stöd från vården och en plan', 'Bara sluta tvärt utan hjälp', 'Byta till mer nikotin'],
        svar: 'Stöd från vården och en plan',
        bra: 'Rätt! Samtal och stöd från vården gör det mycket lättare att sluta än att försöka ensam.',
        fel2: 'Stöd från vården och en plan – det ger bäst chans att lyckas.' },
      { bild: 'samhalle',
        q: 'Vad gör samhället för att fler unga ska röra på sig?',
        alt: ['Bygger idrottsplatser och gratis aktiviteter', 'Stänger alla idrottshallar', 'Tar bort rasten i skolan'],
        svar: 'Bygger idrottsplatser och gratis aktiviteter',
        bra: 'Rätt! Tillgängliga idrottsplatser och gratis aktiviteter gör det lättare för alla att röra sig.',
        fel2: 'Bygger idrottsplatser och gratis aktiviteter – då blir rörelse möjlig för alla.' }
    ]
  };

  var nivaer = [niva1, niva2, niva3];

  function fraga(u) { return u.q; }
  function bra(u) { return u.bra; }
  function fel1(nv) { return nv.fel1; }
  function fel2(u) { return u.fel2; }

  /* Tre brickor: frågans egna alternativ, exakt ett rätt */
  function alternativ(u) {
    return u.alt.map(function (t, i) {
      return { t: t, k: t, farg: FARG[i % FARG.length], ratt: t === u.svar };
    });
  }

  var FRASER = {
    start: 'Välkommen! Lär dig vad kroppen behöver och vad som händer i kroppen.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer är klara! Du kan mycket om hälsa!',
    saknasLjud: 'Ljudet är av. Du kan fortsätta tyst.'
  };

  G.NV = {
    nivaer: nivaer,
    fraga: fraga, bra: bra, fel1: fel1, fel2: fel2,
    alternativ: alternativ, FRASER: FRASER, FIGURER: 5
  };
})();
