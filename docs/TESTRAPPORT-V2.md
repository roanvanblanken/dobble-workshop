# Regressie- en robuustheidsrapport

Uitgevoerd op 30 november 2026 met lokale Node-proxy's, geheugenopslag en Chrome via Playwright. Er zijn geen echte leerlingrecords gebruikt, geen productiegegevens gewist en geen wijzigingen gepubliceerd.

## Uitgevoerde scenario's

| Scenario                           | Verwacht                                                                     | Werkelijk gecontroleerd                                                                                                                                                                                                                                                                                          | Uitkomst                                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| A: drie leerlingen, drie apparaten | Eigen werk, gezamenlijke vergelijkingen en opnieuw zelfstandig werken        | Drie geïsoleerde browsercontexts; groepsvorming; eigen Python-keuze; gezamenlijk bewijs; alle drie experimenten met negen echte workertrainingen; drie conclusies; eindreflectie; spel; docentoverzicht; gezamenlijk inleveren op leider- en volgscherm                                                          | Geslaagd lokaal                                                               |
| B: drie leerlingen, twee apparaten | Twee personen delen één apparaat met eigen gegevens                          | Twee browsercontexts, waarvan één met afzonderlijke profielen B en C; wisselen bewaart eigen naam, achtergrond, redenering en runs                                                                                                                                                                               | Geslaagd lokaal                                                               |
| C: herstel tijdens wiskunde        | Dezelfde identiteit en opgeslagen individuele antwoorden terughalen          | Persoonlijke herstelcode in een nieuw browsercontext haalt dezelfde leerling-ID en eigen wiskunderedenering op; de andere leerlingen blijven bestaan. Eerder werk is alleen-lezen te bekijken                                                                                                                    | Geslaagd lokaal                                                               |
| D: onderbroken training            | Geen vals compleet resultaat; opnieuw trainen blijft mogelijk                | Workerstart wordt bewaard, laden van de worker wordt geblokkeerd en de pagina wordt herladen. Poging blijft onderbroken; een nieuwe echte training wordt een afzonderlijke complete poging                                                                                                                       | Geslaagd met gesimuleerde procesonderbreking                                  |
| E: offline en conflicten           | Wachtrij zonder dubbelingen; geen stil verlies                               | Context offline gezet; hint lokaal bewaard; online opnieuw verstuurd; één servergebeurtenis. Bewust concurrerende conceptversies leveren een herstelrecord met de lokale tekst, terwijl de serverrevisie leidend blijft                                                                                          | Geslaagd lokaal                                                               |
| F: groepsleider uitgevallen        | Geautoriseerde overdracht zonder verlies                                     | API-test promoveert een ander lid tijdens gezamenlijk bewijs; opgeslagen gezamenlijk werk blijft byte-inhoudelijk gelijk en de nieuwe eigenaar rondt de fase af. Variant herverdelen en vrijgeven met ontbrekende resultaten worden apart gecontroleerd                                                          | Geslaagd via API; geen fysieke laptopuitval getest                            |
| G: vensters en schermen            | Eén schrijver per identiteit, bereikbaar bedieningspaneel                    | Tweede tabblad is alleen-lezen; expliciete overname verplaatst schrijfrecht. Browservensters op 960×720, 1280×720, 1366×768 en 1920×1080; profielbediening blijft bereikbaar                                                                                                                                     | Geslaagd in browseremulatie; fysieke schermopstelling niet getest             |
| H: analytics                       | Drie pogingen, twee fouten, één juiste, twee unieke hints en drie trainingen | Echte Mini-Dobble-controles met 4, 6 en 7: exact drie pogingen, twee automatisch onjuist en één juist. Twee specifieke feedbackhints vóór de juiste poging; drie trainingspogingen; na herladen dezelfde aantallen. Een afzonderlijke hersteltest opent dezelfde hint tweemaal en bewaart één unieke gebeurtenis | Geslaagd lokaal                                                               |
| I: regressie en historie           | Bestaande opdrachten, editors, opslag en exports blijven werken              | Bestaande wiskunde-/editorregressie; oude groeps-API-test met herstart; oude import en nieuwe CSV-kolommen; behoud van rubricvelden en oorspronkelijke tabs gecontroleerd in de code                                                                                                                             | Geslaagd voor genoemde controles; geen volledige oude productiedataset getest |

Voor A, B en C zijn opgeslagen, synthetische wiskundestaten gebruikt om de nieuwe groepsroute gericht te bereiken. Dat is geen bewijs dat drie leerlingen alle wiskundeopdrachten van begin tot eind met de muis hebben ingevuld. De afzonderlijke bestaande browserregressie voert de wiskundige interacties en controles daadwerkelijk uit: meerkeuze, slepen, eigen kaartvergelijkingen, kaart A, invulbewijs, gerichte hints, S=8 en drie deelbewijzen.

## Gerichte controles

