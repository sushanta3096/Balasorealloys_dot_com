"""Customer feedback survey layout, taken from the legacy customer-feedback.php.

Field keys are kept exactly as in the PHP form so old and new data line up.
"""

PRODUCERS = [
    ("bal", "Balasore Alloys Limited"),
    ("indp", "Other Indian Producers"),
    ("chnp", "Chinese Producers"),
    ("sap", "South African Producers"),
    ("other", "Any Other Origin"),
]

# (heading, comment-field, [(label, [5 field keys in PRODUCERS order]), ...])
SECTIONS = [
    ("A) Product Quality", "comimprove1", [
        ("Overall product quality", ["pqbal", "pqoindp", "pqchnp", "pqsap", "pqther"]),
        ("Specified Size", ["ssbal", "ssindp", "sschnp", "sssap", "ssother"]),
        ("Consistency in product quality", ["cpqbal", "cpqindp", "cpqchnp", "cpqsap", "cpqother"]),
        ("Packaging of products", ["ppbal", "ppindp", "ppchnp", "ppsap", "ppother"]),
        ("Availability of the product", ["apbal", "apindp", "apchnp", "apsap", "apotherp"]),
    ]),
    ("B) Image / Reputation of Company", "comimprove2", [
        ("Overall company reputation", ["ocrbal", "ocrindp", "ocrchnp", "ocrsap", "ocrother"]),
        ("Honours business commitments", ["hbcbal", "hbcindp", "hbcchnp", "hbcsap", "hbcother"]),
        ("Professionalism in business dealings", ["pbdbal", "pbdindp", "pbdchnp", "pbdsap", "pbdother"]),
    ]),
    ("C) Order Execution", "comimprove3", [
        ("Invoicing in terms of accuracy", ["invbal", "invindp", "invchnp", "invsap", "invother"]),
        ("Delivery process (on time dispatch)", ["dpbal", "dpindp", "dpchnp", "dpsap", "dpother"]),
        ("Commercial terms", ["ctbal", "ctindp", "ctchnp", "ctsap", "ctother"]),
        ("Compliance of pre shipment documents (Shipping schedule)",
         ["cpsdbal", "cpsdindp", "cpsdchnp", "cpsdsap", "cpsdother"]),
        ("Compliance of post shipment documents",
         ["cposdbal", "cposdindp", "cposdchnp", "cposdsap", "cposdother"]),
    ]),
    ("D) Service Attitude", "comimprove4", [
        ("Frequency of visits by the accounts Manager/Sales representatives",
         ["fvabal", "fvaindp", "fvachnp", "fvasap", "fvaother"]),
        ("Accounts Manager/Sales representatives attempt to build up a relationship",
         ["amsrelbal", "amsrelindp", "amsrelchnp", "amsrelsap", "amsrelother"]),
        ("Adherence & Responsiveness to customers need & requirements",
         ["adresbal", "adresindp", "adreschnp", "adressap", "adresother"]),
        ("Response & Ability to handle complaints",
         ["rahcompbal", "rahcompindp", "rahcompchnp", "rahcompsap", "rahcompother"]),
        ("Accounts Managers/Sales representatives knowledge level of market and product",
         ["amsknowbal", "amsknowindp", "amsknowchnp", "amsknowsap", "amsknowother"]),
        ("Accessibility of company executives",
         ["acompebal", "acompeindp", "acompechnp", "acompesap", "acompeother"]),
        ("Response to enquiries", ["renqbal", "renqindp", "renqchnp", "renqsap", "renqother"]),
        ("Company Brochure & sales material, Presentation",
         ["combsbal", "combsindp", "combschnp", "combssap", "combsother"]),
    ]),
    ("E) Price", "comimprove5", [
        ("Competitive price", ["cpricebal", "cpriceindp", "cpricechnp", "cpricesap", "cpriceother"]),
        ("Flexibility in meeting price request",
         ["fmpricebal", "fmpriceindp", "fmpricechnp", "fmpricesap", "fmpriceother"]),
    ]),
    ("F) Relationship with the Company", "comimprove6", [
        ("Customer oriented policies", ["copbal", "copindp", "copchnp", "copsap", "copother"]),
        ("Cordiality & courteousness of behaviour", ["ccbbal", "ccbindp", "ccbchnp", "ccbsap", "ccbother"]),
        ("Honesty & ethics in commercial dealings",
         ["hecomdbal", "hecomdindp", "hecomdchnp", "hecomdsap", "hecomdother"]),
        ("Appreciative gestures towards loyal customers",
         ["agtlbal", "agtlindp", "agtlchnp", "agtlsap", "agtlother"]),
    ]),
    ("G) Customer Loyalty", "comimprove7", [
        ("Organisation drive towards long term relationship",
         ["odttermbal", "odttermindp", "odttermchnp", "odttermsap", "odttermother"]),
        ("Appreciative gestures towards loyal customers",
         ["apgtlbal", "apgtlindp", "apgtlchnp", "apgtlsap", "apgtlother"]),
    ]),
    ("H) Business System", "comimprove8", [
        ("Internal production process", ["intppbal", "intppindp", "intppchnp", "intppsap", "intppother"]),
        ("Best practice being followed", ["bpfbal", "bpfindp", "bpfchnp", "bpfsap", "bpfother"]),
        ("Continual improvement in product and system",
         ["cimppbal", "cimppindp", "cimppchnp", "cimppsap", "cimppother"]),
        ("Transparency and flexibility", ["tflexbal", "tflexindp", "tflexchnp", "tflexsap", "tflexother"]),
        ("Compliance to legal requirement",
         ["clegreqbal", "clegreqindp", "clegreqchnp", "clegreqsap", "clegreqother"]),
    ]),
]

SCORE_FIELDS = [key for _, _, rows in SECTIONS for _, keys in rows for key in keys]
COMMENT_FIELDS = [comment for _, comment, _ in SECTIONS]
