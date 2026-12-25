/* Everything you edit lives here.
   Each entry is one player on the pitch.
   html : what the see-through panel shows once the camera has swung round, or entries : a list from js/details.js, or page : skills, education or about
   x, z : where they stand (x: -22 left goal to 22 right goal, z: -14 far side to 14 near side)
   turn : which side the close-up is filmed from, in radians
   look : hair is swept, spiky or tied (mirror combs it the other way). ball is 'hand' (held at the hip) or 'feet' (under his boot).
          smile, grin and wide (eyes) go from 0 to 1. skin tints the model, so white is the palest.
   goal : this section is the goal itself. Clicking it passes to the scorer (another section's id), who shoots. */
const INTRO_NAME = ['AGATHIAN', 'BALASUBRAMANIAN']; /* the two lines the ball writes on the black screen */

const TODO = '<p>Coming soon.</p>';

const SECTIONS = [
  { id: 'work',         title: 'Work experience', number: 10, x: 2.5,   z: -7.4, turn: 0.75,  entries: WORK, look: { hair: 'swept', hairColor: '#6b3f26', shine: '#ffc98a', eyes: '#c9772e', skin: '#ffe9d6', ball: 'hand', smile: 0.55 } },
  { id: 'projects',     title: 'Projects',        number: 7,  x: 8.2,   z: 6.6,  turn: -0.7,  entries: PROJECTS, look: { hair: 'spiky', hairColor: '#2b2b3d', shine: '#8fa3e8', eyes: '#3f7dff', skin: '#fff3e8', ball: 'feet', smile: 0.4 } },
  { id: 'achievements', title: 'Achievements',    number: 9,  x: 15.2,  z: -2.6, turn: -0.95, html: TODO, look: { hair: 'spiky', hairColor: '#f0c55c', shine: '#fff6cf', eyes: '#2fae6b', skin: '#f3c9a2', brow: '#a87a2c', ball: 'feet', smile: 0.65 } },
  { id: 'skills',       title: 'Skills',          number: 8,  x: -5.6,  z: 6.4,  turn: 0.6,   page: 'skills', look: { hair: 'tied', hairColor: '#3b2219', shine: '#d99a72', eyes: '#8a4b2a', skin: '#d9a47c', ball: 'hand', smile: 0.5 } },
  { id: 'education',    title: 'Education',       number: 4,  x: -11.5, z: -5.6, turn: 0.85,  page: 'education', look: { hair: 'swept', mirror: true, hairColor: '#c9ced9', shine: '#ffffff', eyes: '#8a5cf0', skin: '#fff0e6', brow: '#7d8496', ball: 'feet', smile: 0.35 } },
  { id: 'contact',      title: 'About me',        goal: true, scorer: 'achievements', x: 22, z: 0, turn: -1.4, page: 'about' }
];

/* His team's goalkeeper: scenery only, not clickable. */
const KEEPER = { number: 1, x: -18.6, z: 0.6, look: { hair: 'spiky', mirror: true, hairColor: '#8c2f27', shine: '#ff9d7a', eyes: '#e0962a', skin: '#e9bb95', ball: 'hand', smile: 0.5 } };

/* The other team: scenery only, not clickable. */
const OPPONENTS = [[-3.4, -4.2], [9.6, -8.6], [5.8, .4], [1.6, 9.6], [-12.4, 8.8], [19.8, 0]];

/* Made-up sponsors on the boards round the pitch: [name, background, text]. */
const SPONSORS = [['Golaço Cola', '#c3202c', '#ffffff'], ['Norte Air', '#14296e', '#ffffff'], ['Rapido Boots', '#f2f2ea', '#14181f'], ['Campo Bank', '#0b6b35', '#ffdf2b'], ['Viva TV', '#111827', '#5cc8ff'], ['Estrela FM', '#ffd51c', '#14296e']];
