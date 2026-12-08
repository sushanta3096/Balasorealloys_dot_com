import csv

from django.contrib import admin
from django.http import HttpResponse
from django.utils.html import escape, format_html
from django.utils.safestring import mark_safe

from .feedback_schema import PRODUCERS, SECTIONS
from .models import (
    CustomerFeedback, Enquiry, FormRecipient, JobApplication, VendorOffer, VendorRegistration,
)


@admin.action(description="Mark selected as handled")
def mark_handled(modeladmin, request, queryset):
    queryset.update(handled=True)


@admin.action(description="Export selected to CSV")
def export_csv(modeladmin, request, queryset):
    meta = queryset.model._meta
    fields = [f for f in meta.fields]
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = f'attachment; filename="{meta.db_table}.csv"'
    writer = csv.writer(response)
    writer.writerow([f.verbose_name for f in fields])
    for obj in queryset:
        writer.writerow([getattr(obj, f.attname) for f in fields])
    return response


class SubmissionAdmin(admin.ModelAdmin):
    actions = [mark_handled, export_csv]
    list_filter = ["handled", "created_at"]
    date_hierarchy = "created_at"
    readonly_fields = ["created_at", "ip_address"]
    list_per_page = 50


@admin.register(FormRecipient)
class FormRecipientAdmin(admin.ModelAdmin):
    list_display = ["form_type", "email", "active"]
    list_filter = ["form_type", "active"]
    list_editable = ["active"]


@admin.register(JobApplication)
class JobApplicationAdmin(SubmissionAdmin):
    list_display = ["created_at", "full_name", "position", "email", "mobile", "resume_link", "handled"]
    search_fields = ["full_name", "email", "position", "mobile"]

    @admin.display(description="Resume")
    def resume_link(self, obj):
        return format_html('<a href="{}" target="_blank">download</a>', obj.resume.url) if obj.resume else "-"


@admin.register(Enquiry)
class EnquiryAdmin(SubmissionAdmin):
    list_display = ["created_at", "form_type", "name", "email", "contact_no", "handled"]
    list_filter = ["form_type"] + SubmissionAdmin.list_filter
    search_fields = ["name", "email", "contact_person", "message"]


@admin.register(VendorRegistration)
class VendorRegistrationAdmin(SubmissionAdmin):
    list_display = ["created_at", "company_name", "products", "city", "email", "mobile", "handled"]
    search_fields = ["company_name", "products", "email", "pan_no"]


@admin.register(VendorOffer)
class VendorOfferAdmin(SubmissionAdmin):
    list_display = ["created_at", "form_type", "company_name", "item", "price", "incoterm", "handled"]
    list_filter = ["form_type", "incoterm"] + SubmissionAdmin.list_filter
    search_fields = ["company_name", "item", "email"]


@admin.register(CustomerFeedback)
class CustomerFeedbackAdmin(SubmissionAdmin):
    list_display = ["created_at", "company_name", "respondent", "email", "handled"]
    search_fields = ["company_name", "respondent", "email"]
    readonly_fields = SubmissionAdmin.readonly_fields + ["score_table"]
    exclude = ["scores", "comments"]

    @admin.display(description="Scores (5 = excellent)")
    def score_table(self, obj):
        head = "".join(f"<th>{escape(name)}</th>" for _, name in PRODUCERS)
        rows = []
        for heading, comment_key, items in SECTIONS:
            rows.append(f'<tr><th colspan="6" style="text-align:left">{escape(heading)}</th></tr>')
            for label, keys in items:
                cells = "".join(f"<td>{escape(obj.scores.get(k, ''))}</td>" for k in keys)
                rows.append(f"<tr><td>{escape(label)}</td>{cells}</tr>")
            if obj.comments.get(comment_key):
                rows.append(f'<tr><td colspan="6"><em>Comment:</em> {escape(obj.comments[comment_key])}</td></tr>')
        return mark_safe(f"<table><tr><th></th>{head}</tr>{''.join(rows)}</table>")
