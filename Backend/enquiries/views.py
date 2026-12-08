import logging

from django.conf import settings
from django.contrib import messages
from django.core.mail import EmailMessage
from django.shortcuts import redirect, render

from .forms import (
    ConsumableOfferForm, CustomerFeedbackForm, EnquiryFeedbackForm, ProductEnquiryForm,
    RawMaterialOfferForm, VendorRegistrationForm,
)
from .models import FormRecipient

log = logging.getLogger(__name__)


def client_ip(request):
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    return (forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR")) or None


def recipients_for(form_type):
    emails = list(
        FormRecipient.objects.filter(form_type=form_type, active=True).values_list("email", flat=True)
    )
    return emails or list(settings.FORM_NOTIFY_EMAILS)


def notify(form, obj, request):
    to = recipients_for(form.form_type)
    if not to:
        log.warning("No recipients configured for %s; submission %s stored only.", form.form_type, obj.pk)
        return
    lines = [f"New '{form.title}' submission from the website.", ""]
    for name, field in form.fields.items():
        if name in ("captcha", "website_url", "resume"):
            continue
        value = form.cleaned_data.get(name)
        if value not in (None, ""):
            lines.append(f"{field.label or name}: {value}")
    lines += ["", f"View in admin: {request.build_absolute_uri('/' + settings.ADMIN_URL)}"]
    mail = EmailMessage(subject=f"[Website] {form.title}", body="\n".join(lines), to=to,
                        reply_to=[form.cleaned_data["email"]] if form.cleaned_data.get("email") else None)
    resume = form.cleaned_data.get("resume")
    if resume and getattr(obj, "resume", None):
        try:
            obj.resume.open("rb")
            mail.attach(obj.resume.name.rsplit("/", 1)[-1], obj.resume.read())
            obj.resume.close()
        except OSError:
            log.exception("Could not attach resume for %s", obj.pk)
    try:
        mail.send(fail_silently=False)
    except Exception:  # never lose a submission because SMTP is down
        log.exception("Sending notification for %s %s failed", form.form_type, obj.pk)


def handle_form(request, form_class, template, context=None, form_kwargs=None):
    """GET shows the form, POST validates, saves, e-mails and redirects (PRG)."""
    context = dict(context or {})
    form_kwargs = dict(form_kwargs or {})
    if request.method == "POST":
        form_kwargs.pop("initial", None)
        form = form_class(request.POST, request.FILES, request=request, **form_kwargs)
        if form.is_valid():
            obj = form.save(commit=False)
            obj.ip_address = client_ip(request)
            if hasattr(obj, "form_type") and not obj.form_type:
                obj.form_type = form.form_type
            obj.save()
            notify(form, obj, request)
            form.new_challenge()
            messages.success(request, "Thank you. Your details have been submitted successfully.")
            return redirect(request.get_full_path())
        form.new_challenge()   # fresh question after a failed attempt
    else:
        form = form_class(request=request, **form_kwargs)
    context["form"] = form
    return render(request, template, context)


# ---------------------------------------------------------------- public pages
def enquiry(request):
    # The legacy enquiry form is switched off and replaced by the Balasore Connect promo.
    return render(request, "forms/enquiry.html")


def customer_connect(request):
    # Legacy page: key account managers + Connect portal banner (form switched off).
    return render(request, "forms/customer_connect.html")


def enquiry_feedback(request):
    return handle_form(request, EnquiryFeedbackForm, "forms/generic_form.html")


def product_enquiry(request):
    return handle_form(request, ProductEnquiryForm, "forms/generic_form.html")


def vendor_registration(request):
    return handle_form(request, VendorRegistrationForm, "forms/generic_form.html")


def vendor_raw_materials(request):
    return handle_form(request, RawMaterialOfferForm, "forms/generic_form.html")


def vendor_consumables(request):
    return handle_form(request, ConsumableOfferForm, "forms/generic_form.html")


def customer_feedback(request):
    return handle_form(request, CustomerFeedbackForm, "forms/customer_feedback.html")


def career_apply(request):
    from .forms import JobApplicationForm

    return handle_form(request, JobApplicationForm, "forms/generic_form.html",
                       form_kwargs={"initial": {"position": request.GET.get("position", "")}})
