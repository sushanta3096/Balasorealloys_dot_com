"""
LOCAL DEVELOPMENT ONLY: create a demo section tree (same ids/titles as the live
site) in an EMPTY database, e.g. SQLite. Never needed on the dev/prod PostgreSQL
schema `balasore_cms`, which already holds the real sections - the command
refuses to run when sections exist.

    python manage.py seed_sections
"""
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from cms.models import Category, Language

W, PROD, MEDIA, CAREER, LINK, NEWS, GALLERY = 1, 2, 3, 4, 5, 6, 7

# (id, title, parent_id, page_type, slug, url) - listed in menu order
SECTIONS = [
    (23, "About Us", None, LINK, "About-Us", ""),
    (24, "Profile", 23, W, "Profile", ""),
    (25, "Vision, Mission & Values", 23, W, "Vision-Mission-Values", ""),
    (26, "Board of Directors", 23, W, "Board-of-Directors", ""),
    (85, "Committee of Board of Directors", 23, W, "Committee-of-Board-of-Directors", ""),
    (27, "Management", 23, W, "Management", ""),
    (28, "History & Milestones", 23, W, "History-Milestones", ""),
    (29, "Awards & Recognition", 23, GALLERY, "Awards-Recognition", ""),
    (50, "Business Excellence", 23, W, "Business-Excellence", ""),
    (30, "Facilities", None, LINK, "Facilities", ""),
    (51, "Business Activities", 30, W, "Business-Activities", ""),
    (52, "Technology Adoption", 30, W, "Technology-Adoption", ""),
    (53, "Production Process", 30, W, "Production-Process", ""),
    (63, "Ore Mining Facilities", 30, W, "Ore-Mining-Facilities", ""),
    (64, "Benefication Facilities", 30, W, "Benefication-Facilities", ""),
    (65, "Metal Recovery Facilities", 30, W, "Metal-Recovery-Facilities", ""),
    (67, "Port Facility", 30, W, "Port-Facility", ""),
    (68, "Research & Development", 30, W, "Research-Development", ""),
    (32, "Products", None, W, "Products", ""),
    (33, "Quality Assurance", None, W, "Quality-Assurance", ""),
    (34, "Customers", None, LINK, "Customers", ""),
    (76, "Some of our Customers", 34, W, "Our-Valued-Customers", ""),
    (72, "Customer Connect", 34, LINK, "Customer-Connect", ""),
    (73, "Sales Enquiry", 72, LINK, "Sales-Enquiry", "/customer-connect"),
    (35, "Investors", None, LINK, "Investors", ""),
    (84, "Board Meeting Intimations", 35, W, "Board-Meeting-Intimations", ""),
    (54, "Performance", 35, LINK, "Performance", ""),
    (80, "Balasore Alloys", 54, LINK, "Balasore-Alloys", ""),
    (55, "Financial Reports", 80, W, "Financial-Reports", ""),
    (56, "Annual Reports", 80, W, "Annual-Reports", ""),
    (81, "Financial Statement of Subsidiaries", 54, LINK, "Financial-Statement-of-Subsidiaries", ""),
    (82, "Milton Holdings Limited", 81, W, "Milton-Holdings-Limited", ""),
    (83, "Balasore metals Pte. limited", 81, W, "Balasore-metals-Pte-limited", ""),
    (57, "Stock Exchange", 35, W, "Stock-Exchange", ""),
    (97, "Letter Sent to Stock Exchanges", 57, W, "Letter-Sent-to-Stock-Exchanges", ""),
    (58, "Corporate Governance", 35, W, "Corporate-Governance", ""),
    (59, "Code of Conduct", 35, W, "Code-of-Conduct", ""),
    (60, "Code for Prevention of Insider Trading", 35, W, "Code-for-Prevention-of-Insider-Trading", ""),
    (92, "Corporate Codes & Policies", 35, W, "Corporate-Codes-Policies", ""),
    (86, "Policies", 35, LINK, "Policies", ""),
    (87, "Remuneration Policy", 86, W, "Remuneration-Policy", ""),
    (89, "Familiarisation Policy", 86, W, "Familarisation-Poilicy", ""),
    (93, "Shareholder Pattern", 35, W, "Shareholder-Pattern", ""),
    (61, "Shareholders information", 35, W, "Shareholders-information", ""),
    (94, "Annual General Meeting", 61, W, "Annual-General-Meeting", ""),
    (95, "Postal Ballot", 61, W, "Postal-Ballot", ""),
    (100, "Annual Returns", 61, W, "Annual-Returns", ""),
    (101, "Secretarial Compliance Report", 61, W, "Secretarial-Compliance-Report", ""),
    (102, "Newspaper Publication", 61, W, "Newspaper-Publication", ""),
    (103, "Credit Rating", 61, W, "Credit-Rating", ""),
    (105, "Other Information", 61, W, "Other-Information", ""),
    (106, "Regulation 46 Disclosure", 61, W, "Regulation-46-Disclosure", ""),
    (104, "Smart ODR Portal", 35, W, "Smart-Odr-Portal", ""),
    (62, "Contact Information", 35, W, "Contact-Information", ""),
    (36, "Sustainability", None, LINK, "Sustainability", ""),
    (37, "Health, Safety & Environment", 36, W, "Health-Safety-Environment", ""),
    (70, "Occupational Health", 36, W, "Occupational-Health", ""),
    (38, "CSR", 36, GALLERY, "CSR", ""),
    (78, "Environment Policy", 36, W, "Environment-Policy", ""),
    (109, "Sustainability in Action", 36, W, "Sustainability-in-Action", ""),
    (39, "Media", None, LINK, "Media", ""),
    (40, "Current News", 39, NEWS, "Current-News", ""),
    (41, "Press Releases", 39, NEWS, "Press-Releases", ""),
    (42, "Events", 39, MEDIA, "Events", ""),
    (69, "Events Gallery", 39, GALLERY, "Gallery-Events", ""),
    (43, "Career", None, LINK, "Career", ""),
    (45, "HR Practices", 43, W, "HR-Practices", ""),
    (107, "Learning & Development", 43, W, "Learning-Development", ""),
    (44, "Current Openings", 43, CAREER, "Current-Openings", ""),
    (46, "Contact", None, LINK, "Contact", ""),
    (47, "Address", 46, W, "Address", ""),
    (48, "Location", 46, W, "Location-with-Road-Map", ""),
    (49, "Enquiry Form", 46, LINK, "Enquiry-Form", "/enquiry"),
    (77, "Tender", None, MEDIA, "Tender", ""),
]


class Command(BaseCommand):
    help = "Local dev only: create the demo section tree in an empty database."

    @transaction.atomic
    def handle(self, *args, **opts):
        if Category.objects.exists():
            raise CommandError("Sections already exist - this command only seeds an empty database.")
        if not Language.objects.exists():
            Language.objects.create(id=1, language_name="English", default_language=1, enable=1)
        for index, (pk, title, parent, ptype, slug, url) in enumerate(SECTIONS):
            Category.objects.create(
                id=pk, title=title, parent=parent or 0, pagetype=ptype, url=url or ("#" if ptype == LINK else ""),
                priority=len(SECTIONS) - index, published="yes",
            )
        self.stdout.write(self.style.SUCCESS(f"{len(SECTIONS)} demo sections created."))
