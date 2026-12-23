## 1.9.1

- Exclude devices assigned to any saved timer from Ad-hoc lighting, even when the timer is stopped or disabled. Resolve area and group membership, including overlapping groups and the fixed scope of running timers.
- Enforce the reservation on the server for every immediate command, even from a stale dashboard. Existing timer, scheduled and sensor actions and permissions remain unchanged. Update the German and English help; retain HA UI Kit 1.18.2.

## 1.9.0

- Add an Ad-hoc lighting tab using the shared UI Kit play icon and single native device picker. Select an existing configured light, group or switch; turn it on or off immediately. Apply supported brightness, white temperature, color or matching Hue scenes without saving a program or timer.
- Keep the picker mounted during selection, polling and command replies; preserve in-progress light settings. Respect existing management and native read/control permissions, including group members and scenes. Failed commands are logged without retry.
- Keep schedules, sensors, timers and the pinned HA UI Kit 1.18.2 unchanged. Update the German and English help; add backend and desktop/mobile light/dark regressions.

## 1.8.1

- Automatically expose a native Start button, Stop button, Active binary sensor and Remaining time sensor for every saved countdown timer.
- Start and stop the same centrally configured timer from other Home Assistant dashboards, scripts and automations using `button.press` or the new `light_manager.start_timer` and `light_manager.stop_timer` actions.
- Preserve entity IDs on timer renames; add and remove timer entities as programs change.
- Enforce existing management and native target permissions for user calls; support trusted internal Home Assistant automations.
- Keep HA UI Kit 1.18.2 and update the German and English help.

## 1.8.0

- Add reusable countdown timer programs and a dedicated Timer navigation icon from HA UI Kit 1.18.2.
- Start immediately with configured on settings or Hue scene; turn off automatically after the configured duration, or stop early.
- Persist running deadlines and fixed targets across restarts. Reject concurrent overlapping timers and retain existing schedule and sensor behavior, permissions and no-retry failure handling.
- Update German and English help.

# Changelog

## 1.7.0

- Allow switch entities to be selected and managed as lamps, with HA area assignment and shared program targets.
- Route on/off calls to the correct domain without light-only service parameters. Switch-only actions hide brightness and color; mixed programs retain light settings for light entities.

## 1.6.1

- Do not retry or catch up a failed switching command when a light reconnects. Persist per-light failed-command markers across restarts without marking a failed call successful.
- Keep the next scheduled occurrence and other lights independent; avoid repeated history entries for disconnected lights.

## 1.6.0

Manuell sortierbare Einträge werden am gemeinsamen Sortiergriff gedrückt gehalten und an die gewünschte Position gezogen. Die bisherigen Auf-/Ab-Pfeile entfallen. Maus, Touch und Tastatur am Griff werden unterstützt; Escape bricht den Vorgang ab. HA UI Kit 1.7.0 liefert Griff, Rückmeldung und Interaktion gemeinsam. Bestehende Rechte und gespeicherte Daten bleiben erhalten.

Ziehen sortiert Zeit-/Sensorprogramme jeweils innerhalb ihrer Gruppe sowie die Bereiche in den Lampeneinstellungen. Deutsche und englische Hilfe angepasst.


## 1.5.2

Urlaubsbedingt pausierte Einträge in der Zeitübersicht bleiben ausgegraut und zeigen keine Aktionsbuttons. Das gilt auch für einmalige Programme: Bearbeiten, Löschen, Skip und Verschieben entfallen während der Urlaubspause. Nach Ende der Pause erscheinen die zulässigen Aktionen wieder. Anzeige ausschließlich mit dem unveränderten UI Kit; deutsche und englische Hilfe aktualisiert. Ausführungslogik und Berechtigungen bleiben erhalten.


## 1.5.1

Urlaubsbedingt pausierte Schaltungen bleiben in der Zeitübersicht der nächsten 24 Stunden mit „Urlaubspause“ sichtbar. Die Vorschau startet keine Schaltung und verändert keine Programmdaten. Nicht betroffene Programme laufen weiterhin normal; deaktivierte Programme und Aktionen bleiben ausgeblendet. Einmaliges Verschieben ist für pausierte Einträge deaktiviert.

