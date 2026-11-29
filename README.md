# Dobble Workshop

Een lesroute voor 6 vwo. Groepjes ontdekken waarom het aantal kaarten begrensd is, ontwerpen een beloningsfunctie, trainen een agent en vergelijken hun resultaten. De twee editors gebruiken dezelfde zoekstrategieën en beloningslogica. De leerling kan de rondleiding overslaan of opnieuw starten.

## Lokaal testen

Start vanuit deze map `python -m http.server 8000`. Open `http://localhost:8000`. De workshop bewaart voortgang in dezelfde browser en biedt een JSON-download via de opslagstatus onderaan. Een docent kan dit bestand in Dobble Scoreboard importeren. Open voor de Windows-sandbox met echte schoolopslag het script in de bijbehorende map `dobble-proxy`.

## Een les geven

De richttijd is 25 minuten. Kaarten ordenen, groepsgrootte en totaal aantal kaarten krijgen elk 4 minuten, agentonderzoek 10 minuten en reflectie 3 minuten. Elk onderdeel heeft een eigen afteller. Bij het einde verschijnt één melding om af te ronden. Verder werken blijft mogelijk. De tijd pauzeert op het startscherm, bij een verborgen tabblad en tijdens een dialoog. Terugbladeren en herladen bewaren de gebruikte tijd. Bij de wiskunde denkt iedere leerling eerst zelf na over drie symbolen. Vanaf de generalisatie overlegt het groepje samen.

Afsluiten biedt Bewaren en afsluiten of Wissen en afsluiten. Bewaren hervat dezelfde poging. Wissen verwijdert een nog niet ingeleverde poging ook uit de schoolopslag en keert terug naar een leeg startscherm. Als wissen niet lukt, blijft het werk beschikbaar om opnieuw te proberen. Ingeleverd werk blijft altijd bij de docent.

De afsluiting bevat drie kernvragen en vier optionele verdiepingsvragen. Het algemene bewijs bestaat uit drie blijvend zichtbare deelvragen. Nieuwe sessies rekenen met S = 8. Bestaande antwoorden en hun oorspronkelijke rekenvoorbeeld blijven beschikbaar.

In de code-editor voegt Tab vier spaties toe. Shift+Tab verwijdert een niveau inspringing en Enter neemt de inspringing over. Met Esc en daarna Tab verlaat de leerling het codeveld.

De standaardronde werkt direct. Gebruik voor een andere ronde de leerling-URL met `?ronde=ronde-id` van de docent. Voeg voor een testgroep `&test=1` toe, of `?test=1` zonder ronde. Gebruik een andere ronde of een vrij browserprofiel om een nieuwe testsessie te beginnen. Een groep kan terugbladeren, herladen, meerdere trainingen vergelijken en haar antwoorden definitief inleveren. Bij lokale opslag levert de groep het gedownloade JSON-bestand zelf in bij de docent.

## Publiceren

Publiceer deze map als eigen repository met GitHub Pages, branch `main`, map `/(root)`. Alle assets zijn relatief aan de werkmap. Er zijn geen externe lettertypen, CDN's of bouwstappen nodig. Stel voor online synchronisatie in `config.js` de HTTPS-URL van je afzonderlijke Dobble-proxy in. Alleen de proxy krijgt de schoolkey. Een leeg proxyadres activeert de lokale opslag en export.

## Implementatie

De wiskunde-opdrachten, diagrammen en controles staan in `math.js`. De kaartgenerator en het leermodel staan in `agent/core.js`, de onafhankelijke evaluatie en baseline in `agent/trainer.js`. De volledige set en deelsets worden uit geconstrueerde kaarten opgebouwd. De agent kiest uit zes vaste zoekstrategieën. De training bepaalt hoe hij tussen deze strategieën kiest. Het uitgeschreven bewijs en de reflectie gaan naar de docent voor inhoudelijke beoordeling.
