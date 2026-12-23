import {UI_CSS, UI_VERSION, icon as uiIcon, button as uiButton, iconButton, programAddButton, navigation, section as uiSection, row as uiRow, toggle as uiToggle, programGroup, programRow, actionRow, field as uiField, selectField, dialog as uiDialog, notice, versionInfo, bindUI, multiSelect, checkboxGroup, weekdayPicker, rangeControl, whiteTemperatureControl, colourPicker, timeWindow, seasonPicker, actionEditor as uiActionEditor, sensorOverview, historyList, languagePicker, backupControls, helpContent, feedback, emptyState, dayAgenda, statusBadge, programOrderButtons, confirmDialog, downloadJSON} from './family-ui/1.18.2/family-ui.js';
/* Light Manager 1.9.1 — no external assets, dependencies or network services. */
const LM_VERSION = '1.9.1';
const lmClone = x => JSON.parse(JSON.stringify(x));
const lmEsc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lmId = () => globalThis.crypto?.randomUUID?.() || 'lm_' + Date.now().toString(36) + Math.random().toString(36).slice(2);
const LM_EN = {'Einmalig verschieben':'Reschedule once','Bitte eine zukünftige Uhrzeit am selben Tag wählen.':'Choose a future time on the same day.','Nur eingeplante Schaltungen können am selben Tag in die Zukunft verschoben werden.':'Only scheduled actions can be moved to a future time on the same day.',
  'Urlaubspause':'Vacation pause','+ Zusätzliche Aktion':'+ Additional action','Lampen und Bereiche für alle Schaltaktionen':'Lights and areas for all actions','Dieses Programm hat bisher unterschiedliche Schaltziele. Bitte gemeinsame Ziele für alle Aktionen auswählen.':'This program has different targets across actions. Select shared targets for all actions.','Name der Schaltaktion':'Action name','Schaltaktion':'Action','Einmalige Schaltung':'One-time switching','Auslöser':'Trigger','Bereich':'Area','Bereiche':'Areas','Zuerst Bereiche oder Lampen auswählen.':'Select areas or lights first.','Zeitprogramme':'Time programs','Sensorprogramme':'Sensor programs','Bis morgen aussetzen':'Pause until tomorrow','Heute wieder aktivieren':'Resume today','Für heute ausgesetzt':'Paused for today','Alle aufklappen':'Expand all','Alle zuklappen':'Collapse all','Außerhalb des Zeitfensters':'Outside the time window','Aktiv':'Active','Nicht aktiv':'Not active','Tag':'Day','Uhrzeit':'Time','Saison':'Season','Öffnung':'Opening','Außerhalb der Saison':'Outside the season','Im Urlaub ausgesetzt':'Paused during vacation','Schaltaktion deaktiviert':'Action disabled','Programm nach oben':'Move program up','Programm nach unten':'Move program down','Programm kopieren':'Copy program',' (Kopie)':' (copy)','Ganzer Bereich':'Entire area','Bereich nach oben':'Move area up','Bereich nach unten':'Move area down','Ohne Bereich':'No area','Bitte prüfen':'Review required','Lampe aus Light Manager entfernen?':'Remove light from Light Manager?','Einmalige Schaltung löschen?':'Delete one-time switching?','Einmalige Schaltung bitte für heute in der Zukunft anlegen.':'Schedule one-time switching for later today.','Szenen nach Namen zuordnen':'Assign scenes by name','Hue-Szene muss zum technischen Lichtnamen passen.':'Hue scene must match the technical light name.','Hue-Szene passt nicht zur Auswahl. Bitte neu wählen.':'Hue scene does not match the selection. Please choose again.',"Schaltaktion":"Action","Gruppe":"Group","Programme":"Programs","Zeitprogramm":"Schedule","Sensorprogramme":"Sensor programs","Messwerte":"Readings","Sonnenaufgang":"Sunrise","Sonnenuntergang":"Sunset","Anleitung":"Guide","Einstellungen":"Settings","Lichtsteuerung":"Lighting control","Sonnenzeiten und Sensorwerte":"Sun times and sensor readings","+ Programm":"+ Program","Noch keine Programme.":"No programs yet.","Aktion":"Action","Aktionen":"Actions","Öffnungskontakt":"Opening contact","Bewegungsmelder":"Motion sensor","Helligkeit":"Brightness","Pause im Urlaub":"Vacation pause","Einschalten":"Turn on","Ausschalten":"Turn off","Farbe":"Color","Weißtöne":"White tones","Letzte Einstellung":"Last setting","Kaltweiß":"Cool white","Warmweiß":"Warm white","Farbtemperatur":"Color temperature","Weißtöne von Kaltweiß nach Warmweiß":"White tones from cool white to warm white","Zuerst Lampen auswählen.":"Select lights first.","Die Auswahl unterstützt keine gemeinsamen Weißtöne.":"The selection has no shared white-tone range.","Kein gültiger Kelvin-Bereich verfügbar.":"No valid Kelvin range is available.","Gespeicherter Weißton liegt außerhalb des Lampenbereichs. Regler neu einstellen.":"The saved white tone is outside the lights' range. Adjust the slider.","Bearbeiten":"Edit","Löschen":"Delete","Auslassen":"Skip once","Zurücknehmen":"Undo skip","Heute keine Schaltzeiten.":"No scheduled actions today.","Keine Sensorprogramme.":"No sensor programs.","Vorrang aktiv":"Override active","Bereit":"Ready","Außerhalb der Gültigkeit":"Outside validity window","Mindestens ein Kontakt offen":"At least one contact is open","Mindestens ein Sensor meldet Bewegung":"At least one sensor detects motion","Nicht verfügbar":"Unavailable","nicht verfügbar":"unavailable","Offen":"Open","Geschlossen":"Closed","Bewegung":"Motion","Keine Bewegung":"No motion","Lampenstatus":"Light status","Rückfallverhalten":"Fallback","Aktuell:":"Current:","Ein":"On","Aus":"Off","Kein aktives Programm.":"No active program.","Letzte Schaltbefehle":"Recent commands","Noch keine Schaltbefehle.":"No commands yet.","Urlaubsmodus":"Vacation mode","Lampen":"Lights","Zimmer":"Rooms","Zonen":"Zones","+ Hinzufügen":"+ Add","Keine Einträge.":"No entries.","Anzeigen":"Show","Sicherung":"Backup","Sicherung erstellen":"Create backup","Sicherung wiederherstellen":"Restore backup","Oberfläche":"Interface","Integration":"Integration","Sprache":"Language","Deutsch":"German","Englisch":"English","Anzeigename":"Display name","Licht-Entität":"Light entity","Bitte wählen":"Please select","Wenn keine Regel mehr gilt":"When no rule applies","Zustand beibehalten":"Keep current state","Vorherigen Zustand wiederherstellen":"Restore previous state","Lichtgruppe":"Light group","Gruppenmitglieder (vollständig)":"Group members (complete)","Vollständige Lampenzuordnung bestätigt":"Complete light scope confirmed","Lampe":"Light","Lampengruppe":"Light group","Zone":"Zone","Programm":"Program","Schließen":"Close","Abbrechen":"Cancel","Speichern":"Save","Speichern …":"Saving …","Programmname":"Program name","Programmart":"Program type","Reihenfolge bei gleichem Vorrang":"Order for equal priority","Kleinere Zahl hat Vorrang.":"Lower numbers have priority.","Programm eingeschaltet":"Program enabled","Wochentage":"Weekdays","Gültig ab":"Valid from","Gültig bis":"Valid until","Gleiche Uhrzeit = ganztägig.":"Same time = all day.","Saison von (optional)":"Season from (optional)","Saison bis (optional)":"Season until (optional)","MM-TT":"MM-DD","Im Urlaub pausieren":"Pause during vacation","+ Schaltaktion":"+ Action","Lichtaktion":"Light action","Einschalten / Lichtwerte":"Turn on / light settings","Lampen, Gruppen, Zimmer oder Zonen":"Lights, groups, rooms or zones","Helligkeit (%)":"Brightness (%)","Leer lassen: Helligkeit unverändert.":"Leave blank to keep the current brightness.","Zeitpunkt":"Trigger","Feste Uhrzeit":"Fixed time","Uhrzeit":"Time","Versatz (Minuten)":"Offset (minutes)","Frühestens":"Earliest","Spätestens":"Latest","Bewegungs- / Präsenzsensoren":"Motion / presence sensors","Öffnungskontakte":"Opening contacts","Nachlauf ohne Bewegung (Sekunden)":"Delay after motion ends (seconds)","Freigabe nach Schließen (Sekunden)":"Release after closing (seconds)","Helligkeitssensor":"Illuminance sensor","Nur bei Dunkelheit (optional)":"Only when dark (optional)","Keine Lux-Bedingung":"No lux condition","Einschalten unter / bei (lx)":"Activate at or below (lx)","Freigabe über / bei (lx)":"Release at or above (lx)","Einschaltverzögerung (Sekunden)":"Activation delay (seconds)","Freigabeverzögerung (Sekunden)":"Release delay (seconds)","Aktion kopieren":"Copy action","Aktion entfernen":"Remove action","Sicherung zu groß (maximal 2 MB).":"Backup is too large (maximum 2 MB).","Gesamte Light-Manager-Konfiguration durch diese Sicherung ersetzen? Aktive Programme werden sofort neu bewertet.":"Replace the entire Light Manager configuration with this backup? Active programs will be re-evaluated immediately.","Eintrag löschen? Verwendete Schaltziele müssen zuvor aus Programmen entfernt werden.":"Delete this entry? Remove used targets from programs first.","Noch keine Lampen":"No lights selected","Noch keine passenden Einträge vorhanden.":"No matching entries available.","Integration unter Geräte & Dienste hinzufügen.":"Add the integration under Devices & services.","Versionskonflikt. Home Assistant neu starten und Browser neu laden.":"Version mismatch. Restart Home Assistant and reload the browser.","Versionskonflikt: Bitte Home Assistant neu starten und Browser neu laden.":"Version mismatch: restart Home Assistant and reload the browser.","Versionskonflikt: Bitte Home Assistant neu starten und den Browser neu laden.":"Version mismatch: restart Home Assistant and reload the browser.","Mo":"Mon","Di":"Tue","Mi":"Wed","Do":"Thu","Fr":"Fri","Sa":"Sat","So":"Sun","· heute ausgelassen":"· skipped today","Keine Steuerberechtigung.":"No control permission.","Unbekanntes Sicherungsformat.":"Unknown backup format.","Urlaubsmodus muss ein Schalter sein.":"Vacation mode must be a boolean.","Ungültiger Eintrag.":"Invalid entry.","IDs müssen eindeutig sein.":"IDs must be unique.","Bitte einen Namen mit höchstens 120 Zeichen eingeben.":"Enter a name with at most 120 characters.","Diese Lampe wurde bereits aufgenommen.":"This light has already been added.","Unbekanntes Zimmer / Zone.":"Unknown room / zone.","Ungültiges Rückfallverhalten.":"Invalid fallback behavior.","Ungültige Gruppenkennzeichnung.":"Invalid group flag.","Ungültige Gruppenmitglieder.":"Invalid group members.","Eine Lichtgruppe darf sich nicht selbst enthalten.":"A light group cannot contain itself.","Eine Gruppe benötigt mindestens eine aufgenommene Lampe.":"A group needs at least one managed light.","Unbekannte Programmart.":"Unknown program type.","Bitte Wochentage auswählen.":"Select weekdays.","Saison bitte als MM-TT angeben.":"Enter the season as MM-DD.","Saisonbeginn und Saisonende zusammen ausfüllen.":"Set both season start and season end.","Ein Programm benötigt mindestens eine Aktion.":"A program needs at least one action.","Aktionen benötigen eindeutige IDs.":"Actions require unique IDs.","Aktion: Schalter erforderlich.":"Action: a boolean is required.","Ungültige Lichtaktion.":"Invalid light action.","Bitte Lampen, Gruppen, Zimmer oder Zonen auswählen.":"Select lights, groups, rooms or zones.","Ungültige Farbe.":"Invalid color.","Farbe oder Farbtemperatur auswählen.":"Select either color or color temperature.","Ungültige Auslassungen.":"Invalid skips.","Ungültiges Auslassdatum.":"Invalid skip date.","Ungültiges Zeitereignis.":"Invalid time trigger.","Frühestens muss vor Spätestens liegen.":"Earliest must not be later than Latest.","Bitte Sensoren auswählen.":"Select sensors.","Freigabeschwelle muss über der Einschaltschwelle liegen.":"The release threshold must exceed the activation threshold.","Die Konfiguration wurde zwischenzeitlich geändert. Bitte neu laden; deine Eingaben bleiben erhalten.":"The configuration has changed. Reload; your draft is retained.","Die Lampe unterstützt keine Helligkeitssteuerung.":"The light does not support brightness control.","Die Lampe unterstützt keine Farbtemperatur.":"The light does not support color temperature.","Die Lampe unterstützt keine Farben.":"The light does not support colors.","Lampe nicht verfügbar.":"Light unavailable.","Sensorwert nicht verfügbar; laufender Vorrang bleibt erhalten.":"Sensor unavailable; the active override is retained.","Lux-Bedingung nicht verfügbar.":"Lux condition unavailable.","keine Lampen zugeordnet.":"no lights assigned.","bitte vollständige Gruppenmitglieder hinterlegen.":"assign all group members.","kein bekannter Ausgangszustand für die Rückkehr.":"no known initial state to restore.","Bitte zuerst die Integration Light Manager hinzufügen.":"Add the Light Manager integration first.","Light Manager zuerst als Integration hinzufügen.":"Add Light Manager as an integration first.","Reihenfolge":"Order","Sonnenversatz":"Sun offset","Nachlauf / Freigabeverzögerung":"Follow-up / release delay","Einschaltschwelle":"Activation threshold","Freigabeschwelle":"Release threshold","Einschaltverzögerung":"Activation delay","Name":"Name","Programmtyp":"Program type","Programm aktiv":"Program enabled","Im Urlaub aussetzen":"Pause during vacation","Saison einschränken":"Restrict season","Von":"From","Bis":"Until","TT.MM.":"DD.MM.","Von (TT.MM.)":"From (DD.MM.)","Bis (TT.MM.)":"Until (DD.MM.)","Schaltaktionen":"Actions","+ Schaltaktion hinzufügen":"+ Add action","Erweitert":"Advanced","Lampen auswählen":"Select lights","Suchen":"Search","Lichtentität suchen":"Search light entity","Keine Lichtentitäten verfügbar.":"No light entities available.","Lampen, Zonen oder Zimmer":"Lights, zones or rooms","Saison bitte als TT.MM. eingeben.":"Enter the season as DD.MM.","Ungültiges Saisondatum.":"Invalid season date.","Helligkeit in Prozent":"Brightness in percent","Bitte ausgewählte Lampen, Zimmer oder Zonen auswählen.":"Select managed lights, rooms or zones.","Nicht unterstützte Konfigurationsbereiche.":"Unsupported configuration sections.","Ein aktives Programm benötigt mindestens eine Aktion.":"An enabled program needs at least one action.","Ungültige Aktionen.":"Invalid actions."};
