// ---------------- TRACKS ----------------
export const tracksData = [
  { id: "T1", points: [0, 80, 600, 80] }, // line 1
  { id: "T2", points: [0, 200, 5000, 200] }, // line 2
  { id: "T8", points: [630, 80, 5000, 80] }, // line 2
  { id: "T3", points: [0, 320, 5000, 320] }, // line 3
  { id: "T4", points: [300, 80, 500, 200] }, // branch track
];

// ---------------- JUNCTIONS ----------------
export const junctions = [
  { id: "J1", x: 300, y: 80, connectedTracks: ["T1", "T2", "T4"] },
  { id: "J2", x: 500, y: 200, connectedTracks: ["T2", "T4"] },
];

// ---------------- TRAINS ----------------
// ⚠️ Now each train has a `route` and optional `paused`
export const trains = [
  {
    id: 1,
    label: "Train 1",
    colour: "aqua",
    x: 0,
    y: 80,
    speed: 70,
    route: ["T1", "T4", "T2"],
    paused: false,
  },
  // {
  //   id: 2,
  //   label: "Train 2",
  //   colour: "white",
  //   x: 0,
  //   y: 200,
  //   speed: 65,
  //   route: ["T2"],
  //   paused: false,
  // },
  {
    id: 3,
    label: "Train 3",
    colour: "yellow",
    x: 0,
    y: 320,
    speed: 75,
    route: ["T3"],
    paused: false,
  },
  {
    id: 4,
    label: "Train 4",
    colour: "lavender",
    x: 500,
    y: 80,
    speed: 0,
    route: ["T1"],
    paused: false,
  },
];

// ---------------- TRAIN ROUTES ----------------
// If you want centralized mapping by ID
export const trainRoutes: { [trainId: number]: string[] } = {
  1: ["T1", "T4", "T2"],
  2: ["T2"],
  3: ["T3"],
};

// ---------------- PLATFORMS ----------------
export const platforms = [
  { id: "APF1", label: "A/PF1", colour: "lightblue", x: 50, y: 110 },
  { id: "APF2", label: "A/PF2", colour: "lightblue", x: 50, y: 240 },
  { id: "BPF1", label: "B/PF1", colour: "lavender", x: 720, y: 110 },
  { id: "BPF2", label: "B/PF2", colour: "lavender", x: 720, y: 240 },
];

// ---------------- SIGNALS ----------------
export const signals = [
  { id: 1, x: 300, y: 80 },
  { id: 2, x: 420, y: 200 },
  { id: 3, x: 150, y: 80 },
  { id: 4, x: 150, y: 200 },
  { id: 5, x: 820, y: 80 },
  { id: 6, x: 820, y: 200 },
];

/*
const pastelColors = {
  pink: "#FADADD",     
  peach: "#FFDAB9",    
  mint: "#B9FBC0",     
  babyBlue: "#A7C7E7", 
  lavender: "#E6E6FA", 
  lemon: "#FFFACD",    
  coral: "#F6D7B0",    
  lilac: "#D8BFD8",    
};
*/
