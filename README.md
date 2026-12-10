<p align="center">
  <img src="docs/images/logo.svg" alt="CALI//QUEUE logo" width="460">
</p>

# Esports-Social-Platform
A networking platform connecting collegiate esports players, teams, and recruiters spanning California.

# Project Overview

Collegiate esports in California is spread out across Discord servers,
group chats and spreadsheets. If you want to find a team at your school,
scout players at another campus or see which schools have a program at
all, you have to go looking in a lot of places.

CALI//QUEUE brings it all into one network. Students sign up with a
verified California college email and build a player profile with their
games, roles, ranks and graduation year. They can then find players,
teams and schools, follow the people they care about, and connect with
recruiters and team captains. Each school gets a page with its teams and
rosters, and a statewide map shows every program in one place.

# Planned Features

- **Verified accounts:** sign up with a California college email (.edu).
- **Player profiles:** gamertag, games, roles, ranks, bio, avatar and a "looking for team" flag.
- **Discover and search:** find players, teams and schools by game, role and school.
- **School and team pages:** a page for each campus with its teams and rosters.
- **Campus feed:** post clips, match results and scrim requests.
- **Friends and messaging:** friend requests and direct messages.
- **Esports map:** every collegiate esports program in California on one map.
- **Admin tools:** user management and approval of edits to school pages.

## Prototype

Designs from our Figma prototype:

| Landing | Home Feed |
|---|---|
| ![Landing page](docs/images/01-landing.png) | ![Home feed](docs/images/04-home-feed.png) |
| **Discover** | **Player Profile** |
| ![Discover results](docs/images/06-discover-results.png) | ![Player profile](docs/images/07-player-profile.png) |
| **Esports Map** | **School Page** |
| ![Esports map](docs/images/13-map.png) | ![School page](docs/images/14-school-page.png) |

# Team

- Adrian Amador
- Benjamin Chong
- Ethan Duong
- Neil Carlos
- Kaden Tan
- Ryan Masih

# Development

CALI//QUEUE uses Next.js and React for the frontend and Python
with Django for the backend. We use SQLite for local development.
The Next.js API proxy connects the frontend to Django, including
session-based authentication and CSRF protection.

We track our work in Jira and use GitHub for version control.
Feature branches are associated with Jira issues, and changes
are reviewed through pull requests before merging into main.

## Developer Instructions

This section will be expanded in CSC 191 to include:

- Required software and dependency installation.
- Environment configuration and database migrations.
- Instructions for running the frontend and backend locally.
- Development and code review procedures.

## Database Design (ERD)

```mermaid
erDiagram
    Schools ||--o{ User : "attends"
    Schools ||--o{ Team : "has"
    User ||--o| UserProfile : "has"
    User ||--o| EmailVerification : "verifies with"
    User ||--o{ TeamMember : "joins"
    Team ||--o{ TeamMember : "has"
    Team |o--o{ UserProfile : "shown on"
    User ||--o{ FriendRequest : "sends"
    User ||--o{ FriendRequest : "receives"
    Game ||--o{ Role : "has"

    Schools {
        int id PK
        string school
    }
    User {
        int id PK
        string email
        string real_name
        int age
        bool isEmailVerified
        date dateJoined
        bool is_active
        string role
        int school_id FK
    }
    UserProfile {
        int id PK
        int user_id FK
        string handle
        string gamertag
        string pronouns
        text bio
        int grad_year
        int team_id FK
        string game
        string role
        string rank
        bool looking_for_team
        json interests
        string avatar
        string banner
    }
    Team {
        int id PK
        string name
        int school_id FK
        string game
    }
    TeamMember {
        int id PK
        int team_id FK
        int user_id FK
        string status
        string permission
        string game_role
    }
    FriendRequest {
        int id PK
        int sender_id FK
        int recipient_id FK
        string status
        datetime responded_at
    }
    Game {
        int id PK
        string name
    }
    Role {
        int id PK
        int game_id FK
        string name
    }
    EmailVerification {
        int id PK
        int user_id FK
        string token_hash
        string email
        datetime sent_at
    }
    FailedLoginAttempt {
        int id PK
        string email
        string ip_address
        datetime attempted_at
    }
    LoginLockout {
        int id PK
        string email
        datetime locked_until
    }
```

## Testing

This section will be expanded in CSC 191 to include:

- How to run the frontend tests (`npm test`) and the Django tests (`python manage.py test`).
- What the unit and integration tests cover.
- Manual and user acceptance testing with our client.
- Security testing results.

## Deployment

This section will be expanded in CSC 191 to include:

- The hosting platform and production environment setup.
- Production database and media storage configuration.
- Environment variables and secrets management.
- Steps for building and deploying a new release.


# Project Status

CALI//QUEUE is currently in active development. During CSC 190,
we established the application's foundation and began integrating
the frontend with the backend.

## CSC 190 Progress

- Developed the main application interfaces and navigation.
- Established the database and backend infrastructure.
- Implemented account authentication and email verification.
- Implemented password recovery and login lockout protection.
- Developed player profiles, profile editing and search functionality.
- Created initial team, discovery and messaging interfaces.

## CSC 191 Goals

- Complete remaining frontend and backend integration.
- Finish team, messaging and social networking functionality.
- Expand automated testing and security validation.
- Collect client feedback and improve usability.
- Deploy the application and prepare final documentation.
