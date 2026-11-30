# Inventarisatie feedback v2

De actuele broncode in de drie afzonderlijke Git-repositories is het uitgangspunt. Er waren bij aanvang geen lokale wijzigingen.

| Project    | Bestaande onderdelen die behouden blijven                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workshop   | Naam, groepsgrootte 2–4, individuele informatica/Python-achtergrond, negen wiskundeschermen met controle/hints/kaart A/nieuw symbool/visualisaties, gezamenlijk bewijs, agentintroductie, beide editors met veilige parser, kaartinstellingen inclusief deelsets en overlap, zes strategieën, training, evaluatie, baseline, grafieken, vergelijking, spel en spelresultaten, zeven reflectievragen, rondleiding, richttijd, JSON-export, afsluiten/bewaren/wissen/inleveren |
| Scoreboard | Docentlogin, filters en rondes, antwoordraster, groepsdetail, individuele antwoordkeuze, modelantwoorden alleen na authenticatie, open-vraagfeedback, leerdoelrubric, runvergelijking en eerlijk cohortklassement, archiveren/testsessies verwijderen, CSV/JSON en lokale import                                                                                                                                                                                             |
| Proxy      | Aparte leerlingbewijzen en docentlogin/token, exacte CORS-origins, 2 MB verzoeklimiet, schoolrequestbudget, revisions en changeId, groepsnaamreservering, momentopname individueel werk, gezamenlijke eigenaar, aparte beoordelingen, wijzigingssignalen, verwijdermarkeringen                                                                                                                                                                                               |

## Aangetroffen beperkingen

- De groepsfase is uitsluitend `individual` of `together`; na activering wordt een andere leerling geblokkeerd en stopt diens polling.
- De oorspronkelijke groepsleider krijgt alle namen en een gezamenlijke Python-keuze. Daardoor bepaalt één groepslid de editor van de rest.
- De server staat na gezamenlijk starten geen verdere individuele antwoorden toe.
- Wiskunde bewaart al antwoordgeschiedenis, specifieke hintteksten en adaptieve feedback. Dit blijft behouden en krijgt stabiele gebeurtenis-ID's en actieve tijd.
- Automatische opslagen bevatten een volledige sessie. Een conflict wordt nu opgelost door de lokale sessie te vervangen. Tabbladen delen één actieve browseridentiteit.
- Training heeft steeds een nieuwe Q-tabel en vaste evaluatie/baseline, maar alleen afgeronde runs hebben een eigen ID. Een onderbroken training is nog niet geregistreerd.
- Het spel gebruikt stilzwijgend `current`; eerder opgeslagen runs zijn niet selecteerbaar.
- De generator ondersteunt 13 kaarten met 4, 6 en 8 symbolen; dit wordt afzonderlijk gecontroleerd op alle drie de spelvoorwaarden.

## Aanpak

V2 is een aanvullende, expliciete groepsfase voor nieuwe sessies; historische sessies houden de oorspronkelijke route. Bestaande opdrachten, editors, instellingen en vergelijkingen blijven ook als verdieping bereikbaar. Individueel werk en ingediende pogingen worden niet vervangen door modelantwoorden. De docent beheert uitzonderingen; leerlingen krijgen geen docent- of schoolcredentials. Testen gebruiken uitsluitend lokale opslagfixtures en lokale proxies. Er wordt niet gepubliceerd of met echte leerlinggegevens gewist.
