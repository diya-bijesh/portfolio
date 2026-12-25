/* Everything you edit lives here.
   Each entry is one player on the pitch.
   html : what the see-through panel shows once the camera has swung round
   x, z : where they stand (x: -22 left goal to 22 right goal, z: -14 far side to 14 near side)
   turn : which side the close-up is filmed from, in radians */
const INTRO_NAME = ['AGATHIAN', 'BALASUBRAMANIAM']; /* the two lines the ball writes on the black screen */

const TODO = '<p>Details go here in the next step.</p>';

const SECTIONS = [
  { id: 'work',         title: 'Work experience', number: 10, x: 2.5,   z: -7.4, turn: 0.75,  html: TODO, look: { skin: '#9a5f3c', hair: '#17110d', style: 'crop',  arms: 'hip'   } },
  { id: 'projects',     title: 'Projects',        number: 7,  x: 8.2,   z: 6.6,  turn: -0.7,  html: TODO, look: { skin: '#c98b62', hair: '#2a1a10', style: 'high',  arms: 'hips'  } },
  { id: 'achievements', title: 'Achievements',    number: 9,  x: 15.2,  z: -2.6, turn: -0.95, html: TODO, look: { skin: '#6f4329', hair: '#120d0a', style: 'curls', arms: 'raise' } },
  { id: 'skills',       title: 'Skills',          number: 8,  x: -5.6,  z: 6.4,  turn: 0.6,   html: TODO, look: { skin: '#dba67f', hair: '#4a2c17', style: 'high',  arms: 'hip'   } },
  { id: 'education',    title: 'Education',       number: 4,  x: -11.5, z: -5.6, turn: 0.85,  html: TODO, look: { skin: '#8a5434', hair: '#15100c', style: 'crop',  arms: 'hips', beard: true } },
  { id: 'contact',      title: 'Contact',         number: 1,  x: -18.6, z: 0.6,  turn: 1.05,  html: TODO, look: { skin: '#b97a50', hair: '#1d130c', style: 'curls', arms: 'hip', keeper: true } }
];

/* The other team: scenery only, not clickable. */
const OPPONENTS = [[-3.4, -4.2], [9.6, -8.6], [5.8, .4], [1.6, 9.6], [-12.4, 8.8], [19.8, 0]];