Die zentrale Integration heißt Family Administration; der Urlaubsmodus befindet sich im eigenen Tab **Urlaubsmodus**. Deutsche und englische Hilfe angepasst. Rechte, zentrale Anbindung und HA UI Kit 1.5.2 bleiben erhalten.


## 1.5.0

Der Urlaubsmodus wird ausschließlich unter **Family Access → Einstellungen → Urlaubsmodus** bedient. Die eigenen Urlaubsmodus-Bereiche und Schalter entfallen aus Light Manager, Shutter Manager und Hausarbeiten. Die Option „Im Urlaub pausieren“ je Programm bleibt erhalten; Programme ohne diese Option laufen weiter. Hausarbeiten pausieren ohne Änderung ihres Wiederholungsrhythmus und laufen beim Ausschalten ab heute weiter.

Beim ersten Start wird ein bisher aktiver Urlaubsmodus einmalig zentral als aktiv übernommen. Vergangene Urlaubstage aus Hausarbeiten bleiben erhalten. Eine bewusste zentrale Änderung hat Vorrang vor später startenden Anwendungen. Bei vorübergehend fehlendem Family Access bleibt der zuletzt bestätigte Zustand erhalten.

**Update:** zuerst Family Access Manager 1.2.0, danach Light Manager 1.5.0, Shutter Manager 1.9.0 und Hausarbeiten 0.5.0 installieren. Anschließend Home Assistant neu starten und Browser/App vollständig neu laden. Der zentrale Schalter speichert sofort, unabhängig von noch ungespeicherten Rollenänderungen. Bedienen dürfen echte HA-Administratoren und Eigentümer.

Automationen können `family_access_manager.set_vacation` mit `enabled: true/false` verwenden. Die bisherigen Light-/Shutter-Dienste leiten an diesen Dienst weiter und behalten den ursprünglichen HA-Benutzerkontext: echte Administratoren oder vertrauenswürdige HA-Automationen dürfen schalten. Ein reines Anwendungs-Verwaltungsrecht berechtigt nicht zum globalen Umschalten. Alte lokale WebSocket-Schreibzugriffe und Sicherungswerte können den zentralen Modus nicht überschreiben.


## 1.4.0

Rollenrechte: Programme ansehen sowie Programme und Einstellungen verwalten. Nicht freigegebene Aktionen und native HA-Geräte ohne passende Bedienberechtigung werden im Backend abgelehnt. Deutsche und englische Hilfe angepasst.

Berechtigungen werden jetzt in **Family Access → Anwendung → Rolle** verwaltet. Benutzer können mehrere Rollen erhalten; ihre Freigaben ergänzen sich. Vorhandene Anwendungsrechte werden einmalig in Rollen mit dem Zusatz „übernommen“ importiert und den bisherigen Benutzern zugeordnet. Dashboardfreigaben und die Aktivierung der Dashboardnavigation werden dadurch nicht verändert.

Zum Entziehen eines Rechts alle zugewiesenen Rollen einschließlich übernommener Rollen prüfen. Neue Benutzer erhalten nach der Übernahme keine automatischen Anwendungsrechte. Echte HA-Administratoren behalten Vollzugriff zur Wiederherstellung. Geräte-, Eigentümer- und externe Kontoberechtigungen gelten zusätzlich; eine Rolle erzeugt keine HA-Administratorrechte.

**Aktualisierung:** zuerst Family Access Manager 1.1.0 oder neuer, danach die beteiligten Anwendungen aktualisieren und Home Assistant neu starten. Solange Family Access nicht eingerichtet ist, bleibt die bisherige Rechtevergabe erhalten. Ist Family Access eingerichtet, aber nicht verfügbar oder zu alt, werden Anwendungsaktionen für normale Benutzer abgelehnt. Lokale Benutzer-/Personen-, Geräte- und Musikkontozuordnungen bleiben für Identität und Eigentum erhalten; Rechte werden zentral vergeben.


## 1.3.4