const LM_KINDS = {timer:'Timer',time:'Zeitprogramm',contact:'Öffnungskontakt',motion:'Bewegungsmelder',lux:'Helligkeit'};
Object.assign(LM_EN,{'Reihenfolge ändern':'Change order','Sensoren':'Sensors','Sensoren auswählen':'Select sensors','Sensor suchen':'Search sensors','Bei Programmende':'When the program ends','Ursprünglichen Zustand wiederherstellen':'Restore original state','Lampeneinstellung verwenden':'Use light setting','Programm beenden bei':'End program on','Überschreitung':'Above threshold','Unterschreitung':'Below threshold','Endschwelle (lx)':'End threshold (lx)','Endbedingung für (Sekunden)':'End condition duration (seconds)','Farbkreis: Pfeiltasten zum Wählen, Pos1 für Weiß.':'Color wheel: use arrow keys to select, Home for white.','Abschlussaktion':'End action','Bitte Sensoren zuerst in den Einstellungen auswählen.':'Select sensors in Settings first.','Ungültige Abschlussaktion.':'Invalid end action.','Ungültige Sensorauswahl.':'Invalid sensor selection.','Ungültiger Sensor.':'Invalid sensor.','Ungültiger Sensorname.':'Invalid sensor name.','Dieser Sensor wurde bereits aufgenommen.':'This sensor has already been selected.','Ungültige Helligkeits-Endbedingung.':'Invalid illuminance end condition.','Endschwelle muss passend zur Endbedingung über oder unter der Einschaltschwelle liegen.':'The end threshold must be above or below the activation threshold to match the selected end condition.'});
Object.assign(LM_EN,{"Sensor": "Sensor", "Sensor-Entität": "Sensor entity", "Aktueller Zustand": "Current state", "Mögliche Zustände": "Available states", "Offen-Zustände": "Open states", "Geschlossen-Zustände": "Closed states", "Mehrere Werte durch Komma trennen.": "Separate multiple values with commas.", "Offen- und Geschlossen-Zustände vollständig angeben.": "Enter both open and closed states.", "Offen- und Geschlossen-Zustände dürfen sich nicht überschneiden.": "Open and closed states must not overlap.", "Offen- und Geschlossen-Zustände zuerst in den Einstellungen festlegen.": "Configure open and closed states in Settings first.", "Zuerst Zonen, Zimmer oder Lampen auswählen.": "Select zones, rooms or lights first.", "Dem ausgewählten Zimmer sind keine Lampen zugeordnet.": "No lights are assigned to the selected room.", "Der ausgewählten Zone sind keine Lampen zugeordnet.": "No lights are assigned to the selected zone.", "Den ausgewählten Zonen und Zimmern sind keine Lampen zugeordnet.": "No lights are assigned to the selected zones and rooms.", "Die Auswahl enthält keine Lampen.": "The selection contains no lights.", "Weitere Sensoren": "Other sensors", "Unbekannt": "Unknown"});
Object.assign(LM_EN,{"Hue-Szenen": "Hue scenes", "Hue-Szene": "Hue scene", "Bitte eine mit der Auswahl verknüpfte Hue-Szene auswählen.": "Select a Hue scene linked to the selected lights.", "Ungültige Szenenverknüpfungen.": "Invalid scene links.", "Ungültige Szenenkennzeichnung.": "Invalid scene mapping flag.", "Hue-Szene nicht verfügbar.": "Hue scene unavailable.", "Keine Lampen zugeordnet.": "No lights assigned.", "Wartet auf Vorrang": "Waiting for priority", "Deaktiviert": "Disabled", "Wieder einplanen": "Reschedule", "Heute": "Today"});
Object.assign(LM_EN,{'Programm bearbeiten':'Edit program','Nach oben sortieren':'Move up','Nach unten sortieren':'Move down'});
Object.assign(LM_EN,{'Alle sichtbaren auswählen':'Select all visible','Auswahl aufheben':'Clear selection','Keine Treffer für diese Auswahl.':'No matches for this selection.','Name oder Entität suchen':'Search name or entity','Sicherungsdatei':'Backup file','Bitte bestätigen':'Please confirm','Bestätigen':'Confirm','Von (TT.MM.)':'From (DD.MM.)','Bis (TT.MM.)':'Until (DD.MM.)','Der Zeitraum darf über den Jahreswechsel reichen.':'The period may cross New Year.','Gleiche Uhrzeit = ganztägig. Zeitfenster über Mitternacht sind möglich.':'Equal times mean all day. The window may cross midnight.','Noch keine Einträge vorhanden.':'No entries yet.'});
Object.assign(LM_EN,{'Wecker':'Alarm','Einige Wecker-Schaltzeiten konnten nicht geladen werden.':'Some alarm switching times could not be loaded.'});
Object.assign(LM_EN,{'Keine Schaltzeiten in den nächsten 24 Stunden.':'No switching times in the next 24 hours.'});
Object.assign(LM_EN,{'Timer':'Timer','Dauer (Minuten)':'Duration (minutes)','Timer starten':'Start timer','Timer stoppen':'Stop timer','Keine Timer vorhanden.':'No timers yet.','Timer läuft bereits.':'Timer already running.','Timer läuft nicht.':'Timer is not running.','Timer nicht verfügbar.':'Timer unavailable.','Für diese Lampen läuft bereits ein Timer.':'A timer is already running for these lights.','Laufende Timer zuerst stoppen.':'Stop running timers first.','Timerdauer: 1 bis 1440 Minuten erforderlich.':'Timer duration must be 1 to 1440 minutes.','Ein Timer benötigt genau eine Schaltaktion.':'A timer requires exactly one action.','Timer müssen eine aktive Einschaltaktion enthalten.':'Timers require an enabled turn-on action.','Min.':'min','Läuft':'Running','Ausschalten nach Ablauf':'Turn off when finished'});
Object.assign(LM_EN,{'Ad-hoc-Schaltungen':'Ad-hoc lighting','Lampe':'Light','An':'On','Keine Lampen verfügbar.':'No lights available.','Keine Lampen für Ad-hoc-Schaltungen verfügbar.':'No lights available for ad-hoc control.','Lampe ist durch einen Timer für Ad-hoc-Schaltungen gesperrt.':'Light is reserved by a timer and unavailable for ad-hoc control.','Einschalten / Übernehmen':'Turn on / apply','Schaltbefehl übergeben.':'Command accepted.','Lampe nicht verfügbar.':'Light unavailable.','Keine HA-Bedienberechtigung für diese Lampe.':'No HA control permission for this light.','Hue-Szene nicht verfügbar oder nicht zulässig.':'Hue scene unavailable or not permitted.','Ungültige Helligkeit.':'Invalid brightness.','Ungültige Farbtemperatur.':'Invalid color temperature.','Ungültige Farbe.':'Invalid color.'});
const LM_DAYS = ['Mo','Di','Mi','Do','Fr','Sa','So'];
const lmAction = () => ({id:lmId(),enabled:true,mode:'on',targets:[],brightness:100,kelvin:null,rgb:null,
  event:'fixed',time:'18:00',offset:0,earliest:'00:00',latest:'23:59',sensors:[],delay:120,lux_entity:'',lux_on:80,lux_off:150,on_delay:120,end_action:'restore',lux_end:'above',skips:[]});
const LM_STYLE = '';

