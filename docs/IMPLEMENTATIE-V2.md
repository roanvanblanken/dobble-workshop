# Feedback v2: implementatie

Sinds 1 december is de standaardroute verkort naar twee onderzoeken. De extra ontwerpopdracht en de losse strategieopdracht zijn optioneel. Herstelknoppen en blijvend zichtbare blokbediening voorkomen dat een leerling na verwijderen vastloopt. De actuele route staat in [Korte route en herstel](KORTE-ROUTE.md); oudere beschrijvingen hieronder documenteren de eerdere versie.

De nieuwste inhoudelijke controle tegen de aangeleverde presentatie staat in [Afstemming op de slides](AFSTEMMING-SLIDES.md). Deze versie voegt zichtbare onderzoeksresultaten, eigen ontwerpkeuzes, een zelfstandige ontwerpopdracht en een vergelijking op dezelfde kaarten toe en herstelt grote opslagverzoeken.

De begeleide experimenten zijn op 30 november vereenvoudigd naar drie stappen: beloningen aanpassen, trainen en resultaat bevestigen. Iedere leerling krijgt één concrete opdracht tegelijk. De editor begint bij nieuwe opdrachten met de basisregels; de leerling voert de wijziging zelf uit. Zie [vereenvoudiging van de experimenten](VARIANTEN-VEREENVOUDIGING.md) voor de wijzigingen en verificatie.

De twee feedbackdocumenten zijn samen verwerkt. De aanvullende behouds- en robuustheidseisen hebben voorrang. Uitgangspunt en bestaande functies staan in [INVENTARISATIE.md](INVENTARISATIE.md); uitgevoerde controles staan in [TESTRAPPORT-V2.md](TESTRAPPORT-V2.md).

## Leerlingroute

1. Eigen identiteit, groep van 2–4 en eigen achtergrondvragen. Alleen de eigen Python-ervaring bepaalt de eerste editor.
2. De bestaande drie individuele wiskundeopdrachten, inclusief kaart A, nieuwe symbolen, hints, visualisaties en antwoordcontroles.
3. Na bevestigde opslag van ieders individuele werk opent het gezamenlijke generaliseren en bewijs. Eerdere antwoorden blijven bevroren, met een overzicht per leerling en zelfstandig werkende alleen-lezen visualisaties.
4. Een korte visuele uitleg van kaarten, vaste zoekstrategie, zoeken, beloning en bijwerken van voorkeuren. Geen suggestie dat de agent zelf algoritmen of beeldherkenning ontwikkelt.
5. Drie afwisselingen van zelfstandig experimenteren en gezamenlijk vergelijken. Per experiment: eigen variant, verwachting, editor, opnieuw trainen, een expliciet gekozen opgeslagen resultaat en daarna drie gezamenlijke verklaringsvragen.
6. Eindreflectie, spelen tegen een gekozen opgeslagen groepsrun en gezamenlijk inleveren. Vrij experimenteren houdt de oorspronkelijke instellingen, overlap, strategie-informatie, vergelijking en import/export toegankelijk.

Twee leerlingen verdelen drie taken; vier leerlingen krijgen een extra herhaling van de referentie. Apparaten tellen niet mee als voltooiingscriterium. Profielen B en C kunnen na elkaar op dezelfde laptop werken. Ontbrekende resultaten blijven ontbreken als de docent een uitzondering toestaat.

## Experimentele afspraken

Het gedeelde contract `protocol.js` staat bytegelijk in de drie projecten (`protocol.mjs` bij de proxy). Referentie: 6 symbolen, 13 kaarten, overlap 1, gewonnen +3, verloren −3 en binnen twee zoekstappen +2. Steeds 1.500 oefenpotjes, seed 42, exploratie 0,2 en leersnelheid 0,12. Elke training krijgt een lege Q-tabel. Onafhankelijke evaluatie: 350 potjes, seed 981733; tussentijdse metingen: 90 potjes, seed 137901.

- Experiment 1: referentie; precies één positieve voorwaarde weglaten; precies één nog niet actieve positieve voorwaarde toevoegen voor +2 punten. De leerling kan de toegestane voorwaarde kiezen.
- Experiment 2: de groep kiest ‘gewonnen’ of ‘binnen twee zoekstappen’. Alleen de positieve puntenwaarde van die voorwaarde verandert: oorspronkelijk, lager boven nul en hoger. De referentie verandert niet.
- Experiment 3: 4, 6 of 8 symbolen, steeds 13 kaarten en overlap 1. De generator construeert passende kaarten; de kaarten zijn niet identiek tussen deze condities. Vergelijkingen tonen absolute stappen én het aandeel bekeken symbolen.

Beide editors gebruiken dezelfde veilige regelparser en hetzelfde model. De nieuwe route bewaart de logische beloningsfunctie bij wisselen, ook bij vrij verder onderzoeken. Historische vrije sessies houden hun eerdere afzonderlijke editorconcepten. De code-editor heet Python-stijl en voert geen willekeurige Python uit.

## Fasen, eigenaarschap en opslag

Nieuwe gekoppelde sessies krijgen `flow.version = 2`. De server beheert `math-individual`, `math-shared`, `experiment-individual`, `experiment-shared`, `reflection`, `play` en `complete`. Alleen de eigenaar kiest het resultaat voor een taak; de huidige groepsleider bewaart gezamenlijk werk. Een geldige modelrun, afgeronde trainingspoging en bevestigde sessierevisie zijn verplicht. Zodra een vergelijking begint, blijven de geselecteerde resultaten bevroren. Conclusies bewaren hun eigen momentopname.

