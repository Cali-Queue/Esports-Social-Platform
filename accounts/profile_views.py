# JSON endpoints for the logged-in user's own profile and first-time setup.

import json

from django.http import JsonResponse
from django.db import transaction
from django.views.decorators.http import require_http_methods, require_POST

from .avatar_upload import MAX_AVATAR_BYTES, avatar_error, delete_avatar, save_avatar
from .models import Schools, Team, TeamMember

USER_FIELDS = {'real_name': 'real_name', 'school_id': 'school'}
PROFILE_FIELDS = {'bio': 'bio', 'grad_year': 'grad_year', 'team_id': 'team', 'game': 'game', 'interests': 'interests'}
EDITABLE_FIELDS = USER_FIELDS.keys() | PROFILE_FIELDS.keys()
MIN_GRAD_YEAR = 2000
MAX_GRAD_YEAR = 2100
MAX_INTERESTS = 20


#the profile info sent back to the frontend
def _profile_json(user):
    profile = user.profile
    return {
        'real_name': user.real_name,
        'gamertag': profile.gamertag,
        'handle': profile.handle,
        'bio': profile.bio,
        'school': {'id': user.school.id, 'name': user.school.school} if user.school else None,
        'grad_year': profile.grad_year,
        'team': {'id': profile.team.id, 'name': profile.team.name} if profile.team else None,
        'game': profile.game,
        'interests': profile.interests,
        'avatar': profile.avatar,
    }


#turns "", None, 5 or "5" into an int or None. raises ValueError for anything else
def _optional_int(value):
    if value is None or value == '':
        return None
    if isinstance(value, bool):  # True/False are ints in python, don't accept them
        raise ValueError
    return int(str(value).strip())


def _available_memberships(user):
    return TeamMember.objects.filter(user=user).exclude(status='inactive')


