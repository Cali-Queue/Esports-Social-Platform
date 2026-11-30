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

// Badge color for each team status (matches the Figma school page).
const STATUS_STYLES = {
  Recruiting: "badgeTeal",
  Competing: "badgePurple",
  "Open tryouts": "badgePurple",
};

// "Spartans Gold" → "SG"
function initialsOf(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

// Each item is either a game name (makes a placeholder team for that game)
// or a real team: { name, game, status }.
function makeTeams(teamList) {
  return teamList.map((item, i) => {
    const team = typeof item === "string" ? { game: item } : item;
    const status = team.status ?? (i % 2 === 0 ? "Competing" : "Open tryouts");
    return {
      id: i + 1,
      initials: team.name ? initialsOf(team.name) : `T${i + 1}`,
      name: team.name ?? "Team Name",
      game: team.game,
      status,
      statusStyle: STATUS_STYLES[status],
    };
  });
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

// teamGames: a list of game names, or real teams ({ name, game, status }).
// description, events, info and wiki are optional. Leave them out to use the placeholders.
function makeSchool({
  id,
  name,
  initials,
  location,
  map,
  recruiting,
  teamGames,
  playersPerGame = 2,
  description = "School description goes here.",
  events = placeholderEvents,
  info = placeholderInfo,
  wiki = placeholderWiki,
}) {
  const games = teamGames.map((item) => (typeof item === "string" ? item : item.game));

  return {
    id, // used in the URL: /teams/<id>
    name, // short name, shown on the map
    fullName: `${name} Esports`, // shown in the school banner
    initials,
    location,
    map, // where the dot and name tag sit on the map
    recruiting,
    description, // shown on the map and under the school name in the banner
    teams: makeTeams(teamGames),
    players: makePlayers(id, games, playersPerGame),
    events,
    info,
    wiki,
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
  // ESP-111. Sample content until the backend is connected. Contact and President stay TBD on purpose.
  makeSchool({
    id: "uc-davis",
    name: "UC Davis",
    initials: "UCD",
    location: "Davis",
    map: { x: 109, y: 196, labelX: 116, labelY: 212 },
    recruiting: false,
    teamGames: [
      { name: "Aggies Blue", game: "Valorant", status: "Competing" },
      { name: "Aggies Gold", game: "Valorant", status: "Competing" },
      { name: "Aggies Overwatch", game: "Overwatch 2", status: "Competing" },
    ],
    description: "Aggie gamers competing in Valorant and Overwatch 2, with LAN nights every quarter.",
    events: [
      { id: 1, date: "DEC 03", title: "Valorant scrims vs. Sacramento State", meta: "Online · 7 PM" },
      { id: 2, date: "DEC 12", title: "End-of-quarter LAN", meta: "Memorial Union · 1 PM" },
      { id: 3, date: "JAN 08", title: "Winter quarter general meeting", meta: "Memorial Union · 6 PM" },
    ],
    info: [
      { label: "Open lab", value: "Tue & Thu · 6–10 PM" },
      { label: "Location", value: "Memorial Union" },
      { label: "Contact", value: "TBD" },
      { label: "President", value: "TBD" },
    ],
    wiki: [
      { id: "about", title: "About the club", body: "UC Davis Esports is a student-run club for Aggies who play competitively or just for fun. Everyone is welcome, from new players to people already ranked high." },
      { id: "teams", title: "Teams & games", body: "We have two Valorant teams (Aggies Blue and Aggies Gold) and one Overwatch 2 team. All three compete in collegiate leagues during the school year." },
      { id: "open-lab", title: "Open lab hours", body: "Open play is Tuesday and Thursday evenings at the Memorial Union. Bring your student ID and your own headset." },
      { id: "join", title: "How to join", body: "Our rosters are full for this quarter. Come to the winter quarter general meeting to hear when tryouts open again." },
      { id: "contact", title: "Contact", body: "Contact details for club officers are coming soon." },
    ],
  }),
  // ESP-110. Sample content until the backend is connected. Contact and President stay TBD on purpose.
  makeSchool({
    id: "sjsu",
    name: "San Jose State",
    initials: "SJ",
    location: "San Jose",
    map: { x: 110, y: 258, labelX: 122, labelY: 258 },
    recruiting: true,
    teamGames: [
      { name: "Spartans Blue", game: "League of Legends", status: "Competing" },
      { name: "Spartans Gold", game: "Valorant", status: "Recruiting" },
      { name: "Spartans White", game: "Valorant", status: "Open tryouts" },
    ],
    description: "Bay Area Spartans competing in League of Legends and Valorant, with weekly scrim nights.",
    events: [
      { id: 1, date: "DEC 04", title: "League scrim night", meta: "Student Union · 7 PM" },
      { id: 2, date: "DEC 09", title: "Valorant open tryout", meta: "Online · 6:30 PM" },
      { id: 3, date: "JAN 23", title: "Spring kickoff LAN", meta: "Student Union · 2 PM" },
    ],
    info: [
      { label: "Open lab", value: "Mon & Wed · 5–9 PM" },
      { label: "Location", value: "Student Union" },
      { label: "Contact", value: "TBD" },
      { label: "President", value: "TBD" },
    ],
    wiki: [
      { id: "about", title: "About the club", body: "SJSU Esports is a student-run club for Spartans who play competitively or just for fun. Anyone enrolled at San Jose State can join." },
      { id: "teams", title: "Teams & games", body: "Spartans Blue competes in League of Legends. Spartans Gold and Spartans White are our Valorant teams, and both are adding players this semester." },
      { id: "open-lab", title: "Open lab hours", body: "Open play is Monday and Wednesday evenings at the Student Union. Bring your student ID and your own headset." },
      { id: "join", title: "How to join", body: "Spartans Gold is recruiting and Spartans White has open tryouts. Check Upcoming events for the next tryout date." },
      { id: "contact", title: "Contact", body: "Contact details for club officers are coming soon." },
    ],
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
