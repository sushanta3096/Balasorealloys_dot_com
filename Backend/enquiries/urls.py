from django.urls import path
from django.views.generic import RedirectView

from . import views

app_name = "enquiries"


def moved(name):
    return RedirectView.as_view(pattern_name=name, permanent=True, query_string=True)


urlpatterns = [
    path("enquiry", views.enquiry, name="enquiry"),
    path("enquiry-feedback", views.enquiry_feedback, name="enquiry_feedback"),
    path("customer-connect", views.customer_connect, name="customer_connect"),
    path("product-enquiry", views.product_enquiry, name="product_enquiry"),
    path("customer-feedback", views.customer_feedback, name="customer_feedback"),
    path("vendor-registration", views.vendor_registration, name="vendor_registration"),
    path("vendor-offer-raw-materials", views.vendor_raw_materials, name="vendor_raw_materials"),
    path("vendor-offer-consumables", views.vendor_consumables, name="vendor_consumables"),
    path("career-apply", views.career_apply, name="career_apply"),

    # legacy PHP addresses
    path("enquiry.php", moved("enquiries:enquiry")),
    path("enquiry_feedback.php", moved("enquiries:enquiry_feedback")),
    path("customer_enquiry_products.php", moved("enquiries:customer_connect")),
    path("customer-feedback.php", moved("enquiries:customer_feedback")),
    path("vendor_registration_form.php", moved("enquiries:vendor_registration")),
    path("vendor_offer_raw_materials.php", moved("enquiries:vendor_raw_materials")),
    path("vendor_offer_consumables.php", moved("enquiries:vendor_consumables")),
    path("career_apply.php", moved("enquiries:career_apply")),
    path("_career_apply.php", moved("enquiries:career_apply")),
]