class LightManagerCard extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this.tab='programs';this.section='lamps';this.error='';this.expanded=new Set();
    this.settingsOpen=new Set();this.memberListsOpen=new Set();
    this.shadowRoot.addEventListener('click',e=>this.click(e));this.shadowRoot.addEventListener('input',e=>this.input(e));this.shadowRoot.addEventListener('change',e=>this.change(e));
    this.shadowRoot.addEventListener('toggle',e=>{if(this.editor&&e.target.dataset.targetGroup){this.editor.targetGroups??={};this.editor.targetGroups[e.target.dataset.targetGroup]=e.target.open;}},true);
    this.shadowRoot.addEventListener('toggle',e=>{if(this.editor&&e.target.dataset.lampSection){this.editor.lampSections??={};this.editor.lampSections[e.target.dataset.lampSection]=e.target.open;}},true);
    this.shadowRoot.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.editor&&!this.busy&&!this.confirming){this.editor=null;this.render();}});
  }
  language(){const key='light-manager:language:'+(this._hass?.user?.id||'local');if(this.languageKey!==key){this.languageKey=key;try{this._language=localStorage.getItem(key)||'de';}catch{this._language='de';}}return this._language==='en'?'en':'de';}
  t(value){const text=String(value??'');if(this.language()!=='en')return text;if(LM_EN[text])return LM_EN[text];
    if(/^[0-9]+ ausgewählt$/.test(text))return text.replace(' ausgewählt',' selected');
    if(/^(Farbe|Color): Pfeiltasten zum Wählen, Pos1 für Weiß$/.test(text))return 'Color: use arrow keys to select, Home for white';
    if(text.startsWith('– '))return '– '+this.t(text.slice(2));if(text.startsWith('· '))return '· '+this.t(text.slice(2));
    let m;if((m=text.match(/^(\d+) (Aktion|Aktionen)$/)))return m[1]+(m[1]==='1'?' action':' actions');
    if((m=text.match(/^Schaltaktion (\d+)$/)))return 'Action '+m[1];
    if((m=text.match(/^(.+) bearbeiten$/)))return this.t(m[1])+' settings';
    if((m=text.match(/^(Programm|Aktion|Schaltaktion) (.+) aktivieren$/)))return 'Enable '+this.t(m[1]).toLowerCase()+' '+m[2];
    if(text.startsWith('Oberfläche '))return text.replace('Oberfläche ','Interface ');
    if(text.startsWith('Light Manager · Oberfläche '))return text.replace('Oberfläche ','Interface ');
    if(text.startsWith('Sonnenaufgang')||text.startsWith('Sonnenuntergang'))return text.replace('Sonnenaufgang','Sunrise').replace('Sonnenuntergang','Sunset').replace('Min.','min');
    if((m=text.match(/^Unter (.+) lx · Freigabe ab (.+) lx$/)))return `At or below ${m[1]} lx · Release at ${m[2]} lx`;
    if(text.startsWith('Freigabe voraussichtlich '))return text.replace('Freigabe voraussichtlich ','Release expected at ').replace(' Uhr','');
    if(text.endsWith(' aktiv'))return text.slice(0,-6)+' active';
    if(text.startsWith('Aktuell: '))return text.replace('Aktuell: ','Current: ');
    if(/^\d{2}:\d{2} Uhr$/.test(text))return text.replace(' Uhr','');
    return text;}
  user(value){return `<span data-user-content>${lmEsc(value)}</span>`;}
  message(value){const text=String(value??'');if(this.language()!=='en')return text;if(LM_EN[text])return LM_EN[text];
    const migration=text.match(/^Migration 0\.3\.3: (\d+) unpassende Szenenverknüpfungen entfernt, (\d+) Schaltaktionen deaktiviert\. Bitte Szenen neu wählen\.$/);if(migration)return `Migration 0.3.3: ${migration[1]} nonmatching scene links removed, ${migration[2]} actions disabled. Please select scenes again.`;
    const match=text.match(/^(.*?): (.+)$/);if(match){let prefix=match[1],tail=match[2];
      const number=tail.match(/^Wert zwischen (.+) und (.+) erforderlich\.$/);if(number)return this.t(prefix)+`: Enter a value between ${number[1]} and ${number[2]}.`;
      if(LM_EN[tail])return prefix+': '+LM_EN[tail];}
    return text.replace(/^Ungültige (.+)-Entität: /,'Invalid $1 entity: ').replace(/^Ungültige Uhrzeit: /,'Invalid time: ').replace(/^Zyklische Lichtgruppe: /,'Cyclic light group: ').replace(/^Farbtemperatur außerhalb des Bereichs (.+) K\.$/,'Color temperature outside the range $1 K.');}
  translateDom(root){if(this.language()!=='en')return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){
      if(node.parentElement?.closest('[data-user-content],[data-message],pre,code,svg'))continue;
      const text=node.textContent,trim=text.trim();if(trim)node.textContent=text.replace(trim,this.t(trim));}
    for(const element of root.querySelectorAll('[title],[aria-label],[placeholder]')){
      if(element.closest('[data-user-content]'))continue;for(const key of ['title','aria-label','placeholder'])if(element.hasAttribute(key))element.setAttribute(key,this.t(element.getAttribute(key)));}}
  setConfig(config){this.cardConfig=config||{};}
  getCardSize(){return 6;}
  static getStubConfig(){return {type:'custom:light-manager-card'};}
  connectedCallback(){
    this.unbindUI ||= bindUI(this.shadowRoot,async ({action,data,checked,element,value,valid})=>{
      if(this.busy)return;
      if(action?.startsWith('lm-adhoc-')){
        if(action==='lm-adhoc-on'||action==='lm-adhoc-off'){await this.sendAdhoc(action==='lm-adhoc-on'?'on':'off');return;}
        if(this.adhocDraft&&['lm-adhoc-brightness','lm-adhoc-temperature','lm-adhoc-colour'].includes(action)){
          this.adhocDraft[{'lm-adhoc-brightness':'brightness','lm-adhoc-temperature':'kelvin','lm-adhoc-colour':'rgb'}[action]]=value;
        }
        return;
      }
      if(action==='lm-language'){this._language=data.language;try{localStorage.setItem(this.languageKey,this._language);}catch{}this.render();return;}
      if(action==='lm-export'){downloadJSON({product:'Light Manager',version:LM_VERSION,config:this.config},{filename:'Light-Manager-Sicherung-'+this.data.today+'.json'});return;}
      if(action==='lm-import'){
        if(!await this.confirmUI(this.t('Gesamte Light-Manager-Konfiguration durch diese Sicherung ersetzen? Aktive Programme werden sofort neu bewertet.')))return;
        await this.save(value.config||value);this.render();return;
      }
      if(action==='lm-area-order'){
        const button=document.createElement('button');Object.assign(button.dataset,{op:'move-area',id:data.program,delta:data.offset??(data.direction==='up'?'-1':'1')});await this.click({target:button});return;
      }
      if(action==='lm-assignment'&&this.editor){this.editor.lampIds=[...value];return;}
      if(action==='lm-entity-selection'&&this.editor){this.editor.value.entities=[...value];this.translateDom(element);return;}
      if(this.editor&&['lm-brightness','lm-temperature','lm-colour'].includes(action)){
        const a=this.editor.value.actions[Number(data.lmIndex)];
        if(a)a[action==='lm-brightness'?'brightness':action==='lm-temperature'?'kelvin':'rgb']=value;
        return;
      }
      if(action==='lm-window'&&this.editor){this.editor.value.start=value.start;this.editor.value.end=value.end;return;}
      if(action==='lm-season'&&this.editor){
        this.editor.value.season_enabled=value.enabled;
        this.editor.seasonInputs={season_from:element.querySelector('[name=start]').value,season_to:element.querySelector('[name=end]').value};
        return;
      }
      if(action==='navigate'){
        const page=data.page==='help'?'guide':data.page;
        this.resetFolds();this.tab=page;this.error='';this.render();if(page==='time')this.refresh();
      }
      if(action==='edit-program'||action==='copy-program'){
        this.open('programs',data.program,action==='copy-program');
      }
      if(action==='program-enabled'){
        const input=document.createElement('input');input.type='checkbox';input.dataset.toggle=data.program;input.checked=checked;
        this.change({target:input});
      }
      if(action==='move-program'){
        const button=document.createElement('button');button.dataset.op='move-program';button.dataset.id=data.program;button.dataset.delta=data.offset??(data.direction==='up'?'-1':'1');
        await this.click({target:button});
      }
      if(action==='legacy-toggle'){
        const input=document.createElement('input');
        for(const attr of element.attributes)input.setAttribute(attr.name,attr.value);
        input.type='checkbox';input.checked=checked;
        this.change({target:input});
      }
    });
    this.timer=setInterval(()=>this.refresh(),5000);this.countdownTimer=setInterval(()=>this.updateCountdowns(),1000);this.refresh();}
  disconnectedCallback(){clearInterval(this.timer);clearInterval(this.countdownTimer);this.unbindUI?.();this.unbindUI=null;}
  set hass(value){this._hass=value;if(!this.data&&!this.loading)this.refresh();}
  get config(){return this.data?.config;}
  get catalog(){return this.data?.catalog||[];}
  entityName(e){const saved=this.config?.sensors.find(s=>s.entity===e)?.name;return this.config?.lamps.find(l=>l.entity===e)?.name||(saved&&saved!==e?saved:null)||this._hass?.states[e]?.attributes?.friendly_name||saved||e;}
  isLux(s){return s.attributes?.device_class==='illuminance'||['lx','lux','klx'].includes(s.attributes?.unit_of_measurement);}
  selectedSensors(){return this.config.sensors.map(s=>({...this.catalog.find(x=>x.entity===s.entity),...s,name:this.entityName(s.entity),attributes:this.catalog.find(x=>x.entity===s.entity)?.attributes||this._hass.states[s.entity]?.attributes||{}}));}
  contactValue(e){const s=this.config.sensors.find(s=>s.entity===e),value=this._hass.states[e]?.state;if(value==null||['unknown','unavailable',''].includes(value))return null;const binary=e.startsWith('binary_sensor.'),opened=s?.open_states||(binary?['on']:[]),closed=s?.closed_states||(binary?['off']:[]);return opened.includes(value)?true:closed.includes(value)?false:null;}
  time(value){return value?new Intl.DateTimeFormat(this.language()==='en'?'en-GB':'de-DE',{timeZone:this.data?.timezone||'Europe/Berlin',hour:'2-digit',minute:'2-digit'}).format(new Date(value)):'—';}
  async refresh(){if(!this._hass||this.loading||this.busy||this.confirming)return;this.loading=true;try{
    this.data=await this._hass.callWS({type:'light_manager/get',include_alarms:this.tab==='time'});if(!this.editor)this.render();else{this.syncSceneOptions();const overview=this.shadowRoot.querySelector('.overview');if(overview){overview.innerHTML=this.overviewContent();this.translateDom(overview);}}
  }catch(e){this.error=e.message||String(e);if(!this.editor)this.render();}finally{this.loading=false;}}
  async save(config,revision=this.data.revision){if(this.data?.permissions?.manage===false){this.error='Die Verwaltung ist für deine Rolle nicht freigegeben.';this.render();return false;}if(this.busy)return false;if(this.data?.version!==LM_VERSION||this.data?.schema!==4){this.error='Versionskonflikt: Bitte Home Assistant neu starten und Browser neu laden.';return false;}this.busy=true;this.error='';try{
    const r=await this._hass.callWS({type:'light_manager/save',revision,config});
    if(r.version!==LM_VERSION||r.schema!==4)throw Error('Versionskonflikt: Bitte Home Assistant neu starten und den Browser neu laden.');
    this.data={...r,alarm_schedule:this.data?.alarm_schedule};return true;
  }catch(e){this.error=e.message||String(e);return false;}finally{this.busy=false;}}
  async commit(){const ed=this.editor;if(!ed)return;if(ed.section==='programs'){if(ed.value.kind==='timer')ed.value.actions[0].enabled=true;if((ed.value.actions.length&&!ed.value.targets.length)||ed.mixedProgramTargets){this.error='Zuerst Bereiche oder Lampen auswählen.';this.render();return;}for(const a of ed.value.actions){if(a.mode==='on'&&this.colourMode(a)==='white'){const r=this.whiteRange(a);if(!r.valid||a.kelvin<r.min||a.kelvin>r.max){this.error=r.reason||'Gespeicherter Weißton liegt außerhalb des Lampenbereichs. Regler neu einstellen.';this.render();return;}}}}const c=lmClone(this.config);
    if(ed.section==='lamp_selection'){const chosen=new Set(ed.value.entities);c.lamps=c.lamps.filter(l=>chosen.has(l.entity));for(const lamp of c.lamps)this.applyScenePrefix(lamp);for(const entity of chosen){if(!c.lamps.some(l=>l.entity===entity)){const x=this.catalog.find(x=>x.entity===entity);c.lamps.push(this.applyScenePrefix({id:lmId(),name:x?.name||entity,entity,rooms:[],zones:[],fallback:'off',members:[],is_group:!!(x?.attributes.is_hue_group||x?.attributes.entity_id)}));}}if(await this.save(c,ed.revision))this.editor=null;this.render();return;}
    if(ed.section==='sensor_selection'){const previous=new Map(c.sensors.map(s=>[s.entity,s]));c.sensors=ed.value.entities.map(entity=>previous.get(entity)||{entity,name:this.catalog.find(x=>x.entity===entity)?.name||entity});if(await this.save(c,ed.revision))this.editor=null;this.render();return;}
    if(ed.section==='sensors'){const value=lmClone(ed.value),values=ed.contactInputs;if(values){const opened=values.open_states.trim(),closed=values.closed_states.trim();if(!opened&&!closed){delete value.open_states;delete value.closed_states;}else{value.open_states=opened.split(',').map(v=>v.trim());value.closed_states=closed.split(',').map(v=>v.trim());}}const index=c.sensors.findIndex(s=>s.entity===value.entity);if(index>=0)c.sensors[index]=value;if(await this.save(c,ed.revision))this.editor=null;this.render();return;}
    if(ed.section==='programs'&&ed.value.season_enabled){try{const dates={};for(const key of ['season_from','season_to']){const existing=ed.value[key];dates[key]=this.parseSeason(ed.seasonInputs?.[key]??(existing?existing.slice(3,5)+'.'+existing.slice(0,2):''));}Object.assign(ed.value,dates);}catch(err){this.error=err.message;this.render();return;}}
    if(ed.section==='backup'){return;}
    if(['rooms','zones'].includes(ed.section)){const selected=new Set(ed.lampIds);for(const lamp of c.lamps){if(!selected.has(lamp.id))lamp[ed.section]=lamp[ed.section].filter(id=>id!==ed.value.id);else if(!lamp[ed.section].includes(ed.value.id))lamp[ed.section].push(ed.value.id);}}
    if(ed.value.id){const index=c[ed.section].findIndex(v=>v.id===ed.value.id);if(index<0)c[ed.section].push(lmClone(ed.value));else c[ed.section][index]=lmClone(ed.value);}
    if(await this.save(c,ed.revision))this.editor=null;this.render();}
  lampAreaName(entity){return this.data.areas?.find(area=>area.id===this.data.lamp_areas?.[entity])?.name||this.t('Ohne Bereich');}
  areaTargets(action){const used=new Set(this.config.lamps.map(l=>this.data.lamp_areas?.[l.entity]));
    const areas=(this.data.areas||[]).filter(a=>used.has(a.id)||action.targets.includes(a.id));
    return [...areas,...action.targets.filter(id=>id.startsWith('area:')&&!areas.some(a=>a.id===id)).map(id=>({id,name:id.slice(5)+' · '+this.t('Nicht verfügbar')})),
      ...[...this.config.rooms,...this.config.zones].filter(item=>action.targets.includes(item.id)).map(item=>({...item,name:item.name+' · '+this.t('Bitte prüfen')}))];
  }
  lampAreaGroups(action={targets:[]}){
    const areas=this.areaTargets(action), order=this.config.area_order||[], rank=new Map(order.map((id,i)=>[id,i]));
    const byName=(a,b)=>a.name.localeCompare(b.name,this.language(),{sensitivity:'base'})||a.id.localeCompare(b.id);
    const groups=areas.sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity)||byName(a,b))
      .map(area=>({...area,lamps:[]}));
    const byId=new Map(groups.map(group=>[group.id,group]));
    const unassigned={id:'',name:this.t('Ohne Bereich'),lamps:[]};
    for(const lamp of this.config.lamps){
      (byId.get(this.data.lamp_areas?.[lamp.entity])||unassigned).lamps.push(lamp);
    }
    if(unassigned.lamps.length)groups.push(unassigned);
    for(const group of groups)group.lamps.sort(byName);
    return groups;
  }
  lampSettings(){
    const groups=this.lampAreaGroups(),sortable=groups.filter(g=>g.id);
    return groups.map(group=>{
      const index=sortable.findIndex(g=>g.id===group.id),key='lamp-area:'+group.id;
      const trailing=index<0?'':programOrderButtons({programId:group.id,index,count:sortable.length,desktopOnly:false,action:'lm-area-order',disabled:this.busy,dragLabel:this.language()==='en'?'Reorder area':'Bereich verschieben'});
      return uiSection({id:'lm-area-'+(group.id||'none'),title:group.name,expanded:this.memberListsOpen.has(key),trailing,content:group.lamps.map(lamp=>uiRow({title:lamp.name,trailing:this.editBtn('lamps',lamp.id)+this.removeBtn('lamps',lamp.id)})).join('')}).replace('data-ui="collapse"',`data-ui="collapse" data-lm-member="${lmEsc(key)}"`);
    }).join('')||emptyState(this.t('Keine Einträge.'));
  }
  targets(){return [...this.config.lamps,...(this.data.areas||[]),...this.config.zones,...this.config.rooms];}
  targetNames(a){return a.targets.map(id=>this.targets().find(t=>t.id===id)?.name||id).join(', ')||this.t('Noch keine Lampen');}
  actionText(a){if(a.mode==='scene')return this.t('Hue-Szene')+' · '+this.sceneName(a.scene);if(a.mode==='off')return this.t('Ausschalten');return [this.t('Einschalten'),a.brightness!=null?a.brightness+' %':null,a.kelvin?a.kelvin+' K':a.rgb?this.t('Farbe'):null].filter(Boolean).join(' · ');}
  when(a,kind){
    if(kind==='time'){
      const due=this.data?.calculated?.[a.id], clock=due?this.time(due):a.time;
      if(a.event==='fixed')return clock+' Uhr';
      const trigger=this.t(a.event==='sunrise'?'Sonnenaufgang':'Sonnenuntergang');
      const offset=a.offset?' '+(a.offset>0?'+':'')+a.offset+' Min.':'';
      return (due?clock+' Uhr · ':'')+trigger+offset+' · '+a.earliest+'–'+a.latest;
    }
    if(kind==='lux')return this.language()==='en'?`Start ≤ ${a.lux_on} lx · End ${a.lux_end==='below'?'≤':'≥'} ${a.lux_off} lx / ${a.delay} s`:`Start ≤ ${a.lux_on} lx · Ende ${a.lux_end==='below'?'≤':'≥'} ${a.lux_off} lx / ${a.delay} s`;
    return kind==='contact'?'Mindestens ein Kontakt offen':'Mindestens ein Sensor meldet Bewegung';}
  btn(op,label,extra='',cls=''){
    const symbols={'edit':'edit','delete':'trash','copy-program':'copy','copy-action':'copy','remove-action':'trash','cancel':'close'};
    const symbol=symbols[op];
    let html;
    if(op==='add'&&label==='+ Programm'){
      html=programAddButton({label:this.t('Programm'),action:'legacy',disabled:this.busy});
    }else if(cls.split(' ').includes('icon')&&symbol){
      html=iconButton({icon:symbol,label:this.t(op==='cancel'?'Schließen':op==='edit'?'Bearbeiten':op.includes('copy')?'Kopieren':op==='move-program'?(label==='↑'?'Programm nach oben':'Programm nach unten'):'Löschen'),action:'legacy',disabled:this.busy,danger:cls.includes('danger')});
    }else{
      html=uiButton({label:'',action:'legacy',variant:cls.includes('primary')?'primary':cls.includes('danger')?'danger':'text',disabled:this.busy});
      html=html.replace('<span></span>',label.startsWith('+')&&label!=='+ Programm'?uiIcon('add')+'<span>'+this.t(label.replace(/^\+\s*/,''))+'</span>':label);
    }
    return html.replace('<button ',`<button data-op="${op}" ${extra} `).replace('class="',`class="${cls} `);
  }
  icon(kind){return uiIcon(({delete:'trash',sun:'illuminance'})[kind]||kind);}
  chevron(expanded){return uiIcon('chevron',{expanded});}
  toggle(checked,label,extra=''){
    return uiToggle({label,checked,action:'legacy-toggle',disabled:this.busy,iconOnly:true}).replace('<button ',`<button ${extra} `);
  }
  editBtn(section,id){return this.btn('edit',this.icon('edit'),`data-section="${section}" data-id="${lmEsc(id)}" title="Bearbeiten" aria-label="Bearbeiten"`,'icon');}
  removeBtn(section,id){return this.btn('delete',this.icon('delete'),`data-section="${section}" data-id="${lmEsc(id)}" title="Löschen" aria-label="Löschen"`,'icon danger');}
  empty(title,body){return emptyState([this.t(title),this.t(body)].filter(Boolean).join(' '));}
  render(){const d=this.data,ed=this.editor,sameEditor=ed&&ed===this.renderedEditor;
    // Keep the native device picker mounted across polls and manual command replies.
    if(this.tab==='adhoc'&&!ed&&!this.error&&this.shadowRoot.querySelector('#lm-adhoc')&&this.adhocPickerKey===this.adhocKey()){
      this.syncAdhoc();return;
    }
    const focused=this.shadowRoot.activeElement;
    const focusState=sameEditor&&focused?.closest('dialog')?{path:focused.dataset.path,start:focused.selectionStart,end:focused.selectionEnd}:null;
    if(ed&&!this.renderedEditor&&(focused?.dataset.op||focused?.dataset.action))this.returnFocus={op:focused.dataset.op,id:focused.dataset.id,section:focused.dataset.section,action:focused.dataset.action,program:focused.dataset.program};
    const scroll=sameEditor?(this.shadowRoot.querySelector('.form')?.scrollTop||0):0;
    const navScroll=this.shadowRoot.querySelector('nav')?.scrollLeft||0;
    if(!this.shadowRoot.querySelector('ha-card'))this.shadowRoot.innerHTML='<style></style><ha-card></ha-card><div class="dialog-host"></div>';
    this.shadowRoot.querySelector('style').textContent=UI_CSS+'\n'+LM_STYLE;
    this.shadowRoot.querySelector('ha-card').innerHTML=`
      ${navigation({compact:true,label:this.t('Lichtsteuerung'),items:[{id:'programs',label:this.t('Programme')},{id:'time',label:this.t('Zeitprogramm'),icon:'schedule'},{id:'sensors',label:this.t('Sensorprogramme'),icon:'sensors'},{id:'timers',label:this.t('Timer'),icon:'timer'},{id:'adhoc',label:this.t('Ad-hoc-Schaltungen'),icon:'media-play'}],active:this.tab==='guide'?'help':this.tab==='status'?'settings':this.tab,helpLabel:this.t('Anleitung'),settingsLabel:this.t('Einstellungen')})}
      ${d&&['programs','sensors'].includes(this.tab)?this.overview():''}
      <main>${this.error&&!ed?`<div class="fui-feedback error" role="alert">${lmEsc(this.message(this.error))}</div>`:''}
      ${d&&d.version!==LM_VERSION?'<div class="fui-feedback error">Versionskonflikt. Home Assistant neu starten und Browser neu laden.</div>':''}
      ${!d?this.empty('Integration unter Geräte & Dienste hinzufügen.',''):
        (this.tab==='settings'?this.settings():this.tab==='time'?this.timePage():this.tab==='sensors'?this.sensorPage():this.tab==='timers'?this.timerPage():this.tab==='adhoc'?this.adhocPage():this.tab==='status'?this.statusPage():this.tab==='guide'?helpContent({content:versionInfo({frontend:LM_VERSION,backend:d.version,ui:UI_VERSION,label:this.t('Oberfläche'),backendLabel:this.t('Integration')})+this.guide()+(this.language()==='en'?'<h3>Sorting</h3><p>Hold a drag handle and move it to the target position. This works with mouse and touch for programs and areas. At a focused handle, use arrow keys or Home/End; Escape cancels a drag. Up/down sorting buttons are removed.</p><h3>Central vacation mode</h3><p>Vacation-paused actions remain visible in Schedule, greyed out with the Vacation pause reason and without action buttons. They are never executed while paused. Vacation mode is managed only in Family Administration → Vacation mode. All participating apps follow that state. Each program keeps its Pause during vacation option. If Family Administration is temporarily unavailable, the last confirmed state is retained.</p><h3>Permissions</h3><p>Application permissions are managed per role in Family Administration → Light Manager. Read-only roles can view programs; management requires the corresponding grant. Native Home Assistant device permissions still apply.</p>':'<h3>Sortieren</h3><p>Sortiergriff gedrückt halten und an die gewünschte Stelle ziehen. Das funktioniert für Programme und Bereiche mit Maus und Touch. Am fokussierten Griff sind Pfeiltasten und Pos1/Ende möglich; Escape bricht Ziehen ab. Auf-/Ab-Pfeilbuttons entfallen.</p><h3>Zentraler Urlaubsmodus</h3><p>Durch Urlaub pausierte Schaltungen bleiben in Zeitprogramme ausgegraut mit dem Hinweis Urlaubspause sichtbar. Ihre Aktionsbuttons sind ausgeblendet; während der Pause werden sie nicht ausgeführt. Urlaubsmodus ausschließlich unter Family Administration → Urlaubsmodus verwalten. Alle beteiligten Apps verwenden diesen Status. Die Option Im Urlaub pausieren bleibt je Programm erhalten. Ist Family Administration vorübergehend nicht verfügbar, gilt der zuletzt bestätigte Status.</p><h3>Berechtigungen</h3><p>Anwendungsrechte werden je Rolle unter Family Administration → Light Manager verwaltet. Leserechte erlauben die Ansicht; Änderungen benötigen die Verwaltungsfreigabe. Die HA-Geräterechte gelten zusätzlich.</p>')}):this.programPage())}</main>`;
    const previousDialog=this.shadowRoot.querySelector('dialog');
    previousDialog?.close();
    this.shadowRoot.querySelector('.dialog-host').innerHTML=ed?this.dialog():'';
    const modal=this.shadowRoot.querySelector('dialog');
    if(modal){
      modal.querySelector('[data-ui="close-dialog"]').disabled=!!this.busy;
      modal.addEventListener('cancel',event=>{event.preventDefault();if(!this.busy){this.editor=null;this.error='';this.render();}});
      modal.addEventListener('close',()=>{if(this.editor===ed&&modal.isConnected){this.editor=null;this.error='';this.render();}});
      modal.showModal();
    }else if(this.returnFocus){
      const f=this.returnFocus;
      const button=[...this.shadowRoot.querySelectorAll('button')].find(b=>f.op?(b.dataset.op===f.op&&b.dataset.id===f.id&&b.dataset.section===f.section):(b.dataset.action===f.action&&b.dataset.program===f.program));
      button?.focus({preventScroll:true});this.returnFocus=null;
    }
    if(d?.permissions?.manage===false){
      for(const control of this.shadowRoot.querySelectorAll('button[data-op],button[role="switch"],button[data-action="lm-area-order"],button[data-action="lm-move"],button[data-action="lm-skip"],input,select')){
        if(control.id!=='lm-adhoc-device'&&!['tab','refresh','help','status'].includes(control.dataset.op))control.disabled=true;
      }
    }
    this.shadowRoot.querySelector('nav').scrollLeft=navScroll;
    if(ed){const form=this.shadowRoot.querySelector('.form');if(form)form.scrollTop=scroll;
      if(!sameEditor)this.shadowRoot.querySelector('.form input,.form select')?.focus({preventScroll:true});
      requestAnimationFrame(()=>{if(this.editor===ed&&form?.isConnected)form.scrollTop=scroll;});}
    for(const node of this.shadowRoot.querySelectorAll('.program-title>span,.ride-info>strong,.row-text>strong,.sensor-label,.cover-option strong,.cover-option small,.ride-fold-text strong,.ride-fold-text>span,.daily-command>strong,[data-lm-target]>span,[data-lm-member]>span'))node.setAttribute('data-user-content','');
    this.translateDom(this.shadowRoot);
    if(focusState?.path){
      const input=[...this.shadowRoot.querySelectorAll('[data-path]')].find(el=>el.dataset.path===focusState.path);
      input?.focus({preventScroll:true});
      if(input?.setSelectionRange&&focusState.start!=null)try{input.setSelectionRange(focusState.start,focusState.end);}catch{}
    }
    this.renderedEditor=ed;
    if(this.tab==='adhoc')this.syncAdhoc(true);
  }
  loadProgramFolds(){
    const key='light-manager:folds:'+(this._hass?.user?.id||'local');
    if(this.foldKey===key)return;
    this.foldKey=key;
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
    this.expanded=new Set(Array.isArray(saved.programs)?saved.programs:[]);
    this.collapsedProgramGroups=new Set(Array.isArray(saved.groups)?saved.groups:[]);
    this.overviewOpen=saved.overview===true;
    this.sensorOverviewOpen=saved.sensorOverview===true;
  }
  saveProgramFolds(){
    try{localStorage.setItem(this.foldKey,JSON.stringify({programs:[...this.expanded],groups:[...this.collapsedProgramGroups],overview:this.overviewOpen,sensorOverview:this.sensorOverviewOpen}));}catch{}
  }
  overviewVisible(){this.loadProgramFolds();return this.tab==='sensors'?this.sensorOverviewOpen:this.overviewOpen;}
  readingKind(e){if(this.config.programs.some(p=>p.kind==='contact'&&p.actions.some(a=>a.sensors?.includes(e))))return 'contact';if(this.config.programs.some(p=>p.kind==='motion'&&p.actions.some(a=>a.sensors?.includes(e))))return 'motion';const entry=this.catalog.find(s=>s.entity===e)||{attributes:this._hass.states[e]?.attributes||{}};return this.isLux(entry)?'lux':'other';}
  readingValue(e,kind){const st=this._hass.states[e],v=st?.state;if(!st||v==='unavailable')return this.t('Nicht verfügbar');if(v==='unknown')return this.t('Unbekannt');if(kind==='contact'){const value=this.contactValue(e);return this.t(value===null?'Unbekannt':value?'Offen':'Geschlossen');}if(kind==='motion')return this.t(v==='on'?'Bewegung':v==='off'?'Keine Bewegung':'Unbekannt');const n=Number(v),unit=st.attributes.unit_of_measurement||(kind==='lux'?'lx':'');if(v!==''&&Number.isFinite(n)){const value=kind==='lux'&&unit==='klx'?n*1000:n;return new Intl.NumberFormat(this.language()==='en'?'en-GB':'de-DE',{maximumFractionDigits:kind==='lux'?0:2}).format(value)+(unit?' '+(kind==='lux'?'lx':unit):'');}return v+(unit?' '+unit:'');}
  readingIcon(kind){return uiIcon(({lux:'illuminance',motion:'sensors',other:'unknown'})[kind]||kind);}
  overviewContent(){const template=document.createElement('template');template.innerHTML=this.overview();return template.content.querySelector('.overview').innerHTML;}
  overview(){
    const sensors=[...new Set(this.config.programs.flatMap(p=>p.actions.flatMap(a=>[...(a.sensors||[]),...(a.lux_entity?[a.lux_entity]:[])])))].sort((a,b)=>this.entityName(a).localeCompare(this.entityName(b)));
    const groups=[['contact','Öffnungskontakte'],['motion','Bewegungsmelder'],['lux','Helligkeit'],['other','Weitere Sensoren']].map(([kind,title])=>({title:this.t(title),items:sensors.filter(e=>this.readingKind(e)===kind).map(e=>{const v=kind==='contact'?this.contactValue(e):null;return {label:this.entityName(e),value:this.readingValue(e,kind),icon:v!==null?(v?'unlock':'lock'):({lux:'illuminance',motion:'sensors',other:'unknown'})[kind]||kind};})})).filter(g=>g.items.length);
    return sensorOverview({id:'lm-overview',title:this.t('Messwerte'),expanded:this.overviewVisible(),sunrise:this.tab==='sensors'?'':this.time(this.data.sun.sunrise),sunset:this.tab==='sensors'?'':this.time(this.data.sun.sunset),groups}).replace('data-ui="collapse"','data-ui="collapse" data-lm-overview');
  }
  programPage(){
    const programs=this.config.programs.filter(p=>!p.once_date);
    const groups=[
      ['time','Zeitprogramme',programs.filter(p=>p.kind==='time')],
      ['sensor','Sensorprogramme',programs.filter(p=>!['time','timer'].includes(p.kind))],
      ['timer','Timer',programs.filter(p=>p.kind==='timer')]
    ];
    return `<div class="page-actions"><span></span>${this.btn('add','+ Programm','data-section="programs"','primary')}</div>
    ${!programs.length?this.empty('Noch keine Programme.',''):groups.filter(([, , items])=>items.length).map(([key,label,items])=>{
      const open=!this.collapsedProgramGroups?.has(key);
      const content=items.map((p,index)=>programRow({
        id:p.id,title:p.name,meta:p.kind==='timer'?[p.duration_minutes+' '+this.t('Min.')]:[...[[...p.days].sort((a,b)=>a-b).map(d=>this.t(LM_DAYS[d])).join(' · ')],...(p.kind==='time'?[]:[p.start+'–'+p.end])],
        enabled:p.enabled,expanded:this.expanded.has(p.id),index,count:items.length,disabled:this.busy,
        content:p.actions.map(a=>actionRow({title:a.name?.trim()||this.targetNames(a),description:p.kind==='timer'?this.t('Ausschalten nach Ablauf'):this.when(a,p.kind),detail:this.actionText(a),enabled:a.enabled,
          actions:p.kind==='timer'?'':this.toggle(a.enabled,'Aktion '+this.targetNames(a)+' aktivieren',`data-action-toggle="${lmEsc(a.id)}" data-program="${lmEsc(p.id)}"`)})).join('')
      })).join('');
      return programGroup({id:'lm-program-group-'+key,title:this.t(label),count:items.length,content,expanded:open}).replace('data-ui="collapse"',`data-ui="collapse" data-program-group="${key}"`);
    }).join('')}`;
  }
  countdown(end){
    const remaining=Math.max(0,Math.ceil((Date.parse(end)-Date.now())/1000));
    return [Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  updateCountdowns(){for(const node of this.shadowRoot.querySelectorAll('[data-timer-end]'))node.textContent=this.t('Läuft')+' · '+this.countdown(node.dataset.timerEnd);}
  adhocDevices(){
    const available=new Map((this.data?.adhoc||[]).filter(d=>!d.timer_locked).map(d=>[d.id,d]));
    return this.config?this.lampAreaGroups().flatMap(g=>g.lamps.map(l=>available.get(l.id)).filter(Boolean)):[];
  }
  adhocKey(){
    return JSON.stringify([this.language(),this._hass?.user?.id,this.data?.version,this.data?.permissions?.manage,this.adhocDevices().map(d=>[d.id,d.name])]);
  }
  adhocDevice(){return this.adhocDevices().find(d=>d.id===this.adhocTarget);}
  selectAdhoc(id){
    if(id===this.adhocTarget&&this.adhocDraft)return;
    this.adhocTarget=id;
    this.adhocDraft={brightness:null,colorMode:'last',kelvin:null,rgb:[255,112,0]};
    this.adhocFeedback=null;this.adhocControlsKey=null;
  }
  adhocPage(){
    const devices=this.adhocDevices();
    if(!devices.some(d=>d.id===this.adhocTarget))this.selectAdhoc(devices[0]?.id||'');
    this.adhocPickerKey=this.adhocKey();
    if(!devices.length)return '<div id="lm-adhoc">'+this.empty('Keine Lampen für Ad-hoc-Schaltungen verfügbar.','')+'</div>';
    return '<div id="lm-adhoc">'+selectField({id:'lm-adhoc-device',label:this.t('Lampe'),value:this.adhocTarget,
      options:devices.map(d=>({value:d.id,label:d.name}))}).replaceAll('<option ','<option data-user-content ')+'<div id="lm-adhoc-state"></div><div id="lm-adhoc-controls"></div><div id="lm-adhoc-feedback" aria-live="polite"></div></div>';
  }
  syncAdhoc(force=false){
    const target=this.adhocDevice(),state=this.shadowRoot.getElementById('lm-adhoc-state'),controls=this.shadowRoot.getElementById('lm-adhoc-controls'),message=this.shadowRoot.getElementById('lm-adhoc-feedback');
    if(!target||!state||!controls)return;
    const draft=this.adhocDraft,blocked=this.data.permissions?.manage===false||!target.control||!target.available||this.data.version!==LM_VERSION||this.busy;
    const status=target.state==='on'?'An':target.state==='off'?'Aus':'Nicht verfügbar';
    const statusHtml=uiRow({title:this.t('Aktueller Zustand'),trailing:'<span>'+lmEsc(this.t(status))+'</span>'});
    if(state.innerHTML!==statusHtml)state.innerHTML=statusHtml;
    const key=JSON.stringify([target.id,target.control,target.available,target.brightness,target.white,target.color,target.scenes,this.language(),blocked,draft.colorMode]);
    if(force||key!==this.adhocControlsKey){
      if(!target.brightness)draft.brightness=null;
      const modes=[{value:'last',label:this.t('Letzte Einstellung')},...(target.white?[{value:'white',label:this.t('Weißtöne')}]:[]),...(target.color?[{value:'color',label:this.t('Farbe')}]:[])];
      const scene=target.scenes.includes(draft.colorMode);
      if(!scene&&!modes.some(m=>m.value===draft.colorMode)){draft.colorMode='last';draft.kelvin=null;}
      if(target.scenes.length)modes.push({label:this.t('Hue-Szenen'),options:target.scenes.map(s=>({value:s,label:this.sceneName(s)}))});
      let body='';
      if(target.brightness&&!scene)body+=rangeControl({id:'lm-adhoc-brightness',label:this.t('Helligkeit'),value:draft.brightness,min:1,max:100,keepLabel:this.t('Letzte Einstellung'),action:'lm-adhoc-brightness',disabled:blocked});
      if(target.white||target.color||target.scenes.length)body+=selectField({id:'lm-adhoc-color-mode',label:this.t('Farbe'),value:draft.colorMode,options:modes,disabled:blocked}).replaceAll('<option value="scene.','<option data-user-content value="scene.');
      if(draft.colorMode==='white'&&target.white){
        const [min,max]=target.white;draft.kelvin=Math.max(min,Math.min(max,draft.kelvin??2700));
        body+='<div class="full">'+(min===max?uiField({id:'lm-adhoc-temperature',label:this.t('Weißtöne'),type:'number',value:min,disabled:true}):whiteTemperatureControl({id:'lm-adhoc-temperature',label:this.t('Weißtöne'),value:draft.kelvin,min,max,disabled:blocked,action:'lm-adhoc-temperature',coldLabel:this.t('Kaltweiß'),warmLabel:this.t('Warmweiß')}))+'</div>';
      }
      if(draft.colorMode==='color'&&target.color)body+='<div class="full">'+colourPicker({id:'lm-adhoc-colour',label:this.t('Farbe'),value:draft.rgb,action:'lm-adhoc-colour',disabled:blocked})+'</div>';
      controls.innerHTML='<div class="grid">'+body+'</div><div class="toolbar">'+
        uiButton({label:this.t('Einschalten / Übernehmen'),action:'lm-adhoc-on',icon:'media-play',variant:'primary',disabled:blocked})+
        uiButton({label:this.t('Ausschalten'),action:'lm-adhoc-off',icon:'media-stop',disabled:blocked})+'</div>';
      this.adhocControlsKey=JSON.stringify([target.id,target.control,target.available,target.brightness,target.white,target.color,target.scenes,this.language(),blocked,draft.colorMode]);
      this.translateDom(controls);
    }
    const error=this.adhocFeedback;
    const info=error?feedback(this.message(error.text),{kind:error.error?'error':'success'}):!target.available?feedback(this.t('Lampe nicht verfügbar.'),{kind:'warning'}):!target.control?feedback(this.t('Keine HA-Bedienberechtigung für diese Lampe.'),{kind:'warning'}):'';
    if(message.innerHTML!==info)message.innerHTML=info;
  }
  async sendAdhoc(mode){
    const target=this.adhocDevice(),draft=this.adhocDraft;
    if(this.busy||!target?.control||!target.available||this.data?.permissions?.manage!==true||this.data?.version!==LM_VERSION)return;
    let action={mode};
    if(mode==='on'){
      if(target.scenes.includes(draft.colorMode))action={mode:'scene',scene:draft.colorMode};
      else{
        if(target.brightness&&draft.brightness!=null)action.brightness=Math.round(draft.brightness);
        if(draft.colorMode==='white'&&target.white)action.kelvin=Math.round(draft.kelvin);
        if(draft.colorMode==='color'&&target.color)action.rgb=draft.rgb;
      }
    }
    this.busy=true;this.adhocFeedback=null;this.syncAdhoc();
    try{
      const reply=await this._hass.callWS({type:'light_manager/adhoc',target:target.id,action});
      this.data={...this.data,adhoc:reply.adhoc};this.adhocFeedback={text:'Schaltbefehl übergeben.',error:false};
    }catch(error){this.adhocFeedback={text:error.message||String(error),error:true};}
    finally{this.busy=false;this.render();}
  }
  timerPage(){
    const programs=this.config.programs.filter(p=>p.kind==='timer');
    return programs.length?programs.map(p=>{
      const slot=this.data.timers?.[p.id];
      const duration=slot?this.countdown(slot.ends_at):p.duration_minutes+' '+this.t('Min.');
      const label=this.t(slot?'Timer stoppen':'Timer starten'), op=slot?'stop':'start';
      const actions=iconButton({icon:slot?'media-stop':'media-play',label,action:'legacy',disabled:this.busy||(!slot&&!p.enabled)||this.data.permissions?.manage===false}).replace('<button ',`<button data-op="timer-${op}" data-id="${lmEsc(p.id)}" `);
      return actionRow({title:p.name,description:this.targetNames(p.actions[0])+' · '+this.actionText(p.actions[0]),detail:(slot?this.t('Läuft')+' · ':'')+duration,actions,enabled:!!slot||p.enabled,inlineActions:true}).replace('<small>',slot?`<small data-timer-end="${lmEsc(slot.ends_at)}">`:'<small>');
    }).join(''):this.empty('Keine Timer vorhanden.','');
  }
  async timerOperation(id,operation){
    if(this.busy||this.loading||this.data?.permissions?.manage===false||this.data?.version!==LM_VERSION)return;
    this.busy=true;this.error='';
    try{const r=await this._hass.callWS({type:'light_manager/timer',program:id,operation});this.data={...r,alarm_schedule:this.data.alarm_schedule};}
    catch(e){this.error=e.message||String(e);}
    finally{this.busy=false;this.render();}
  }
  scheduleTime(value){const day=new Intl.DateTimeFormat(this.language()==='en'?'en-GB':'de-DE',{weekday:'short',timeZone:this.data?.timezone||'Europe/Berlin'}).format(new Date(value)).replace(/\.$/,'');return day+' '+this.time(value);}
  dateHeading(){return this.data.today?new Intl.DateTimeFormat(this.language()==='en'?'en-GB':'de-DE',{weekday:'long',day:'2-digit',month:'2-digit',timeZone:this.data.timezone||'Europe/Berlin'}).format(new Date(this.data.today+'T12:00:00Z')):this.t('Heute');}
  timePage(){
    const now=Date.now(),until=now+24*60*60*1000;
    const rows=[...this.data.planned,...(this.data.alarm_schedule?.items||[]).map(row=>({...row,fromAlarm:true}))]
      .filter(row=>{const due=Date.parse(row.due);return Number.isFinite(due)&&due>=now&&due<until;})
      .sort((a,b)=>Date.parse(a.due)-Date.parse(b.due));
    return `<div class="toolbar">${this.btn('once','+ Zusätzliche Aktion')}</div><div id="lm-schedule">`+
      (rows.length?rows.map(row=>{
        if(row.fromAlarm)return this.alarmRow(row);
        const p=this.config.programs.find(p=>p.id===row.program),a=p?.actions.find(a=>a.id===row.action);
        if(!a)return '';
        return actionRow({skipped:!!row.skipped,inlineActions:true,title:this.scheduleTime(row.due)+' · '+(p.once_date?(a.name?.trim()||this.targetNames(a)):[p.name,a.name?.trim()].filter(Boolean).join(' - ')),description:this.t(a.mode==='off'?'Ausschalten':'Einschalten'),detail:row.paused?this.t('Urlaubspause'):'',enabled:!row.paused,actions:row.paused?'':(p.once_date?this.editBtn('programs',p.id)+this.removeBtn('programs',p.id):'')+this.scheduleControls(p,a,row)});
      }).join(''):emptyState(this.t('Keine Schaltzeiten in den nächsten 24 Stunden.')))+'</div>'+
      (this.data.alarm_schedule?.incomplete?notice(this.t('Einige Wecker-Schaltzeiten konnten nicht geladen werden.'),{error:true}):'');
  }
  scheduleControls(p,a,row){
    const skip=iconButton({label:row.skipped?this.t('Wieder einplanen'):'Skip',icon:row.skipped?'restore-schedule':'skip-once',action:'legacy',disabled:this.busy}).replace('<button ',`<button data-op="skip" aria-pressed="${row.skipped?'true':'false'}" data-program="${lmEsc(p.id)}" data-id="${lmEsc(a.id)}" data-date="${lmEsc(row.date)}" `);
    const move=iconButton({icon:'reschedule',label:this.t('Einmalig verschieben'),action:'legacy',disabled:this.busy||row.skipped||row.paused}).replace('<button ',`<button data-op="reschedule" data-program="${lmEsc(p.id)}" data-id="${lmEsc(a.id)}" data-date="${lmEsc(row.date)}" data-due="${lmEsc(row.due)}" `);
    return skip+move;
  }
  async reschedule(button){
    const {program,id,date,due}=button.dataset,revision=this.data.revision;
    this.confirming=true;const host=document.createElement('div');
    host.innerHTML=uiDialog({id:'lm-reschedule',title:this.t('Einmalig verschieben'),content:uiField({id:'lm-reschedule-time',label:this.t('Uhrzeit'),type:'time',value:this.time(due)})+'<div role="alert" id="lm-reschedule-error"></div>',actions:uiButton({label:this.t('Abbrechen'),action:'lm-move-cancel'})+uiButton({label:this.t('Speichern'),action:'lm-move-save',variant:'primary'}),closeLabel:this.t('Schließen')});
    this.shadowRoot.append(host);const dialog=host.querySelector('dialog'),input=host.querySelector('input'),error=host.querySelector('[role=alert]');input.required=true;
    const close=()=>{dialog.close();host.remove();this.confirming=false;this.render();};
    dialog.addEventListener('cancel',event=>{if(this.busy)event.preventDefault();});
    dialog.addEventListener('close',()=>{if(host.isConnected){host.remove();this.confirming=false;this.render();}},{once:true});
    host.addEventListener('click',async event=>{
      const action=event.target.closest('button')?.dataset.action;
      if(action==='lm-move-cancel'||event.target.closest('[data-ui="close-dialog"]')){if(!this.busy)close();return;}
      if(action!=='lm-move-save'||this.busy)return;
      const time=input.value,now=Date.now(),today=new Intl.DateTimeFormat('en-CA',{timeZone:this.data.timezone||'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
      if(!/^\d{2}:\d{2}$/.test(time)||date<today||(date===today&&time<=this.time(now))){error.innerHTML=notice(this.t('Bitte eine zukünftige Uhrzeit am selben Tag wählen.'),{error:true});return;}
      const c=lmClone(this.config),a=c.programs.find(p=>p.id===program)?.actions.find(a=>a.id===id);
      if(!a){close();return;}
      a.reschedules={...Object.fromEntries(Object.entries(a.reschedules||{}).filter(([day])=>day>=today)),[date]:time};
      host.querySelectorAll('button,input').forEach(e=>e.disabled=true);
      if(await this.save(c,revision)){close();return;}
      host.querySelectorAll('button,input').forEach(e=>e.disabled=false);error.innerHTML=notice(this.message(this.error),{error:true});
    });dialog.showModal();input.focus();
  }
  alarmRow(row){
    const marker=statusBadge({label:'',icon:'media-alarm'}).replace('<span ',`<span role="img" title="${this.t('Wecker')}" aria-label="${this.t('Wecker')}" `);
    const detail=row.phase==='sunrise'?this.t('Sonnenaufgang')+' · '+row.minutes+' Min.':'';
    return actionRow({title:this.scheduleTime(row.due)+' · '+row.name+' · '+row.day_type,description:(row.target_name||this.entityName(row.entity))+' · '+this.actionText(row.action),detail,actions:marker}).replace('<div class="ride',`<div data-alarm-action="${lmEsc(row.id)}" class="ride`);
  }
  sensorPage(){const rows=this.config.programs.filter(p=>!['time','timer'].includes(p.kind)).map(p=>({p,rules:this.data.rules.filter(r=>r.program===p.id)})).filter(x=>x.rules.length);
    return dayAgenda({id:'lm-sensors',days:[{title:this.dateHeading(),content:rows.length?rows.map(({p,rules})=>{
      const paused=p.paused_on===this.data.today,active=rules.some(r=>r.eligible&&!r.blocked_reasons?.length),reasons=[...new Set(rules.flatMap(r=>r.blocked_reasons||[]))],status=active?this.t('Aktiv'):this.t('Nicht aktiv')+(reasons.length?' - '+reasons.map(reason=>this.t(reason)).join(', '):'');
      return actionRow({title:p.name,description:this.t(LM_KINDS[p.kind])+' · '+p.start+'–'+p.end,detail:status,enabled:p.enabled&&!paused,actions:p.enabled?this.btn('pause-sensor',paused?'Heute wieder aktivieren':'Bis morgen aussetzen',`data-id="${lmEsc(p.id)}"`,paused?'':'primary'):''});
    }).join(''):emptyState(this.t('Keine Sensorprogramme.'))}]})+this.warningList(new Set(this.config.programs.filter(p=>p.once_date).map(p=>p.name+': keine Lampen zugeordnet.')));
  }
  warningList(hidden=new Set()){return this.data.warnings.filter(w=>!hidden.has(w)).map(w=>`<div class="fui-feedback warning" role="status">${lmEsc(this.message(w))}</div>`).join('');}
  historyMessage(message){
    return this.message(message).replace(/^(light\.[a-z0-9_]+(?:, light\.[a-z0-9_]+)*)(?= → |: )/,targets=>
      targets.split(', ').map(entity=>{
        const name=this.entityName(entity);
        if(name!==entity)return name;
        const label=entity.slice('light.'.length).replaceAll('_',' ');
        return label.charAt(0).toLocaleUpperCase(this.language())+label.slice(1);
      }).join(', '));
  }
  statusPage(){return Object.keys(this.data.status).length?Object.entries(this.data.status).sort(([a],[b])=>this.entityName(a).localeCompare(this.entityName(b))).map(([entity,v])=>uiRow({title:this.entityName(entity),description:(v.kind==='fallback'?this.t('Rückfallverhalten'):v.program)+' · '+this.t(LM_KINDS[v.kind]||'Rückfallverhalten'),trailing:statusBadge({label:this.t(v.mode==='scene'?'Szene':v.mode==='on'?'Ein':'Aus'),state:v.mode==='off'?'neutral':'active'})})).join(''):emptyState(this.t('Kein aktives Programm.'));}
  dailyHistory(){return historyList({entries:[...(this.data.daily_history||[])].sort((a,b)=>a.time.localeCompare(b.time)).map(row=>({
    time:new Date(row.time).toLocaleTimeString(this.language(),{hour:'2-digit',minute:'2-digit',timeZone:this.data.timezone}),datetime:row.time,
    title:(row.entities||[]).map(e=>this.entityName(e)).join(', '),description:this.actionText(row.action),detail:row.error?this.historyMessage(row.message):'',
    status:row.error?'error':'success',result:this.t(row.error?'Fehlgeschlagen':'Erfolgreich')
  }))});}
  settings(){const c=this.config;
    const section=(id,title,content,trailing='')=>uiSection({id:'lm-settings-'+id,title,content,trailing,expanded:this.settingsOpen.has(id)}).replace('data-settings="lm-settings-','data-settings="');
    return uiRow({title:this.t('Sprache'),trailing:languagePicker({value:this.language(),action:'lm-language'})})+`
      ${section('lamps',this.t('Lampen'),this.lampSettings(),this.btn('select-lamps',this.t('Lampen auswählen'),'','primary'))}
      ${section('sensors',this.t('Sensoren'),c.sensors.map(v=>uiRow({title:this.entityName(v.entity),description:this.readingValue(v.entity,this.readingKind(v.entity)),trailing:this.editBtn('sensors',v.entity)}).replace('<strong>','<strong data-user-content>')).join('')||notice(this.t('Keine Einträge.')),this.btn('select-sensors',this.t('Sensoren auswählen'),'','primary'))}
      ${section('status',this.t('Lampenstatus'),this.statusPage())}
      ${section('daily-history',this.language()==='en'?"Today's switching commands":'Heutige Schaltungen',this.dailyHistory())}
      <section class="settings-group"><h3>${this.t('Sicherung')}</h3>${backupControls({id:'lm-backup',exportAction:'lm-export',importAction:'lm-import',exportLabel:this.t('Sicherung erstellen'),importLabel:this.t('Sicherung wiederherstellen'),maxBytes:2000000,disabled:this.busy})}</section>
      ${versionInfo({frontend:LM_VERSION,backend:this.data.version,ui:UI_VERSION,label:this.t('Oberfläche'),backendLabel:this.t('Integration')})}`;
  }
  value(path){return path.split('.').reduce((v,k)=>v?.[k],this.editor.value);}
  field(label,path,type='text',opts={}){
    const id='lm-field-'+path.replaceAll('.','-');
    let html=uiField({id,label,value:this.value(path)??'',type});
    html=html.replace('<input ',`<input data-path="${path}" ${opts.min!=null?'min="'+opts.min+'"':''} ${opts.max!=null?'max="'+opts.max+'"':''} ${type==='number'?'step="any"':''} ${opts.placeholder?'placeholder="'+lmEsc(opts.placeholder)+'"':''} `);
    if(opts.wide)html=html.replace('class="field"','class="field full"');
    return html.replace('</label>',(opts.help?'<small>'+opts.help+'</small>':'')+'</label>');
  }
  select(label,path,options,rerender=false){
    const value=path.endsWith('.mode')&&this.value(path)==='scene'?'on':this.value(path);
    return selectField({id:'lm-field-'+path.replaceAll('.','-'),label,value,options:options.map(([value,label])=>({value,label}))}).replaceAll('<option value=',(path==='entity'||path.endsWith('lux_entity')||path.endsWith('.scene'))?'<option data-user-content value=':'<option value=').replace('<select ',`<select data-path="${path}" ${rerender?'data-redraw':''} `);
  }
  check(label,path){return checkboxGroup({id:'lm-check-'+path.replaceAll('.','-'),label:'',items:[{id:'yes',label:this.t(label)}],values:this.value(path)?['yes']:[],action:'legacy-selection'}).replace('<input ',`<input data-path="${path}" `);}
  choices(label,path,items,suffix=''){const args={id:'lm-choices-'+path.replaceAll('.','-')+(suffix?'-'+suffix:''),label:this.t(label),values:this.value(path)||[],action:'legacy-selection'};
    return '<div class="full">'+(path==='days'?weekdayPicker({...args,labels:LM_DAYS.map(x=>this.t(x))}):checkboxGroup({...args,items:items.map(x=>({id:x.id,label:x.label||x.name,description:x.description}))})).replaceAll('<input ',`<input data-array="${path}" `).replaceAll('<span>',path==='days'?'<span>':'<span data-user-content>')+'</div>';
  }
  dialog(){const ed=this.editor,section=ed.section,v=ed.value,picker=['lamp_selection','sensor_selection'].includes(section);let content='';const title={lamps:'Lampe',sensors:'Sensor',rooms:'Zimmer',zones:'Zone',programs:'Programm',lamp_selection:'Lampen auswählen',sensor_selection:'Sensoren auswählen'}[section];
    if(picker){
      const lamps=section==='lamp_selection',saved=lamps?this.config.lamps:this.config.sensors;
      const entities=[...new Set([...this.catalog.filter(x=>lamps?/^(light|switch)\./.test(x.entity):x.entity.startsWith('binary_sensor.')||x.entity.startsWith('sensor.')).map(x=>x.entity),...saved.map(l=>l.entity)])].sort();
      const items=entities.map(id=>({id,name:this.catalog.find(x=>x.entity===id)?.name||saved.find(x=>x.entity===id)?.name||id})).sort((a,b)=>a.name.localeCompare(b.name,this.language(),{sensitivity:'base',numeric:true}));
      content='<div class="full">'+multiSelect({id:'lm-entity-selection',label:this.t(title),items:items.map(x=>({id:x.id,label:x.name,description:x.id})),values:v.entities,selectedFirst:lamps,action:'lm-entity-selection',searchLabel:this.t('Suchen'),disabled:this.busy})+'</div>';
    }else{
      if(section==='lamps')content=`<div class="field full"><span>Licht-Entität</span><span data-user-content class="hint">${lmEsc(v.entity)}</span></div>`;
      if(section==='sensors')content=`<div class="field full"><span>Sensor-Entität</span><span data-user-content class="hint">${lmEsc(v.entity)}</span></div>`;
      content+=this.field('Anzeigename','name','text',{wide:section!=='lamps'});
      if(section==='lamps'){content+=this.select('Wenn keine Regel mehr gilt','fallback',[['off','Ausschalten'],['keep','Zustand beibehalten'],['restore','Vorherigen Zustand wiederherstellen']]);content+=`<div class="field"><span>Bereich</span>${this.user(this.lampAreaName(v.entity))}</div>`;}
      if(section==='sensors'){const record=this.catalog.find(s=>s.entity===v.entity)||{attributes:{}};if((!this.isLux(record)&&!['motion','occupancy','presence'].includes(record.attributes.device_class))||v.open_states){const binary=v.entity.startsWith('binary_sensor.');ed.contactInputs??={open_states:(v.open_states||(binary?['on']:[])).join(', '),closed_states:(v.closed_states||(binary?['off']:[])).join(', ')};content+=`<div class="field full"><span>Aktueller Zustand</span>${this.user(this._hass.states[v.entity]?.state||this.t('Nicht verfügbar'))}${Array.isArray(record.attributes.options)&&record.attributes.options.length?`<small><span>Mögliche Zustände</span>: ${this.user(record.attributes.options.join(', '))}</small>`:''}</div>`+[['open_states','Offen-Zustände'],['closed_states','Geschlossen-Zustände']].map(([key,label])=>`<label class="field"><span>${label}</span><input type="text" data-contact-states="${key}" value="${lmEsc(ed.contactInputs[key])}" autocomplete="off"><small>Mehrere Werte durch Komma trennen.</small></label>`).join('');}}
      if(['rooms','zones'].includes(section))content+='<div class="full">'+multiSelect({id:'lm-assignment',label:this.t('Lampen'),items:this.config.lamps.map(x=>({id:x.id,label:x.name})),values:ed.lampIds,action:'lm-assignment',selectedFirst:true})+'</div>';
      if(section==='programs')content=this.programEditor();
    }
    return uiDialog({id:'lm-editor',title:picker?this.t(title):this.t(title+' bearbeiten'),content:`<div class="grid">${content}</div>`,closeLabel:this.t('Schließen'),actions:`${this.error?notice(this.message(this.error),{error:true}):''}${section==='programs'&&this.config.programs.some(p=>p.id===v.id)?this.removeBtn('programs',v.id):''}${this.btn('cancel',this.t('Abbrechen'))}${this.btn('commit',this.busy?this.t('Speichern …'):this.t('Speichern'),'','primary')}`}).replace('class="modal-body"','class="modal-body form"');

  }
  initProgramTargets(){
    const p=this.editor.value, first=p.actions[0]?.targets||[];
    this.editor.mixedProgramTargets=p.actions.some(a=>a.targets.length!==first.length||a.targets.some(id=>!first.includes(id)));
    p.targets=this.editor.mixedProgramTargets?[]:[...(p.targets||first)];
  }
  programTargetPicker(p){
    return `<div class="full"><h3>Lampen und Bereiche für alle Schaltaktionen</h3>
      ${this.editor.mixedProgramTargets?`<div class="fui-feedback warning">${this.t('Dieses Programm hat bisher unterschiedliche Schaltziele. Bitte gemeinsame Ziele für alle Aktionen auswählen.')}</div>`:''}
      ${this.targetChoices({id:p.id,targets:p.targets},'targets')}</div>`;
  }
  updateActionTargets(action,targets){
    action.targets=[...targets];
    if(action.mode==='scene'&&!this.availableScenes(action).some(scene=>scene.id===action.scene)){
      action.mode='on';
      delete action.scene;
    }else if(this.colourMode(action)==='white'){
      const range=this.whiteRange(action);
      if(range.valid)action.kelvin=Math.max(range.min,Math.min(range.max,action.kelvin));
    }
  }
  programEditor(){const p=this.editor.value;if(p.once_date)return this.field('Name','name')+`<div class="field">${uiField({id:'lm-once-date',label:this.t('Einmalige Schaltung'),type:'date',value:p.once_date,disabled:true})}</div>${this.programTargetPicker(p)}<div class="full">${p.actions.map((a,i)=>this.actionEditor(a,i,'time')).join('')}</div>`;if(p.kind==='timer')return this.field('Name','name')+this.select('Programmtyp','kind',Object.entries(LM_KINDS),true)+this.check('Programm aktiv','enabled')+this.programTargetPicker(p)+this.field('Dauer (Minuten)','duration_minutes','number',{min:1,max:1440})+'<div class="full">'+this.actionEditor(p.actions[0],0,'timer')+'</div>';
    return this.field('Name','name')+this.select('Programmtyp','kind',Object.entries(LM_KINDS),true)+
    this.check('Programm aktiv','enabled')+this.check('Im Urlaub aussetzen','pause_in_vacation')+
    this.choices('Wochentage','days',LM_DAYS.map((name,id)=>({id,name})))+
    (p.kind==='time'?'':'<div class="full">'+timeWindow({id:'lm-window',label:this.t('Zeitfenster'),start:p.start,end:p.end,action:'lm-window',startLabel:this.t('Gültig ab'),endLabel:this.t('Gültig bis')})+'</div>')+
    this.programTargetPicker(p)+
    '<div class="full">'+seasonPicker({id:'lm-season',label:this.t('Saison'),enabled:p.season_enabled,start:this.editor.seasonInputs?.season_from??p.season_from,end:this.editor.seasonInputs?.season_to??p.season_to,action:'lm-season'})+'</div>'+`

    <div class="full"><div class="toolbar"><h3>Schaltaktionen</h3>${p.actions.length>1?this.btn('expand-actions','Alle aufklappen')+this.btn('collapse-actions','Alle zuklappen'):''}</div>${p.actions.map((a,i)=>this.actionEditor(a,i,p.kind)).join('')}${this.btn('add-action','+ Schaltaktion hinzufügen')}</div>`;
  }
  parseSeason(value){const match=String(value).match(/^(\d{2})\.(\d{2})\.?$/);if(!match)throw Error(this.t('Saison bitte als TT.MM. eingeben.'));
    const day=Number(match[1]),month=Number(match[2]),d=new Date(Date.UTC(2000,month-1,day));if(d.getUTCMonth()!==month-1||d.getUTCDate()!==day)throw Error(this.t('Ungültiges Saisondatum.'));
    return match[2]+'-'+match[1];}
  brightnessControl(a,i){return rangeControl({id:'lm-brightness-'+i,label:this.t('Helligkeit'),value:a.brightness,min:1,max:100,allowKeep:true,keepLabel:this.t('Letzte Einstellung'),action:'lm-brightness',disabled:this.busy}).replace('data-ui-range',`data-ui-range data-lm-index="${i}"`);}
  sceneMatches(lamp,entity){if(!lamp.entity.startsWith('light.'))return false;const prefix='scene.'+lamp.entity.slice('light.'.length)+'_';return entity.startsWith(prefix)&&entity.length>prefix.length;}
  sceneName(entity,lamp=null){
    const raw=this.catalog.find(x=>x.entity===entity)?.name||this._hass.states[entity]?.attributes?.friendly_name||entity||this.t('Bitte wählen');
    const matched=(lamp?[lamp]:this.config.lamps).filter(l=>this.sceneMatches(l,entity||'')).sort((a,b)=>b.entity.length-a.entity.length)[0];
    if(!matched)return raw;
    const suffix=entity.slice(('scene.'+matched.entity.slice(6)+'_').length),normal=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').toLowerCase().replace(/[^a-z0-9]/g,'');
    // Prefer original spelling/capitalization of the scene suffix over a generated label.
    if(raw!==entity){const words=raw.trim().split(/\s+/);for(let i=0;i<words.length;i++){const tail=words.slice(i).join(' ');if(normal(tail)===normal(suffix))return tail;}
      const names=[this._hass.states[matched.entity]?.attributes?.friendly_name,this.catalog.find(x=>x.entity===matched.entity)?.name,matched.name].filter(Boolean).sort((a,b)=>b.length-a.length);
      for(const name of names)if(raw.toLowerCase().startsWith(name.toLowerCase())&&/^[\s·:–-]/.test(raw.slice(name.length))){const short=raw.slice(name.length).replace(/^[\s·:–-]+/,'');if(short)return short;}
      return raw;
    }
    const label=suffix.replace(/_/g,' ');return label.charAt(0).toUpperCase()+label.slice(1);
  }
  applyScenePrefix(lamp){return lamp;}
  syncSceneOptions(){
    if(this.editor?.section!=='programs')return;
    for(const select of this.shadowRoot.querySelectorAll('[data-colormode]')){
      const action=this.editor.value.actions[Number(select.dataset.colormode)],scenes=this.availableScenes(action);
      const html=scenes.map(scene=>`<option data-user-content value="${lmEsc(scene.id)}">${lmEsc(scene.name)}</option>`).join('');
      let group=select.querySelector('optgroup');
      if(!group&&scenes.length){group=document.createElement('optgroup');group.label=this.t('Hue-Szenen');select.append(group);}
      if(group&&group.innerHTML!==html)group.innerHTML=html;
      if(group&&!scenes.length)group.remove();
      select.querySelector('[data-missing-scene]')?.remove();
      if(action.mode==='scene'&&!scenes.some(scene=>scene.id===action.scene)){
        const option=document.createElement('option');option.dataset.missingScene='';option.value=action.scene;option.textContent=this.t('Nicht verfügbar');option.disabled=true;select.append(option);
      }
      select.value=action.mode==='scene'?action.scene:this.colourMode(action);
    }
  }
  availableScenes(a){const lamps=this.actionLampIds(a).map(id=>this.config.lamps.find(l=>l.id===id));return lamps.length?this.catalog.filter(s=>s.entity.startsWith('scene.')&&lamps.every(l=>this.sceneMatches(l,s.entity))).map(s=>({id:s.entity,name:this.sceneName(s.entity)})).sort((a,b)=>a.name.localeCompare(b.name)):[];}
  colourMode(a){if(a.mode==='scene')return 'scene';return a.kelvin!=null?'white':a.rgb?'color':'last';}
  targetChoices(a,path){return '<div class="full">'+this.lampAreaGroups(a).map(group=>{
    const key=a.id+':'+group.id,items=group.id?[{id:group.id,name:group.lamps.length?this.t('Ganzer Bereich'):group.name},...group.lamps]:group.lamps;
    return uiSection({id:'lm-target-'+a.id+'-'+(group.id||'none'),title:group.name,expanded:!!this.editor.targetGroups?.[key],content:this.choices('',path,items,group.id||'none')}).replace('data-ui="collapse"',`data-ui="collapse" data-lm-target="${lmEsc(key)}"`);
  }).join('')+'</div>';}
  colourWheel(a,i){return '<div class="full">'+colourPicker({id:'lm-colour-'+i,label:this.t('Farbe'),value:a.rgb,action:'lm-colour',disabled:this.busy}).replace('data-ui-colour',`data-ui-colour data-lm-index="${i}"`)+'</div>';}
  actionLampIds(a){const ids=new Set();for(const id of a.targets||[]){if(id.startsWith('area:'))this.config.lamps.filter(l=>this.data.lamp_areas?.[l.entity]===id).forEach(l=>ids.add(l.id));if(this.config.lamps.some(l=>l.id===id))ids.add(id);for(const section of ['rooms','zones'])if(this.config[section].some(v=>v.id===id))this.config.lamps.filter(l=>(l[section]||[]).includes(id)).forEach(l=>ids.add(l.id));}return [...ids];}
  actionEntities(a){const result=new Set();const walk=(entity,seen=new Set())=>{if(seen.has(entity))return;const l=this.config.lamps.find(l=>l.entity===entity),attrs=this.catalog.find(x=>x.entity===entity)?.attributes||this._hass.states[entity]?.attributes||{};let native=attrs.entity_id||[];if(typeof native==='string')native=[native];const members=Array.isArray(native)&&native.length?native:l?.members;if(Array.isArray(members)&&members.length)members.filter(x=>/^(light|switch)\./.test(x)).forEach(x=>walk(x,new Set([...seen,entity])));else result.add(entity);};this.actionLampIds(a).forEach(id=>walk(this.config.lamps.find(l=>l.id===id).entity));return [...result];}
  emptyTargetReason(a){if(!(a.targets||[]).length)return this.t('Zuerst Bereiche oder Lampen auswählen.');if(a.targets.some(id=>id.startsWith('area:')))return this.t('Die Auswahl enthält keine Lampen.');const rooms=this.config.rooms.some(r=>a.targets.includes(r.id)),zones=this.config.zones.some(z=>a.targets.includes(z.id));return rooms&&zones?'Den ausgewählten Zonen und Zimmern sind keine Lampen zugeordnet.':rooms?'Dem ausgewählten Zimmer sind keine Lampen zugeordnet.':zones?'Der ausgewählten Zone sind keine Lampen zugeordnet.':'Die Auswahl enthält keine Lampen.';}
  whiteRange(a){const entities=this.actionEntities(a);let min=1000,max=10000;
    if(!entities.length)return {min:2000,max:6500,valid:false,reason:this.emptyTargetReason(a)};
    for(const e of entities){const attrs=this.catalog.find(x=>x.entity===e)?.attributes||this._hass.states[e]?.attributes||{};
      if(!attrs.supported_color_modes?.includes('color_temp'))return {min:2000,max:6500,valid:false,reason:'Die Auswahl unterstützt keine gemeinsamen Weißtöne.'};
      const low=Number(attrs.min_color_temp_kelvin??2000),high=Number(attrs.max_color_temp_kelvin??6500);
      if(!Number.isFinite(low)||!Number.isFinite(high)||low>high)return {min:2000,max:6500,valid:false,reason:'Kein gültiger Kelvin-Bereich verfügbar.'};
      min=Math.max(min,Math.ceil(low));max=Math.min(max,Math.floor(high));}
    return min<=max?{min,max,valid:true}:{min:2000,max:6500,valid:false,reason:'Die Auswahl unterstützt keine gemeinsamen Weißtöne.'};}
  whiteControl(a,i){const r=this.whiteRange(a),value=Math.max(r.min,Math.min(r.max,a.kelvin));
    return '<div class="full">'+(r.min===r.max?uiField({id:'lm-white-'+i,label:this.t('Weißtöne'),type:'number',value:r.min,disabled:true}):whiteTemperatureControl({id:'lm-white-'+i,label:this.t('Weißtöne'),value,min:r.min,max:r.max,disabled:!r.valid||this.busy,action:'lm-temperature',coldLabel:this.t('Kaltweiß'),warmLabel:this.t('Warmweiß')}).replace('data-ui-range',`data-ui-range data-lm-index="${i}"`))+(!r.valid?feedback(this.t(r.reason),{kind:'warning'}):'')+'</div>';
  }
  actionEditor(a,i,kind){const q='actions.'+i+'.',available=this.selectedSensors(),bins=available.filter(x=>x.entity.startsWith('binary_sensor.')||(kind==='contact'&&(!this.isLux(x)||x.open_states)));
    let body=this.field('Name der Schaltaktion',q+'name','text',{wide:true})+this.select('Lichtaktion',q+'mode',kind==='timer'?[['on','Einschalten / Lichtwerte']]:[['on','Einschalten / Lichtwerte'],['off','Ausschalten']],true);
    const onlySwitches=this.actionEntities(a).length>0&&this.actionEntities(a).every(e=>e.startsWith('switch.'));
    if(onlySwitches&&a.mode==='on'){a.brightness=null;a.kelvin=null;a.rgb=null;}
    if(!onlySwitches&&(a.mode==='on'||a.mode==='scene')){
      const color=this.colourMode(a);
      if(a.mode==='on')body+=this.brightnessControl(a,i);
      body+=selectField({id:'lm-colormode-'+i,label:this.t('Farbe'),value:a.mode==='scene'?a.scene:color,options:[{value:'last',label:this.t('Letzte Einstellung')},{value:'white',label:this.t('Weißtöne')},{value:'color',label:this.t('Farbe')},...(this.availableScenes(a).length?[{label:this.t('Hue-Szenen'),options:this.availableScenes(a).map(scene=>({value:scene.id,label:scene.name}))}]:[])]}).replace('<select ',`<select data-colormode="${i}" `).replaceAll('<option value="scene.','<option data-user-content value="scene.');
      if(a.mode==='scene'&&!this.availableScenes(a).some(s=>s.id===a.scene))body+='<small class="full">Hue-Szene passt nicht zur Auswahl. Bitte neu wählen.</small>';
      if(color==='white')body+=this.whiteControl(a,i);
      if(color==='color')body+=this.colourWheel(a,i);
      body+='';
    }
    if(kind==='time'){
      const triggers = [['fixed', 'Uhrzeit']];
      if (!this.editor.value.once_date) triggers.push(['sunrise', 'Sonnenaufgang'], ['sunset', 'Sonnenuntergang']);
      const timeField = a.event === 'fixed'
        ? this.field('Uhrzeit', q+'time', 'time')
        : this.field('Versatz (Minuten)', q+'offset', 'number', {min:-720,max:720});
      body += '<div class="full grid">'
        + this.select('Auslöser', q+'event', triggers, true)
        + timeField
        + this.field('Frühestens', q+'earliest', 'time')
        + this.field('Spätestens', q+'latest', 'time')
        + '</div>';
    }else if(kind!=='timer'){
      if(kind!=='lux'){
        const allowed=kind==='motion'?['motion','occupancy','presence']:['opening','door','window','garage_door'];
        body+=this.choices(kind==='motion'?'Bewegungs- / Präsenzsensoren':'Öffnungskontakte',q+'sensors',bins.filter(x=>x.entity.startsWith('sensor.')||!x.attributes.device_class||allowed.includes(x.attributes.device_class)||a.sensors.includes(x.entity)).map(x=>({id:x.entity,name:x.name})));
        if(kind==='contact'&&a.sensors.some(e=>e.startsWith('sensor.')&&!available.find(s=>s.entity===e)?.open_states))body+='<small class="full">Offen- und Geschlossen-Zustände zuerst in den Einstellungen festlegen.</small>';
        body+=this.field(kind==='motion'?'Nachlauf ohne Bewegung (Sekunden)':'Freigabe nach Schließen (Sekunden)',q+'delay','number',{min:0,max:86400});
      }
      if(kind==='lux'||kind==='motion'){
        body+=this.select(kind==='lux'?'Helligkeitssensor':'Nur bei Dunkelheit (optional)',q+'lux_entity',[[ '',kind==='lux'?'Bitte wählen':'Keine Lux-Bedingung'],...available.filter(x=>x.entity.startsWith('sensor.')&&(this.isLux(x)||x.entity===a.lux_entity)).map(x=>[x.entity,x.name])],true);
        if(kind==='lux'||a.lux_entity)body+=this.field('Einschalten unter / bei (lx)',q+'lux_on','number',{min:0,max:1000000});
        if(kind==='lux')body+=this.field('Einschaltverzögerung (Sekunden)',q+'on_delay','number',{min:0,max:86400})+this.select('Programm beenden bei',q+'lux_end',[['above','Überschreitung'],['below','Unterschreitung']],true)+this.field('Endschwelle (lx)',q+'lux_off','number',{min:0,max:1000000})+this.field('Endbedingung für (Sekunden)',q+'delay','number',{min:0,max:86400});
      }
      body+=this.select('Bei Programmende',q+'end_action',[['restore','Ursprünglichen Zustand wiederherstellen'],['off','Ausschalten'],['keep','Zustand beibehalten'],['fallback','Lampeneinstellung verwenden']]);
    }
    const folded=kind!=='timer'&&this.editor.collapsed?.has(a.id);
    return uiActionEditor({id:'lm-action-'+a.id,title:a.name?.trim()||this.t('Schaltaktion')+' '+(i+1),summary:this.targetNames(a)+' · '+this.actionText(a),expanded:!folded,content:'<div class="grid">'+body+'</div>',actions:kind==='timer'?'':this.toggle(a.enabled,'Schaltaktion '+(i+1)+' aktivieren',`data-path="${q}enabled"`)+this.btn('copy-action',this.icon('copy'),`data-index="${i}" title="Aktion kopieren" aria-label="Aktion kopieren"`,'icon')+this.btn('remove-action',this.icon('delete'),`data-index="${i}" title="Aktion entfernen" aria-label="Aktion entfernen"`,'icon danger')}).replace('data-ui="collapse"',`data-ui="collapse" data-lm-editor-action="${lmEsc(a.id)}"`);
  }
  guide(){
    if(this.language()==='en')return `
      <h3>Settings</h3>
      <p>Use <b>Select lights</b> and <b>Select sensors</b> to add Home Assistant entities. The shared pickers provide search, selection counts and Select all/Clear controls. They show names and entity IDs. Lights are grouped by their Home Assistant area. Hold the drag handle and drag to reorder areas. Lights within an area are alphabetical. The sensor list shows current readings or states. For opening contacts with custom states, enter the exact open and closed values, separated by commas.</p>
      <h3>Programs</h3>
      <p>Time and sensor programs are grouped under larger headings that line up with program names and can be expanded or collapsed. Vacation mode is managed centrally in Family Administration → Vacation mode. Group counts are aligned to the right. Program groups, rows and actions use the shared UI Kit layout, typography and controls without local style overrides. Each compact entry shows the weekdays and, for sensor programs, the validity window. Hold and drag the shared handle to reorder programs within each group on desktop or mobile; use the copy icon on desktop to create an initially disabled copy. Mobile screens show the drag handle, enable switch and edit button. Select lights and areas once per program. The selection applies to all its actions. When editing an older program with mixed targets, choose shared targets before saving.</p>
      <p>Actions can have names and can be expanded or collapsed together in the editor. Set the weekdays and, if needed, enable the season restriction and enter dates as DD.MM. Lighting controls use the shared brightness, Kelvin and color components. The browser remembers program, group and readings-panel expansion for each user.</p>
      <h3>Time program</h3>
      <p>Actions can use a fixed time, sunrise or sunset. Solar actions support an offset. The calculated switching time respects the earliest and latest times. Schedule shows the next 24 elapsed hours in one chronological list with a short weekday before each time, without day headings. This includes actions after midnight. The icon-only <b>Skip</b> button omits the selected occurrence; its tooltip names the action. Skip and reschedule icons remain side by side, including on mobile. The clock-arrow button moves it once to another future time on the same day, before or after its original time. The recurring schedule stays unchanged. Skipped entries use light-gray text without an extra status line; the return-arrow clock icon restores them. Alarm actions remain read-only. It also lists light actions within the next 24 hours from the optional Wecker Manager, including its sunrise phase. The shared UI Kit alarm symbol marks these entries. Day types use the display name configured in Wecker, falling back to their name when no display name is available. Times and access rights come from the alarm scheduler; editing and skipping remain in Wecker. Failed switching commands are not retried or caught up when a light becomes available again, including after a restart. The next scheduled occurrence is independent. Devices in the switch domain can also be selected as lights. They support on/off only; brightness and color settings in mixed programs apply only to lights. The list refreshes automatically and includes alarm lights even when they are not managed by Light Manager. Use <b>Skip</b> to omit the selected occurrence. Use <b>+ Additional action</b> to schedule a one-time action for later today.</p>
      <h3>Ad-hoc lighting</h3><p>Open the play icon tab and select one configured light, light group or switch. Selecting a device sends no command. Use Turn on / apply or Turn off for immediate control; supported brightness, white temperature, color and matching Hue scenes are available. No program or timer is created. Devices assigned to any saved timer are excluded from ad-hoc control, even when the timer is stopped or disabled. This also applies to areas and groups with overlapping members. Removing the timer assignment makes the device available again. Existing schedules and timers otherwise continue independently. Management and native HA read/control permissions apply, including group members. Failed commands are logged without retry.</p><h3>Timers</h3><p>Create a Timer under Programs. Choose lights or areas, one turn-on action (including brightness, color or a compatible Hue scene), and a duration of 1–1440 minutes. There is no season or weekday restriction. In the Timer tab, start with the play icon; the lights turn on immediately and switch off when the countdown ends. Stop switches them off early. Running timers survive dashboard closure and HA restart; the target scope is fixed at start. Overlapping timers for the same lights are rejected. Time and sensor programs continue independently and can still switch those lights. Failed service calls are not retried. Management and native control permissions are required.</p><p>Each saved timer automatically provides four Home Assistant entities: Start, Stop, Active and Remaining time in seconds (updated about every five seconds). Under Settings → Devices &amp; services → Light Manager → Entities, find the buttons and sensors to add to any dashboard. Use button.press in automations, or light_manager.start_timer / light_manager.stop_timer with the program_id attribute. Renaming a timer preserves its entity IDs; copying creates new entities and deleting removes them. The program remains the only configuration source. User-triggered calls require the management role and native control permissions. Trusted internal HA automations without a user context are supported; entity visibility follows HA read permissions.</p><h3>Sensor programs</h3>
      <p>Set the validity window and configure the sensor condition in each action. For illuminance, set the activation and end thresholds and their delays. For motion, an optional lux limit is checked when the action starts. At the end, choose whether to restore, turn off, keep the current state or use the light setting.</p>
      <p>The overview shows whether the program’s conditions are met and lists blocking reasons. Motion does not have to be detected for a motion program to show as active. <b>Pause until tomorrow</b> pauses it until midnight. Use <b>Resume today</b> to end the pause early. An active opening-contact override can remain until the contact closes.</p>
      <h3>Light settings and priority</h3>
      <p>When switching on, set brightness and choose the last color setting, white temperature, a color or an eligible Hue scene. A Hue scene is offered when its entity ID matches the technical light name followed by an underscore for every selected light entity.</p>
      <p>Opening contacts have priority over motion, then illuminance, then time programs. Within the same sensor priority, the higher program wins. For time programs the latest due action takes precedence. At the same time, a one-time action takes precedence over a recurring one, then list order decides.</p>
      <h3>Readings and backups</h3>
      <p>The Readings panel under Programs shows sunrise, sunset and sensors used in programs. Sensor programs has its own collapsible Readings panel for sensor values. Settings includes a collapsible daily switching history with light names, command details and results. Completed means that Home Assistant accepted the service call. The history is retained across restarts and resets at midnight in the Home Assistant time zone. Use + Program to create a program. The light-blue drag handles and + Program come directly from the shared UI Kit. All controls use the locally bundled HA UI Kit 1.18.2. The compact Programs tab and the clock and sensor icons use the same mobile arrangement as Shutter Manager. Light status can be expanded directly in Settings using its heading. Settings also contains backup and restore and the DE/EN language selector.</p>`;
    return `
      <h3>Einstellungen</h3>
      <p>Über <b>Lampen auswählen</b> und <b>Sensoren auswählen</b> fügst du Entitäten aus Home Assistant hinzu. Die gemeinsamen Auswahldialoge bieten Suche, Auswahlzähler sowie Alle/Keine und zeigen Name und Entitäts-ID. Lampen sind nach HA-Bereich gruppiert. Die Bereiche lassen sich durch Halten und Ziehen am Sortiergriff sortieren, die Lampen darin stehen alphabetisch. Bei Sensoren steht der aktuelle Messwert oder Zustand neben dem Namen. Bei Öffnungskontakten mit eigenen Zustandswerten gibst du die exakten Offen- und Geschlossen-Werte kommagetrennt ein.</p>
      <h3>Programme</h3>
      <p>Die größeren Überschriften für Zeitprogramme und Sensorprogramme sind linksbündig mit den Programmnamen und lassen sich auf- und zuklappen.</p>
      <p>Zeit- und Sensorprogramme stehen in getrennten Gruppen. Den Urlaubsmodus findest du ausschließlich in Family Administration → Urlaubsmodus. Die Anzahl der Programme steht rechtsbündig in der Gruppenüberschrift. Programmgruppen, Programmzeilen und Schaltaktionen verwenden Layout, Schrift und Bedienelemente des UI Kit ohne lokale Stilüberschreibungen. Jeder kompakte Eintrag zeigt die Wochentage und bei Sensorprogrammen das Gültigkeitsfenster. Halte den Sortiergriff gedrückt und ziehe das Programm innerhalb seiner Gruppe an die gewünschte Stelle. Das funktioniert am Desktop und mobil. Das Kopiersymbol erstellt eine zunächst deaktivierte Kopie. Mobil bleiben Sortiergriff, Aktivschalter und Bearbeiten-Symbol sichtbar. Wähle Lampen und Bereiche einmal für das gesamte Programm. Die Auswahl gilt für alle Schaltaktionen. Haben Aktionen eines älteren Programms unterschiedliche Ziele, wähle beim Bearbeiten gemeinsame Ziele, bevor du speicherst.</p>
      <p>Schaltaktionen können eigene Namen haben und im Editor gemeinsam auf- oder zugeklappt werden. Wähle die Wochentage und bei Bedarf <b>Saison einschränken</b>. Die Saisonfelder verwenden TT.MM. Helligkeit, Kelvin und Farbe verwenden die gemeinsamen Regler. Der Browser merkt sich je Benutzer den Aufklappzustand der Programmgruppen, Programme und Messwerte.</p>
      <h3>Zeitprogramm</h3>
      <p>Als Auslöser stehen Uhrzeit, Sonnenaufgang und Sonnenuntergang zur Wahl. Bei Sonnenzeiten kannst du einen Versatz einstellen. Die berechnete Schaltzeit berücksichtigt <b>Frühestens</b> und <b>Spätestens</b>. Die Zeitübersicht zeigt die nächsten 24 Stunden in einer durchgehenden chronologischen Liste mit einem Tageskürzel vor jeder Uhrzeit, ohne Tagesüberschriften. Schaltungen nach Mitternacht sind enthalten. Der <b>Skip</b>-Icon-Button ohne sichtbaren Text überspringt den gewählten Termin; der Tooltip benennt die Aktion. Skip und Verschieben bleiben auch mobil nebeneinander. Der Uhr-Pfeil-Button verschiebt ihn einmalig auf eine andere zukünftige Uhrzeit desselben Tages, vor oder nach dem ursprünglichen Zeitpunkt. Der reguläre Programmplan bleibt unverändert. Ausgelassene Termine erscheinen hellgrau ohne zusätzliche Statuszeile; das Rückkehrpfeil-mit-Uhr-Symbol plant sie wieder ein. Wecker-Aktionen bleiben rein lesend. Sie zeigt auch Lichtaktionen des optionalen Wecker Managers innerhalb der nächsten 24 Stunden einschließlich seiner Sonnenaufgangsphase. Das gemeinsame Weckersymbol aus dem UI Kit kennzeichnet diese Einträge. Für Tagestypen wird der Anzeigename aus dem Wecker verwendet, bei älteren Einträgen ohne Anzeigenamen der bisherige Name. Zeiten und Berechtigungen stammen aus der Weckerplanung; Bearbeiten und Aussetzen erfolgen weiterhin im Wecker. Fehlgeschlagene Schaltbefehle werden nicht wiederholt oder beim Wiederverbinden einer Lampe nachgeholt, auch nicht nach einem Neustart. Die nächste geplante Schaltung bleibt unabhängig davon. Geräte der Domain switch können ebenfalls als Lampen ausgewählt werden. Sie unterstützen nur Ein/Aus; Helligkeit und Farbe in gemischten Programmen gelten nur für Lampen. Die Liste aktualisiert sich automatisch und zeigt auch Weckerlampen, die nicht im Light Manager verwaltet werden. Mit <b>Skip</b> überspringst du den gewählten Termin. Über <b>+ Zusätzliche Aktion</b> planst du eine einmalige Schaltung für später am selben Tag.</p>
      <h3>Ad-hoc-Schaltungen</h3><p>Öffne den Tab mit dem Startsymbol und wähle eine konfigurierte Lampe, Lichtgruppe oder einen Schalter. Die Auswahl löst keinen Schaltbefehl aus. Mit Einschalten / Übernehmen oder Ausschalten schaltest du sofort. Je nach Gerät sind Helligkeit, Weißtöne, Farbe und passende Hue-Szenen verfügbar. Es wird kein Programm oder Timer angelegt. Geräte, die einem gespeicherten Timer zugeordnet sind, können nicht Ad-hoc geschaltet werden – auch bei gestopptem oder deaktiviertem Timer. Das gilt auch für Bereiche und Gruppen mit gemeinsamen Mitgliedern. Erst nach Entfernen der Timer-Zuordnung steht das Gerät wieder zur Verfügung. Bestehende Programme und Timer laufen ansonsten unabhängig weiter. Verwaltungsrechte sowie HA-Lese- und Bedienrechte gelten auch für Gruppenmitglieder. Fehlgeschlagene Befehle werden ohne Wiederholung protokolliert.</p><h3>Timer</h3><p>Lege unter Programme einen Timer an. Wähle Lampen oder Bereiche, genau eine Einschaltaktion (mit Helligkeit, Farbe oder passender Hue-Szene) und eine Dauer von 1–1440 Minuten. Saison und Wochentage entfallen. Im Timer-Tab schaltet das Startsymbol sofort ein; nach Ablauf wird ausgeschaltet. Stopp schaltet vorzeitig aus. Laufende Timer bleiben auch bei geschlossenem Dashboard und HA-Neustart erhalten; die Ziele stehen beim Start fest. Überschneidende Timer für dieselben Lampen sind nicht zulässig. Zeit- und Sensorprogramme laufen unabhängig weiter und können die Lampen weiterhin schalten. Fehlgeschlagene Befehle werden nicht wiederholt. Verwaltungsrechte und HA-Bedienberechtigungen sind erforderlich.</p><p>Jeder gespeicherte Timer erzeugt automatisch vier HA-Entitäten: Starten, Stoppen, Aktiv und Restlaufzeit in Sekunden (Aktualisierung etwa alle fünf Sekunden). Unter Einstellungen → Geräte &amp; Dienste → Light Manager → Entitäten findest du die Buttons und Sensoren für beliebige Dashboards. In Automationen kannst du button.press oder light_manager.start_timer / light_manager.stop_timer mit dem Attribut program_id verwenden. Umbenennen erhält die Entitäts-IDs, Kopieren erzeugt neue Entitäten und Löschen entfernt sie. Die Einstellungen bleiben zentral im Programm. Benutzeraufrufe benötigen Verwaltungsrechte und HA-Bedienberechtigungen. Vertrauenswürdige interne HA-Automationen ohne Benutzerkontext werden unterstützt; die Sichtbarkeit der Entitäten folgt den HA-Leserechten.</p><h3>Sensorprogramme</h3>
      <p>Lege das Gültigkeitsfenster fest und stelle die Sensorbedingung je Schaltaktion ein. Helligkeitsaktionen haben getrennte Start- und Endschwellen mit eigenen Verzögerungen. Bei Bewegung wird die optionale Lux-Grenze beim Start geprüft. Bei Programmende kannst du den ursprünglichen Zustand wiederherstellen, ausschalten, den Zustand beibehalten oder die Lampeneinstellung verwenden.</p>
      <p>Die Übersicht zeigt, ob die Rahmenbedingungen erfüllt sind, und nennt sonst die Gründe. Ein Bewegungsprogramm kann auch ohne erkannte Bewegung aktiv sein. <b>Bis morgen aussetzen</b> pausiert bis Mitternacht. Über <b>Heute wieder aktivieren</b> kannst du die Pause vorzeitig beenden. Ein bereits aktiver Öffnungsvorrang kann bis zum Schließen bestehen bleiben.</p>
      <h3>Lichtwerte und Vorrang</h3>
      <p>Beim Einschalten kannst du Helligkeit und Farbe einstellen. Zur Wahl stehen die letzte Einstellung, Weißtöne, eine Farbe oder eine passende Hue-Szene. Eine Szene wird angeboten, wenn ihre Entitäts-ID für jede gewählte Lichtentität zum technischen Lampennamen mit anschließendem Unterstrich passt.</p>
      <p>Öffnungskontakte haben Vorrang vor Bewegung, dann folgen Helligkeit und Zeitprogramme. Bei gleichem Sensorvorrang gewinnt das weiter oben gespeicherte Programm. Bei Zeitprogrammen zählt die jüngste fällige Aktion. Bei gleicher Uhrzeit hat die Einmalaktion Vorrang vor der wiederkehrenden Aktion, danach entscheidet die Listenreihenfolge.</p>
      <h3>Messwerte und Sicherung</h3>
      <p>Die Messwerte unter <b>Programme</b> zeigen Sonnenaufgang, Sonnenuntergang und die in Programmen verwendeten Sensoren. Auch unter <b>Sensorprogramme</b> kannst du die Sensormesswerte separat einblenden. In den Einstellungen zeigt „Heutige Schaltungen“ aufklappbar Lampennamen, Befehle und Ergebnisse. Erfolgreich bedeutet, dass Home Assistant den Dienstaufruf angenommen hat. Die Historie bleibt nach Neustarts erhalten und beginnt um Mitternacht in der Home-Assistant-Zeitzone neu. Über + Programm legst du ein Programm an. Die hellblauen Sortiergriffe und + Programm kommen direkt aus dem gemeinsamen UI Kit. Alle Bedienelemente verwenden den lokal mitgelieferten HA UI Kit 1.18.2. Der kompakte Tab Programme und die Uhr- und Sensorsymbole sind mobil wie im Shutter Manager angeordnet. Lampenstatus lässt sich direkt in den Einstellungen über die Überschrift aufklappen. Dort findest du auch Sicherung und Wiederherstellung und die Sprachwahl DE/EN.</p>`;
  }
  setPath(path,value){const keys=path.split('.');let obj=this.editor.value;for(const k of keys.slice(0,-1))obj=obj[k];obj[keys.at(-1)]=value;}
  input(e){const t=e.target;if(this.editor&&t.dataset.contactStates){this.editor.contactInputs[t.dataset.contactStates]=t.value;return;}if(!this.editor||!t.dataset.path||t.type==='checkbox'||t.tagName==='SELECT')return;
    this.setPath(t.dataset.path,t.type==='number'?(t.value===''?null:Number(t.value)):t.value);}
  async change(e){const t=e.target;
    if(t.id==='lm-adhoc-device'){this.selectAdhoc(t.value);this.syncAdhoc(true);return;}
    if(t.id==='lm-adhoc-color-mode'){this.adhocDraft.colorMode=t.value;this.syncAdhoc(true);return;}
    if(t.dataset.actionToggle){const c=lmClone(this.config),p=c.programs.find(p=>p.id===t.dataset.program),a=p.actions.find(a=>a.id===t.dataset.actionToggle);a.enabled=t.checked;await this.save(c);this.render();return;}
    if(t.dataset.toggle){const c=lmClone(this.config),p=c.programs.find(p=>p.id===t.dataset.toggle);p.enabled=t.checked;await this.save(c);this.render();return;}
    if(t.id==='lm-backup'){const f=t.files[0];if(!f)return;try{if(f.size>2000000)throw Error(this.t('Sicherung zu groß (maximal 2 MB).'));
      const parsed=JSON.parse(await f.text()),c=parsed.config||parsed;
      if(!await this.confirmUI(this.t('Gesamte Light-Manager-Konfiguration durch diese Sicherung ersetzen? Aktive Programme werden sofort neu bewertet.')))return;
      await this.save(c);this.render();}catch(err){this.error=err.message;this.render();}return;}
    if(!this.editor)return;
    if(t.dataset.array){this.error='';const v=lmClone(this.value(t.dataset.array)||[]),value=t.dataset.array==='days'?Number(t.value):t.value;this.setPath(t.dataset.array,t.checked?[...new Set([...v,value])]:v.filter(x=>x!==value));const count=this.shadowRoot.querySelector(`[data-lamp-count="${t.dataset.array}"]`);if(count)count.textContent=(this.value(t.dataset.array)||[]).length+' / '+this.shadowRoot.querySelectorAll(`[data-array="${t.dataset.array}"]`).length;if(t.dataset.array==='targets'){
      for(const action of this.editor.value.actions)this.updateActionTargets(action,this.editor.value.targets);
      this.editor.mixedProgramTargets=false;
      this.render();
    }return;}
    if(t.hasAttribute('data-colormode')){this.error='';const a=this.editor.value.actions[Number(t.dataset.colormode)];if(t.value.startsWith('scene.')){a.mode='scene';a.scene=t.value;a.kelvin=null;a.rgb=null;a.brightness=null;this.render();return;}a.mode='on';delete a.scene;const r=this.whiteRange(a);a.kelvin=t.value==='white'?Math.max(r.min,Math.min(r.max,a.kelvin??2700)):null;a.rgb=t.value==='color'?(a.rgb||[255,200,140]):null;this.render();return;}
    if(t.dataset.path){this.setPath(t.dataset.path,t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?null:Number(t.value)):t.value);
      if(t.dataset.path==='kind'){
        const p=this.editor.value;
        if(p.kind==='timer'){
          const a={...lmAction(),...p.actions[0],targets:[...p.targets],enabled:true,skips:[]};
          if(a.mode==='off')a.mode='on';
          delete a.reschedules;delete p.paused_on;
          Object.assign(p,{actions:[a],season_enabled:false,season_from:'',season_to:'',pause_in_vacation:false,duration_minutes:p.duration_minutes||30,enabled:true});
          this.editor.collapsed.clear();
        }else{if(p.duration_minutes!=null)p.actions=p.actions.map(a=>({...lmAction(),...a}));delete p.duration_minutes;}
      }
      if(t.dataset.path.endsWith('.mode')&&t.value==='scene'){const a=this.editor.value.actions[Number(t.dataset.path.split('.')[1])];a.scene=a.scene||this.availableScenes(a)[0]?.id||'';}
      if(t.dataset.path.endsWith('.lux_end')){const a=this.editor.value.actions[Number(t.dataset.path.split('.')[1])];if(a.lux_end==='below'&&a.lux_off>=a.lux_on)a.lux_off=Math.max(0,a.lux_on/2);if(a.lux_end==='above'&&a.lux_off<=a.lux_on)a.lux_off=Math.min(1000000,a.lux_on+70);}
      if(t.hasAttribute('data-redraw'))this.render();}
  }
  open(section,id,copy=false){this.error='';let value=id?lmClone(this.config[section].find(x=>section==='sensors'?x.entity===id:x.id===id)):{id:lmId(),name:''};
    if(!id){if(section==='lamps')Object.assign(value,{entity:'',rooms:[],zones:[],fallback:'off',members:[],is_group:false});
      if(section==='lamp_selection')value={entities:this.config.lamps.map(l=>l.entity)};
      if(section==='sensor_selection')value={entities:this.config.sensors.map(s=>s.entity)};
      if(section==='programs')Object.assign(value,{kind:'time',enabled:false,pause_in_vacation:false,days:[0,1,2,3,4,5,6],start:'00:00',end:'00:00',season_enabled:false,season_from:'',season_to:'',actions:[]});}
    if(copy){
      value.id=lmId();
      value.name+=this.t(' (Kopie)');
      value.enabled=false;
      delete value.paused_on;
      for(const action of value.actions){
        action.id=lmId();
        action.skips=[];
        delete action.reschedules;
      }
    }
    if(section==='lamps')this.applyScenePrefix(value);
    this.editor={section,value,revision:this.data.revision,collapsed:new Set((value.actions||[]).map(a=>a.id)),lampSections:{},lampIds:['rooms','zones'].includes(section)?this.config.lamps.filter(l=>l[section].includes(value.id)).map(l=>l.id):[]};if(section==='programs')this.initProgramTargets();this.render();}
  resetFolds(){this.settingsOpen.clear();this.memberListsOpen.clear();}
  async click(e){
    const fold=e.target.closest('[data-ui="collapse"]');
    if(fold){
      if(fold.hasAttribute('data-lm-overview')){if(this.tab==='sensors')this.sensorOverviewOpen=fold.getAttribute('aria-expanded')!=='true';else this.overviewOpen=fold.getAttribute('aria-expanded')!=='true';this.saveProgramFolds();return;}
      if(fold.dataset.lmMember){const key=fold.dataset.lmMember;fold.getAttribute('aria-expanded')==='true'?this.memberListsOpen.delete(key):this.memberListsOpen.add(key);return;}
      if(this.editor&&fold.dataset.lmTarget){this.editor.targetGroups??={};this.editor.targetGroups[fold.dataset.lmTarget]=fold.getAttribute('aria-expanded')!=='true';return;}
      if(this.editor&&fold.dataset.lmEditorAction){this.editor.collapsed??=new Set();fold.getAttribute('aria-expanded')==='true'?this.editor.collapsed.add(fold.dataset.lmEditorAction):this.editor.collapsed.delete(fold.dataset.lmEditorAction);return;}
      if(fold.dataset.programGroup){
        this.collapsedProgramGroups??=new Set();
        fold.getAttribute('aria-expanded')==='true'?this.collapsedProgramGroups.add(fold.dataset.programGroup):this.collapsedProgramGroups.delete(fold.dataset.programGroup);
        this.saveProgramFolds();return;
      }
      if(fold.classList.contains('program-title')){
        const id=fold.getAttribute('aria-controls').slice(0,-'-content'.length);
        fold.getAttribute('aria-expanded')==='true'?this.expanded.delete(id):this.expanded.add(id);
        this.saveProgramFolds();return;
      }
      const id=fold.closest('[data-settings]')?.dataset.settings;
      if(id)fold.getAttribute('aria-expanded')==='true'?this.settingsOpen.delete(id):this.settingsOpen.add(id);return;}
    const b=e.target.closest('button[data-op]');if(!b||this.busy)return;const op=b.dataset.op;
    if(op==='language'){this._language=b.dataset.language;try{localStorage.setItem(this.languageKey,this._language);}catch{}this.render();}
    else if(op==='tab'){this.resetFolds();this.tab=b.dataset.tab;this.error='';this.render();}
    else if(op==='settings'){this.resetFolds();this.tab='settings';this.render();}
    else if(op==='fold-members'){const key=b.dataset.section+':'+b.dataset.id;this.memberListsOpen.has(key)?this.memberListsOpen.delete(key):this.memberListsOpen.add(key);this.render();}
    else if(op==='move-program'){
      const c=lmClone(this.config), program=c.programs.find(p=>p.id===b.dataset.id);
      if(!program||program.once_date)return;
      const group=c.programs.filter(p=>!p.once_date&&(p.kind==='time'?'time':p.kind==='timer'?'timer':'sensor')===(program.kind==='time'?'time':program.kind==='timer'?'timer':'sensor'));
      const neighbor=group[group.indexOf(program)+Number(b.dataset.delta)];
      if(!neighbor)return;
      const index=c.programs.indexOf(program), next=c.programs.indexOf(neighbor);
      const reordered=[...group];reordered.splice(reordered.indexOf(program),1);reordered.splice(group.indexOf(neighbor),0,program);let cursor=0;
      c.programs=c.programs.map(item=>group.includes(item)?reordered[cursor++]:item);
      await this.save(c);this.render();
    }
    else if(op==='move-area'){
      const order=this.lampAreaGroups().map(group=>group.id).filter(Boolean), index=order.indexOf(b.dataset.id);
      const next=index+Number(b.dataset.delta);
      if(index<0||next<0||next>=order.length)return;
      order.splice(next,0,...order.splice(index,1));
      const c=lmClone(this.config);
      c.area_order=[...order,...(c.area_order||[]).filter(id=>!order.includes(id))];
      await this.save(c);this.render();
    }
    else if(op==='fold-settings'){const section=b.dataset.section;this.settingsOpen.has(section)?this.settingsOpen.delete(section):this.settingsOpen.add(section);this.render();}
    else if(op==='section'){this.section=b.dataset.section;this.render();}
    else if(op==='guide'){this.resetFolds();this.tab='guide';this.render();}
    else if(op==='overview'){
      const open=!this.overviewVisible();
      if(this.tab==='sensors')this.sensorOverviewOpen=open;
      else this.overviewOpen=open;
      this.saveProgramFolds();this.render();
    }
    else if(op==='fold-program-group'){
      const key=b.dataset.group;
      this.collapsedProgramGroups??=new Set();
      if(this.collapsedProgramGroups.has(key))this.collapsedProgramGroups.delete(key);
      else this.collapsedProgramGroups.add(key);
      this.saveProgramFolds();
      this.render();
    }
    else if(op==='expand-actions'||op==='collapse-actions'){
      this.editor.collapsed=new Set(op==='expand-actions'?[]:this.editor.value.actions.map(action=>action.id));
      this.render();
    }
    else if(op==='fold-action'){this.editor.collapsed??=new Set();const id=b.dataset.id;this.editor.collapsed.has(id)?this.editor.collapsed.delete(id):this.editor.collapsed.add(id);this.render();}
    else if(op==='cancel'){this.editor=null;this.error='';this.render();}
    else if(op==='once'){this.open('programs');const p=this.editor.value;p.name=this.t('Einmalige Schaltung');p.once_date=this.data.today;p.enabled=true;p.days=[0,1,2,3,4,5,6];const a=lmAction();a.time=new Intl.DateTimeFormat('en-GB',{timeZone:this.data.timezone||'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(Date.now()+300000));p.actions=[a];this.editor.collapsed.clear();this.render();}
    else if(op==='select-lamps')this.open('lamp_selection');
    else if(op==='select-sensors')this.open('sensor_selection');
    else if(op==='copy-program')this.open('programs',b.dataset.id,true);
    else if(op==='add'||op==='edit')this.open(b.dataset.section,b.dataset.id);
    else if(op==='commit')await this.commit();
    else if(op==='expand'){const id=b.dataset.id;this.expanded.has(id)?this.expanded.delete(id):this.expanded.add(id);this.saveProgramFolds();this.render();}
    else if(op==='add-action'){const a=lmAction();a.targets=[...this.editor.value.targets];if(this.editor.value.kind==='contact')a.delay=0;if(this.editor.value.kind==='lux')a.end_action='off';this.editor.value.actions.push(a);this.editor.collapsed.add(a.id);this.render();}
    else if(op==='remove-action'){this.editor.value.actions.splice(Number(b.dataset.index),1);this.render();}
    else if(op==='copy-action'){const a=lmClone(this.editor.value.actions[Number(b.dataset.index)]);a.id=lmId();this.editor.value.actions.push(a);this.editor.collapsed.add(a.id);this.render();}
    else if(op==='pause-sensor'){
      const c=lmClone(this.config), program=c.programs.find(p=>p.id===b.dataset.id), today=this.data.today;
      if(!program||program.kind==='time'||!today)return;
      if(program.paused_on===today)delete program.paused_on;
      else program.paused_on=today;
      await this.save(c);this.render();
    }
    else if(op==='timer-start'||op==='timer-stop'){await this.timerOperation(b.dataset.id,op.slice(6));}
    else if(op==='reschedule'){await this.reschedule(b);}
    else if(op==='skip'){const c=lmClone(this.config),a=c.programs.find(p=>p.id===b.dataset.program).actions.find(a=>a.id===b.dataset.id),day=b.dataset.date||this.data.today;
      a.skips=a.skips.includes(day)?a.skips.filter(x=>x!==day):[...a.skips.filter(x=>x>=this.data.today),day];await this.save(c);this.render();}
    else if(op==='delete')await this.remove(b.dataset.section,b.dataset.id);
    else if(op==='export'){const blob=new Blob([JSON.stringify({product:'Light Manager',version:LM_VERSION,config:this.config},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Light-Manager-Sicherung-'+this.data.today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    else if(op==='import')this.shadowRoot.getElementById('lm-backup').click();
  }
  async confirmUI(message){
    this.confirming=true;const host=document.createElement('div');
    host.innerHTML=confirmDialog({id:'lm-confirm',title:this.t('Bitte bestätigen'),message,confirmLabel:this.t('Bestätigen'),cancelLabel:this.t('Abbrechen'),confirmAction:'lm-confirm-yes'});
    this.shadowRoot.append(host);const dialog=host.querySelector('dialog');
    return new Promise(resolve=>{let accepted=false;host.addEventListener('click',e=>{if(e.target.closest('[data-action="lm-confirm-yes"]')){accepted=true;dialog.close();}});dialog.addEventListener('close',()=>{host.remove();this.confirming=false;resolve(accepted);},{once:true});dialog.showModal();});
  }
  async remove(section,id){const lamp=section==='lamps';const once=section==='programs'&&this.config.programs.find(p=>p.id===id)?.once_date;if(!await this.confirmUI(this.t(lamp?'Lampe aus Light Manager entfernen?':once?'Einmalige Schaltung löschen?':'Eintrag löschen? Verwendete Schaltziele müssen zuvor aus Programmen entfernt werden.')))return;
    const c=lmClone(this.config);c[section]=c[section].filter(v=>v.id!==id);
    if(section==='rooms'||section==='zones')for(const l of c.lamps)l[section]=l[section].filter(v=>v!==id);
    if(await this.save(c,this.editor?.revision??this.data.revision)){this.editor=null;this.error='';}this.render();}
}
if(!customElements.get('light-manager-card'))customElements.define('light-manager-card',LightManagerCard);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='light-manager-card'))window.customCards.push({type:'light-manager-card',name:'Light Manager',description:'Lichtprogramme, Sensoren, Zonen und Zimmer lokal verwalten.',preview:false});
