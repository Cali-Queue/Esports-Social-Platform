#profile API routes. mounted at /api/profile/ in config/urls.py
from django.urls import path
from . import profile_views as views

urlpatterns = [
    path('me/', views.my_profile, name='my_profile'),
    path('me/avatar/', views.my_avatar, name='my_avatar'),
]
