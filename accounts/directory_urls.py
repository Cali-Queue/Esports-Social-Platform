#profile API routes for opening a search result. mounted at /api/ in config/urls.py
from django.urls import path
from .directory_views import player_detail, team_detail

urlpatterns = [
    path('players/<str:handle>/', player_detail, name='player_detail'),  # GET one student's profile
    path('teams/<int:team_id>/', team_detail, name='team_detail'),  # GET one team and its members
]
