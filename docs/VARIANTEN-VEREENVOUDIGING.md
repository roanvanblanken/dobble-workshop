# Begeleide experimenten vereenvoudigd

De variantkeuze, ontwerp- en trainingstabs, taakverdeling, resultaatkeuze en uitgebreide instellingen stonden tegelijk in beeld. Bovendien was de gevraagde wijziging vaak al ingevuld. Dat maakte onduidelijk wat de leerling zelf moest doen.

## Huidige route

1. De leerling krijgt één concrete opdracht met bijpassende instructie voor blokken of Python-stijl. Nieuwe opdrachten beginnen met de basisbeloningen. De knop **Controleer en naar trainen** controleert of alleen de toegestane variabele is veranderd; fouten verschijnen bij de opdracht.
2. De leerling noteert een verwachting en start de training. Technische instellingen zijn in deze route verborgen en blijven vaststaan. De echte trainingsworker, onafhankelijke evaluatie en volledige registratie blijven behouden.
3. Na de training verschijnen twee metingen en **Bevestig dit resultaat**. Eerdere trainingen staan alleen in beeld wanneer de leerling ze uitklapt. Een tweede eigen opdracht krijgt een expliciete vervolgknop; anders verschijnt een duidelijke wachtmelding.

De gezamenlijke vergelijking toont de uitkomsten in één tabel. Bij het experiment met symbolenaantallen blijft ook het aandeel bekeken symbolen zichtbaar. Regels en leercurves zijn uitklapbaar. Vrij experimenteren houdt de volledige werkruimte.

Bevestigde resultaten blijven bij hun oorspronkelijke opdracht. Bestaande concepten worden hersteld; deze wijziging wist geen leerlingwerk en verandert het gedeelde protocol niet. De groepsverdeling en gezamenlijke conclusies blijven bestaan.

## Ontwerpkeuzes

De bestaande blauwe accentkleur, witte werkruimte en lettertypen blijven behouden. De huidige handeling bepaalt wat zichtbaar is. Eén primaire actie per stap en concrete instructies vervangen de gelijktijdige keuzemogelijkheden. De gerichte zoekopdrachten in de UI/UX-skill leverden geen passend patroon op; hiervoor zijn de algemene richtlijnen over primaire acties, hiërarchie en formulieren gebruikt, naast inspectie van de werkelijke schermen.

## Verificatie

- Browseracceptatietest: drie afzonderlijke leerlingen, alle drie experimenten, negen echte trainingen, bewerken via blokken en code, validatiefouten, gezamenlijke conclusies, spelen, herstellen, dashboard en inleveren.
- Extra browsercontrole met twee leerlingen: twee opdrachten voor dezelfde leerling, expliciet verdergaan, herladen tussen opdrachten, twee echte trainingen en de wachtstatus.
- Hersteltest: concepten, profielwissels, conflicten, offline opslag, meerdere tabbladen, onderbroken training en hervatten in de juiste stap.
- Bestaande vijf servertests, JavaScript-syntax en diffcontrole.

Alle browsercontroles gebruiken een lokale proxy met tijdelijk geheugen. Er zijn geen echte leerlinggroepen aangemaakt of gewijzigd voor deze tests. De controles bevestigen de werking; begrijpelijkheid in de klas moet met leerlingen worden beoordeeld.
