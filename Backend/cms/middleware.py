from .models import Language


class LanguageMiddleware:
    """Keeps the legacy ?lanid=<id> switch: remembers the content language in the session."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        lanid = request.GET.get("lanid")
        if lanid and lanid.isdigit():
            request.session["language_id"] = int(lanid)
        request.cms_language = self._resolve(request)
        return self.get_response(request)

    @staticmethod
    def _resolve(request):
        lang_id = request.session.get("language_id")
        if lang_id:
            lang = Language.objects.filter(pk=lang_id, enabled=True).first()
            if lang:
                return lang
        return Language.default()
