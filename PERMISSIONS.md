# Zentrale Berechtigungen

Rollenrechte: Programme ansehen sowie Programme und Einstellungen verwalten. Nicht freigegebene Aktionen und native HA-Geräte ohne passende Bedienberechtigung werden im Backend abgelehnt. Deutsche und englische Hilfe angepasst.

Berechtigungen werden jetzt in **Family Access → Anwendung → Rolle** verwaltet. Benutzer können mehrere Rollen erhalten; ihre Freigaben ergänzen sich. Vorhandene Anwendungsrechte werden einmalig in Rollen mit dem Zusatz „übernommen“ importiert und den bisherigen Benutzern zugeordnet. Dashboardfreigaben und die Aktivierung der Dashboardnavigation werden dadurch nicht verändert.

Zum Entziehen eines Rechts alle zugewiesenen Rollen einschließlich übernommener Rollen prüfen. Neue Benutzer erhalten nach der Übernahme keine automatischen Anwendungsrechte. Echte HA-Administratoren behalten Vollzugriff zur Wiederherstellung. Geräte-, Eigentümer- und externe Kontoberechtigungen gelten zusätzlich; eine Rolle erzeugt keine HA-Administratorrechte.

**Aktualisierung:** zuerst Family Access Manager 1.1.0 oder neuer, danach die beteiligten Anwendungen aktualisieren und Home Assistant neu starten. Solange Family Access nicht eingerichtet ist, bleibt die bisherige Rechtevergabe erhalten. Ist Family Access eingerichtet, aber nicht verfügbar oder zu alt, werden Anwendungsaktionen für normale Benutzer abgelehnt. Lokale Benutzer-/Personen-, Geräte- und Musikkontozuordnungen bleiben für Identität und Eigentum erhalten; Rechte werden zentral vergeben.


## Native Timer-Entitäten (ab 1.8.1)

Start und Stopp über native Buttons oder Aktionen prüfen bei Benutzeraufrufen die Light-Manager-Verwaltungsrechte und die tatsächlichen HA-Bedienrechte der Zielgeräte (beim Start einschließlich der Szene). HA-Entitätsleserechte regeln die Sichtbarkeit der nativen Status- und Restlaufzeit-Sensoren. Vertrauenswürdige interne HA-Automationen ohne Benutzerkontext dürfen die gespeicherten Timer ausführen, wie die reguläre Zeitplanung. Ein fehlender oder unbekannter Benutzerkontext wird nicht als Administrator ausgegeben.


## Ad-hoc-Schaltungen (ab 1.9.0)

Die Geräteauswahl basiert auf den im Light Manager gespeicherten Lampen und den nativen HA-Leserechten einschließlich der Gruppenmitglieder. Für die unmittelbaren Befehle sind die vorhandenen Verwaltungsrechte sowie die HA-Bedienrechte aller betroffenen Geräte und der gewählten Szene erforderlich. Eine Geräteauswahl selbst löst keinen Befehl aus. Bestehende Programmberechtigungen bleiben unverändert.

Ab 1.9.1 sperrt die Timer-Zuordnung die Ad-hoc-Bedienung zusätzlich zu den bisherigen Rechten. Die Sperre gilt unabhängig vom Timerzustand, auch für Administratoren, und wird für direkt gewählte Geräte, Bereiche und überlappende Gruppen im Backend geprüft.