- Show the configured Wecker day-type display name in Schedule instead of its technical name, for both sunrise and wake light actions.
- Preserve compatibility with older alarms without display names and keep the integration read-only.

## 1.3.3

- Use HA UI Kit 1.5.2 skipped rows with light-gray text and the distinct restore-schedule icon.
- Remove the redundant skip status text while preserving icon-only controls, skip/restore behavior and inline button layout.

## 1.3.2

- Update to HA UI Kit 1.5.1 and use its shared inline action row layout for schedule controls.
- Keep Skip and reschedule side by side on mobile, including long program names, without local CSS overrides.

## 1.3.1

- Render Skip as a shared UI Kit icon-only button, with no visible text. Keep its tooltip, accessible name, skip/restore state and existing behavior.

## 1.3.0

- Use HA UI Kit 1.5.0 with the shared compact Skip button and skip-once/reschedule icons.
- Move a scheduled switching occurrence once to another future time on the same local day without changing the regular program. Persist and validate changes on the server, including solar actions.
- Keep alarm entries read-only and retain skip, permissions and concurrency checks.

## 1.2.9

- Prefix every switching time with its short local weekday, including alarm actions. Keep the rolling 24-hour chronological list without day headings.

## 1.2.8

- Show the next 24 elapsed hours in Schedule as one chronological list with times only and no day headings.
- Include recurring and one-time light actions after midnight, plus alarm actions and sunrise phases within the window.
- Skip or restore the selected occurrence’s date, including tomorrow, without changing today’s occurrence.
- Calculate the display window without advancing the execution engine or writing runtime state.

## 1.2.7

- Update the locally bundled HA UI Kit to 1.4.1.
- Replace the alarm emoji in Schedule with the shared UI Kit alarm SVG, keeping the compact 16 px marker and accessible label.
- Preserve read-only alarm scheduling and existing Light Manager behavior.

## 1.2.6

- Show today’s upcoming light actions from the optional Wecker Manager in chronological order in Schedule, marked by a small alarm icon.
- Use the alarm scheduler’s calendar/day-type, permissions, completion and sunrise rules; show alarm lights without adding them to Light Manager configuration.
- Keep alarm actions read-only; do not execute, copy or skip them from Light Manager. Existing schedules work without Wecker installed.

## 1.2.5

- Update to locally bundled HA UI Kit 1.2.2 with aligned program names and metadata.
- Replace custom entity selection, weekday/season/time controls, brightness/Kelvin/color controls, action editors, readings, history, settings and daily agendas with shared components.
- Remove all local CSS; navigation, buttons, forms, lists, help and native dialogs use only UI Kit styling.
- Preserve switching logic, admin authorization, target selection, eligible live Hue scenes, backups, sorting and expansion state.

## 1.2.4

- Render program groups, program rows and expanded actions with the shared HA UI Kit 1.2.1 components.
- Remove local program typography, spacing, indentation and control styling.
- Preserve ordering, copying, editing, enable switches and remembered expansion state.
- Compare Desktop/mobile and light/dark rendering directly against the bundled UI Kit.

## 1.2.3

- Update the bundled HA UI Kit to 1.2.0 and use its shared program groups with right-aligned counts.
- Remove the Vacation filter from Programs; vacation mode remains in Settings.
- Preserve group expansion state, program sorting and existing automation permissions.

## 1.2.2

- Update the locally bundled HA UI Kit to 1.1.0.
- Use shared + Program and light-blue sorting controls; remove local control styling.
- Preserve mobile visibility, group ordering, vacation filtering and existing permissions.

## 1.2.1

- Match the + Program label and shafted sorting arrows to Shutter Manager.

## 1.2.0

- Migrate navigation, icons, controls, settings sections, forms and native dialogs to the locally bundled HA UI Kit 1.0.0.
- Serve the complete frontend directory for local module imports.

## 1.1.6

- Add a Vacation filter beside + Program to show programs that are not paused during vacation.

## 1.1.5

- Hide program sorting and copying on mobile screens. Keep the enable switch and edit button on one row.

## 1.1.4

- Reduce spacing between actions and their detail lines in expanded programs.

