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
  PHOTOS_URL: '',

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
  VENUES: [
    { name: 'OAT (Open Air Theatre)' },
    { name: 'H.D. Hall' },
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

  /* Championship table in the main portal: points for 1st, 2nd and 3rd place in each event */
  CHAMPIONSHIP_POINTS: [5, 3, 1],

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
