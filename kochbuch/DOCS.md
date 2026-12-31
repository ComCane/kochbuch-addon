# WhatsToCook

## Installieren
1. In Home Assistant Einstellungen > Apps > App installieren öffnen, im Menü oben rechts „Repositories“ wählen und `https://github.com/ComCane/kochbuch-addon` hinzufügen.
2. „WhatsToCook“ installieren, starten und „In der Seitenleiste anzeigen“ einschalten.

Neue Versionen zeigt Home Assistant unter Einstellungen als Update an.

## Claude-Schlüssel
Links zu üblichen Rezeptseiten gehen ohne Schlüssel. Für Fotos, freien Text, Instagram und saubere Kategorien braucht es einen API-Schlüssel von https://platform.claude.com. Er kommt in den Reiter „Konfiguration“, danach das Add-on neu starten. Die API wird getrennt vom Claude-Abo abgerechnet.

## Gemeinsame Liste
Sobald Bring! in Home Assistant eingebunden ist, im Kochbuch unter Einstellungen > Einkaufsliste die Liste auswählen. Danach sendet der Knopf im Bereich „Einkauf“ alle offenen Artikel dorthin. Was mit gleicher Menge schon auf der Liste steht, wird nicht doppelt eingetragen.

## Freundin
Unter Einstellungen > Personen eine Person mit eigener Anmeldung anlegen, ohne Administratorrechte. Das Kochbuch steht auch bei ihr in der Seitenleiste.

## Instagram und Ähnliches
Das Kochbuch liest den Text öffentlicher Beiträge. Manche Beiträge gibt Instagram nur nach Anmeldung frei. Dann die Bildunterschrift kopieren oder einen Screenshot als Foto wählen. Das Add-on neu zu bauen („Neu erstellen“) aktualisiert auch das Werkzeug, das die Beiträge liest.

## KptnCook
Einstellungen > Import und Sicherung > „Aus KptnCook übernehmen“: Mit E-Mail und Passwort des KptnCook-Kontos holt das Kochbuch einmalig alle Favoriten mit Fotos. Die Zugangsdaten werden nicht gespeichert. Ein erneuter Import ergänzt nur neue Favoriten. Der Weg nutzt das offene Paket „kptncook“ und keine offizielle Schnittstelle, er kann also nach Änderungen bei KptnCook ausfallen.

## Nährwerte und Kategorien
Über „Jetzt ergänzen“ auf der Rezeptseite schätzt Claude für alle noch nicht eingeordneten Rezepte die Nährwerte und vergibt Kategorien. Dafür braucht es den Claude-Schlüssel. Neue Rezepte werden beim Eintragen automatisch eingeordnet. Die Werte sind Schätzungen und nicht für medizinische Zwecke gedacht.

## Rezepte aus Videos
Links zu Instagram, TikTok, YouTube und Facebook lassen sich wie jede andere Seite eintragen. Zuerst liest das Kochbuch die Bildunterschrift. Fehlen dort Zutaten oder Zubereitung, lädt es das Video kurz herunter, wandelt das Gesprochene in Text um und schaut sich 16 Standbilder an, höchstens die ersten 10 Minuten. Danach wird das Video gelöscht.

Dafür braucht es eine Spracherkennung in Home Assistant, zum Beispiel Home Assistant Cloud, Google oder Whisper. Der Ton geht an diesen Dienst, Text und Standbilder gehen an Claude. Ohne Spracherkennung helfen nur die Standbilder. Private Beiträge kann das Kochbuch nicht öffnen.

## Bilder
Bei Videos prüft Claude das Titelbild und 16 Standbilder und schlägt bis zu drei vor, auf denen das fertige Gericht zu sehen ist. Ist keines sicher dabei, bleibt das Rezept ohne Bild, bis jemand eines auswählt. Bei abfotografierten Seiten wird das Foto des Gerichts ausgeschnitten.

Über das Bildsymbol im Rezept lässt sich das Bild wechseln, mit einem Finger verschieben und mit zwei Fingern oder dem Regler vergrößern. Bei älteren Rezepten mit Link zu einem Video gibt es dort „Bilder aus dem Video holen“.

## Als App auf dem Handy
Home Assistant im Browser des Handys öffnen, am besten über die Adresse, die auch unterwegs funktioniert, und dort anmelden. Im Kochbuch unter Einstellungen > App und Home Assistant auf „Als App installieren“ tippen. Das Symbol entspricht dem gewählten Symbol und Design. Nach einem Wechsel die App vom Startbildschirm entfernen und neu installieren.

### Direktstart (Versuch)
Beim Start zeigt Home Assistant kurz sein eigenes Logo. Mit „Direktstart“ unter Einstellungen > App und Home Assistant öffnet die installierte App das Kochbuch ohne diesen Umweg. Der Schalter gilt nur für das jeweilige Gerät und braucht eine https-Adresse.

- Der Browser speichert dafür eine kleine Startseite unter der Seitenleisten-Adresse des Kochbuchs. Alle anderen Seiten von Home Assistant bleiben unverändert, und im normalen Browser-Tab öffnet sich weiter Home Assistant.
- Die Startseite liest die Anmeldung, die Home Assistant in diesem Browser gespeichert hat („Angemeldet bleiben“), und holt damit den Zugang zum Kochbuch. Sie ändert die Anmeldung nicht und kann nur mit der eigenen Home-Assistant-Adresse sprechen.
- Home Assistant sieht diesen Weg nicht offiziell vor. Klappt er nicht, zum Beispiel nach einem Update, startet die App über Home Assistant. Der Grund steht dann unter dem Schalter.

Auf dem Handy blendet das Kochbuch die obere Leiste von Home Assistant aus. Am selben Ort lässt sie sich wieder anzeigen und das Menü von Home Assistant öffnen.

## Portionen und Reste
Im Wochenplan auf die Portionen neben dem Gericht tippen und mit Minus und Plus ändern. Ab 4 Portionen erscheint an leeren Tagen ein Hinweis wie „2 übrig“, bis sechs Tage nach dem Kochtag. Ein Tipp darauf plant dort die übliche Zahl an Portionen als Rest ein. Übrig ist, was über die „Üblichen Portionen“ aus den Einstellungen hinausgeht. Wird das Gericht gelöscht, verschoben oder kleiner, passen sich die Reste an.

## Kochtimer
Im Kochmodus erscheint unter dem Schritt ein Knopf für jede erkannte Zeit. Bei „8 bis 10 Minuten“ klingelt es nach 8 Minuten. An jedem laufenden Timer steht, wessen Handy benachrichtigt wird. Vorausgewählt ist das Handy der angemeldeten Person, danach die letzte Auswahl auf diesem Gerät. Die Namen kommen aus den Personen in Home Assistant. In den Einstellungen unter „Kochtimer“ lassen sie sich ändern. Dafür muss die Home-Assistant-App auf dem Handy angemeldet sein und Mitteilungen senden dürfen. Startet das Add-on neu, während ein Timer läuft, entfällt die Meldung aufs Handy.

## Sicherung
Rezepte und Bilder liegen in den Daten des Add-ons und sind in Home-Assistant-Backups enthalten, sofern Add-ons dort mitgesichert werden.