## 1.1.3

- Reduce space below program weekdays to keep the program list compact.
- Publish explicitly marked release commits through GitHub Actions after tests and repository, path, domain and version checks.

## 1.1.2

- Expand light status directly in Settings using the section heading. Remove the Show button.

## 1.1.1

- Match the mobile Programs tab width and spacing to Shutter Manager.

## 1.1.0

- Match Shutter Manager navigation icons and placement.
- Simplify light status and replace recent commands with a collapsible daily switching history in Settings.
- Preserve all daily command results across restarts in the Home Assistant time zone.
## 1.0.4

- Publish the updated integration and frontend with the matching release version.

## 1.0.3

- Remove the left button padding from program group headings so their arrows and titles align with individual programs.
- Correct the manual update instructions for the GitHub archive.

## 1.0.2

- Align time and sensor program group headings with individual program names.

## 1.0.1

- Make program group headings larger and individual program names smaller on desktop and mobile.

## 1.0.0 – 03.11.2026

- Prepare the repository for GitHub releases and installation as a custom HACS integration.
- Show light display names in recent switching commands.

## 0.8.0 – 03.11.2026

- Add a collapsible readings panel to the sensor programs tab with a separately saved expansion state.

## 0.7.7 – 03.11.2026

- Show whether a sensor program meets its conditions and list the reasons when it is inactive. Motion programs can show as active before motion is detected.
- Explain sensor program status in the German and English help.

## 0.7.6 – 03.11.2026

- Keep program controls and sensor pause buttons beside their entries on mobile screens.
- Show weekdays and sensor validity windows in the program list. Remove program type, action count, and vacation badges from individual entries.
- Rewrite the German and English help to match the current interface and behavior.

## 0.7.5 – 03.11.2026

- Update the in-card guide for the current mobile program layout and sensor readings.


## 0.7.4 – 03.11.2026

- Improve navigation, touch targets, and editor layout on mobile displays.
- Hide missing-light warnings from one-time actions in the sensor-program overview.

## 0.7.3 – 03.11.2026

- Select shared lights and areas for all actions in a sensor program. Legacy programs with mixed targets keep their behavior until shared targets are selected and saved.
- Display current sensor readings next to sensor names in Settings.

## 0.7.2 – 03.11.2026

- Show the program name before the action name in the daily schedule.
- Allow lights to be removed when only completed or expired one-time actions reference them.

## 0.7.1 – 03.11.2026

- Hide elapsed recurring switching times from the daily schedule.
- Allow optional names for switching actions and show them in the editor and schedule.
- Show “Not active today” when a sensor program is not scheduled for the current weekday.

## 0.7.0 – 03.11.2026

- Select shared lights and areas for all actions in a time program. Legacy programs with mixed targets keep their existing behavior until shared targets are explicitly selected and saved.
- Show program details in two rows and order weekdays from Monday to Sunday.
- Right-align the additional action button and use the text button style.

## 0.6.1 – 03.11.2026

- Show sensor programs in three lines with the program name, type and time window, and status. Remove inline readings and the edit button from this overview.
- Label the one-time scheduling button “+ Additional action”.

## 0.6.0 – 03.11.2026

- Group programs into collapsible time and sensor sections with persistent manual ordering within each section.
- Duplicate programs as editable, initially disabled copies.
- Expand or collapse all actions in the program editor. Remember program, group, and measurement panel expansion per user in the browser.
- Show today's calculated switching times, including previews for disabled programs.
- Show specific reasons why sensor programs are blocked. Allow pausing sensor programs until midnight and resuming them earlier.
- Hide light counts in the settings area headings.

## 0.5.1 – 03.11.2026

- Lampen in den Einstellungen nach sortierbaren HA-Bereichen gruppiert. Innerhalb eines Bereichs werden Lampen alphabetisch angezeigt.
- Programme übernehmen dieselbe Bereichsreihenfolge und bieten die Auswahl ganzer Bereiche oder einzelner Lampen.
- Der Zeitdialog zeigt Auslöser, Uhrzeit oder Versatz sowie die beiden Zeitgrenzen. Die Grenzen gelten auch für feste Uhrzeiten.

