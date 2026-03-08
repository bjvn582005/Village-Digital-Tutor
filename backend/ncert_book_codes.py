# backend/ncert_book_codes.py

# Mapping of (Class, Subject, BookName_Partial) -> BookCode
# The BookCode is the prefix used in the PDF URL, e.g., "jemh1" for Class 1 Math Magic.
# The full URL is usually: https://ncert.nic.in/textbook/pdf/{BookCode}{ChapterNum}.pdf
# ChapterNum is usually 01, 02, etc.

NCERT_BOOK_CODES = {
    # Class 1
    (1, "English", "Marigold"): "jeen1",
    (1, "English", "Raindrops"): "jerd1",
    (1, "Mathematics", "Maths Magic"): "jemh1",
    (1, "Mathematics", "Ganit Ka Jadu"): "jhmh1",
    (1, "Hindi", "Rimjhim"): "jhhn1",
    
    # Class 2
    (2, "English", "Marigold"): "keen1",
    (2, "English", "Raindrops"): "kerd1",
    (2, "Mathematics", "Maths Magic"): "kemh1",
    (2, "Mathematics", "Ganit Ka Jadu"): "khmh1",
    (2, "Hindi", "Rimjhim"): "khhn1",

    # Class 3
    (3, "English", "Marigold"): "leen1",
    (3, "Mathematics", "Maths Magic"): "lemh1",
    (3, "Mathematics", "Ganit Ka Jadu"): "lhmh1",
    (3, "Hindi", "Rimjhim"): "lhhn1",
    (3, "EVS", "Looking Around"): "leap1",
    (3, "EVS", "Aas Pass"): "lhap1",

    # Class 4
    (4, "English", "Marigold"): "meen1",
    (4, "Mathematics", "Maths Magic"): "memh1",
    (4, "Mathematics", "Ganit Ka Jadu"): "mhmh1",
    (4, "Hindi", "Rimjhim"): "mhhn1",
    (4, "EVS", "Looking Around"): "meap1",
    (4, "EVS", "Aas Pass"): "mhap1",

    # Class 5
    (5, "English", "Marigold"): "neen1",
    (5, "Mathematics", "Maths Magic"): "nemh1",
    (5, "Mathematics", "Ganit Ka Jadu"): "nhmh1",
    (5, "Hindi", "Rimjhim"): "nhhn1",
    (5, "EVS", "Looking Around"): "neap1",
    (5, "EVS", "Aas Pass"): "nhap1",

    # Class 6
    (6, "English", "Honeysuckle"): "fehs1",
    (6, "English", "A Pact with the Sun"): "feps1",
    (6, "Mathematics", "Mathematics"): "femh1",
    (6, "Mathematics", "Ganit"): "fhmh1",
    (6, "Science", "Science"): "fesc1",
    (6, "Science", "Vigyan"): "fhsc1",
    (6, "Social Science", "Our Pasts"): "fess1", # History
    (6, "Social Science", "The Earth Our Habitat"): "fess2", # Geography
    (6, "Social Science", "Social and Political Life"): "fess3", # Civics
    (6, "Hindi", "Vasant"): "fhvs1",
    (6, "Hindi", "Bal Ramkatha"): "fhbr1",
    (6, "Sanskrit", "Ruchira"): "fksk1",

    # Class 7
    (7, "English", "Honeycomb"): "gehc1",
    (7, "English", "An Alien Hand"): "geah1",
    (7, "Mathematics", "Mathematics"): "gemh1",
    (7, "Mathematics", "Ganit"): "ghmh1",
    (7, "Science", "Science"): "gesc1",
    (7, "Science", "Vigyan"): "ghsc1",
    (7, "Social Science", "Our Pasts II"): "gess1",
    (7, "Social Science", "Our Environment"): "gess2",
    (7, "Social Science", "Social and Political Life II"): "gess3",
    (7, "Hindi", "Vasant"): "ghvs1",
    (7, "Hindi", "Mahabharat"): "ghmb1",
    (7, "Sanskrit", "Ruchira"): "gksk1",

    # Class 8
    (8, "English", "Honeydew"): "hehd1",
    (8, "English", "It So Happened"): "heih1",
    (8, "Mathematics", "Mathematics"): "hemh1",
    (8, "Mathematics", "Ganit"): "hhmh1",
    (8, "Science", "Science"): "hesc1",
    (8, "Science", "Vigyan"): "hhsc1",
    (8, "Social Science", "Our Pasts III"): "hess1", # Part 1 & 2 usually same code base, different chapter range or hess2?
    (8, "Social Science", "Resources and Development"): "hess2",
    (8, "Social Science", "Social and Political Life III"): "hess3",
    (8, "Hindi", "Vasant"): "hhvs1",
    (8, "Hindi", "Durva"): "hhdv1",
    (8, "Hindi", "Bharat Ki Khoj"): "hhbk1",
    (8, "Sanskrit", "Ruchira"): "hksk1",

    # Class 9
    (9, "English", "Beehive"): "iebe1",
    (9, "English", "Moments"): "iemo1",
    (9, "Mathematics", "Mathematics"): "iemh1",
    (9, "Mathematics", "Ganit"): "ihmh1",
    (9, "Science", "Science"): "iesc1",
    (9, "Science", "Vigyan"): "ihsc1",
    (9, "Social Science", "India and the Contemporary World I"): "iess1", # History
    (9, "Social Science", "Contemporary India I"): "iess2", # Geography
    (9, "Social Science", "Democratic Politics I"): "iess3", # Civics
    (9, "Social Science", "Economics"): "iess4", # Economics
    (9, "Hindi", "Kshitij"): "ihks1",
    (9, "Hindi", "Sparsh"): "ihsp1",
    (9, "Hindi", "Kritika"): "ihkr1",
    (9, "Hindi", "Sanchayan"): "ihsa1",

    # Class 10
    (10, "English", "First Flight"): "jeff1",
    (10, "English", "Footprints Without Feet"): "jefp1",
    (10, "Mathematics", "Mathematics"): "jemh1",
    (10, "Mathematics", "Ganit"): "jhmh1",
    (10, "Science", "Science"): "jesc1",
    (10, "Science", "Vigyan"): "jhsc1",
    (10, "Social Science", "India and the Contemporary World II"): "jess1",
    (10, "Social Science", "Contemporary India II"): "jess2",
    (10, "Social Science", "Democratic Politics II"): "jess3",
    (10, "Social Science", "Understanding Economic Development"): "jess4",
    (10, "Hindi", "Kshitij"): "jhks1",
    (10, "Hindi", "Sparsh"): "jhsp1",
    (10, "Hindi", "Kritika"): "jhkr1",
    (10, "Hindi", "Sanchayan"): "jhsa1",
}

def get_book_code(class_level, subject, book_name=None):
    """
    Returns the book code for a given class, subject, and optional book name.
    If book_name is not provided, it tries to find a default one.
    """
    # Normalize inputs
    subject = subject.strip()
    if book_name:
        book_name = book_name.strip()

    # Try exact match
    if book_name:
        # Try to match partial book name
        for (c, s, b), code in NCERT_BOOK_CODES.items():
            if c == class_level and s.lower() == subject.lower() and b.lower() in book_name.lower():
                return code
    
    # Fallback: return the first code found for this class and subject
    for (c, s, b), code in NCERT_BOOK_CODES.items():
        if c == class_level and s.lower() == subject.lower():
            return code
            
    return None
