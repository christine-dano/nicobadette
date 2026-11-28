/* =====================================================================
   NICO & BADETTE — GUEST LIST & RSVP SETTINGS
   This is the only file you need to edit to manage your guests.
   ===================================================================== */

/*
  1) RSVP_ENDPOINT
     Your Google Apps Script "Web app" URL (see the setup steps at the top
     of google-sheet-script.js). RSVPs are sent to your Google Sheet.
*/
const RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzE5xXQHfVszNfgMVgp861MSxWYglSCtvURXU2811s2J9o-5JvSdqUi3CAE6GLRWR5okg/exec';

/*
  2) GUEST_LIST
     Only the names on this list can RSVP. Each line is ONE invitation.

     name   → how the guest will search for it (type it like the invitation)
     role   → 'guest'  : regular guest, no plus one
              'ninong' / 'ninang' : principal sponsor, automatically 2 seats
                                    (sila + 1 kasama; "Mr. & Mrs." = silang dalawa)
     seats  → (optional) how many people this invitation is for. Default 1.
              Use it for families and couples, e.g. "Baloca Family", seats: 6.
              They answer once and choose how many of them are coming.
     title  → (optional) shown as a little badge, e.g. 'Bridesmaid'

     Copied from "WEDDING CHECKLIST FINAL" → LIST OF GUEST1 tab.
*/
const GUEST_LIST = [
  /* ---------- Parents ---------- */
  { name: 'Mrs. Elizabeth Pabalinas', role: 'guest', title: "Groom's Parent" },
  { name: 'Mr. Rolando Pabalinas', role: 'guest', title: "Groom's Parent" },
  { name: 'Mrs. Soledad Coma',        role: 'guest', title: "Groom's Parent" },
  { name: 'Mr. Allan Coma',        role: 'guest', title: "Groom's Parent" },
  { name: 'Espirito Daño Jr.',            role: 'guest', title: "Bride's Parent" },
  { name: 'Eliza Daño',               role: 'guest', title: "Bride's Parent" },

  /* ---------- Principal sponsors (may bring 1 companion) ---------- */
  { name: 'Mr. & Mrs. De Guzman',        role: 'ninang', seats: 2, title: 'Ninong & Ninang' },
  { name: 'Mrs. Glenda Vilanueva',       role: 'ninang' },
  { name: 'Mrs. Marie Paglingayen',      role: 'ninang' },
  { name: 'Mrs. Juvy Iral',              role: 'ninang' },
  { name: 'Mrs. Arlyn Baruga',           role: 'ninang' },
  { name: 'Tita Tessie Pabalinas',       role: 'ninang' },
  { name: 'Mrs. Josephine Relox',        role: 'ninang' },
  { name: 'Mrs. Marlita Lim Coma',       role: 'ninang' },
  { name: 'Mrs. Yamada',                 role: 'ninang' },

  { name: 'Mr. & Mrs. Pelaez',           role: 'ninong', seats: 2, title: 'Ninong & Ninang' },
  { name: '2/O Ruben Escobar',           role: 'ninong' },
  { name: 'Mr. Reggie Ablao',            role: 'ninong' },
  { name: 'Chief Eng. Alfredo Haboc',    role: 'ninong' },
  { name: 'Capt. Allan Cortes',          role: 'ninong' },
  { name: 'Capt. Edwin Miranda',         role: 'ninong' },
  { name: 'Mr. Eligio Tambong',          role: 'ninong' },
  { name: 'Mr. Antonio Siy',             role: 'ninong', seats: 2, title: 'Ninong & Ninang'},
  { name: 'Mr. Yamada',                  role: 'ninong' },
  { name: 'Capt. Tamayo',                role: 'ninong' },
  { name: 'Mr. Achiles Caisip',          role: 'ninong' },
  { name: 'Chief Eng. Ronaldo Lopez',    role: 'ninong' },

  /* ---------- Secondary sponsors & entourage ---------- */
  { name: 'Chona Daño',                  role: 'guest', title: 'Maid of Honor' },
  { name: 'Eildrian Pabalinas',          role: 'guest', title: 'Best Man' },
  { name: 'Christine Daño',              role: 'guest', title: 'Maid of Honor' },
  { name: 'Rowena Cagalingan',           role: 'guest', title: 'Cord Sponsor' ,  seats: 1,},
  { name: 'Aldrin',                      role: 'guest', title: 'Cord Sponsor' ,  seats: 1,},
  { name: 'Jenifer Michaella Mesa',      role: 'guest', title: 'Veil Sponsor' ,  seats: 3,},
  { name: 'Angelito Galicia',            role: 'guest', title: 'Veil Sponsor' ,  seats: 1,},
  { name: 'Kim Santos',                  role: 'guest', title: 'Candle Sponsor' },
  { name: 'Mark Santos',                 role: 'guest', title: 'Candle Sponsor' ,  seats: 1,},
  { name: 'Anna Mae Talagon',            role: 'guest', title: 'Bridesmaid' },
  { name: 'Edwin Pabalinas Jr.',         role: 'guest', title: 'Groomsman' },
  { name: 'An Rhealyn Serafin',          role: 'guest', title: 'Bridesmaid' },
  { name: 'Nicole Jay Coma',             role: 'guest', title: 'Groomsman' },
  { name: 'May Santos',                  role: 'guest', title: 'Bridesmaid' },
  { name: 'Jobert Santales',             role: 'guest', title: 'Groomsman' ,  seats: 1,},
  { name: 'Loriedee Pabalinas',          role: 'guest', title: 'Bridesmaid' },
  { name: 'Edelyn Bucio',                role: 'guest', title: 'Bridesmaid' },
  { name: 'Eilaine Pabalinas',           role: 'guest', title: 'Bridesmaid' },
  { name: 'Hersse Pabalinas',            role: 'guest', title: 'Groomsman' },
  { name: 'Marcuz Miranda',              role: 'guest', title: 'Bible Bearer' },
  { name: 'Scarlett Aeri Daño',          role: 'guest', title: 'Little Bride' },
  { name: 'Josh Kyrie Miranda',          role: 'guest', title: 'Little Groom' },
  { name: 'Zaina Agniezkha Joy Bernardo', role: 'guest', title: 'Flower Girl' },
  { name: 'Bella Akhira Mondrano',       role: 'guest', title: 'Flower Girl' },

  /* ---------- Guests ---------- */
  { name: 'Charmine Miranda',            role: 'guest' },
  { name: 'Arjane',                      role: 'guest' },
  { name: 'Rowena I',                    role: 'guest' },
  { name: 'Aliza',                       role: 'guest' },
  { name: 'Jelly',                       role: 'guest' },
  { name: 'Andrew',                      role: 'guest' },
  { name: 'Tito Edwin',                  role: 'guest' },
  { name: 'Tito JR',                     role: 'guest' },
  { name: 'Eirol',                       role: 'guest' },
  { name: 'Lea',                         role: 'guest' },
  { name: 'John Chris Bernardo',            role: 'guest', seats: 3 },
  { name: 'Ate Amanda',                  role: 'guest' },
  { name: 'Jam Pabalinas',               role: 'guest' },
  { name: 'Chen',                        role: 'guest' },
  { name: 'Ate Mari & Kuya Andrew',      role: 'guest', seats: 2 },
  { name: 'Ate Joanna',                  role: 'guest' },
  { name: 'Dianne',                      role: 'guest' },
  { name: 'Froy',                        role: 'guest' },
  { name: 'Ate Joe Ann & Kuya Alex',     role: 'guest', seats: 2 },
  { name: 'DJ & Gelo',                   role: 'guest', seats: 2 },
  { name: 'Sheyrl',                      role: 'guest' },
  { name: 'Christian Dano',            role: 'guest', seats: 2 },
  { name: 'Kian',                        role: 'guest' },
  { name: 'Baloca Family',               role: 'guest', seats: 6 },
  { name: 'Bucio Family',                role: 'guest', seats: 10 },
  { name: 'Hinampas Family',             role: 'guest', seats: 3 },
  { name: 'Sarino Family',             role: 'guest', seats: 2 },
  { name: 'Ate Sharon & Husband',        role: 'guest', seats: 2 },
  { name: 'Hazel',                       role: 'guest' },
  { name: 'Sir Emman',                   role: 'guest', seats: 2 },
  { name: 'Mia',                         role: 'guest' },
  { name: 'Ate Aubrey & Husband',        role: 'guest', seats: 2 },
  { name: 'Sir Cesar',                   role: 'guest' },
  { name: "Mr & Mrs. Ricky Salvador",           role: 'guest' ,  seats: 1,},
  { name: 'Besa Faith',                  role: 'guest' },
  { name: 'Capt. Superal & Wife',        role: 'guest', seats: 3 },
  { name: 'Jm Pagayon',                  role: 'guest' },
  { name: 'Jerwin',                      role: 'guest' },
  { name: 'Kuya Rene',                   role: 'guest' },
  { name: 'Kuya Ramil Mercado',          role: 'guest' },
  { name: "Charissa",                    role: 'guest' },
  { name: "Ellen",                       role: 'guest' },
  { name: "Joy & Husband",               role: 'guest' },
  { name: "Eugene",                      role: 'guest' },
  { name: "Erika",                       role: 'guest' },
];
