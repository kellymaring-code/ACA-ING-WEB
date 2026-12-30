from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def salud(request):
    """Confirma que la API responde y que hay conexión con la base de datos."""
    with connection.cursor() as cursor:
        cursor.execute('SELECT 1')
    return Response({'estado': 'ok', 'base_datos': 'conectada'})
