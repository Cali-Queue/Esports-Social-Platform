// All school data in one place. The map and every school page read from this file.
// Later, replace this with data from the database (school, team, and teammember tables)

export const GAMES = [
  { name: "Valorant", short: "VAL" },
  { name: "League of Legends", short: "LoL" },
  { name: "Rocket League", short: "RL" },
  { name: "Overwatch 2", short: "OW2" },
];

// Placeholder content shared by every school for now 

const placeholderEvents = [
  { id: 1, date: "DATE", title: "Event title", meta: "Location · Time" },
  { id: 2, date: "DATE", title: "Event title", meta: "Location · Time" },
  { id: 3, date: "DATE", title: "Event title", meta: "Location · Time" },
];

const placeholderInfo = [
  { label: "Open lab", value: "TBD" },
  { label: "Location", value: "TBD" },
  { label: "Contact", value: "TBD" },
  { label: "President", value: "TBD" },
];

const placeholderWiki = [
  { id: "about", title: "About the club", body: "Write a short introduction to the club here: when it started, what it's about, and who can join." },
  { id: "teams", title: "Teams & games", body: "List the games the school competes in and how the teams are organized." },
  { id: "open-lab", title: "Open lab hours", body: "Add the lab's days, hours, and location, plus any rules for using the lab." },
  { id: "join", title: "How to join", body: "Explain how students can join the club, sign up for tryouts, or get on the Discord." },
  { id: "contact", title: "Contact", body: "Add the club's email, social links, and officers to contact." },
];

//  Helpers that build placeholder teams and players

// One placeholder team per game in the list.
function makeTeams(teamGames) {
  return teamGames.map((game, i) => ({
    id: i + 1,
    initials: `T${i + 1}`,
    name: "Team Name",
    game,
    status: i % 2 === 0 ? "Competing" : "Open tryouts",
    statusStyle: i % 2 === 0 ? "badgeTeal" : "badgePurple",
  }));
}

// A few placeholder players for each game the school plays.
// handle = the player's link name. Later, roster rows can link to /players/[handle].
function makePlayers(schoolId, teamGames, perGame) {
  const uniqueGames = [...new Set(teamGames)];
  const players = [];
  uniqueGames.forEach((game) => {
    for (let i = 0; i < perGame; i++) {
      const n = players.length + 1;
      players.push({
        id: n,
        initials: `P${n}`,
        name: "Player Name",
        gamertag: "Gamertag",
        game,
        handle: `${schoolId}-player-${n}`,
      });
    }
  });
  return players;
}

function makeSchool({ id, name, initials, location, map, recruiting, teamGames, playersPerGame = 2 }) {
  return {
    id, // used in the URL: /teams/<id>
    name, // short name, shown on the map
    fullName: `${name} Esports`, // shown in the school banner
    initials,
    location,
    map, // where the dot and name tag sit on the map
    recruiting,
    description: "School description goes here.",
    teams: makeTeams(teamGames),
    players: makePlayers(id, teamGames, playersPerGame),
    events: placeholderEvents,
    info: placeholderInfo,
    wiki: placeholderWiki,
  };
}

// ---------- The schools ----------

export const schools = [
  makeSchool({
    id: "sac-state",
    name: "Sacramento State",
    initials: "SS",
    location: "Sacramento",
    map: { x: 125, y: 193, labelX: 137, labelY: 178 },
    recruiting: true,
    teamGames: ["Valorant", "Rocket League", "League of Legends", "Valorant", "Overwatch 2"],
  }),
  makeSchool({
    id: "chico-state",
    name: "Chico State",
    initials: "CS",
    location: "Chico",
    map: { x: 115, y: 135, labelX: 127, labelY: 135 },
    recruiting: true,
    teamGames: ["Valorant", "League of Legends"],
  }),
  makeSchool({
    id: "uc-davis",
    name: "UC Davis",
    initials: "UCD",
    location: "Davis",
    map: { x: 109, y: 196, labelX: 116, labelY: 212 },
    recruiting: false,
    teamGames: ["Valorant", "Overwatch 2"],
  }),
  makeSchool({
    id: "sjsu",
    name: "San Jose State",
    initials: "SJ",
    location: "San Jose",
    map: { x: 110, y: 258, labelX: 122, labelY: 258 },
    recruiting: true,
    teamGames: ["League of Legends", "Valorant"],
  }),
  makeSchool({
    id: "cal-poly",
    name: "Cal Poly",
    initials: "CP",
    location: "San Luis Obispo",
    map: { x: 156, y: 360, labelX: 168, labelY: 360 },
    recruiting: false,
    teamGames: ["Rocket League"],
  }),
  makeSchool({
    id: "ucla",
    name: "UCLA",
    initials: "UCLA",
    location: "Los Angeles",
    map: { x: 233, y: 424, labelX: 245, labelY: 412 },
    recruiting: true,
    teamGames: ["Valorant", "Overwatch 2", "League of Legends"],
  }),
  makeSchool({
    id: "uc-irvine",
    name: "UC Irvine",
    initials: "UCI",
    location: "Irvine",
    map: { x: 256, y: 444, labelX: 268, labelY: 452 },
    recruiting: false,
    teamGames: ["League of Legends", "Overwatch 2"],
  }),
];

// Lookups used by the pages 

// Find one school by the id in the URL
export function getSchool(id) {
  return schools.find((school) => school.id === id);
}

// The games a school actually has teams in
export function gamesFor(school) {
  return GAMES.filter((game) => school.teams.some((team) => team.game === game.name));
}
