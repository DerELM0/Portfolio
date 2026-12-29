// Alle Inhalte der Webseite. Nur diese Datei ändern, um Projekte oder den Lebenslauf zu pflegen.
//
// Felder je Projekt (Pflicht sind id, titel, art, kurz und motiv oder bilder; Knöpfe erscheinen nur, wenn ihr Link da ist):
//   spielen   Ordner eines eigenen Browser-Builds, z. B. 'spiele/meinspiel/index.html'. Startet direkt auf der Seite.
//   extern    Seite, auf der das Spiel im Browser läuft, z. B. itch.io
//   download  { url, info }  z. B. { url: 'downloads/meinspiel.zip', info: 'Windows, 85 MB' }
//   repo      Link zum Repository
//   links     weitere Links: [{ text, url }]
//   bilder    Screenshots, z. B. ['bilder/meinspiel-1.webp']; das erste ist das Titelbild. Mit Bildunterschrift:
//             { src, alt, text }, zwei Handy-Bilder nebeneinander: zusätzlich src2, alt2. Ohne Bilder erscheint das gezeichnete 'motiv'
//   team      Studio oder Team, mit dem das Projekt entstand
//   breit     'voll' oder 'doppelt' für eine größere Karte
//   tags      Schlagwörter auf der Karte
//   aktuell   true, wenn das Projekt gerade läuft (Filter 'Aktuell')
//   status    'In Arbeit' oder 'On Hold', erscheint als erstes Schlagwort
//   ki        true, wenn das Projekt mit KI-Unterstützung entsteht (eigenes Schlagwort)
//   steam     Link zur Steam-Seite, erscheint als Schlagwort mit Link
//   itch      Link zur itch.io-Seite, erscheint als Schlagwort mit Link
//   rolle     Rollen, erscheinen ebenfalls als Schlagwörter
//   punkte    Liste mit Highlights im Projektfenster
//   credits   Pflichtangaben im Projektfenster: { text, links: [{ text, url }] }
//   offen     Was noch fehlt. Zeile löschen, sobald es da ist.

