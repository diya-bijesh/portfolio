/* Everything you edit lives here.
   Each entry is one player on the pitch.
   html : what the see-through panel shows once the camera has swung round
   x, z : where they stand (x: -22 left goal to 22 right goal, z: -14 far side to 14 near side)
   turn : which side the close-up is filmed from, in radians
   look : the drawing. hair: swept, spiky, curls, bun, buzz, curtain. mouth: smirk, calm, grin.
          pose: crossed, tuck, one, gloves. style and arms shape the small figure on the pitch. */
const INTRO_NAME = ['AGATHIAN', 'BALASUBRAMANIAM']; /* the two lines the ball writes on the black screen */

const TODO = '<p>Details go here in the next step.</p>';

const SECTIONS = [
  { id: 'work',         title: 'Work experience', number: 10, x: 2.5,   z: -7.4, turn: 0.75,  html: TODO, look: { skin: '#b9784e', hair: 'swept', hairColor: '#2a1a14', iris: '#5b341d', mouth: 'smirk', pose: 'crossed', brow: 2, stubble: true, style: 'crop', arms: 'hip' } },
  { id: 'projects',     title: 'Projects',        number: 7,  x: 8.2,   z: 6.6,  turn: -0.7,  html: TODO, look: { skin: '#e0a478', hair: 'spiky', hairColor: '#26262f', iris: '#3a4a5c', mouth: 'smirk', pose: 'tuck', brow: 5, stud: true, band: true, style: 'high', arms: 'hips' } },
  { id: 'achievements', title: 'Achievements',    number: 9,  x: 15.2,  z: -2.6, turn: -0.95, html: TODO, look: { skin: '#7a4a30', hair: 'curls', hairColor: '#1f1613', iris: '#3c2216', mouth: 'grin', pose: 'one', band: true, style: 'curls', arms: 'raise' } },
  { id: 'skills',       title: 'Skills',          number: 8,  x: -5.6,  z: 6.4,  turn: 0.6,   html: TODO, look: { skin: '#d69a6c', hair: 'bun', hairColor: '#7a4a26', iris: '#4d6b3a', mouth: 'calm', pose: 'tuck', brow: 3, stubble: true, style: 'high', arms: 'hip' } },
  { id: 'education',    title: 'Education',       number: 4,  x: -11.5, z: -5.6, turn: 0.85,  html: TODO, look: { skin: '#935c3c', hair: 'buzz', hairColor: '#1c1412', iris: '#3c2216', mouth: 'calm', pose: 'crossed', brow: 7, beard: true, band: true, style: 'crop', arms: 'hips' } },
  { id: 'contact',      title: 'Contact',         number: 1,  x: -18.6, z: 0.6,  turn: 1.05,  html: TODO, look: { skin: '#c98b60', hair: 'curtain', hairColor: '#3a2418', iris: '#4a2d1a', mouth: 'smirk', pose: 'gloves', style: 'crop', arms: 'hip', keeper: true } }
];

/* The other team: scenery only, not clickable. */
const OPPONENTS = [[-3.4, -4.2], [9.6, -8.6], [5.8, .4], [1.6, 9.6], [-12.4, 8.8], [19.8, 0]];

/* Made-up sponsors on the boards round the pitch: [name, background, text]. */
const SPONSORS = [['Golaço Cola', '#c3202c', '#ffffff'], ['Norte Air', '#14296e', '#ffffff'], ['Rapido Boots', '#f2f2ea', '#14181f'], ['Campo Bank', '#0b6b35', '#ffdf2b'], ['Viva TV', '#111827', '#5cc8ff'], ['Estrela FM', '#ffd51c', '#14296e']];
