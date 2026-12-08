import os
import secrets

from django import forms
from django.conf import settings

from .choices import (
    CONSUMABLE_UNITS, CONSUMABLES, HEARD_FROM, INCOTERMS, PRODUCT_UNITS, PRODUCTS,
    RAW_MATERIAL_UNITS, RAW_MATERIALS, as_choices,
)
from .feedback_schema import COMMENT_FIELDS, SCORE_FIELDS, SECTIONS
from .models import CustomerFeedback, Enquiry, FormType, JobApplication, VendorOffer, VendorRegistration

SELECT = [("", "--------- Select ---------")]


class CaptchaMixin(forms.Form):
    """Simple arithmetic check (replaces the PHP 'securimage' image captcha).
    The answer lives in the session, so nothing secret is sent to the browser."""

    captcha = forms.CharField(label="Security check", max_length=4)
    website_url = forms.CharField(required=False, widget=forms.HiddenInput)  # honeypot

    SESSION_KEY = "form_captcha"

    def __init__(self, *args, request=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.request = request
        if not self.is_bound:
            self.new_challenge()
        self.fields["captcha"].help_text = self.question()
        self.fields["captcha"].widget.attrs.update({"class": "input_text", "autocomplete": "off"})

    def new_challenge(self):
        if self.request is None:
            return
        a, b = secrets.randbelow(9) + 1, secrets.randbelow(9) + 1
        self.request.session[self.SESSION_KEY] = {"q": f"What is {a} + {b}?", "a": str(a + b)}

    def question(self):
        if self.request is None:
            return ""
        data = self.request.session.get(self.SESSION_KEY) or {}
        return data.get("q", "")

    def clean_website_url(self):
        if self.cleaned_data.get("website_url"):
            raise forms.ValidationError("Invalid submission.")
        return ""

    def clean_captcha(self):
        answer = (self.cleaned_data.get("captcha") or "").strip()
        expected = ((self.request.session.get(self.SESSION_KEY) or {}).get("a")) if self.request else None
        if not expected or answer != expected:
            raise forms.ValidationError("The security answer is incorrect.")
        return answer


class LegacyLayoutMixin:
    """Splits fields into the two-column layout used by the old site's forms."""

    right_fields: tuple = ()

    def _style(self):
        for field in self.fields.values():
            widget = field.widget
            if isinstance(widget, forms.Textarea):
                widget.attrs.setdefault("class", "input_textarea")
                widget.attrs.setdefault("rows", 4)
            elif isinstance(widget, (forms.TextInput, forms.EmailInput, forms.NumberInput)):
                widget.attrs.setdefault("class", "input_text")

    def left_column(self):
        return [self[n] for n in self.fields if n not in self.right_fields and n not in ("captcha", "website_url")]

    def right_column(self):
        return [self[n] for n in self.fields if n in self.right_fields]


class BaseSiteForm(LegacyLayoutMixin, CaptchaMixin, forms.ModelForm):
    form_type: str = ""
    title: str = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._style()


# --------------------------------------------------------------- job application
class JobApplicationForm(BaseSiteForm):
    form_type = FormType.JOB_APPLICATION
    title = "Apply Online"
    right_fields = ("cover_letter", "resume")
    ALLOWED_EXT = {".pdf", ".doc", ".docx", ".rtf", ".txt"}

    experience_years = forms.TypedChoiceField(
        label="Experience (years)", coerce=int, choices=[("", "Select Year")] + [(i, i) for i in range(0, 41)]
    )
    experience_months = forms.TypedChoiceField(
        label="Experience (months)", coerce=int, choices=[("", "Select Month")] + [(i, i) for i in range(0, 12)]
    )

    class Meta:
        model = JobApplication
        fields = [
            "position", "full_name", "date_of_birth", "address", "current_location", "phone", "mobile",
            "qualification", "email", "experience_years", "experience_months", "cover_letter", "resume",
        ]
        labels = {"current_location": "Current location", "qualification": "Highest qualification",
                  "resume": "Upload resume", "mobile": "Mobile number", "phone": "Phone number"}
        widgets = {"date_of_birth": forms.DateInput(attrs={"type": "date"})}

    def clean_resume(self):
        f = self.cleaned_data.get("resume")
        if f:
            ext = os.path.splitext(f.name)[1].lower()
            if ext not in self.ALLOWED_EXT:
                raise forms.ValidationError("Please upload a PDF, Word, RTF or text file.")
            if f.size > settings.RESUME_MAX_BYTES:
                raise forms.ValidationError(
                    f"The file is too large (max {settings.RESUME_MAX_BYTES // (1024 * 1024)} MB).")
        return f


# ---------------------------------------------------------------------- enquiries
class EnquiryForm(BaseSiteForm):
    form_type = FormType.ENQUIRY
    title = "Enquiry Form"
    right_fields = ("message",)
    heard_from = forms.ChoiceField(label="How did you get to know about us",
                                   choices=[("", "-------- Select One --------")] + as_choices(HEARD_FROM))

    class Meta:
        model = Enquiry
        fields = ["name", "email", "contact_no", "heard_from", "message"]
        labels = {"name": "Full name", "contact_no": "Contact number", "message": "Query"}


class EnquiryFeedbackForm(BaseSiteForm):
    form_type = FormType.ENQUIRY_FEEDBACK
    title = "Enquiry / Feedback Form"
    right_fields = ("contact_person", "message")

    class Meta:
        model = Enquiry
        fields = ["name", "address", "email", "contact_no", "contact_person", "message"]
        labels = {"name": "Company name", "contact_no": "Mobile", "message": "Query"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for name in ("address", "contact_person"):
            self.fields[name].required = True


class ProductEnquiryForm(BaseSiteForm):
    form_type = FormType.PRODUCT_ENQUIRY
    title = "Customer Enquiry Form for Products"
    right_fields = ("product", "unit", "specs", "requirement", "message")
    product = forms.ChoiceField(choices=as_choices(PRODUCTS))
    unit = forms.ChoiceField(label="Unit of measure", choices=SELECT + as_choices(PRODUCT_UNITS))

    class Meta:
        model = Enquiry
        fields = ["name", "address", "email", "contact_no", "contact_person",
                  "product", "unit", "specs", "requirement", "message"]
        labels = {"name": "Company name", "contact_no": "Mobile", "specs": "Physical / chemical specs desired",
                  "message": "Remarks"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for name in ("address", "contact_person", "specs", "requirement"):
            self.fields[name].required = True


# ------------------------------------------------------------------------ vendors
class VendorRegistrationForm(BaseSiteForm):
    form_type = FormType.VENDOR_REGISTRATION
    title = "Vendor Registration Form"
    right_fields = ("pla_no", "lst_no", "cst_no", "pan_no", "tin_no", "contact_person", "contact_person_2",
                    "phone", "mobile", "fax", "email", "alt_email", "website")

    class Meta:
        model = VendorRegistration
        exclude = ["created_at", "ip_address", "handled"]


class _VendorOfferForm(BaseSiteForm):
    right_fields = ("item", "unit", "specs_offered", "supply_capacity", "price", "incoterm", "remarks")
    incoterm = forms.ChoiceField(label="Incoterms", choices=as_choices(INCOTERMS))

    class Meta:
        model = VendorOffer
        fields = ["company_name", "address", "email", "contact_no", "contact_person", "item", "unit",
                  "specs_offered", "supply_capacity", "price", "incoterm", "remarks"]
        labels = {"contact_no": "Mobile", "supply_capacity": "Supply capacity / month",
                  "price": "Price (per unit)"}


class RawMaterialOfferForm(_VendorOfferForm):
    form_type = FormType.VENDOR_RAW_MATERIAL
    title = "Vendor Offer Form for Raw Materials"
    item = forms.ChoiceField(label="Raw material", choices=SELECT + as_choices(RAW_MATERIALS))
    unit = forms.ChoiceField(label="Unit of measure", choices=as_choices(RAW_MATERIAL_UNITS))

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["specs_offered"].required = True


class ConsumableOfferForm(_VendorOfferForm):
    form_type = FormType.VENDOR_CONSUMABLE
    title = "Vendor Offer Form for Consumables"
    item = forms.ChoiceField(label="Consumable", choices=SELECT + as_choices(CONSUMABLES))
    unit = forms.ChoiceField(label="Unit of measure", choices=as_choices(CONSUMABLE_UNITS))

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields.pop("specs_offered")


# -------------------------------------------------------------- customer feedback
class CustomerFeedbackForm(BaseSiteForm):
    form_type = FormType.CUSTOMER_FEEDBACK
    title = "Customer Feedback"

    class Meta:
        model = CustomerFeedback
        fields = ["respondent", "company_name", "address", "email", "phone", "survey_date", "other_suppliers",
                  "weight_quality", "weight_reputation", "weight_execution", "weight_service",
                  "specific_attribute", "strategy_comment"]
        labels = {
            "respondent": "Name of the respondent", "survey_date": "Date",
            "other_suppliers": "Please specify your other regular suppliers (manufacturers/country) "
                               "of Ferro Chrome if any",
            "weight_quality": "A) Product Quality", "weight_reputation": "B) Image / Reputation of Company",
            "weight_execution": "C) Order Execution", "weight_service": "D) Service Attitude",
            "specific_attribute": "I) Any specific attribute / expectation not captured in the above survey",
            "strategy_comment": "J) Any comment to improve on our strategies, to improve our long term "
                                "loyalty with our organization",
        }
        widgets = {"survey_date": forms.DateInput(attrs={"type": "date"})}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for key in ("weight_quality", "weight_reputation", "weight_execution", "weight_service"):
            self.fields[key].required = True
            self.fields[key].widget.attrs.update({"min": 0, "max": 100, "class": "form-field-style weight"})
        for key in SCORE_FIELDS:
            self.fields[key] = forms.IntegerField(
                required=False, min_value=1, max_value=5,
                widget=forms.NumberInput(attrs={"min": 1, "max": 5, "class": "form-field-style"}),
            )
        for key in COMMENT_FIELDS:
            self.fields[key] = forms.CharField(
                required=False, max_length=2000, widget=forms.Textarea(attrs={"rows": 4, "class": "form-border form-field-txtarea"})
            )

    def sections(self):
        """Survey grid for the template: [(heading, comment_field, [(label, [fields])])]."""
        return [
            (heading, self[comment], [(label, [self[k] for k in keys]) for label, keys in rows])
            for heading, comment, rows in SECTIONS
        ]

    def clean(self):
        data = super().clean()
        weights = [data.get(k) for k in ("weight_quality", "weight_reputation", "weight_execution",
                                          "weight_service")]
        if all(w is not None for w in weights) and sum(weights) != 100:
            raise forms.ValidationError("The four weightage percentages must add up to 100.")
        return data

    def save(self, commit=True):
        obj = super().save(commit=False)
        obj.scores = {k: self.cleaned_data.get(k) for k in SCORE_FIELDS if self.cleaned_data.get(k)}
        obj.comments = {k: self.cleaned_data.get(k) for k in COMMENT_FIELDS if self.cleaned_data.get(k)}
        if commit:
            obj.save()
        return obj
