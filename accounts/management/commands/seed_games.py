from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import Game, Role

#creates all of the dummy data for the roles for each game
GAME_ROLES = {
    'Valorant': [
        'Duelist',
        'Initiator',
        'Controller',
        'Sentinel',
    ],
    'Overwatch': [
        'Tank',
        'Damage',
        'Support',
    ],
    'League of Legends': [
        'Top',
        'Jungle',
        'Mid',
        'Bottom',
        'Support',
    ],
}


class Command(BaseCommand):
    help = 'Create supported games and their allowed roles.'

    @transaction.atomic
    def handle(self, *args, **options):
        games_created = 0 #variables for end print
        roles_created = 0

        for game_name, role_names in GAME_ROLES.items(): #for all of the items create the roles and the game name game_name = game name, role_name = [roles1, role2, ...]
            game, created = Game.objects.get_or_create(name=game_name) #creates the game in the game table
            games_created += int(created)

            for role_name in role_names: #for every single role in the gamee
                _, created = Role.objects.get_or_create(game=game, name=role_name,) #create a role in the role table with the game and the role
                roles_created += int(created)

        self.stdout.write( #write to the terminal
            self.style.SUCCESS(
                f'Created {games_created} games and {roles_created} roles.'
            )
        )