## 0.5.0 – 03.11.2026

- Einmalschaltungen zeigen Lampen und Bereiche als Titel.
- Einmalschaltungen haben bei identischer Uhrzeit Vorrang vor wiederkehrenden Zeitprogrammen.
- Einmaliges Ausschalten steuert eine Hue-Gruppe direkt an, wenn die Aktion für alle Mitglieder Vorrang hat.

## 0.4.2 – 03.11.2026

- Home-Assistant-Bereiche werden automatisch übernommen. Programme können Bereiche und einzelne verwaltete Lampen kombinieren.
- Eindeutige Altziele werden auf HA-Bereiche umgestellt. Bei abweichendem Umfang bleiben die bisherigen Lampen als Einzelziele erhalten.
- Lampen lassen sich mit Bestätigung aus den Einstellungen entfernen.
- Erfolgreiche Einmalschaltungen verschwinden aus dem Zeitprogramm.

## 0.4.1 – 02.11.2026

- Szenen-Dropdowns im geöffneten Programmeditor bei Katalogabrufen aktualisiert. Neue passende Szenen erscheinen ohne erneutes Öffnen; entfernte Optionen verschwinden. Eine gelöschte gewählte Szene bleibt als nicht verfügbar erkennbar. Entwurf, Fokus und aktuelle Auswahl bleiben erhalten.
- Einmalschaltungen ausschließlich im Zeitprogramm, nicht unter Programme. Bearbeiten und Löschen direkt an der Tageszeile; deaktivierte heutige Einträge bleiben verwaltbar. Mobile Bedienelemente umbrechen in eine eigene Zeile.
- Keine Änderung an Ausführungslogik oder Schema 4. Vorhandene Einmalschaltungen werden automatisch in der neuen Ansicht dargestellt.

## 0.4.0 – 02.11.2026

- Automatische aktuelle Hue-Szenen unter Farbe im Programmdialog; keine Auswahl in den Einstellungen. Nur für alle Ziele anhand des vollständigen technischen Namens passende Szenen; neue Szenen automatisch verfügbar.
- Plus-Button im Zeitprogramm für einmalige Schaltungen heute mit fester Uhrzeit und Neustarterhalt; keine Wiederholung an Folgetagen.
- Datenübernahme mit Sicherung vor Deaktivierung nicht mehr zulässiger alter Szenenaktionen. Schema 4 bleibt erhalten.

## 0.3.3 – 02.11.2026

- Nur Hue-Szenen mit dem vollständigen technischen Lichtnamen als Präfix und nichtleerem Suffix sind zulässig (`light.ambiente` → `scene.ambiente_…`). Andere Szenen werden ausgeblendet; auch das Backend prüft die Namensregel. Die tatsächlichen Hue-Mitglieder werden weiterhin nicht geprüft.
- Bestehende unpassende Szenenverknüpfungen beim Laden bereinigt. Verwaiste Schaltaktionen bleiben deaktiviert zur Korrektur erhalten. Originalkonfiguration samt Laufzeit vor der Bereinigung unter `light_manager_pre_033` gesichert; keine Umstellung bei Sicherungsfehler.
- Zugeordnete passende Hue-Szenen in Schaltaktionen auswählbar und auslösbar, auch bei Zielen über Zimmer und Zonen. Es werden ausschließlich die ausgewählten Szenenverknüpfungen berücksichtigt; neue Vorschläge ersetzen keine gespeicherten Abwahlen.
- Szenennamen ohne vorangestellten Bereich: beispielsweise Nachtlicht statt Badezimmer Nachtlicht und Konzentrieren statt Büro Manuel Konzentrieren. Gilt im Lampeneditor und Programmdialog, Entity-IDs bleiben unverändert.
- Lampenauswahl mit kompakten bündigen Spalten Name/Entity-ID, kleinerer Schrift und weniger Abstand. Gewählte Lampen bleiben oben, übrige unter der Trennlinie; Suche und sofortige Umsortierung bleiben erhalten.
- Integration und Oberfläche 0.3.3, bestehendes Schema 4. DE/EN und Darstellung bei 390 Pixel Breite geprüft.