#GET   /api/profile/me/ - returns the logged-in user's profile
#PATCH /api/profile/me/ - body: any of { real_name, bio, school_id, grad_year, team_id, game, interests }
#PUT   /api/profile/me/ - requires all editable fields
#  only the fields sent are changed. 200 with the updated profile, 400 with { errors: { field: message } }
@require_http_methods(['GET', 'PATCH', 'PUT'])
def my_profile(request):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Log in to edit your profile.'}, status=401)

    user = request.user
    if not hasattr(user, 'profile'):
        # every account made through signup has one, so this only hits old test users
        return JsonResponse({'detail': 'This account has no profile.'}, status=404)

    if request.method == 'GET':
        memberships = _available_memberships(user).select_related('team__school').order_by('team__name', 'team_id')
        return JsonResponse({
            'profile': {**_profile_json(user), 'show_real_name': user.profile.show_real_name},
            'available_teams': [
                {'id': membership.team_id, 'name': membership.team.name, 'school': membership.team.school.school}
                for membership in memberships
            ],
        })

    try:
        data = json.loads(request.body or b'{}')
    except (json.JSONDecodeError, UnicodeDecodeError):
        data = None
    if not isinstance(data, dict):
        return JsonResponse({'detail': 'Request body must be a JSON object.'}, status=400)

    unknown = set(data) - EDITABLE_FIELDS
    if unknown:
        return JsonResponse({'detail': f'These fields can\'t be changed here: {", ".join(sorted(unknown))}.'}, status=400)

    replacing = request.method == 'PUT'
    if replacing and (missing := EDITABLE_FIELDS - data.keys()):
        return JsonResponse({'errors': {field: 'Include this field.' for field in sorted(missing)}}, status=400)

    profile = user.profile
    errors = {}

    # real name: can't be blanked out, fits User.real_name
    if 'real_name' in data:
        name = data['real_name'].strip() if isinstance(data['real_name'], str) else ''
        if not name:
            errors['real_name'] = 'Enter your real name.'
        elif len(name) > 200:
            errors['real_name'] = 'Name must be 200 characters or fewer.'
        else:
            user.real_name = name

    # bio: optional, fits UserProfile.bio
    if 'bio' in data:
        bio = data['bio'].strip() if isinstance(data['bio'], str) else ''
        if replacing and not isinstance(data['bio'], str):
            errors['bio'] = 'Bio must be text.'
        elif len(bio) > 500:
            errors['bio'] = 'Bio must be 500 characters or fewer.'
        else:
            profile.bio = bio

    # school: an id from the Schools table, or null to clear it
    if 'school_id' in data:
        try:
            school_id = _optional_int(data['school_id'])
            user.school = Schools.objects.get(id=school_id) if school_id is not None else None
        except (ValueError, OverflowError, Schools.DoesNotExist):
            errors['school_id'] = 'Pick a school from the list.'

    # grad year: optional whole number in a sane range
    if 'grad_year' in data:
        try:
            year = _optional_int(data['grad_year'])
            if year is not None and not MIN_GRAD_YEAR <= year <= MAX_GRAD_YEAR:
                raise ValueError
            profile.grad_year = year
        except ValueError:
            errors['grad_year'] = 'Pick a valid graduation year.'

    # PUT may keep a legacy setup selection, clear it, or select an active roster membership.
    if 'team_id' in data:
        try:
            team_id = _optional_int(data['team_id'])
            if (replacing and team_id is not None and team_id != profile.team_id
                    and not _available_memberships(user).filter(team_id=team_id).exists()):
                errors['team_id'] = 'Choose a team you already belong to.'
            else:
                profile.team = Team.objects.get(id=team_id) if team_id is not None else None
        except (ValueError, OverflowError, Team.DoesNotExist):
            errors['team_id'] = 'Pick a team from the list.'

    # game: optional, fits UserProfile.game
    if 'game' in data:
        game = data['game'].strip() if isinstance(data['game'], str) else ''
        if replacing and not isinstance(data['game'], str):
            errors['game'] = 'Game must be text.'
        elif len(game) > 50:
            errors['game'] = 'Game must be 50 characters or fewer.'
        else:
            profile.game = game

    # interests: a list of short strings. blanks are dropped
    if 'interests' in data:
        raw = data['interests']
        if not isinstance(raw, list) or not all(isinstance(i, str) for i in raw):
            errors['interests'] = 'Interests must be a list of text.'
        else:
            interests = [i.strip() for i in raw if i.strip()]
            if len(interests) > MAX_INTERESTS:
                errors['interests'] = f'Add up to {MAX_INTERESTS} interests.'
            elif any(len(i) > 50 for i in interests):
                errors['interests'] = 'Each interest must be 50 characters or fewer.'
            else:
                profile.interests = interests

    # nothing is saved unless every field sent was valid
    if errors:
        return JsonResponse({'errors': errors}, status=400)

    user_fields = [model_field for field, model_field in USER_FIELDS.items() if field in data]
    profile_fields = [model_field for field, model_field in PROFILE_FIELDS.items() if field in data]
    with transaction.atomic():
        if user_fields:
            user.save(update_fields=user_fields)
        # Keep touching the profile timestamp for setup PATCH requests.
        profile.save(update_fields=[*profile_fields, 'updated_at'])
    return JsonResponse({'profile': _profile_json(user)})


#POST /api/profile/me/avatar/ - multipart form with one file field named "avatar" (jpg or png, up to 2 MB)
#  200 with { avatar: "/media/avatars/..." }, 400 with { errors: { avatar: message } }
#  there's no handle in the url, so a user can only ever change their own picture
@require_POST
def my_avatar(request):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Log in to change your profile picture.'}, status=401)
    if not hasattr(request.user, 'profile'):
        return JsonResponse({'detail': 'This account has no profile.'}, status=404)

    # turn away huge requests before django reads the whole file
    try:
        too_big = int(request.META.get('CONTENT_LENGTH') or 0) > MAX_AVATAR_BYTES + 64 * 1024
    except ValueError:
        too_big = False
    error = 'Image must be 2 MB or smaller.' if too_big else avatar_error(request.FILES.get('avatar'))
    if error:
        return JsonResponse({'errors': {'avatar': error}}, status=400)

    profile = request.user.profile
    old_avatar = profile.avatar
    profile.avatar = save_avatar(request.FILES['avatar'])
    profile.save(update_fields=['avatar', 'updated_at'])
    # replacing a picture removes the old file so they don't pile up
    delete_avatar(old_avatar)
    return JsonResponse({'avatar': profile.avatar})
