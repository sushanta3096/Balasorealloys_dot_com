"""Submissions from the public website forms. Every submission is stored here
(the PHP site only e-mailed them) and a notification e-mail is sent."""
from django.db import models


class FormType(models.TextChoices):
    JOB_APPLICATION = "job_application", "Job application"
    ENQUIRY = "enquiry", "General enquiry"
    ENQUIRY_FEEDBACK = "enquiry_feedback", "Enquiry / feedback"
    PRODUCT_ENQUIRY = "product_enquiry", "Customer product enquiry"
    VENDOR_REGISTRATION = "vendor_registration", "Vendor registration"
    VENDOR_RAW_MATERIAL = "vendor_raw_material", "Vendor offer - raw materials"
    VENDOR_CONSUMABLE = "vendor_consumable", "Vendor offer - consumables"
    CUSTOMER_FEEDBACK = "customer_feedback", "Customer feedback survey"


class FormRecipient(models.Model):
    """Who receives the notification e-mail for each website form."""

    form_type = models.CharField(max_length=40, choices=FormType.choices)
    email = models.EmailField()
    active = models.BooleanField(default=True)

    class Meta:
        db_table = "web_form_recipient"
        ordering = ["form_type", "email"]

    def __str__(self):
        return f"{self.get_form_type_display()} -> {self.email}"


class Submission(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    handled = models.BooleanField(default=False, help_text="Tick once this has been dealt with.")

    class Meta:
        abstract = True
        ordering = ["-created_at"]


class JobApplication(Submission):
    position = models.CharField(max_length=200)
    full_name = models.CharField(max_length=150)
    date_of_birth = models.CharField(max_length=30)
    address = models.TextField(blank=True)
    current_location = models.CharField(max_length=150)
    phone = models.CharField(max_length=30, blank=True)
    mobile = models.CharField(max_length=30)
    qualification = models.CharField(max_length=200)
    email = models.EmailField()
    experience_years = models.PositiveSmallIntegerField()
    experience_months = models.PositiveSmallIntegerField()
    cover_letter = models.TextField(blank=True)
    resume = models.FileField(upload_to="apply/%Y/%m/")

    class Meta(Submission.Meta):
        db_table = "web_job_application"

    def __str__(self):
        return f"{self.full_name} - {self.position}"


class Enquiry(Submission):
    """General enquiry, enquiry/feedback and customer product enquiry forms."""

    form_type = models.CharField(max_length=40, choices=FormType.choices, db_index=True)
    name = models.CharField("name / company", max_length=200)
    contact_person = models.CharField(max_length=150, blank=True)
    address = models.TextField(blank=True)
    email = models.EmailField()
    contact_no = models.CharField(max_length=30)
    heard_from = models.CharField("how they heard about us", max_length=60, blank=True)
    product = models.CharField(max_length=100, blank=True)
    unit = models.CharField(max_length=20, blank=True)
    specs = models.CharField("specs desired", max_length=300, blank=True)
    requirement = models.CharField("requirement / month", max_length=200, blank=True)
    message = models.TextField(blank=True)

    class Meta(Submission.Meta):
        db_table = "web_enquiry"
        verbose_name_plural = "enquiries"

    def __str__(self):
        return f"{self.get_form_type_display()}: {self.name}"


class VendorRegistration(Submission):
    company_name = models.CharField(max_length=200)
    products = models.CharField(max_length=300)
    address = models.TextField()
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=20)
    region = models.CharField(max_length=100, blank=True)
    industry = models.CharField(max_length=150, blank=True)
    transport_zone = models.CharField(max_length=100, blank=True)
    vat_reg_no = models.CharField("VAT reg. no.", max_length=60, blank=True)
    legal_status = models.CharField(max_length=100, blank=True)
    ecc_no = models.CharField("ECC no.", max_length=60, blank=True)
    excise_reg_no = models.CharField(max_length=60, blank=True)
    excise_division = models.CharField(max_length=100, blank=True)
    excise_range = models.CharField(max_length=100, blank=True)
    commissionerate = models.CharField(max_length=100, blank=True)
    pla_no = models.CharField("PLA no.", max_length=60, blank=True)
    lst_no = models.CharField("LST no.", max_length=60, blank=True)
    cst_no = models.CharField("CST no.", max_length=60, blank=True)
    pan_no = models.CharField("PAN no.", max_length=20, blank=True)
    tin_no = models.CharField("TIN no.", max_length=30, blank=True)
    contact_person = models.CharField(max_length=150)
    contact_person_2 = models.CharField(max_length=150, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    mobile = models.CharField(max_length=30)
    fax = models.CharField(max_length=30, blank=True)
    email = models.EmailField()
    alt_email = models.EmailField(blank=True)
    website = models.CharField(max_length=200, blank=True)

    class Meta(Submission.Meta):
        db_table = "web_vendor_registration"

    def __str__(self):
        return self.company_name


class VendorOffer(Submission):
    form_type = models.CharField(max_length=40, choices=FormType.choices, db_index=True)
    company_name = models.CharField(max_length=200)
    address = models.TextField()
    email = models.EmailField()
    contact_no = models.CharField(max_length=30)
    contact_person = models.CharField(max_length=150)
    item = models.CharField("material offered", max_length=300)
    unit = models.CharField(max_length=20)
    specs_offered = models.CharField(max_length=300, blank=True)
    supply_capacity = models.CharField(max_length=200)
    price = models.CharField(max_length=100)
    incoterm = models.CharField(max_length=10)
    remarks = models.TextField(blank=True)

    class Meta(Submission.Meta):
        db_table = "web_vendor_offer"

    def __str__(self):
        return f"{self.company_name}: {self.item}"


class CustomerFeedback(Submission):
    respondent = models.CharField(max_length=150)
    company_name = models.CharField(max_length=200)
    address = models.TextField(blank=True)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True)
    survey_date = models.CharField(max_length=30, blank=True)
    other_suppliers = models.TextField(blank=True)
    weight_quality = models.PositiveSmallIntegerField(null=True, blank=True)
    weight_reputation = models.PositiveSmallIntegerField(null=True, blank=True)
    weight_execution = models.PositiveSmallIntegerField(null=True, blank=True)
    weight_service = models.PositiveSmallIntegerField(null=True, blank=True)
    # {"pqbal": 5, "pqoindp": 4, ...} keyed by the legacy field names
    scores = models.JSONField(default=dict, blank=True)
    # {"comimprove1": "...", ...}
    comments = models.JSONField(default=dict, blank=True)
    specific_attribute = models.TextField(blank=True)
    strategy_comment = models.TextField(blank=True)

    class Meta(Submission.Meta):
        db_table = "web_customer_feedback"
        verbose_name_plural = "customer feedback"

    def __str__(self):
        return f"{self.company_name} ({self.respondent})"
