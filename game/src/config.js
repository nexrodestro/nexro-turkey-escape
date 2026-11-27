// Gobble Dash tuning: every number that shapes the chase lives here.
export const VIEW = { width: 1280, height: 720, groundY: 600 };
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';
export const ESCAPE_DISTANCE = 1500; // metres to the forest
export const START_LIVES = 3;
export const TURKEY = {
  x: 230, width: 64, height: 62, runSpeed: 300, jumpSpeed: 820,
  gravity: 1500, minX: 90, maxX: 560, accel: 2600,
};
export const FARMER = {
  width: 78, height: 118, baseGap: 210, catchGap: 26, stumbleEvery: 7,
};
export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: ['#ffcf7d', '#ff9e57'], hill: '#c98a3d', ground: '#8a5a2b', dirt: '#6e4520', accent: 'barn' },
  { name: 'THE BARN', from: 400, sky: ['#e8956b', '#b45a3c'], hill: '#7d4a26', ground: '#6b4423', dirt: '#54331a', accent: 'barn' },
  { name: 'THE KITCHEN', from: 900, sky: ['#f7e8c9', '#e8b96f'], hill: '#a5692f', ground: '#7a4a22', dirt: '#5d3717', accent: 'kitchen' },
];
export const SCORE = { corn: 50, pie: 150, feather: 25, metre: 1, nearMiss: 30 };
