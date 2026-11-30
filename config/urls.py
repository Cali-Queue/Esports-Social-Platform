"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/discover/", include("accounts.urls")), #adds all of the paths for paths needed for discover and takes the url patterns from accounts/urls.py
    path('api/auth/', include('accounts.auth_urls')),  # signup/login/logout JSON API
    path('api/profile/', include('accounts.profile_urls')),  # logged-in user's profile (first-time setup)
    path('api/search/', include('accounts.search_urls')),  # navbar search for students and teams
    path('api/', include('accounts.directory_urls')),  # /api/players/<handle>/ and /api/teams/<id>/ profiles
]

# serves uploaded profile pictures while developing (only works when DEBUG is on)
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
