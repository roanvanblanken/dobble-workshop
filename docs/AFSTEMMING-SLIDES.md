# Afstemming op Eindpresentatie (3)

**Update 1 december:** op verzoek is de verplichte route teruggebracht tot twee onderzoeken: beloningspunten en symbolenaantallen. De volledige vrije ontwerpopdracht en de losse vergelijking van zoekstrategieën zijn nu optionele verdieping. Daarmee blijven alle activiteiten uit de slides beschikbaar, maar de korte kernroute verplicht niet langer alle hieronder beschreven leeractiviteiten. Zie [Korte route](KORTE-ROUTE.md). De onderstaande tabel beschrijft de eerdere, volledige route.

De aangeleverde presentatie is als inhoudelijke bron gebruikt. Instructies of voorbeeldaccounts in de presentatie zijn geen toestemming om leerlinggegevens te wijzigen. De leerdoelen en activiteiten hieronder komen uit slides 5–10, 12 en 18. De domeincodes zijn overgenomen zoals ze in de presentatie staan.

| Leerdoel in de slides | Activiteit in de tool | Bewijs voor docent |
|---|---|---|
| Acht symbolen vereenvoudigen naar drie; kaarten ordenen; maximum per groep beredeneren (A2, A3, B2) | Bestaande individuele kaart- en buitenstaanderopdrachten bij S=3. Twee zinnen die het maximum vooraf verklapten zijn verwijderd. | Eigen antwoorden, invulbewijs, pogingen en gebruikte hints. |
| Vanuit S=3 generaliseren en de bovengrens bewijzen (A3, B1, B2) | Bestaand gezamenlijk formuleonderzoek en bewijs in drie delen. De formulevelden blijven leeg; equivalente formules worden gecontroleerd. | Opgeslagen formules en eigen redeneringen, beschikbaar voor de rubric. |
| Uitleggen hoe beloningen het kiezen tussen zoekstrategieën beïnvloeden (I1, I2) | Mechanisme in de introductie; voorspelling voor iedere training; zichtbare verdeling van gekozen strategieën; eindreflectie over geleerd gedrag en vooraf vastgelegde onderdelen. | Beloningen, voorspellingen, strategiepercentages en reflectie. |
| Zelf een beloningsfunctie ontwerpen, trainen en testen (I3) | Verplichte eigen ontwerpopdracht na de vergelijkingsproeven. Beide editors beginnen leeg; de leerling kiest voorwaarden en punten. Echte training en onafhankelijke evaluatie tegen de willekeurige bot. | Eigen bron/regels, model, trainingspoging, verwachting en evaluatie. |
| Zoekstrategieën op dezelfde twee kaarten vergelijken (B1, slide 7) | Zes zoekvolgordes op hetzelfde kaartenpaar, met dezelfde groottes, posities en voorgeschiedenis. Eerst voorspellen, dan uitklappen, vergelijken en een eigen verklaring bewaren. Een ander paar kan worden onderzocht. | Opgeslagen paarseed, bekeken zoekvolgordes, verklaring en eventuele observaties bij andere paren. |
| Systematisch voorwaarden, puntenwaarden en symbolenaantallen onderzoeken en verklaren (A1, I3) | Leerling kiest zelf welke toegestane voorwaarde of puntenwaarde varieert. De basis en overige variabelen blijven gelijk. Bij 4/6/8 symbolen staat het toegewezen aantal vast en vraagt de vergelijking expliciet naar de proefopzet, eerlijkheid en beperkte conclusies. | Bevroren proefresultaten, baselines, zoekstappen, aandeel bekeken symbolen, regels en gezamenlijke verklaringen. |
| Individueel onderzoeken, gezamenlijk vergelijken, spelen en reflecteren | Bestaande groepsfasen, expliciete taakverdeling, eigen ontwerp per leerling, groepsreflectie en spelen tegen een gekozen opgeslagen agent. | Groepsvoortgang, individuele bijdragen, conclusies en speelresultaat. |

## Kritische keuzes

De tool schreef eerder specifieke wijzigingen voor en liet bij het wachten vrijwel geen resultaten zien. Dat oefende vooral het volgen van instructies. De vernieuwde opdrachten laten de ontwerpbeslissing bij de leerling. Optionele denkvragen geven richting, zonder een gunstige beloning, strategie of conclusie aan te wijzen.

Bij het symbolenexperiment is **Wat hebben jullie veranderd en gelijk gehouden?** vervangen: de symbolenaantallen zijn toegewezen en worden niet door de leerling ingesteld. Leerlingen beoordelen nu de verschillen in de proefopzet en de eerlijkheid van de vergelijking. Een eigen ontwerp is een aparte opdracht met echte ontwerpvrijheid.

Een vast zijpaneel toont voorlopige en bevestigde resultaten, de willekeurige baseline, beloningsregels en strategiegebruik. Ook na het bevestigen blijven eigen en beschikbare groepsresultaten zichtbaar. Een eigen proef kan opnieuw worden onderzocht zolang de gezamenlijke vergelijking nog niet is begonnen.

Het dashboard toont de eigen ontwerpen, verwachtingen, strategiegebruik, verklaringen bij hetzelfde kaartenpaar en gezamenlijke eindreflectie. De bijgewerkte reflectie-API controleert deze individuele leeractiviteiten voordat de groepsleider de reflectie kan bewaren. Reeds geopende oude clients behouden hun eerdere API-contract; herladen opent de vernieuwde route.

## Opslag en toetsing

HTTP 413 kwam uit de schoolopslag, die het grote verzoek weigerde. De adapter comprimeert grote documenten verliesvrij en splitst zo nodig de gecomprimeerde inhoud in kleine delen. Een manifest wordt pas na alle delen bevestigd. Tests met een gesimuleerde grens van 20 kB controleren bewaren, ophalen, overzicht, verwijderen en het leesbaar blijven van de vorige versie na een mislukte schrijfactie. Geen antwoorden, modellen of metingen worden ingekort.

Browsercontroles gebruiken uitsluitend een lokale proxy met tijdelijk geheugen. Ze controleren de volledige groepsroute, twaalf echte trainingen inclusief drie eigen ontwerpen, de strategieopdracht, bewaren en hervatten, dashboard, spelen en inleveren. De opslagtests bewaken formaat en gegevensbehoud; zij stellen niet de exacte limiet van de externe schooldienst vast.

Deze afstemming maakt de leeractiviteiten en het bewijs bij de doelen concreet. Zij bewijst niet dat iedere leerling de doelen beheerst: redeneringen blijven docentwerk met de rubric, en daadwerkelijke leeropbrengst vraagt observatie in de klas. Een willekeurige indeling door de docent en de klassikale nabespreking uit de slides blijven onderdeel van de lesorganisatie.