## 0.3.2 – 02.11.2026

- Hue-Szenenliste in bündigen Spalten für Name und Entity-ID; lange Angaben umbrechen ohne Überlappung.
- Automatische Szenenverknüpfung über den vollständigen technischen Lichtnamen mit anschließendem Unterstrich (`light.ambiente` → `scene.ambiente_…`), beim Übernehmen der Lampenauswahl oder ersten Bearbeiten einer Lampe. Manuelle Zuordnungen bleiben erhalten, Treffer können abgewählt werden; gespeicherte Abwahlen bleiben bestehen. Optionaler Knopf ergänzt neue passende Szenen. Keine Prüfung tatsächlicher Hue-Mitglieder.
- Lampen direkt im Zimmer-/Zoneneditor auswählen und abwählen. Bestehende Mehrfachzuordnungen, Anzeigenamen und übrige Lampeneinstellungen bleiben erhalten.
- Lampenauswahl in zwei alphabetisch nach Namen sortierten Bereichen: ausgewählt oben, übrige unter einer Linie. Sofortiges Umsortieren bei Änderungen; Suche und Tastaturbedienung bleiben erhalten.
- Zonen, Zimmer, Lampen und Sensoren in den Einstellungen kompakter: kleinere Schrift und weniger Abstand, bedienbare Bearbeiten-/Löschen-Schaltflächen bleiben erhalten.
- Urlaubsmodus direkt unter Sprache, entsprechend Shutter Manager. Alle Klappbereiche starten weiter geschlossen.
- Integration und Oberfläche 0.3.2; Schema 4 mit optionaler Kennzeichnung bereits gespeicherter Namenszuordnungen. Vorhandene Konfiguration und Laufzeit bleiben erhalten. Installierbares ZIP für manuellen Upload.

## 0.3.1 – 02.11.2026

- Hue-Szenen im Lampeneditor untereinander, jeweils mit Anzeigename und Entity-ID; lange Angaben umbrechen ohne Überlappung.
- Zeitprogramm kompakter: nur Programmname und Einschalten/Ausschalten neben Uhrzeit und Auslassen. Helligkeit, Farbwerte, Szenenname, Zielangaben und zusätzliche Zeitdetails entfallen in dieser Liste.
- Zonen, Zimmer und Hue-Szenen im Lampeneditor einzeln klappbar. Alle Klappbereiche starten beim Öffnen geschlossen; manuelles Aufklappen bleibt während der Bearbeitung erhalten.
- Bestehende Konfiguration und Ausführungslogik unverändert, Schema 4 bleibt erhalten.

## 0.3.0 – 02.11.2026

- Zonen und Zimmer in den Einstellungen auf-/zuklappbar; je einzelner Zone und Zimmer die zugeordneten Lampen separat klappbar.
- Hue-Szenen wieder aufgenommen. Mehrere manuelle Szenenverknüpfungen je Lampe, auch für native Lichtgruppen. Programm-Szenenauswahl über direkte Lampen sowie Zimmer-/Zonenzuordnungen. Kein Abgleich mit den tatsächlichen Szenenmitgliedern in Hue.
- Eigene Lichtaktion Hue-Szene; Lichtwerte kommen aus Hue. Ein nativer Szenenaufruf je wirksamem Auftrag, mit transition: 0. Vorrang bezieht sich auf manuell verknüpfte Ziele; die Szene wartet als Ganzes bei höherem Vorrang einer zugeordneten Lampe.
- Zeitprogramm und Sensorprogramme im Zeilenlayout des Shutter Managers. Programmname als Überschrift, ohne angehängte Zimmer-/Zonen-/Lampennamen. Zeitprogramm mit Uhrzeit, Lichtaktion, Zielangaben und Auslassen; Sensoransicht fasst Aktionen je Programm zusammen und zeigt Status und Sensorwerte.
- Schema 4 mit unveränderter Übernahme bestehender Konfiguration und Laufzeit. Original vor Umstellung unter light_manager_pre_030 gesichert; alte Sicherungsdateien bleiben erhalten.
- Szenenbesitzer, gespeicherte Ausgangszustände und ausstehende Rückkehr bleiben bei Neustarts erhalten. Szenendienstfehler werden angezeigt und erneut versucht.
- Neue Oberflächentexte und Anleitung in Deutsch und Englisch.

