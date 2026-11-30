# Verwijderen en leerlingen resetten

Deze expliciet gevraagde definitieve verwijderactie staat naast afsluiten met behoud van gegevens. Er is niets gepubliceerd en tijdens implementatie is geen echte schoolopslag gewijzigd.

## Gedrag

- Een leerling die **Groepje verlaten** bevestigt, komt direct op een nieuwe poging zonder groepskoppeling. Er is geen extra stap nodig vanuit de historische groepsweergave. De oude poging blijft apart beschikbaar zolang zij niet is verwijderd.
- De docent kan elk groepje verwijderen, ook zonder testmarkering en na inleveren. Verwijderen kan per groep, per ronde en voor alle groepjes tegelijk. Losse leerlingpogingen vallen ook onder een ronde-/alles-reset.
- De bevestiging toont de betrokken groepjes, biedt een JSON-back-up en vereist het woord `VERWIJDER`. Antwoorden, hints, trainingen, modellen, spellen en beoordelingen verdwijnen. De bestaande rondenaam blijft bestaan. Ronde-/alles-reset heft het rondeslot op; alleen een groepsverwijdering verandert het rondeslot niet.
- Een open leerlingomgeving verwijdert haar oude lokale profiel en begint leeg. Ook editorinhoud, voorspelling, bewaarde agenten en actieve workers worden gewist of gestopt. Een offline leerling wordt na opnieuw verbinden gereset. Bij herladen blijft de leerling ongekoppeld; oude opslagverzoeken herstellen het verwijderde werk niet.

## Techniek

`reset.mjs` gebruikt de bestaande docentauthenticatie en ronde-/groeps-/sessielocks. De server bewaart per actie-ID een vaste lijst technische doel-ID's, zonder leerlingantwoorden. Daarmee is een gedeeltelijk mislukte verwijdering herhaalbaar. Een herhaling na voltooiing laat inmiddels nieuw aangemaakte groepjes ongemoeid.

De inhoud van groeps- en sessierecords wordt vervangen door kleine verwijdermarkeringen; bijbehorende beoordelingsrecords worden verwijderd. Een oud leerlingbewijs krijgt HTTP 410. De browser ruimt dan de oude profielopslag, wachtrij, herstelconcepten en actieve werkruimte op, ook bij meerdere tabbladen. Een markering voorkomt dat een oude lokale kopie bij opnieuw openen wordt hersteld.

Eerder zelf gedownloade bestanden vallen buiten deze reset. Er is geen terugzetfunctie voor verwijderde servergegevens; daarvoor is een eigen back-up nodig.

## Uitgevoerd en gecontroleerd

| Controle                                                              | Resultaat                                       |
| --------------------------------------------------------------------- | ----------------------------------------------- |
| Gewone groepen zonder testmarkering verwijderen                       | Geslaagd, lokale geheugenbackend                |
| Beoordelingen en ingeleverde historische sessies verwijderen          | Geslaagd via API                                |
| Docentauthenticatie en verplichte bevestiging                         | Geslaagd via API en browser                     |
| Opslagfout halverwege, daarna hetzelfde actie-ID herhalen             | Geslaagd via API                                |
| Herhaald voltooid verzoek laat nieuwe groep intact                    | Geslaagd via API                                |
| Verwijderen per groep/ronde/alles met juiste begrenzing               | Geslaagd via API                                |
| Online en offline leerlingen en tweede tabblad opnieuw laten beginnen | Geslaagd in Chrome                              |
| Oude worker stoppen; editor, voorspelling en agenten leegmaken        | Geslaagd in Chrome                              |
| Late autosave weigeren en oude profielen niet herstellen na herladen  | Geslaagd via API en browser                     |
| Direct weer een nieuw groepje maken op dezelfde leerlingpagina's      | Geslaagd in Chrome                              |
| Zelf verlaten leidt direct naar een ongekoppelde nieuwe poging        | Geslaagd in de aangepaste lifecycle-browsertest |

Tests: `dobble-proxy/tests/reset.test.mjs`, `reset-browser.cjs` en de bijgewerkte `lifecycle-browser.cjs`. Syntaxcontrole en vijf Node-tests slagen. Ook de bestaande profiel-/offline-hersteltest, wiskunde-/editorregressie en oude groeps-API-controle zijn uitgevoerd. Alle tests gebruiken lokale geheugenopslag en synthetische gegevens. Productiehosting, echte schoolopslag en belasting door een hele klas zijn niet getest.

Publiceer eerst de bijgewerkte proxy en daarna de leerlingomgeving en het dashboard. Tot publicatie verandert het gedrag op de openbare websites niet.
