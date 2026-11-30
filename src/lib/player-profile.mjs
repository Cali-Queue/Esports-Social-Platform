// Turns a player from GET /api/players/<handle> into the shape ProfileView expects.
// Things the database doesn't store yet (followers, posts, achievements...) get empty defaults,
// the same way userProfile() in auth-client.mjs does for your own profile.
export function profileFromApi(player) {
  const name = player.gamertag || player.handle;
  return {
    handle: player.handle,
    gamertag: name,
    initials: name.slice(0, 2).toUpperCase(),
    role: player.account_role || '',
    realName: player.real_name || '',
    showRealName: Boolean(player.show_real_name),
    school: player.school || '',
    team: player.team?.name || '',
    teamId: player.team?.id ?? null,
    gradYear: player.grad_year ?? null,
    game: player.game || '',
    position: player.role || '',
    rank: player.rank || '',
    peakRank: '',
    pronouns: player.pronouns || '',
    lookingForTeam: Boolean(player.looking_for_team),
    online: false,
    bio: player.bio || '',
    interests: Array.isArray(player.interests) ? player.interests : [],
    avatar: player.avatar || '',
    banner: player.banner || '/images/profile-banner.jpg',
    followers: 0,
    friends: 0,
    endorsement: 0,
    achievements: [],
    posts: [],
  };
}
