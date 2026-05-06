# FloriLAN Project Spec

## Ziel

FloriLAN ist eine modulare Plattform für Feuerwehren. Die Plattform selbst ist das bezahlte Produkt, die einzelnen Plugins sind kostenlos. Das SDK und die Dokumentation für Plugin-Entwickler sind offen und sollen externen Entwicklern erlauben, Integrationen für Fremdsoftware zu bauen und im Marketplace bereitzustellen.

## Positionierung

- Cloud: voll gemanagt, mit Updates, Backups und Support.
- Self-Hosted: günstigere Lizenz für Feuerwehren, die ihre Infrastruktur selbst betreiben.
- Plugins: keine Zusatzkosten für offizielle Module.
- SDK: offen dokumentiert, quelloffen im Workflow und auf Erweiterbarkeit ausgelegt.

## Budget-Pfad für Non-Profit

Für Feuerwehren mit wenig Budget ist die praktikabelste Finanzierung ein Mix aus folgenden Bausteinen:

1. Non-Profit-Programme von Microsoft, AWS oder Google prüfen.
2. Gemeindebudget, Förderverein und Sponsoring ansprechen.
3. Ein Ziel von rund 2.000 USD pro Jahr als Infrastruktur- und Plattformbudget ansetzen.
4. Self-Hosted nur dann wählen, wenn ein bestehender Server oder ein sehr günstiger VPS verfügbar ist.

## Repo-Aufbau

- `backend/`: API, Auth, Admin, Backups und Modul-Registry.
- `feuerwehr-digital/`: Frontend, öffentliche Seiten und Dashboards.
- `db/`: SQL-Migrationen für Core- und Modul-Tabellen.
- `docs/`: Architektur, Produktmodell und Plugin-SDK.

## Nicht-Ziele

- Keine lockere Sammlung von Einzel-Plugins ohne Registry.
- Keine proprietäre Plugin-Entwicklung ohne Dokumentation.
- Keine unklare Namensgebung zwischen Plattform, Paketen und Containern.