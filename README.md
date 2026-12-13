# Dobble v36 · leerlingen

De inhoud en vormgeving komen uit `dobble-workshop-v36.html`. De oude routes zijn vervangen.

Leerlinglink: https://roanvanblanken.github.io/dobble-workshop/
Docentlink: https://roanvanblanken.github.io/dobble-scoreboard/
Demo: https://roanvanblanken.github.io/dobble-demo/

Iedere leerling gebruikt een eigen computer. Eén leerling maakt een groepje van 2–4 personen; de anderen sluiten aan met de groepscode en hun eigen naam. De maker beheert het groepsscherm. Eerst werkt iedereen zelfstandig tot en met het bewijs voor S = 3. Pas als het afgesproken aantal leerlingen aangesloten én klaar is, opent het algemene bewijs op het groepsscherm. De andere schermen wachten. Na het gezamenlijke bewijs werkt iedereen zelfstandig aan informatica. Na alle vijf zelfbeoordelingen per leerling gaat de gezamenlijke bespreking en het duel open op het groepsscherm.

Concepten blijven lokaal bewaard bij een verbroken verbinding; alleen een bevestigde serveropslag heet online opgeslagen. De persoonlijke herstelcode staat bij **Groepscode / herstellen**. Hiermee kun je op een andere computer je laatst bevestigde werk terughalen. Deel alleen de groepscode met klasgenoten. De docent kan het groepsscherm wijzigen en wachtpunten met ontbrekend werk expliciet vrijgeven.

`config.js` wijst online naar de bestaande Render-proxy. Lokaal gebruikt hij poort 8787; serveer deze map op 8080 en het dashboard op 8081. De proxy vereist de bestaande schoolopslag en docentgeheimen. `/basis/` verwijst naar de nieuwe hoofdpagina. Er is geen ingebouwd docentdashboard of directe informaticasnelkoppeling in de leerlingroute.