## 0.2.2 – 02.11.2026

- Formatierung der Lampen-/Sensorauswahl korrigiert: feste Abstände, Name über Entity-ID, sauberer Umbruch und keine überlappenden Zeilen auch bei langen Listen.
- Gewählte Lampen und Sensoren in den Einstellungen auf-/zuklappbar und nur mit Anzeigenamen. Auch Sensoren in Programmen erscheinen nur mit Namen. Auswahldialoge zeigen weiterhin Name und Entity-ID.
- Öffnungskontakte unterstützen ausgewählte sensor.* zusätzlich zu binary_sensor.*. In den Einstellungen sind Offen-/Geschlossen-Zustände konfigurierbar; mehrere Werte wie open/tilted oder 1/2 werden unterstützt. Unbekannte und nicht zugeordnete Werte geben einen aktiven Vorrang nicht frei.
- Zonen, Zimmer und Lampen bleiben frei kombinierbar. Weißtonprüfung berücksichtigt zugeordnete Lampen und native Gruppen mit einzelnen oder mehreren Mitgliedern. Meldungen für leere Zimmer/Zonen präzisiert.
- Kopfbereich/Messwerte an Shutter Manager angeglichen: separate Sonnenzeile, gruppierte Sensorwerte, gleiche Abstände, Schriftgrößen und Symbole. Werte aktualisieren sich bei geöffnetem Editor; der Klappzustand bleibt je Browser-Benutzer erhalten.
- Bestehende Konfiguration und Schema 3 bleiben erhalten; zusätzliche Kontaktzuordnungen sind optional. Neue Texte und Anleitung in Deutsch/Englisch.

## 0.2.1 – 02.11.2026

- Lampenauswahl mit Anzeigename und Entity-ID sowie Suche nach beiden Angaben.
- Zielauswahl im Programm in unabhängig aufklappbare Zonen, Zimmer und Lampen mit Auswahlzähler gegliedert.
- Zentrale Sensorauswahl in den Einstellungen, ebenfalls mit Name und Entity-ID. Programme können ausschließlich ausgewählte Sensoren verwenden; verwendete Sensoren können nicht unbemerkt abgewählt werden.
- Farbkreis mit weißer Mitte, verschiebbarem Marker und Farbvorschau; Maus, Touch und Tastatur. Separater Helligkeitsregler und Weißtonregler bleiben erhalten.
- Numerische Reihenfolge entfernt. Bei gleicher Schaltzeit bzw. Sensorpriorität gewinnt das weiter oben gespeicherte Programm. Verschiedene Schaltzeiten verwenden weiterhin den zuletzt fälligen Auftrag.
- Einstellbare Sensor-Abschlussaktionen: vorherigen Zustand wiederherstellen, ausschalten, beibehalten oder Lampeneinstellung. Kontaktende nach Schließen, Bewegungsende nach x Sekunden ohne Bewegung.
- Lux-Ende über oder unter einer getrennten Endschwelle für x Sekunden. Rückkehr berücksichtigt verbleibende Programme, verschachtelte Sensorvorränge, Neustarts und Dienstfehler.
- Schema 3: verwendete Sensoren werden aus alten Programmen übernommen; bestehendes Abschlussverhalten bleibt erhalten. Ursprüngliche Daten werden vor der Umstellung unter light_manager_pre_021 gesichert.
- Neue Texte und Anleitung in Deutsch und Englisch.

## 0.2.0 – 02.11.2026

