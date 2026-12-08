"""File uploads from the page editor (TinyMCE) in the admin."""
import os

from django.conf import settings
from django.core.files.storage import default_storage
from django.http import JsonResponse
from django.utils import timezone
from django.utils.text import get_valid_filename
from django.views.decorators.http import require_POST

IMAGE_EXT = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
DOCUMENT_EXT = {".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".csv", ".txt", ".zip"}
MEDIA_EXT = {".mp4", ".webm", ".mp3"}
# No .svg / .html / .js: they could run scripts on the site.


@require_POST
def editor_upload(request):
    """Store a file under upload/editor/YYYY/MM/ and return {"location": "/upload/..."} (CSRF-protected)."""
    user = request.user
    if not (user.is_active and user.is_staff):
        return JsonResponse({"error": "Please log in to the admin again."}, status=403)
    upload = request.FILES.get("file")
    if upload is None:
        return JsonResponse({"error": "No file received."}, status=400)

    ext = os.path.splitext(upload.name)[1].lower()
    allowed = IMAGE_EXT if request.POST.get("kind") == "image" else IMAGE_EXT | DOCUMENT_EXT | MEDIA_EXT
    if ext not in allowed:
        return JsonResponse({"error": f"{ext or 'This'} files are not allowed. Allowed: "
                                      f"{', '.join(sorted(allowed))}"}, status=400)
    if upload.size > settings.EDITOR_UPLOAD_MAX_BYTES:
        return JsonResponse({"error": f"File is larger than {settings.EDITOR_UPLOAD_MAX_BYTES // 1048576} MB."},
                            status=400)

    folder = timezone.localdate().strftime("editor/%Y/%m")
    name = default_storage.save(f"{folder}/{get_valid_filename(os.path.basename(upload.name))}", upload)
    return JsonResponse({"location": settings.MEDIA_URL + name.replace(os.sep, "/")})
