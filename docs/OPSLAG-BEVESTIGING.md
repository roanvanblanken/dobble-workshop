# Bewaren blijft hangen en het scherm knippert

De foutmelding ‘De server heeft je werk nog niet bevestigd’ was reproduceerbaar met succesvolle opslagverzoeken: iedere bevestiging kwam binnen nadat de tijdregistratie een nieuwe wijziging had gemaakt. `flush()` bleef de voortdurend veranderende sessie najagen en gaf na drie pogingen een fout, hoewel de antwoorden al waren bevestigd.

Een expliciete opslagactie bevestigt nu de wijzigingsgeneratie die bij het klikken aanwezig was. Latere wijzigingen blijven lokaal en in de wachtrij staan en blokkeren die bevestiging niet. Een ouder, onbevestigd verzoek behoudt zijn actie-ID; de nieuwste antwoorden volgen daarna. Bij opnieuw ophalen worden later gemaakte wijzigingen samengevoegd en blijven ze behouden. Tijdens een groepsactie verstuurt de achtergrondopslag geen concurrerende sessieschrijfacties.

De onderzoeksweergave wordt niet meer volledig opgebouwd wanneer alleen de tijdregistratie of activiteit van een groepsgenoot verandert. Het zijpaneel werkt inhoud bij wanneer die werkelijk verandert. Wachtende leerlingen zien nieuwe proefresultaten zonder vervanging van hun hele scherm. Een fasewisseling, taakwijziging of andere groepsleider vernieuwt de benodigde weergave wel. De eerdere verversing van gezamenlijke wiskunde-antwoorden blijft bestaan.

De knop toont dat bewaren bezig is. Een eerdere opslagfout verdwijnt niet door een periodieke statuscontrole; identieke meldingen worden niet telkens opnieuw getoond of in beeld geschoven.

Verificatie: een gerichte regressietest faalde vóór de wijziging met precies de gemelde tekst en slaagt nu bij voortdurend veranderende tijdregistratie. Aanvullende tests controleren opnieuw proberen, behoud van latere antwoorden, stabiele antwoordvelden tijdens groepsupdates en doorgaan vanaf experiment 3 terwijl tijdens ieder opslagverzoek opnieuw een lokale wijziging plaatsvindt. Tests gebruiken tijdelijke, lokale gegevens.