Groepsacties hebben een actie-ID, inhoudsvingerafdruk en groepsrevisie. Herhaling van dezelfde actie levert dezelfde uitkomst; andere inhoud onder hetzelfde ID wordt afgewezen. Groeps- en sessieschrijfacties worden geserialiseerd. De bestaande docentauthenticatie, leerlingbewijzen, exacte CORS-origins, limieten, rubrics, rondes, archieven en oude endpoints blijven aanwezig.

Iedere leerling heeft een eigen lokale kopie en wachtrij. Dezelfde opslagaanvraag wordt met hetzelfde wijzigings-ID herhaald tot bevestiging. Daarna worden nieuwere concepten verstuurd. Bij een revisieconflict worden geschiedenissen samengevoegd op ID; conflicterende conceptwaarden blijven als herstelrecord bewaard. Een definitieve serverinzending blijft leidend, met een lokale exporteerbare back-up van eventueel achtergebleven werk.

De persoonlijke herstelcode is het bestaande geheime leerlingbewijs. Herstellen haalt de bestaande identiteit op via de geauthenticeerde sessie-API; alleen een naam geeft geen toegang. Codes staan niet in leerlingexports of het dashboard. Binnen één browser geldt een schrijverslease per identiteit, met expliciete overname. De docent kan een nieuwe groepsleider aanwijzen, een variant opnieuw toewijzen of met reden ontbrekende resultaten vrijgeven. Uitzonderingen worden gelogd.

## Learning analytics en dashboard

`analytics.events` bewaart expliciete pogingen, openen, unieke hints, trainingsstatussen en herstelhandelingen met eigen ID, leerling/groep, opdracht, tijdstip, scope en actieve schermtijd. Pogingen bevatten antwoord, pogingnummer, feedback en vooraf gebruikte hints. Concepten en autosave zijn geen pogingen. Open redeneringen krijgen geen inhoudelijk automatisch oordeel; de bestaande rubric blijft leidend.

`research.trainingAttempts` bewaart ook onderbroken en geannuleerde trainingen: configuratie, referentieverschillen, verwachting, editor, hints, start/eindtijd, duur en eventuele run-ID. Na heropenen wordt een achtergebleven actieve poging onderbroken gemarkeerd. Er zijn geen trainingscheckpoints; opnieuw starten begint een nieuwe poging. Runs en spellen hebben stabiele IDs.

Het dashboard behoudt alle tabs en rubricvelden en voegt toe: taakverdeling, ontbrekende varianten, opgeslagen groepsfase, drie vergelijkingskolommen met gelijke assen, conclusies, alle trainingspogingen, pogingsoverzichten, uitklapbare tijdlijnen, afzonderlijke individuele/gezamenlijke hinttotalen, herstelrecords en docentacties. CSV krijgt aanvullende kolommen; JSON bevat de oorspronkelijke en nieuwe gegevens. Historische ontbrekende registratie heet onbekend. Geen recente wijziging wordt niet als bewezen laptopstoring gepresenteerd.

## Spel

De runkeuze toont naam, experiment, variant, winkans en symbolenaantal. Het spel gebruikt de Q-tabel én instellingen van de gekozen run. Oude runs zonder geschikt model blijven zichtbaar maar zijn niet selecteerbaar. Pauzeren invalideert timers. Alleen een geldige match in een actieve ronde wint één kaart; herhaalde klikken kunnen niet opnieuw afrekenen. Eén potje heeft één resultaat-ID. De drie statistieken zijn even breed en de winstlabels benoemen rondes.

## Compatibiliteit en gewijzigde bestanden

Er is geen bulkconversie en niets wordt verwijderd. De oorspronkelijke opslagprefix en oude groepsroute blijven ondersteund. Lokale oude opslag wordt gelezen en als afzonderlijk profiel voortgezet; de oude kopie blijft bij migratie behouden. Oude complete runs blijven bewaard. Nieuwe registratie wordt niet achteraf als historische observatie verzonnen.

| Project    | Gewijzigd / toegevoegd                                                                                                                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workshop   | `index.html`, `workshop.js`, `workshop.css`, `math.js`, `storage.js`, `team.js`, `agent/app.js`, `agent/index.html`, `agent/style.css`; nieuw `protocol.js`, `analytics.js`, `research.js`, documentatie |
| Scoreboard | `index.html`, `dashboard.js`, `data.js`, `detail.js`, `overview.js`, `style.css`, `README.md`; nieuw `protocol.js`, `analytics.js`                                                                       |
| Proxy      | `server.mjs`, `groups.mjs`, `validate.mjs`, `package.json`, `README.md`; nieuw `protocol.mjs`, `research.mjs`, `tests/research.test.mjs`, `tests/browser.cjs`, `tests/recovery-browser.cjs`              |

## Publiceren en grenzen

Niet automatisch gepubliceerd. Controleer eerst de drie diffs en maak een schoolopslagback-up. Publiceer vervolgens de proxy met de nieuwe validatie en endpoints; publiceer daarna de workshop en het scoreboard via hun bestaande GitHub Pages-proces. De drie contractkopieën moeten gelijk blijven. Bestaande HTTPS-proxyadressen, toegestane origins en geheimen blijven gelden; er zijn geen nieuwe externe diensten of productiedependencies.

Zonder proxy blijft de bestaande lokale groepsroute met JSON-export beschikbaar; de nieuwe verdeling over meerdere apparaten vereist de proxy. Offline doorgaan werkt in een reeds geladen omgeving; een koude offline paginalaad wordt niet door een serviceworker ondersteund. Alleen bevestigde opslag kan op een ander apparaat worden hersteld. Een abrupt uitgeschakelde laptop kan nog niet bevestigde lokale gegevens niet naar een ander apparaat overbrengen. De lease coördineert tabbladen binnen dezelfde browser; tussen aparte apparaten beschermen serverrevisies en herstelrecords tegen stil overschrijven. De bestaande opslag- en verzoeklimieten blijven van kracht.
