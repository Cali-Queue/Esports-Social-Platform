import shared from "../teams.module.css"; // panel, badge, colors (used by every tab)
import styles from "./games.module.css"; // styles for this tab only
import { getSchool, gamesFor } from "../../../_data/schools";

// Teams & games tab: every game the school plays, with its teams underneath.
export default async function TeamsAndGamesPage({ params }) {
  const { schoolId } = await params;
  const school = getSchool(schoolId);
  const games = gamesFor(school);

  return (
    <main className={shared.section}>
      <div className={shared.sectionHeader}>
        <h2 className={shared.sectionTitle}>Teams &amp; games</h2>
        <p className={shared.sectionLead}>
          {games.length} {games.length === 1 ? "game" : "games"} · {school.teams.length}{" "}
          {school.teams.length === 1 ? "team" : "teams"}
        </p>
      </div>

      <div className={styles.gamesGrid}>
        {games.map((game) => {
          const gameTeams = school.teams.filter((team) => team.game === game.name);

          return (
            <div key={game.name} className={shared.panel}>
              <div className={styles.gameHeader}>
                <div className={styles.gameIcon}>{game.short}</div>
                <div>
                  <h3 className={styles.gameName}>{game.name}</h3>
                  <p className={styles.gameCount}>
                    {gameTeams.length} {gameTeams.length === 1 ? "team" : "teams"}
                  </p>
                </div>
              </div>

              <ul className={styles.gameTeamList}>
                {gameTeams.map((team) => (
                  <li key={team.id} className={styles.gameTeamRow}>
                    <div className={shared.smallAvatar}>{team.initials}</div>
                    <span className={styles.gameTeamName}>{team.name}</span>
                    <span className={`${shared.badge} ${shared[team.statusStyle]}`}>{team.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </main>
  );
}