- Alle drie kaartsets hebben 13 kaarten, precies 4/6/8 symbolen per kaart en precies één gedeeld symbool voor ieder paar. De standaardgenerator en het leermodel zijn hergebruikt.
- Het protocol staat bytegelijk in de drie projecten. Een tweede onafhankelijke wijziging wordt geweigerd; nul of negatieve waarden zijn geen toegestane lagere positieve beloning; een negatieve referentievoorwaarde mag niet de weggelaten positieve voorwaarde zijn.
- Twee en vier groepsleden krijgen respectievelijk drie of vier taken per experiment. De tests controleren de taak- en resultaatbarrière, niet een volledig browsertraject voor iedere groepsgrootte.
- Niet-afgeronde trainingen kunnen niet geselecteerd worden. Verkeerde eigenaars worden geweigerd. Dubbele selectie-ID's verhogen de revisie niet opnieuw. Eerdere runs mogen niet gewijzigd worden; een begonnen gezamenlijke vergelijking accepteert geen nieuwe selectie.
- Docentpromotie, herverdeling en gemotiveerde vrijgave blijven in de uitzonderingsgeschiedenis. Vrijgave maakt geen fictieve runs; de conclusie bewaart alleen de werkelijk beschikbare selectie.
- Een fout leerlingbewijs kan geen andere leerlinggegevens ophalen. De bestaande CORS-, docentauthenticatie-, modelantwoord- en sessiegrenzen blijven aanwezig. De oude groepsregressie controleert toegang en blokkering van voortijdige overgang.
- De getrainde agent in het spel komt uit de gekozen run. Een geselecteerd model met zes symbolen blijft zes symbolen gebruiken, ook na het experiment met vier symbolen.
- Pauzeren houdt de zoekstap stil. Acht directe klikken op dezelfde correcte afbeelding geven één ronde. Zes gewonnen rondes legen één spelersstapel; één uitgespeeld potje levert één opgeslagen spelrecord op. De rest van de kaartenverdeling blijft behouden.
- De bestaande editorregressie controleert Tab, Shift+Tab, Enter, selectie, vier spaties, CRLF, focus verlaten en een echte training. De parser gebruikt geen `eval` voor leerlingcode.
- Onbekende historische hints blijven onbekend. Bestaande hints en adaptieve feedback met dezelfde tekst worden niet dubbel geteld. CSV behoudt de oorspronkelijke kolommen en voegt analytics, trainingen, groepsonderzoek en herstel toe.

## Reproduceerbaarheid

Vanuit `dobble-proxy`:

```text
npm run check
npm test
npm run test:browser
```

`npm test` omvat drie geslaagde Node-tests met meerdere asserts. `test:browser` start de twee lokale browserruns in `tests/browser.cjs` en `tests/recovery-browser.cjs`. Ze gebruiken het bestaande Playwright-pad `../.tools/ui-review/node_modules` en lokaal aanwezige Chrome. Dit zijn testhulpmiddelen; de applicatie krijgt geen nieuwe runtime-afhankelijkheden.

Aanvullend zijn de bestaande lokale scripts `.tools/dobble-feedback-check.cjs` en een kopie van `.tools/dobble-groups-api-check.mjs` op een vrije lokale poort uitgevoerd. Beide slagen. Die oudere scripts gebruiken uitsluitend tijdelijke synthetische fixtures. `git diff --check` en broncontroles worden voor de drie repositories uitgevoerd. Screenshots van spel en dashboard staan lokaal onder `.tools/feedback-v2-*.png`.

## Behoud en resterende grenzen

De inventarisatie is nagegaan: bestaande wiskunde, hints, visualisaties, nieuwe-symbolenproef, zes strategieën, beide editors, vrije agentinstellingen, overlapvarianten, training/evaluatie, spel, dashboardtabs, rubric, exports/imports en historische groeps-API blijven aanwezig. De nieuwe kernroute vult deze aan met gecontroleerde experimenten en registratie. Er is geen bulkconversie en niets uit de schoolopslag verwijderd.

Niet getest: echte school-Storage-API, productiehosting en GitHub Pages na publicatie, een volledige schoolklas onder requestbelasting, fysieke laptopstroomuitval, fysieke externe beeldschermen, gelijktijdige docenten op echte losse apparaten en alle historische schoolrecords. Deze resultaten worden niet als geslaagd geclaimd.

Offline werken vereist een reeds geladen omgeving; een koude offline paginalaad heeft geen serviceworker. Herstel op een ander apparaat omvat alleen bevestigde servergegevens. Een training heeft geen checkpoint en start na onderbreking opnieuw. Een schrijverslease geldt binnen dezelfde browser; tussen apparaten worden revisieconflicten met herstelrecords afgehandeld. De bestaande grootte- en verzoeklimieten blijven van toepassing. Doe vóór gebruik in de klas nog een rooktest op de uiteindelijke gehoste omgeving met enkele expliciete testleerlingen.

Publicatiestappen en de gewijzigde bestanden per project staan in [IMPLEMENTATIE-V2.md](IMPLEMENTATIE-V2.md). Publicatie is niet uitgevoerd.
