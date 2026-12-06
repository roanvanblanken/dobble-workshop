# Dobble Workshop

**Nieuwe schaalbare interface:** de basisroute gebruikt het hele browservenster met leesbare tekst en korte deelstappen. Alle opdrachten zijn gecontroleerd op onder meer 1280 × 630 en 1366 × 600 CSS-pixels, zonder fullscreen. Zie [de indeling en schermcontroles](docs/UI-RESPONSIEF.md). Herhalen: `node tests/layout.cjs`.

## Basisroute na de workshopfeedback · 6 december 2026

**Correctie, editie 2:** de eerste herziening legde te veel nadruk op de +1. De nieuwe route behandelt kaartstructuur, het telverband toepassen en de informaticaproef als samenhangend geheel. De basisopmaak staat rechtstreeks in de HTML en wordt ook gecontroleerd met geblokkeerde CSS-verzoeken. Na wijzigingen aan de basisopmaak of instructies houdt `node scripts/sync-basis.cjs` de ingebedde opmaak en demokopie gelijk. Eerder ingevulde pogingen houden hun eigen vragen.

De startpagina leidt naar [de basisroute](https://roanvanblanken.github.io/dobble-workshop/basis/): één laptop per groepje, een voorgedaan gewoon Dobble-rondje, zes kaarten indelen, het telverband verklaren en toepassen, één gecontroleerde AI-proef en ieders eigen uitleg. Richttijd: 20 minuten inclusief starten en reserve. Programmeren is niet nodig. De oorspronkelijke route is verdieping met extra lestijd.

De [leskaart](https://roanvanblanken.github.io/dobble-scoreboard/leskaart.html) bevat screenshots, een startscript van één minuut, wisselende rollen, leerchecks, hints en de planning. [Feedbackverwerking](docs/BASISROUTE-FEEDBACK.md) en [tien persona's met test- en tijdrapport](docs/BASISROUTE-TESTS.md) maken de keuzes controleerbaar.

De basisroute heeft eigen voortgang onder `/basis/` en gebruikt de bestaande beveiligde opslag. Het compacte gegevensveld wordt gevalideerd door de bijgewerkte proxy. Volledig bewijs en aanvullende experimenten worden niet als afgerond geregistreerd. De docent beoordeelt open uitleg. Lokale opslag blijft mogelijk met JSON-download en import in het scoreboard.

Browsercontrole: plaats alle vier repositories naast elkaar, zorg voor Playwright en Chrome en voer `node tests/basis.cjs` uit vanuit deze map. De test gebruikt uitsluitend tijdelijke browserprofielen en een proxy met geheugenopslag. Uitvoer staat in `test-results/basis/`. De persona's zijn fictief; de tijdsinschatting is een rekenmodel, geen gemeten leerlingtijd.

De beschrijving hieronder documenteert de oorspronkelijke uitgebreide route.

**Korte informaticaroute:** twee onderzoeken over beloningspunten en symbolenaantallen, met twee vergelijkingsvragen per onderzoek en twee eindvragen. Een vrij eigen ontwerp en de losse strategievergelijking zijn verdieping. Blokken kunnen altijd opnieuw worden toegevoegd. **Opnieuw beginnen met deze proef** herstelt de basisregels; **Vorig ontwerp terugzetten** haalt het vorige concept terug. Opgeslagen trainingen worden niet gewist. Zie [Korte route en herstel](docs/KORTE-ROUTE.md).

**Verwijderen en resetten:** de docent kan nu ieder groepje, een ronde of alle groepjes definitief verwijderen. Gekoppelde leerlingtabbladen beginnen automatisch met een lege poging zodra zij verbinding hebben. Oude opslagverzoeken kunnen het verwijderde werk niet terugplaatsen. Zelf **Groepje verlaten** brengt je voortaan direct naar een nieuwe, ongekoppelde poging; het oude werk blijft bij die vorige poging bewaard totdat de docent het verwijdert.

**Afsluiten en van groepje wisselen:** via Afsluiten kun je bewaren en stoppen of het groepje verlaten. Bij vertrek blijven antwoorden en trainingen bij de oude poging bewaard; daarna kun je een nieuwe poging beginnen voor een ander groepje. Openstaande varianten worden herverdeeld en zo nodig krijgt de groep een andere leider. Een door de docent afgesloten workshop blijft alleen-lezen beschikbaar. Een nog niet bevestigd lokaal concept blijft als back-up op hetzelfde apparaat staan en wordt bij heropenen hersteld.

Een lesroute voor 6 vwo. Groepjes ontdekken waarom het aantal kaarten begrensd is, ontwerpen een beloningsfunctie, trainen een agent en vergelijken hun resultaten. De twee editors gebruiken dezelfde zoekstrategieën en beloningslogica. De leerling kan de rondleiding overslaan of opnieuw starten.

## Lokaal testen

Start vanuit deze map `python -m http.server 8000`. Open `http://localhost:8000`. De workshop bewaart voortgang in dezelfde browser en biedt een JSON-download via de opslagstatus onderaan. Een docent kan dit bestand in Dobble Scoreboard importeren. Open voor de Windows-sandbox met echte schoolopslag het script in de bijbehorende map `dobble-proxy`.

## Een les geven

Iedere leerling begint op een eigen apparaat met de eigen naam, informatica-achtergrond en Python-ervaring. Eén leerling maakt een groepje van twee tot vier leerlingen en vult ook de groepsnamen in. De anderen kiezen dat groepje uit een dropdown en melden zich met hun ingevulde naam aan. De eerste drie opdrachten worden apart bewaard. Een melding legt uit dat dit zelfstandige werk is.

Na Mini-Dobble meldt iedere leerling zich klaar. Na bevestigde opslag van ieders antwoorden opent het gezamenlijke generaliseren en bewijs. De groepsleider bewaart dit werk; iedereen kan eigen en eerdere groepsantwoorden alleen-lezen terugkijken. Daarna wordt afwisselend zelfstandig ge?xperimenteerd en gezamenlijk vergeleken: aantal positieve voorwaarden, puntenwaarde van ??n positieve voorwaarde en 4/6/8 symbolen per kaart. Elke vereiste variant vraagt een eigen opgeslagen modelrun, gevolgd door een gezamenlijke conclusie. De eigen Python-ervaring bepaalt de starteditor; wisselen blijft mogelijk. Groepjes van twee verdelen drie taken; het vierde lid voert een referentieherhaling uit. De vrije werkruimte blijft beschikbaar. Historische sessies behouden de oorspronkelijke route.

Gebruik **Wisselen / herstellen** voor aparte leerlingprofielen op hetzelfde apparaat of een persoonlijke herstelcode op een andere laptop. Alleen een naam geeft geen toegang tot eerder werk. Sla de code veilig op en deel hem alleen om je eigen werk te herstellen. Wisselen controleert eerst de opslag. Een tweede tabblad is alleen-lezen totdat de leerling expliciet overneemt. Alleen reeds bevestigde gegevens zijn op een ander apparaat beschikbaar.

Controleer antwoord verstuurt de antwoorden direct, ook wanneer de gewone autosave nog wacht. Het docentdashboard ontvangt een wijzigingssignaal zodra de opslag heeft bevestigd. Bij verbindingsproblemen blijven antwoorden lokaal bewaard.

De nieuwe route gebruikt richttijden: voor ieder experiment circa vier minuten zelfstandig en drie minuten vergelijken. De oorspronkelijke wiskunderichttijd en reflectie blijven beschikbaar. De tijd wordt per fase bewaard en pauzeert bij een verborgen tabblad of dialoog. Fase- en tijdinformatie staan inline; verder werken blijft mogelijk. Historische sessies houden hun eerdere richttijden.

De nieuwe informaticaroute sluit af met vier reflectievragen. De oorspronkelijke zeven vragen blijven bij oudere sessies beschikbaar. Bij het spelen kies je expliciet een opgeslagen agentrun met passend model. De instellingen van die run bepalen het spel.

Afsluiten biedt Bewaren en afsluiten en, waar toegestaan, Wissen en afsluiten. Bewaren hervat dezelfde poging. Wissen verwijdert een nog niet ingeleverde eigen poging en keert terug naar een leeg startscherm. Ingeleverd werk blijft bij de docent, behalve als de docent expliciet een definitieve verwijdering en reset bevestigt.

De historische afsluiting bevat drie kernvragen en vier optionele verdiepingsvragen. Het algemene bewijs bestaat uit drie blijvend zichtbare deelvragen. Nieuwe sessies rekenen met S = 8. Bestaande antwoorden en hun oorspronkelijke rekenvoorbeeld blijven beschikbaar.

In de code-editor voegt Tab vier spaties toe. Shift+Tab verwijdert een niveau inspringing en Enter neemt de inspringing over. Met Esc en daarna Tab verlaat de leerling het codeveld.

De standaardronde werkt direct. Gebruik voor een andere ronde de leerling-URL met `?ronde=ronde-id` van de docent. Voeg voor een testgroep `&test=1` toe, of `?test=1` zonder ronde. Gebruik een andere ronde of een vrij browserprofiel om een nieuwe testsessie te beginnen. Een groep kan terugbladeren, herladen, meerdere trainingen vergelijken en haar antwoorden definitief inleveren. Bij lokale opslag levert de groep het gedownloade JSON-bestand zelf in bij de docent.

## Publiceren

Publiceer deze map als eigen repository met GitHub Pages, branch `main`, map `/(root)`. Alle assets zijn relatief aan de werkmap. Er zijn geen externe lettertypen, CDN's of bouwstappen nodig. Stel voor online synchronisatie in `config.js` de HTTPS-URL van je afzonderlijke Dobble-proxy in. Alleen de proxy krijgt de schoolkey. Een leeg proxyadres activeert de lokale opslag en export.

## Implementatie

De wiskunde-opdrachten, diagrammen en controles staan in `math.js`. De kaartgenerator en het leermodel staan in `agent/core.js`, de onafhankelijke evaluatie en baseline in `agent/trainer.js`. De volledige set en deelsets worden uit geconstrueerde kaarten opgebouwd. De agent kiest uit zes vaste zoekstrategieën. De training bepaalt hoe hij tussen deze strategieën kiest. Het uitgeschreven bewijs en de reflectie gaan naar de docent voor inhoudelijke beoordeling.

## Feedback v2 en verificatie

Zie [Implementatie](docs/IMPLEMENTATIE-V2.md), [inventarisatie](docs/INVENTARISATIE.md) en [test- en robuustheidsrapport](docs/TESTRAPPORT-V2.md). De begeleide route over meerdere apparaten vereist de bijgewerkte proxy. Zonder proxy blijft de lokale groepsroute met JSON-export beschikbaar. Offline kan een reeds geopende opdracht lokaal verder; een koude offline paginalaad wordt niet ondersteund. Een onderbroken training start opnieuw zonder checkpoint, met behoud van eerdere runs.

Alleen bevestigde serveropslag heet opgeslagen. Concepten, pogingen, unieke hints, trainingsstatussen en herstelrecords blijven gescheiden. Voor de nieuwe route delen de drie repositories hetzelfde protocolbestand; publiceer eerst de proxy, daarna beide statische sites. Er is bij deze wijziging niets automatisch gepubliceerd.
