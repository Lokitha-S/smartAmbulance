from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse, JsonResponse

def home(request):
    return HttpResponse("""
    <h1>Smart Ambulance System API</h1>
    <p>Backend is running successfully!</p>
    <h3>Available URLs:</h3>
    <ul>
        <li><a href="/admin/">Admin Panel</a></li>
        <li><a href="/api/authentication/test-connection/">Test API</a></li>
    </ul>
    """)


def api_root(request):
    # Lightweight index so visiting /api/ does not 404 in development
    return JsonResponse(
        {
            "message": "Smart Ambulance System API",
            "endpoints": {
                "authentication": "/api/authentication/",
                "users": "/api/users/",
                "iot": "/api/iot/",
                "admin": "/admin/",
            },
        }
    )

urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),
    path('api/', api_root, name='api-root'),
    path('api/authentication/', include('authentication.urls')),
    path('api/users/', include('users.urls')),
    path('api/iot/', include('iot.urls')),
]