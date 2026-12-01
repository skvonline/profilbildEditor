# SKV-Profilbild-Editor

Foto auswählen, den Ausschnitt einstellen und einen der beiden Schriftzüge
`#teamSKV` oder `#ichBinEinSandorianer` wählen. Die runde Vorschau zeigt die
Position des Schriftzugs. Der Download ist ein quadratisches PNG mit
1080 × 1080 Pixeln. Die Bildverarbeitung erfolgt im Browser.

Das Grundgerüst lädt Header und Footer bei jedem Seitenaufruf direkt aus
`https://www.skvonline.de/components/` und umgeht dabei den Browsercache.
Styles, Logos und Navigation verwenden die Ressourcen der Vereinswebseite.

## Lokal öffnen

Im Projektordner `python3 -m http.server 8000` starten und
`http://127.0.0.1:8000/` öffnen. Die Vorschau benötigt eine Internetverbindung,
um die Komponenten und ihre Ressourcen zu laden.

## Als Unterseite einbinden

`index.html`, `components.js`, `editor.js`, `editor.css` und `assets/` in den Ordner
`profilbild/` auf skvonline.de
übernehmen. Das Veranstaltungsmenü nutzt auch in der lokalen Vorschau die
Veröffentlichungslogik und `src/data/events.json` der Vereinswebseite.
Auf der Vereinsdomain lädt der Header zusätzlich die aktuellen Hinweise.
