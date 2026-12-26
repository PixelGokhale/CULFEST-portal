// =====================================================================
//  EDIT THIS FILE — both the website and the admin page read it.
//  Keep every ' quote and , comma. If the page goes blank, one is missing.
// =====================================================================
window.FEST = {
  API_URL: 'https://script.google.com/macros/s/AKfycby9LymqdgljXVssQPYOHhYD0ImWPTHnb3Ja34f3Qyk77WKdW2YJhU6BknWj1cyd7r0V/exec',

  /* ---------- Basic details ---------- */
  NAME:         'Culfest 2026',
  SUBTITLE:     'समन्वय',
  TAGLINE:      'Inter University Cultural Festival',
  ORGANISER:    'Organised by the Extra Curricular Committee (ECC)',
  DATES:        '21 – 23 December 2026',
  COLLEGE_NAME: "St. Xavier's College (Autonomous), Ahmedabad",   // double quotes because the name has an apostrophe
  CONTACT:      '987XXXXXXX',
  // Registration now happens through the faculty's Google Form, so the website's own form is switched off.
  REGISTRATION_OPEN: false,
  PARTICIPANT_NOTE: 'Registrations are closed. Registered participants receive their QR entry pass by email.',
  CREDIT:       'Gokhale Rohan',              // footer: "Designed & Developed by ..."
  ABOUT:        'Culfest is more than an annual gathering. It is a platform where art, culture and talent converge. It celebrates the spirit of creativity, collaboration and youthful energy, creating unforgettable experiences for both participants and audience.',

  /* ---------- Logos ---------- */
  LOGO:         'images/fest-logo.png',
  COLLEGE_LOGO: 'images/college-logo.png',

  /* ---------- Background collage (4–8 photos, under 300 KB each) ---------- */
  COLLAGE_PHOTOS: [
    // 'images/photo1.jpg',
    // 'images/photo2.jpg',
    // 'images/photo3.jpg',
    // 'images/photo4.jpg',
  ],

  /* ---------- Timetable ----------
     Put your timetable picture in the images folder (JPG or PNG) and write its name here.
     Leave it '' to show "Timetable will be announced soon". */
  TIMETABLE_IMAGE: 'images/timetable.jpg',

  /* ---------- Find My Photos (separate website) ----------
     Paste the link of your photos website. Leave '' to hide the link and section. */
  PHOTOS_URL: 'https://pixelgokhale.github.io/culfest-photos-2026/',
  /* Web app URL of the photos Google script (photos-api.gs, ends in /exec). Used by the Photos tab. */
  PHOTOS_API_URL: 'https://script.google.com/macros/s/AKfycbziN84x-N3-tTHbR4I8hWw3TRLGb-OiXzny3M40kRs9b28j1ZXxZu8Qmy407ALc04iqmQ/exec',

  /* ---------- Colours ---------- */
  COLORS: {
    background: '#f8f0e1',   // beige page background
    maroon:     '#7a1c1f',   // headings, form panel, buttons
    gold:       '#c9a15a'    // lines and highlights
  },

  /* ---------- Department codes (dropdown in the form) ----------
     Replace these with your real codes. Format: 'CODE - Full name' or just 'CODE'. */
  DEPARTMENTS: [
    'Biochemistry & Biotechnology',
    'Botany & Zoology & Microbiology',
    'B.COM (GEN/BPS)',
    'Chemistry & Industrial Chemistry',
    'BCA & CS & IT',
    'Economics',
    'English',
    'Gujarati & Hindi & Sanskrit',
    'Physics & Electronics',
    'Psychology',
    'Statistics & Mathematics',
    'Theatre & Sociology',
    'AI & BDA',
    'BBA'
  ],

  /* ---------- The 5 venues ---------- */
  /* SAMANVAY 2026 time table. ADMIN page → Scanner times → "Load the time table" puts these slots on the page (you can still change them before saving).
     group: 'A' / 'B' = semi-final of that group, 'AB' = semi-final for all streams, 'F' = final */
  TIMETABLE: [
    { day: 1, name: "Rangoli", group: 'AB', open: '11:45', close: '13:15', venue: "SAH (Siddharth Assembly Hall)" },
    { day: 1, name: "Mehndi", group: 'AB', open: '12:00', close: '14:30', venue: "SAH (Siddharth Assembly Hall)" },
    { day: 1, name: "Indian Classical Dance", group: 'A', open: '11:45', close: '12:35', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Indian Classical Dance", group: 'B', open: '12:40', close: '13:10', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Western Group Song", group: 'A', open: '13:15', close: '13:50', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Western Group Song", group: 'B', open: '14:00', close: '14:50', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Indian Group Song", group: 'B', open: '16:30', close: '17:30', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Indian Group Song", group: 'A', open: '17:35', close: '18:15', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Western Group Dance", group: 'B', open: '18:20', close: '19:30', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Western Group Dance", group: 'A', open: '19:35', close: '20:45', venue: "OAT (Open Air Theatre)" },
    { day: 1, name: "Debate", group: 'B', open: '12:00', close: '13:00', venue: "XICA Auditorium" },
    { day: 1, name: "Debate", group: 'A', open: '13:05', close: '13:50', venue: "XICA Auditorium" },
    { day: 1, name: "Elocution", group: 'B', open: '13:55', close: '14:45', venue: "XICA Auditorium" },
    { day: 1, name: "Elocution", group: 'A', open: '14:50', close: '15:35', venue: "XICA Auditorium" },
    { day: 1, name: "Poster Making", group: 'AB', open: '12:00', close: '13:30', venue: "XICA Library" },
    { day: 1, name: "Collage", group: 'AB', open: '12:00', close: '13:30', venue: "XICA Library" },
    { day: 1, name: "Sketching", group: 'AB', open: '13:30', close: '15:00', venue: "XICA Library" },
    { day: 1, name: "On the Spot Painting", group: 'AB', open: '13:30', close: '15:00', venue: "XICA Library" },
    { day: 1, name: "Mime", group: 'B', open: '12:30', close: '12:55', venue: "H.D. Auditorium" },
    { day: 1, name: "Jugalbandhi (Instrumental)", group: 'B', open: '12:55', close: '13:25', venue: "H.D. Auditorium" },
    { day: 1, name: "Jugalbandhi (Instrumental)", group: 'A', open: '13:30', close: '14:15', venue: "H.D. Auditorium" },
    { day: 2, name: "Indian Solo Song", group: 'B', open: '11:00', close: '11:50', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Indian Solo Song", group: 'A', open: '11:55', close: '12:25', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Western Solo Song", group: 'B', open: '12:30', close: '13:30', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Western Solo Song", group: 'A', open: '13:35', close: '14:25', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Mimicry", group: 'A', open: '14:30', close: '15:00', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Jugalbandhi Dance (East meets West)", group: 'B', open: '16:45', close: '17:25', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Jugalbandhi Dance (East meets West)", group: 'A', open: '17:30', close: '18:10', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Indian Folk Dance", group: 'B', open: '18:15', close: '19:05', venue: "OAT (Open Air Theatre)" },
    { day: 2, name: "Spill Poetry", group: 'B', open: '10:00', close: '10:40', venue: "XICA Auditorium" },
    { day: 2, name: "Spill Poetry", group: 'A', open: '10:45', close: '11:05', venue: "XICA Auditorium" },
    { day: 2, name: "Stand Up Comedy", group: 'A', open: '11:10', close: '11:45', venue: "XICA Auditorium" },
    { day: 2, name: "Stand Up Comedy", group: 'B', open: '11:50', close: '12:15', venue: "XICA Auditorium" },
    { day: 2, name: "Quiz", group: 'AB', open: '12:30', close: '13:30', venue: "XICA Auditorium" },
    { day: 2, name: "Quiz", group: 'F', open: '13:35', close: '15:05', venue: "XICA Auditorium" },
    { day: 2, name: "Cartooning", group: 'AB', open: '10:00', close: '11:30', venue: "XICA Library" },
    { day: 2, name: "Poster Making", group: 'F', open: '11:30', close: '13:00', venue: "XICA Library" },
    { day: 2, name: "Collage", group: 'F', open: '12:30', close: '14:00', venue: "XICA Library" },
    { day: 2, name: "Sketching", group: 'F', open: '13:00', close: '14:30', venue: "XICA Library" },
    { day: 2, name: "Skit", group: 'B', open: '10:00', close: '11:15', venue: "H.D. Auditorium" },
    { day: 2, name: "Skit", group: 'A', open: '11:20', close: '12:20', venue: "H.D. Auditorium" },
    { day: 2, name: "Mono-Act", group: 'A', open: '12:30', close: '13:15', venue: "H.D. Auditorium" },
    { day: 2, name: "Mono-Act", group: 'B', open: '13:20', close: '14:00', venue: "H.D. Auditorium" },
    { day: 3, name: "Rangoli", group: 'F', open: '09:00', close: '10:30', venue: "SAH (Siddharth Assembly Hall)" },
    { day: 3, name: "Mehndi", group: 'F', open: '09:00', close: '11:30', venue: "SAH (Siddharth Assembly Hall)" },
    { day: 3, name: "Indian Classical Dance", group: 'F', open: '10:00', close: '10:55', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Indian Solo Song", group: 'F', open: '11:00', close: '12:00', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Indian Group Song", group: 'F', open: '12:05', close: '13:05', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Western Solo Song", group: 'F', open: '13:10', close: '14:15', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Western Group Song", group: 'F', open: '14:20', close: '15:30', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Jugalbandhi Dance (East meets West)", group: 'F', open: '17:00', close: '17:50', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Western Group Dance", group: 'F', open: '17:55', close: '19:30', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Indian Folk Dance", group: 'F', open: '19:35', close: '20:35', venue: "OAT (Open Air Theatre)" },
    { day: 3, name: "Spill Poetry", group: 'F', open: '10:00', close: '10:30', venue: "XICA Auditorium" },
    { day: 3, name: "Elocution", group: 'F', open: '10:35', close: '11:20', venue: "XICA Auditorium" },
    { day: 3, name: "Debate", group: 'F', open: '11:25', close: '12:35', venue: "XICA Auditorium" },
    { day: 3, name: "Stand Up Comedy", group: 'F', open: '12:40', close: '13:25', venue: "XICA Auditorium" },
    { day: 3, name: "Spell-Bee", group: 'AB', open: '13:30', close: '14:30', venue: "XICA Auditorium" },
    { day: 3, name: "Spell-Bee", group: 'F', open: '14:30', close: '15:30', venue: "XICA Auditorium" },
    { day: 3, name: "Cartooning", group: 'F', open: '10:00', close: '11:30', venue: "XICA Library" },
    { day: 3, name: "On the Spot Painting", group: 'F', open: '11:30', close: '13:00', venue: "XICA Library" },
    { day: 3, name: "Skit", group: 'F', open: '10:00', close: '11:30', venue: "H.D. Auditorium" },
    { day: 3, name: "Mime", group: 'F', open: '11:35', close: '12:10', venue: "H.D. Auditorium" },
    { day: 3, name: "Mimicry", group: 'F', open: '12:15', close: '12:45', venue: "H.D. Auditorium" },
    { day: 3, name: "Mono-Act", group: 'F', open: '12:45', close: '13:30', venue: "H.D. Auditorium" },
    { day: 3, name: "Jugalbandhi (Instrumental)", group: 'F', open: '13:35', close: '14:30', venue: "H.D. Auditorium" },
    { day: 3, name: "Short Film", group: 'F', open: '14:20', close: '15:20', venue: "H.D. Auditorium" }
  ],

  VENUES: [
    { name: 'OAT (Open Air Theatre)' },
    { name: 'H.D. Auditorium' },
    { name: 'SAH (Siddharth Assembly Hall)' },
    { name: 'XICA Library' },
    { name: 'XICA Auditorium' }
  ],

  /* ---------- Categories (in this order) ---------- */
  CATEGORIES: ['Literary', 'Dance', 'Music', 'Dramatics', 'Fine Arts'],

  /* ---------- 27 Events ----------
     category must match one of CATEGORIES exactly.
     Don't rename an event after registrations start. */
  /* ---------- Group divisions: departments compete only within their group ----------
     dept must be written exactly as in the form's Department dropdown. */
  DIVISIONS: [
    { group: 'A', code: 'S101', name: 'BBA',                            dept: 'BBA' },
    { group: 'A', code: 'S102', name: 'B.Com (General and BPS)',        dept: 'B.COM (GEN/BPS)' },
    { group: 'A', code: 'S103', name: 'Performing Arts & Sociology',    dept: 'Theatre & Sociology' },
    { group: 'A', code: 'S104', name: 'Gujarati & Sanskrit & Hindi',    dept: 'Gujarati & Hindi & Sanskrit' },
    { group: 'A', code: 'S105', name: 'Psychology',                     dept: 'Psychology' },
    { group: 'A', code: 'S106', name: 'Economics',                      dept: 'Economics' },
    { group: 'A', code: 'S107', name: 'English',                        dept: 'English' },
    { group: 'B', code: 'S201', name: 'BDA & AI',                       dept: 'AI & BDA' },
    { group: 'B', code: 'S202', name: 'IT & BCA & CS',                  dept: 'BCA & CS & IT' },
    { group: 'B', code: 'S203', name: 'Mathematics & Statistics',       dept: 'Statistics & Mathematics' },
    { group: 'B', code: 'S204', name: 'Chemistry & IC',                 dept: 'Chemistry & Industrial Chemistry' },
    { group: 'B', code: 'S205', name: 'Botany & Zoology & Microbiology', dept: 'Botany & Zoology & Microbiology' },
    { group: 'B', code: 'S206', name: 'Physics & Electronics',          dept: 'Physics & Electronics' },
    { group: 'B', code: 'S207', name: 'Biochem & Biotech',              dept: 'Biochemistry & Biotechnology' }
  ],

  /* ---------- Group events: team size allowed per department ----------
     event must be written exactly as in EVENTS below. min = max for a fixed team size. */
  GROUP_EVENTS: [
    { event: 'Spell-Bee',                           min: 2, max: 2 },
    { event: 'Quiz',                                min: 3, max: 3 },
    { event: 'Indian Folk Dance',                   min: 6, max: 10 },
    { event: 'Western Group Dance',                 min: 4, max: 10 },
    { event: 'Jugalbandhi Dance (East meets West)', min: 2, max: 2 },
    { event: 'Indian Group Song',                   min: 4, max: 8 },
    { event: 'Western Group Song',                  min: 4, max: 8 },
    { event: 'Jugalbandhi (Instrumental)',          min: 2, max: 2 },
    { event: 'Skit',                                min: 4, max: 8 },
    { event: 'Mime',                                min: 4, max: 6 }
  ],

  EVENTS: [
    // LITERARY
    { name: 'Debate',                              category: 'Literary' },
    { name: 'Elocution',                           category: 'Literary' },
    { name: 'Quiz',                                category: 'Literary' },
    { name: 'Spell-Bee',                           category: 'Literary' },
    { name: 'Spill Poetry',                        category: 'Literary' },
    // FINE ARTS
    { name: 'Cartooning',                          category: 'Fine Arts' },
    { name: 'Poster Making',                       category: 'Fine Arts' },
    { name: 'On the Spot Painting',                category: 'Fine Arts' },
    { name: 'Collage',                             category: 'Fine Arts' },
    { name: 'Rangoli',                             category: 'Fine Arts' },
    { name: 'Mehndi',                              category: 'Fine Arts' },
    { name: 'Sketching',                           category: 'Fine Arts' },
    // MUSIC
    { name: 'Western Group Song',                  category: 'Music' },
    { name: 'Western Solo Song',                   category: 'Music' },
    { name: 'Indian Group Song',                   category: 'Music' },
    { name: 'Indian Solo Song',                    category: 'Music' },
    { name: 'Jugalbandhi (Instrumental)',          category: 'Music' },
    // DANCE
    { name: 'Indian Folk Dance',                   category: 'Dance' },
    { name: 'Western Group Dance',                 category: 'Dance' },
    { name: 'Indian Classical Dance',              category: 'Dance' },
    { name: 'Jugalbandhi Dance (East meets West)', category: 'Dance' },
    // DRAMATICS
    { name: 'Mime',                                category: 'Dramatics' },
    { name: 'Stand Up Comedy',                     category: 'Dramatics' },
    { name: 'Mimicry',                             category: 'Dramatics' },
    { name: 'Skit',                                category: 'Dramatics' },
    { name: 'Short Film',                          category: 'Dramatics' },
    { name: 'Mono-Act',                            category: 'Dramatics' }
  ],

  /* ---------- Sponsors (leave [] empty to hide) ---------- */
  SPONSORS: [
    // { name: 'Sponsor Name', logo: 'images/sponsor1.png', link: 'https://example.com' },
  ],

  /* ---------- Social links (leave '' to hide) ---------- */
  SOCIAL: { instagram: '', youtube: '', website: '' }
};