- Einstellungen in der Reihenfolge Zonen, Zimmer, Lampen. Technische Mehrfachauswahl aller verfügbaren Lichtentitäten mit Suche. Nur ausgewählte Lichter stehen für weitere Zuordnungen und Programme bereit.
- Mehrfachzuordnung zu Zonen/Zimmern und Anzeigenamen erhalten. Programme schalten gewählte Lichtentitäten, Zonen oder Zimmer.
- Eigene Gruppenverwaltung und Hue-Szenen entfernt. Vorhandene HA-/Hue-Lichtgruppen bleiben als normale Lichtentitäten nutzbar; geladene Hue-Topologie kann Mitgliedschaften automatisch bereitstellen.
- Helligkeit per Prozentregler mit Letzte Einstellung. Saison standardmäßig verborgen, Haken Saison einschränken und Eingabe TT.MM.
- Programmdialog an Shutter Manager angeglichen: Name/Typ nebeneinander, Aktiv/Urlaub nebeneinander, Wochentagschips, Schaltaktionen und feste Fußzeile. Reihenfolge unter Erweitert.
- Sonnen-Symbole verwenden das Theme-Blau des Shutter Managers.
- Schema 2 mit Übernahme bestehender Einstellungen. Bisherige eigene Gruppen werden in direkte ausgewählte Ziele aufgelöst. Entfernte Aktionen werden nicht ausgeführt; Programme ohne verbleibende Aktion werden deaktiviert. Ursprüngliche Daten werden vor der Umstellung gesichert.


## 0.1.2 – 02.11.2026

- Sonnenaufgang und Sonnenuntergang: dieselben SVG-Pfade, Strichstärken und Abmessungen wie im Shutter Manager 1.2.0.
- Sprachwahl DE/EN in den Einstellungen. Oberfläche, Anleitung, Beschriftungen und eigene Validierungsfehler übersetzt; Benutzernamen und Entitätsnamen bleiben unverändert. Sprachwahl je HA-Benutzer in diesem Browser gespeichert.
- Keine einstellbaren Übergangszeiten. Ein-/Ausschalten und native Hue-Szenen erhalten ausdrücklich `transition: 0`. Alte gespeicherte Übergangszeiten werden beim Laden/Import entfernt.
- Farbauswahl in Programmen: Letzte Einstellung, Weißtöne, Farbe. Letzte Einstellung übermittelt keine Farbparameter.
- Weißtonregler links Kaltweiß, rechts Warmweiß; verwendet die Schnittmenge der unterstützten Kelvin-Bereiche aller ausgewählten Einzellampen, auch bei Gruppen und Zimmer-/Zonenzuordnungen. Unpassende Auswahlen werden vor dem Speichern angezeigt.
- Speicherformat, bestehende Lampen- und Programm-IDs bleiben kompatibel.

## 0.1.1 – 01.11.2026

- Layout am Shutter Manager ausgerichtet: drei Reiter mit Hilfe und Einstellungen rechts, aufklappbare Messwerte, Programme mit Schaltern und Stift-Symbol, kompakte Listen mit Trennlinien.
- Großen Titelbereich, Werbetext, doppelte Überschriften und wiederholte Erklärungstexte entfernt. Ausführliche Hilfe bleibt unter dem Fragezeichen erhalten.
- Einstellungen als durchgehende Abschnitte für Lampen, Gruppen, Zimmer, Zonen und Hue-Szenen. Lampenstatus bleibt über die Einstellungen erreichbar.
- Schaltaktionen im Editor auf- und zuklappbar; Kopieren/Entfernen als Icons. Dialogkopf und Speichern bleiben sichtbar, während der Formularbereich scrollt.
- Glühbirnen-Icon für die Integration, inklusive heller/dunkler PNG-Varianten mit 256 und 512 Pixeln. Kein externes Branding-Repository erforderlich.
- Bestehende Konfiguration und Steuerungslogik bleiben kompatibel.

## 0.1.0 – 01.11.2026

Erste manuell installierbare Version als eigenständige Integration und Dashboard-Karte. Lampen, Mehrfachzuordnung zu Zimmern/Zonen, Gruppen, Hue-Szenen, Zeit- und Sensorprogramme, zentrale Vorrangsentscheidung, Neustartdaten und JSON-Sicherung. Kein GitHub-Repository und keine HACS-Anbindung.