const INHALT = {
  email: 'michael.leibner@web.de',
  github: 'https://github.com/DerELM0',
  lebenslaufPdf: '',

  projekte: [
    {
      id: 'industree', titel: 'IndusTree', art: 'Studio und Studium', bilder: ['bilder/industree-1.webp'], breit: 'voll', team: 'Well Done Games', zeit: 'Start: Sommersemester 2020', status: 'On Hold', steam: 'https://store.steampowered.com/app/2758740/IndusTree/',
      tags: ['Aufbaustrategie', '2,5D', 'Godot'],
      kurz: 'Aufbaustrategie in 2,5D: einen Baum wachsen lassen und schützen.',
      text: 'Man baut einen Baum auf, verwaltet ihn und schützt ihn gegen Umweltfaktoren. Das Spiel begann als Studienprojekt und ging bei Well Done Games weiter. Ich habe das Ressourcensystem konzipiert und in Machinations modelliert, den Technologie-Baum entworfen und umgesetzt, UI-Prototypen gebaut und Blogbeiträge zum Balancing geschrieben.',
      rolle: ['Game Design', 'System Design', 'Level Design', 'Programmier-Support'],
      links: [{ text: 'Auf Steam ansehen', url: 'https://store.steampowered.com/app/2758740/IndusTree/' }, { text: 'Projektseite', url: 'https://well-done-games.com/projects/industree' }]
    },
    {
      id: 'rift-manager', titel: 'Rift Manager', art: 'Eigene Projekte', zeit: 'Start: November 2026', status: 'In Arbeit', ki: true, aktuell: true, breit: 'doppelt',
      bilder: ['bilder/rift-1.webp', 'bilder/rift-2.webp', 'bilder/rift-3.webp', 'bilder/rift-4.webp'],
      tags: ['Management', 'Simulation', 'Godot'],
      kurz: 'Manager-Spiel für LoL-Esport mit erfundenen Teams und Spielern.',
      text: 'Als General Manager führt man ein Team durch eine lebendige Esport-Welt mit mehreren Regionen und Ligen: Kader, Verträge, Training und Vorstand. Die Simulation steht im Mittelpunkt. Der Match-Simulator, mit dem ich die Formeln entwickelt habe, läuft direkt hier im Browser. Nicht kommerzielles Fanprojekt in Godot.',
      rolle: ['Solo-Projekt', 'Game Design', 'System Design'],
      spielen: 'spiele/rift-simulator/index.html', spielText: 'Match-Simulator starten', repo: 'https://github.com/DerELM0/rift-manager'
    },
    {
      id: 'darts-roguelike', titel: 'Darts-Roguelike', art: 'Eigene Projekte', bilder: ['bilder/darts-1.webp', 'bilder/darts-2.webp', 'bilder/darts-3.webp'], zeit: 'Start: Oktober 2026', status: 'In Arbeit', ki: true, aktuell: true,
      tags: ['Roguelike', 'RPG', 'Godot'],
      kurz: 'Rollenspiel, in dem Dartwürfe den Kampf entscheiden.',
      text: 'Gekämpft wird mit echten Dartwürfen: Man zielt gegen das Zittern der Hand und lässt im richtigen Moment los. Das getroffene Feld entscheidet über Schaden und Effekte. Jeder Dart ist ein eigener Angriff, und Waffen, Perks und Items verändern die Regeln. Mein aktuelles Solo-Projekt in Godot 4, hier spielbar als früher Wurf-Prototyp.',
      rolle: ['Solo-Projekt', 'Game Design'],
      spielen: 'spiele/darts-prototyp/index.html', spielText: 'Wurf-Prototyp spielen'
    },
    {
      id: 'alltagshelden', titel: 'Alltagshelden', art: 'Eigene Projekte', zeit: 'Start: Dezember 2026', status: 'In Arbeit', ki: true, aktuell: true, breit: 'doppelt',
      bilder: [
        { src: 'bilder/alltagshelden-00-cover.webp', alt: 'Titelbild: Wikinger-Held mit Axt neben einem Minotaurus mit Kaffeetasse', text: '' },
        { src: 'bilder/alltagshelden-01-quests.webp', alt: 'Startseite mit Charakterwerten und dem Wochenboss Montagsmorgen-Minotaurus', text: 'Startseite mit Wochenboss: Jede erledigte Aufgabe zieht dem Wochenboss Leben ab. Schwächen und Resistenzen lenken, worauf man sich in der Woche konzentriert.' },
        { src: 'bilder/alltagshelden-02-questliste.webp', alt: 'Farbig gruppierte Alltagsaufgaben mit XP, Attribut und Tageslimit', text: 'Questliste: 51 Standard-Quests in sechs Gruppen, bewusst in kleine Schritte zerlegt. Quest-Sets blenden Aufgaben nach Wochentag ein.' },
        { src: 'bilder/alltagshelden-03-charakter-inventar.webp', alt: 'Charakterfigur mit sichtbar angelegter Ausrüstung, daneben Ausrüstungsliste und Truhen', text: 'Charakter und Inventar: Angelegte Ausrüstung erscheint an der Figur. Die Klasse ergibt sich daraus, welche Attribute man im Alltag trainiert.' },
        { src: 'bilder/alltagshelden-05-bestiarium.webp', alt: 'Bestiarium mit besiegten Bossen und einer Silhouette für einen unbekannten Boss', text: 'Bestiarium: 14 Wochenbosse und 5 Saison-Bosse. Besiegte Gegner lassen sich stärker und mit besserer Beute erneut fordern.' },
        { src: 'bilder/alltagshelden-09-truhe.webp', alt: 'Dialog mit einer geöffneten Goldtruhe und den gefundenen Items', text: 'Truhe öffnen: Vorhersehbare Belohnung: Eine Beuteleiste zeigt, wann die nächste Truhe kommt.' },
        { src: 'bilder/alltagshelden-04-charaktereditor.webp', alt: 'Charaktereditor mit Optionen für Körper, Gesicht, Haare und Bart', text: 'Charaktereditor: Statur, Gesicht, sieben Frisuren, fünf Bart-Optionen und Details wie Kriegsbemalung, mit Live-Vorschau.' },
        { src: 'bilder/alltagshelden-06-erfolge.webp', alt: 'Übersicht der Erfolge mit Abzeichen, wählbaren Titeln und Vitrine', text: 'Erfolge und Titel: 29 Erfolge schalten Abzeichen in vier Seltenheiten und tragbare Titel frei.' },
        { src: 'bilder/alltagshelden-07-statistik.webp', alt: 'Statistikseite mit Rang, Kennzahlen und Diagrammen', text: 'Statistik: Rang, Serien, Lieblingsquests und Verteilung nach Kategorie und Wochentag.' },
        { src: 'bilder/alltagshelden-12-design-pergament.webp', alt: 'Startseite im hellen Design Pergament', text: 'Design „Pergament“: Eines von fünf Designs, hier im hellen Modus.' },
        { src: 'bilder/alltagshelden-08-einstellungen.webp', alt: 'Einstellungen für Sprache, Design, Farben, Sound und Bosse', text: 'Einstellungen: Deutsch und Englisch, fünf Designs, farbenblind-freundliche Palette, Sound und anpassbare Boss-Schwierigkeit.' },
        { src: 'bilder/alltagshelden-10-mobil-quests.webp', alt: 'Startseite in der Handy-Ansicht', src2: 'bilder/alltagshelden-11-mobil-charakter.webp', alt2: 'Charakterfigur in der Handy-Ansicht', text: 'Startseite und Charakterseite in der Handy-Ansicht.' }
      ],
      tags: ['Habit-RPG', 'Gamification', 'Web-App', 'Prototyp', 'Systemdesign', 'Progression', 'Balancing', 'Loot-System', 'Bossdesign', 'UX/UI', 'Barrierefreiheit'],
      kurz: 'Das Habit-RPG, in dem der Abwasch dem Boss Schaden macht.',
      text: [
        'Alltagshelden ist ein Rollenspiel über den eigenen Alltag. Wer duscht, trainiert, Mails abarbeitet oder zehn Minuten liest, sammelt XP und Ausrüstung und schwächt damit den Boss der Woche, vom Sofagolem bis zur Doomscroll-Hydra.',
        'Der Kern des Designs ist Motivation ohne Strafe. Ein nicht besiegter Boss entkommt einfach und kehrt später zurück. Das Boss-Leben orientiert sich an der eigenen Leistung der letzten Wochen, und die Schwächen sind über alle Lebensbereiche verteilt. So ist kein Spielstil im Vorteil, auch nicht der sportliche.',
        'Aus dem Verhalten entsteht der Charakter: Vier Attribute wachsen mit den erledigten Aufgaben und formen eine von elf Klassen. Wer viel liest und lernt, wird eher Zauberer, wer viel trainiert, eher Krieger, und die Beute passt sich an.'
      ],
      punkte: [
        'Core Loop: Quest → XP und Gold → Bossschaden → Beute → stärkere Ausrüstung',
        '14 Wochenbosse und 5 Saison-Bosse mit Schwächen, Resistenzen und Eigenschaften',
        'Boss-Leben, das sich an die eigene Leistung anpasst',
        '11 Klassen, die aus dem Verhalten entstehen',
        'Umschaltbares Beutesystem: direkte Drops oder Truhen',
        '13 Ränge, 29 Erfolge, Titel und Abzeichen',
        'Charaktereditor mit sichtbarer Ausrüstung',
        'Zweisprachig, fünf Designs, farbenblind-freundliche Palette'
      ],
      rolle: ['Idee', 'Game Design', 'Creative Direction'],
      credits: { text: 'Idee und Game Design: Michael „Elmo“ Leibner. Code, Texte und eigene Grafiken wurden mit KI erstellt (Claude von Anthropic). Icons: Lorc, Delapouite und weitere, game-icons.net, CC BY 3.0, eingefärbt und skaliert.', links: [{ text: 'game-icons.net', url: 'https://game-icons.net/' }, { text: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' }] },
      spielen: 'spiele/alltagshelden/index.html', spielText: 'App im Browser ausprobieren'
    },
    {
      id: 'centipede-roguelike', titel: 'Centipede-Roguelike', art: 'Studio und Studium', zeit: '', status: 'In Arbeit', team: 'Well Done Games', aktuell: true,
      bilder: [
        { src: 'bilder/centipede-1.webp', alt: 'Entwurf: ein Tausendfüßler aus Knochen kriecht durch einen nächtlichen Wald voller Pilze', text: 'Früher Entwurf, Ausschnitt.' },
        { src: 'bilder/centipede-2.webp', alt: 'Entwurf des ganzen Spielfelds mit kahlen Bäumen, Pilzen und der Spielfigur am unteren Rand', text: 'Entwurf des ganzen Spielfelds.' },
        { src: 'bilder/centipede-3.webp', alt: 'Farbpalette mit sechs Farben von Creme über Rosa und Lila bis Dunkelblau', text: 'Die Farbpalette.' }
      ],
      tags: ['Roguelike', 'Pixel-Art', 'Teamprojekt'],
      kurz: 'Neues Roguelike vom Team hinter IndusTree.',
      text: 'Ein Roguelike, das wir im Team von Well Done Games privat entwickeln.',
      offen: ['Worum es im Spiel geht', 'Meine Rolle', 'Startdatum']
    },
    {
      id: 'fantasy-buch', titel: 'Buch der Zeit', art: 'Eigene Projekte', motiv: 'buch', zeit: 'Fantasy-Buch, Arbeitstitel', status: 'In Arbeit', aktuell: true,
      tags: ['Fantasy', 'Schreiben'],
      kurz: 'Ich schreibe an einem eigenen Fantasy-Buch.',
      text: 'Neben Spielen erzähle ich Geschichten auch auf Papier und arbeite an einem eigenen Fantasy-Buch. „Buch der Zeit“ ist der Arbeitstitel.',
      rolle: ['Autor'], offen: ['Worum es geht', 'Startdatum', 'Leseprobe']
    },
    {
      id: 'nightshifter', titel: 'Nightshifter', art: 'Studio und Studium', bilder: ['bilder/nightshifter-1.webp', 'bilder/nightshifter-2.webp', 'bilder/nightshifter-3.webp', 'bilder/nightshifter-4.webp', 'bilder/nightshifter-5.webp'], team: 'Well Done Games', zeit: '2018 bis 2020, Abschlussprojekt',
      tags: ['First-Person', 'Survival', 'Unity'],
      kurz: 'Am Tag vorbereiten, in der Nacht gegen Monsterhorden bestehen.',
      text: 'Als Eislyn hat man nur eine Nacht, um ein Dorf von einem Fluch zu befreien, und diese Nacht wiederholt sich immer wieder. Am Tag bereitet man sich mit Quests und Crafting vor, in der Nacht verteidigt man sich gegen Gegnerhorden. First-Person-Survival-Action-Adventure mit Pixel-Art-Texturen, entwickelt in Unity als Abschlussprojekt im Bachelor.',
      rolle: ['Game Design', 'Level Design', 'Narrative Design', '3D-Art'],
      itch: 'https://lexusinator.itch.io/nightshifter',
      download: { url: 'https://lexusinator.itch.io/nightshifter', info: 'Windows und macOS, 208 MB' },
      links: [{ text: 'Projektseite', url: 'https://well-done-games.com/projects/nightshifter' }]
    },
    {
      id: 'uproot', titel: 'UpRoot', art: 'Game Jams', bilder: ['bilder/uproot-1.webp', 'bilder/uproot-2.webp', 'bilder/uproot-3.webp', 'bilder/uproot-4.webp'], team: 'Well Done Games', zeit: 'Global Game Jam 2023',
      tags: ['Platformer', 'Pixel-Art'],
      kurz: 'Platformer, in dem jeder Sturz Fortschritt kostet.',
      text: 'Mit einer ungewöhnlichen Sprungmechanik klettert man als Pflanze durch einen Baum-Dungeon nach oben. Wer herunterfällt, verliert seinen Fortschritt. Inspiriert von Jump King und Super Mario Odyssey, entstanden beim Global Game Jam an der Uni Bayreuth.',
      rolle: ['Art', 'UI'],
      itch: 'https://welldonegames.itch.io/uproot', extern: 'https://welldonegames.itch.io/uproot'
    },
    {
      id: 'little-adventures', titel: 'Little Adventures in Space', art: 'Game Jams', bilder: ['bilder/space-2.webp', 'bilder/space-1.webp', 'bilder/space-3.webp', 'bilder/space-4.webp'], team: 'Well Done Games', zeit: 'Global Game Jam 2018',
      tags: ['Walking-Simulator', 'Narration', 'Unity'],
      kurz: 'Ein Mädchen sucht den Weg aus einem Raumschiff. 1. Platz Narration.',
      text: 'Ein kleines Mädchen wurde von Aliens entführt und sucht einen Ausweg aus dem Raumschiff. Das Spiel war als Platformer geplant und wurde im Lauf des Jams zu einem erzählerischen Walking-Simulator mit Voice Acting. Dafür gab es den 1. Platz für Narration und den 3. Platz für 3D-Art.',
      rolle: ['Game Design', 'Narrative Design', 'Level Design', 'Voice Acting'],
      itch: 'https://lexusinator.itch.io/little-adventures-in-space',
      download: { url: 'https://lexusinator.itch.io/little-adventures-in-space', info: 'Windows, 149 MB' }
    },
    {
      id: 'nartok', titel: 'Nartok', art: 'Studio und Studium', bilder: ['bilder/nartok-1.webp', 'bilder/nartok-2.webp', 'bilder/nartok-3.webp', 'bilder/nartok-4.webp', 'bilder/nartok-5.webp'], team: 'Well Done Games', zeit: 'Wintersemester 2017',
      tags: ['Action-Adventure', '3D', 'Unity'],
      kurz: 'Düsteres Action-Adventure mit Schwert und Bossen.',
      text: 'Ein Amulett führt in eine groteske Welt voller entstellter Kreaturen, in der man seine Schwester sucht. Mit einem Schwert stellt man sich albtraumhaften Gegnern und riesigen Bossen. Entstanden als Scrum-Projekt im Bachelor.',
      rolle: ['Lead Game Design', 'Lead Level Design', '2D- und 3D-Art', 'VFX'],
      download: { url: 'https://lexusinator.net/downloads/nartok_build.zip', info: 'Windows, zip' }
    },
    {
      id: 'beyond-the-flood', titel: 'Beyond the Flood', art: 'Studio und Studium', motiv: 'flut', team: 'Well Done Games', zeit: '2021 bis 2022',
      tags: ['Survival-Adventure', '3D'],
      kurz: 'Survival-Adventure in einem überfluteten Dorf.',
      text: 'Mit einem selbst gebauten Boot fährt man durch ein überflutetes Dorf und hilft den Menschen dort. Das Konzept für das 3D-Spiel in der Draufsicht wurde vom FFF Bayern gefördert.',
      rolle: ['Game Design', 'System Design', 'Programmier-Support'],
      links: [{ text: 'Projektseite', url: 'https://well-done-games.com/projects/beyond_the_flood' }]
    },
    {
      id: 'gunsmith', titel: 'Gunsmith', art: 'Studio und Studium', bilder: ['bilder/gunsmith-2.webp', 'bilder/gunsmith-1.webp', 'bilder/gunsmith-3.webp', 'bilder/gunsmith-4.webp'], team: 'Well Done Games', zeit: 'Sommersemester 2021',
      tags: ['Twin-Stick-Shooter', 'Pixel-Art', 'Unity'],
      kurz: 'Twin-Stick-Shooter, in dem Gegner die Bauteile sind.',
      text: 'Jeder besiegte Gegner liefert ein Bauteil. Wer sie in der richtigen Reihenfolge erledigt, baut daraus neue Waffen. Munition ist knapp, also muss man schnell handeln und trotzdem gut überlegen. Der Prototyp entstand in Unity in einem Seminar im Master.',
      rolle: ['Lead Game Design', 'System Design', 'Programmier-Support', '2D-Art'],
      links: [{ text: 'Projektseite', url: 'https://well-done-games.com/projects/gunsmith' }], offen: ['Download des Prototyps']
    },
    {
      id: 'happy-whistle', titel: 'Happy Whistle', art: 'Game Jams', motiv: 'pfeife', zeit: 'Global Game Jam 2019',
      tags: ['Twin-Stick-Shooter', 'Pixel-Art'],
      kurz: 'Twin-Stick-Shooter in Pixel-Art.',
      text: 'Ein 2D-Shooter in Pixel-Art, entstanden beim Global Game Jam 2019.',
      rolle: ['Game Design', '2D-Art'], offen: ['Download oder Link']
    },
    {
      id: 'hospital-escape', titel: 'Hospital Escape', art: 'Game Jams', motiv: 'klinik', zeit: 'Global Game Jam 2017',
      tags: ['Endless Runner', 'Koop'],
      kurz: 'Kooperativer Endless Runner.',
      text: 'Ein Endlosläufer, den man gemeinsam spielt, entstanden beim Global Game Jam 2017.',
      rolle: ['Game Design', '3D-Art'], offen: ['Download oder Link']
    },
    {
      id: 'videos-podcast', titel: 'Videos und Podcast', art: 'Eigene Projekte', motiv: 'mikro', zeit: 'Laufend',
      tags: ['YouTube', 'Podcast'],
      kurz: 'YouTube-Kanäle und „Über Games und die Welt“.',
      text: 'Neben der Spieleentwicklung mache ich Videos auf eigenen YouTube-Kanälen und den Podcast „Über Games und die Welt“. Von 2018 bis 2022 war ich außerdem Redakteur bei Level UB, dem studentischen Gaming-Kanal der Uni Bayreuth.',
      rolle: ['Redaktion', 'Moderation', 'Schnitt'],
      links: [{ text: 'Podcast auf Spotify', url: 'https://open.spotify.com/show/0JjqLOuhL0pgMzqDh4e6ct' }, { text: 'YouTube: DerELMO', url: 'https://www.youtube.com/@DerELMO' }, { text: 'YouTube: Marshmallowfunk', url: 'https://www.youtube.com/@Marshmallowfunk' }, { text: 'Level UB', url: 'https://www.youtube.com/user/LevelUB/' }]
    }
  ],

  lebenslauf: [
    { bereich: 'Berufserfahrung', zeit: 'Seit 04/2025', titel: 'Büroassistenz im Backoffice', ort: 'Datar Cancer Genetics Europe, Bayreuth', text: 'Teilzeit' },
    { bereich: 'Berufserfahrung', zeit: '01/2025', titel: 'Aushilfe Marketing', ort: 'Pixel Maniacs, Nürnberg', text: 'Minijob' },
    { bereich: 'Berufserfahrung', zeit: '08/2024 bis 12/2024', titel: 'Scanoperator', ort: 'OPS GmbH, München', text: 'Teilzeit, Einsatzort Pegnitz' },
    { bereich: 'Berufserfahrung', zeit: '04/2023 bis 11/2024', titel: 'Game Designer (Godot)', ort: 'Well Done Games, Nürnberg', url: 'https://well-done-games.com/', text: 'Spielsysteme, Ressourcensystem, Technologie-Baum und UI-Prototypen für IndusTree. Bis 02/2024 in Vollzeit, danach in Teilzeit zur Beratung und Unterstützung.' },
    { bereich: 'Berufserfahrung', zeit: '09/2021 bis 03/2023', titel: 'Game Designer im Studierendenteam', ort: 'Well Done Games, Universität Bayreuth', text: 'Gemeinsamer Projektstart im Team während des Studiums.' },
    { bereich: 'Berufserfahrung', zeit: '03/2020 bis 05/2020', titel: 'Praktikum als Spieleredakteur', ort: 'Computec Media, Fürth', text: '' },
    { bereich: 'Berufserfahrung', zeit: '10/2018 bis 05/2022', titel: 'Spieleredakteur bei Level UB', ort: 'Universität Bayreuth', text: 'Studentischer Gaming-Kanal auf YouTube' },
    { bereich: 'Ausbildung', zeit: '2020 bis 2025', titel: 'M.A. Computerspielwissenschaften', ort: 'Universität Bayreuth', text: '' },
    { bereich: 'Ausbildung', zeit: '2016 bis 2020', titel: 'B.A. Medienwissenschaft und Medienpraxis', ort: 'Universität Bayreuth', text: 'Zeugnis ausgestellt im Januar 2022' },
    { bereich: 'Ausbildung', zeit: '2007 bis 2016', titel: 'Abitur', ort: 'Albert-Schweitzer-Gymnasium Ruhla', text: '' }
  ],
  // Zeugnisse als Bilder. Privatanschrift, Geburtsdaten, Unterschriften und Bankdaten sind geschwärzt.
  zeugnisse: [
    { titel: 'Master', von: 'Universität Bayreuth, 2025', seiten: ['zeugnisse/master.webp'] },
    { titel: 'Bachelor', von: 'Universität Bayreuth, 2022', seiten: ['zeugnisse/bachelor.webp'] },
    { titel: 'Arbeitszeugnis', von: 'Well Done Games, 2024', seiten: ['zeugnisse/well-done-games.webp'] },
    { titel: 'Arbeitszeugnis', von: 'OPS, 2025', seiten: ['zeugnisse/ops.webp'] },
    { titel: 'Praktikumszeugnis', von: 'Computec Media, 2020', seiten: ['zeugnisse/computec.webp'] },
    { titel: 'Abitur', von: 'Gymnasium Ruhla, 2016', seiten: ['zeugnisse/abitur-1.webp', 'zeugnisse/abitur-2.webp', 'zeugnisse/abitur-3.webp'] }
  ],
  kenntnisse: [
    { titel: 'Spieleentwicklung', werte: ['Godot', 'Unity', 'Grundlagen in C#', 'Machinations'] },
    { titel: 'Bild, Ton und Video', werte: ['Adobe Creative Cloud', 'DaVinci Resolve', 'Affinity Publisher', 'Gimp', 'Audacity'] },
    { titel: 'Zusammenarbeit', werte: ['Scrum', 'Jira', 'Hack’n’Plan', 'Miro', 'Trello', 'Asana', 'Obsidian'] },
    { titel: 'Sprachen', werte: ['Deutsch', 'Englisch', 'Latein (Großes Latinum)'] }
  ]
};
