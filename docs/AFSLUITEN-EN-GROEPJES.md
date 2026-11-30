# Afsluiten, vertrekken en groepsvoortgang

Aanvulling op feedback v2. Er is niets gepubliceerd en er zijn geen schoolgegevens gewijzigd.

## Voor leerlingen

- **Bewaren en afsluiten** stopt de lokale training en het spel, bewaart de voortgang en probeert de serveropslag te bevestigen. Bij verbindingsproblemen blijft de lokale kopie beschikbaar met een expliciete status. Verdergaan hervat dezelfde poging en groep.
- **Groepje verlaten** vraagt een bevestiging en wacht op succesvolle opslag. De oude leerlingidentiteit, antwoorden, hints en trainingen blijven bewaard. Een vertrekmarkering en snapshot maken zichtbaar dat de leerling niet meer meedoet. Een volgende groep wordt een expliciete nieuwe poging; de oude poging blijft via de profielkeuze en herstelcode bereikbaar.
- Openstaande, nog niet geselecteerde varianten worden onder de overige leerlingen verdeeld. Gekozen resultaten en gezamenlijke conclusies blijven behouden. De eerst overblijvende leerling neemt zo nodig het schrijverschap over. Als niemand overblijft wordt het groepje gesloten.
- Gesloten werk is alleen-lezen met toegang tot eigen eerder werk en JSON-download. Een nog niet bevestigde lokale conceptversie blijft op hetzelfde apparaat in een back-up. Na heropenen wordt deze samengevoegd met de serverversie; inhoudelijke conflicten blijven als herstelrecord bewaard. Een afgesloten ronde biedt geen nieuwe start totdat de docent haar heropent.

## Voor de docent

Het overzicht toont per groep de werkelijke voortgang, individuele afronding, bewijsstatus, resultaten per experiment en het aantal vertrokken leden. Bij v2 wordt de wiskundevoortgang gebaseerd op afgeronde opdrachten; alleen verder bladeren geeft geen extra voltooiing.

Afsluiten kan per groepje of losse poging, per ronde en voor alle bestaande rondes. De bevestiging toont de concrete betrokken groepjes. Het stopt nieuwe schrijfacties, maar laat de bestaande antwoorden, resultaten, beoordelingen en voortgang intact. `submittedAt`, correcte antwoorden en afgeronde opdrachten worden niet bijgemaakt. Afgesloten is dus een andere status dan ingeleverd.

Een groepje kan worden heropend met behoud van voortgang. Heropen eerst de ronde als deze ook gesloten is. Ronde heropenen staat nieuwe starts toe; bestaande gesloten groepjes heropen je vervolgens afzonderlijk. Een groep waarin iedereen is vertrokken wordt niet opnieuw geactiveerd; daarvoor begin je een nieuw groepje. Een eerder definitief ingeleverde inzending blijft definitief ingeleverd.

## Opslag en controle

`lifecycle` bewaart afsluit- en vertrekhandelingen op sessieniveau; groep en ronde bewaren managementgeschiedenis. Round-locks, groepslocks en sessielocks voorkomen dat sluiten en opslaan elkaar stil overschrijven. De server weigert schrijf- en onderzoeksacties op afgesloten pogingen. Oude groepsroutes, rubric-ID's en oorspronkelijke opslagprefixes blijven bestaan. CSV bevat een aanvullende kolom voor afsluiting en vertrek; JSON behoudt alle metadata.

Daadwerkelijk lokaal gecontroleerd:

| Controle                                                                                     | Uitkomst                                 |
| -------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Bewaren, afsluiten en hervatten met eigen antwoord                                           | Geslaagd in Chrome                       |
| Uit groepje stappen, oude poging behouden en nieuwe poging starten                           | Geslaagd in Chrome                       |
| Automatische leidersoverdracht en herverdeling van openstaande taken                         | Geslaagd via API                         |
| Vertrokken leerling kan geen nieuwe groepsacties uitvoeren                                   | Geslaagd via API                         |
| Groepje afsluiten/heropenen; leerling wordt alleen-lezen en hervat daarna                    | Geslaagd in Chrome en via API            |
| Bulk afsluiten, nieuwe instromer blokkeren en andere ronde ongemoeid laten bij één rondeslot | Geslaagd in Chrome / API                 |
| Voortgang, antwoorden en ingeleverd-status blijven werkelijk behaald                         | Geslaagd via API en browser              |
| Opslagfout halverwege bulkactie, daarna hetzelfde actie-ID opnieuw uitvoeren                 | Geslaagd met gesimuleerde opslagfout     |
| Bestaande wiskunde/editor, profielwisseling, offline herstel en oude groeps-API              | Bestaande lokale regressietests geslaagd |

Tests staan in `dobble-proxy/tests/lifecycle.test.mjs` en `lifecycle-browser.cjs`; `npm test` en `npm run test:browser` nemen deze mee. Syntaxcontrole omvat ook `lifecycle.mjs`. De tests gebruiken alleen lokale geheugenopslag en gescheiden browsercontexts. Productiehosting, echte schoolopslag en klasbelasting zijn niet getest. De beperking blijft dat alleen bevestigde servergegevens op een ander apparaat beschikbaar zijn; lokale conceptback-ups zijn apparaatgebonden.
