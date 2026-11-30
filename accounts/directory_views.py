#JSON endpoints for opening a search result. mounted under /api/ in config/urls.py
#GET /api/players/<handle>/ -> one student's public profile
#GET /api/teams/<id>/       -> one team and its members

from django.http import JsonResponse
from django.views.decorators.http import require_GET

from .models import Team, TeamMember, UserProfile


def _login_required_json():
    return JsonResponse({'detail': 'Log in to view profiles.'}, status=401)


@require_GET
def player_detail(request, handle):
    if not request.user.is_authenticated:
        return _login_required_json()

    profile = (
        UserProfile.objects.select_related('user__school', 'team')
        .filter(user__is_active=True, handle__iexact=handle)
        .first()
    )
    if profile is None:
        return JsonResponse({'detail': 'Player not found.'}, status=404)

    user = profile.user
    return JsonResponse({'player': {
        'handle': profile.handle,
        'gamertag': profile.gamertag,
        'account_role': user.role,
        'show_real_name': profile.show_real_name,
        'real_name': user.real_name if profile.show_real_name else None,  # respect the privacy setting
        'pronouns': profile.pronouns,
        'bio': profile.bio,
        'grad_year': profile.grad_year,
        'school': user.school.school if user.school else None,
        'team': {'id': profile.team.id, 'name': profile.team.name} if profile.team else None,
        'game': profile.game,
        'role': profile.role,
        'rank': profile.rank,
        'looking_for_team': profile.looking_for_team,
        'interests': profile.interests,
        'avatar': profile.avatar,
        'banner': profile.banner,
    }})


@require_GET
def team_detail(request, team_id):
    if not request.user.is_authenticated:
        return _login_required_json()

    team = Team.objects.select_related('school').filter(pk=team_id).first()
    if team is None:
        return JsonResponse({'detail': 'Team not found.'}, status=404)

    #players can be on a team through a TeamMember row (roster) or through profile.team (set in first-time setup),
    #so combine both. a roster row wins because it has the status and game role.
    members = {}
    memberships = TeamMember.objects.select_related('user__profile').filter(team=team, user__is_active=True)
    for membership in memberships:
        profile = getattr(membership.user, 'profile', None)
        if profile is None:  # no profile means no page to link to
            continue
        members[profile.pk] = {
            'handle': profile.handle,
            'gamertag': profile.gamertag,
            'status': membership.get_status_display(),
            'game_role': membership.game_role or profile.role,
        }
    for profile in team.profiles.filter(user__is_active=True).exclude(pk__in=members.keys()):
        members[profile.pk] = {
            'handle': profile.handle,
            'gamertag': profile.gamertag,
            'status': None,
            'game_role': profile.role,
        }

    return JsonResponse({'team': {
        'id': team.id,
        'name': team.name,
        'school': team.school.school,
        'game': team.game,
        'members': sorted(members.values(), key=lambda m: (m['gamertag'].lower(), m['handle'])),
    }})
