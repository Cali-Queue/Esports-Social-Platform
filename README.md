# Esports-Social-Platform
A networking platform connecting collegiate esports players, teams, and recruiters spanning California.

# Project Overview

# Planned Features

# Team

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
# Project Status

### Final Sprint 3 audit deployment and policy requirements

Logout accepts any authenticated session, including unverified accounts, while
retaining CSRF-protected POST session invalidation and existing redirects.
Browser follow selections are keyed by authenticated user ID; legacy shared
`cq-following` selections are deliberately ignored because ownership is unknown.
These selections remain a browser-only prototype, not server-authorized records.

Discovery API policy is unchanged: anonymous discovery access remains public;
unverified authenticated sessions remain restricted. Any access-policy change
requires explicit team approval.

The temporary college domain allowlist is unchanged. An approved California
college list is still required from the team before replacing it.

Production configuration must supply a unique secret key, disable DEBUG, set
ALLOWED_HOSTS and trusted HTTPS CSRF origins, enable secure session/CSRF cookies,
and configure HTTPS/proxy settings, SMTP secrets and shared cache infrastructure.
Record credentials in deployment secret storage only; no production secrets or
credentials are changed by this audit fix.
