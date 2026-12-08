from django.urls import path

from . import views

app_name = "api"

urlpatterns = [
    path("site", views.site, name="site"),
    path("home", views.home, name="home"),
    path("sections/<str:slug>", views.section, name="section"),
    path("media/<int:pk>", views.media_item, name="media"),
    path("search", views.search, name="search"),
    path("dividends", views.dividends, name="dividends"),
    path("csrf", views.csrf, name="csrf"),
    path("forms/<str:key>", views.form_endpoint, name="form"),
]
