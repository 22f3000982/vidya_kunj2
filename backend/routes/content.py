import json
import os
from pathlib import Path
from urllib.parse import quote, unquote

from flask import Blueprint, jsonify, request, send_file
from werkzeug.utils import secure_filename

from db import Feedback, GalleryImage, MediaAsset, Teacher, db

content_bp = Blueprint("content", __name__)

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
TEACHERS_FILE = DATA_DIR / "teachers.json"
GALLERY_FILE = DATA_DIR / "gallery.json"
ROOT_DIR = Path(__file__).resolve().parents[2]
STATIC_IMAGES_DIR = ROOT_DIR / "static" / "images"
STAR_IMAGES_DIR = STATIC_IMAGES_DIR / "star"
TEACHER_IMAGES_DIR = STATIC_IMAGES_DIR / "teachers"
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".svg"}
EXCLUDED_GALLERY_IMAGE_NAMES = {
    "teacher2.png",
    "logo.png",
    "hero-bg.png",
    "hero -bg.jpeg",
}


SITE_META = {
    "brand": "Vidya Kunj",
    "tagline": "Quality Education for CBSE & Bihar Board Students",
    "contact": {
        "phonePrimary": "+91 8084745678",
        "phoneSecondary": "+91 7033333146",
        "director": {"name": "Vidya Sagar Yadav", "phone": "+91 9304961989"},
        "location": "Dalsinghsarai, Bihar",
        "email": "vidyakunjacademy@gmail.com",
        "address": "शांति नायक रोड, गोला पट्टी, दलसिंहसराय",
    },
    "resources": [
        {"title": "Board Test Schedule", "url": "/assets/docs/board.pdf"},
        {"title": "Non-Board Test Schedule", "url": "/assets/docs/non_board.pdf"},
    ],
}

HOME_PAGE = {
    "hero": {
        "title": "One Step Ahead This Session",
        "subtitle": "Trusted guidance for CBSE & Bihar Board with focused mentoring, tests, and results.",
        "backgroundImage": "/assets/images/hero -bg.jpeg",
        "badge": "Best Coaching for Board & Entrance",
    },
    "admissionNotice": "Admissions Open 2026–27",
    "features": [
        {
            "title": "Personal Mentorship",
            "description": "Weekly progress tracking, one-to-one support, and parent communication.",
        },
        {
            "title": "Structured Test System",
            "description": "Chapter-wise tests and full-length mocks with actionable feedback reports.",
        },
        {
            "title": "Concept-First Teaching",
            "description": "Strong NCERT foundation with smart exam strategy and revision loops.",
        },
        {
            "title": "Small Batches",
            "description": "Better interaction, faster doubt solving, and more personalized attention.",
        },
    ],
    "entrancePrograms": ["NEET & JEE", "CA, CS, CMA & CUET"],
    "toppers": [
        {
            "name": "Anaya Adarsh Avinash",
            "exam": "CMA Foundation ",
            "score": "",
            "achievement": "Clearred CMA Foundation",
            "image": "/assets/images/topper1.png",
        },
        {
            "name": "Nisha Gupta",
            "exam": "ICSE Board Class 12",
            "score": "99.25%",
            "achievement": "Topper",
            "image": "/assets/images/topper2.png",
        },
        {
            "name": "Amit Singh",
            "exam": "NEET Qualified",
            "score": "620/720",
            "achievement": "Admitted to PMCH",
            "image": "/assets/images/topper3.png",
        },
    ],
    "testimonials": [
        {
            "quote": "The weekly tests and doubt sessions helped me improve my Physics score from 62 to 92.",
            "author": "Anjali Kumari",
            "role": "Class 12 (CBSE)",
        },
        {
            "quote": "Teachers are very supportive. Test analysis tells me exactly where to improve.",
            "author": "Rohit Singh",
            "role": "JEE Aspirant",
        },
        {
            "quote": "Small batches and regular parent meetings gave us full confidence.",
            "author": "Parent",
            "role": "Class 10 Student",
        },
    ],
}

ABOUT_PAGE = {
    "directorMessage": "Our mission is to empower students with knowledge and character through disciplined guidance and quality education.",
    "stats": [
        {"label": "Years of Excellence", "value": "15+"},
        {"label": "Students Mentored", "value": "5000+"},
        {"label": "District Toppers", "value": "100+"},
        {"label": "Expert Faculty", "value": "25+"},
    ],
    "values": [
        {"title": "Discipline", "description": "Discipline is the bridge between goals and achievement."},
        {"title": "Clarity", "description": "Conceptual understanding over rote learning."},
        {"title": "Empathy", "description": "Each student learns differently; we support every journey."},
    ],
    "timeline": [
        {"year": "2010", "event": "Founded with a small batch of 20 students."},
        {"year": "2012", "event": "Received recognition from the Government of Bihar."},
        {"year": "2015", "event": "Produced our first District Topper in Class 10."},
        {"year": "2018", "event": "Expanded into a larger campus with improved facilities."},
        {"year": "2024", "event": "Crossed 5000+ students mentored with consistent results."},
    ],
}

COURSES_PAGE = {
    "batches": [
        {
            "name": "Morning Batch",
            "points": [
                "Bihar Board + CBSE",
                "Class 9 to 12",
                "Hindi & English Medium",
                "Science, Commerce, Arts",
            ],
        },
        {
            "name": "Evening Batch",
            "points": [
                "CBSE Board Focus",
                "Class 5 to 10",
                "English Medium",
                "Strong foundation and concept clarity",
            ],
        },
    ],
    "entrance": [
        {"title": "NEET", "subtitle": "Medical Entrance"},
        {"title": "JEE (Main + Adv)", "subtitle": "Engineering Entrance"},
        {"title": "CA / CS / CMA", "subtitle": "Commerce Foundation"},
        {"title": "CUET", "subtitle": "University Entrance"},
    ],
}

DEFAULT_TEACHERS = [
    {
        "name": "S.K. Mishraaaaa",
        "subject": "Physics Expert",
        "qual": "M.Sc. Physics, 12 Years Experience",
        "bio": "Specializes in Mechanics and Electrodynamics. Known for simplifying complex concepts using real-life examples.",
        "image": "/assets/images/teacher1.png",
    },
    {
        "name": "Ashish Maurya",
        "subject": "Physics Expert",
        "qual": "Data Scientist, 1 Year Experience",
        "bio": "Expert in Mechanics with highly practical exam strategy sessions.",
        "image": "/assets/images/teacher2.png",
    },
    {
        "name": "Anjali Vermaaa",
        "subject": "Biology Faculty",
        "qual": "B.Sc. Botany, 8 Years Experience",
        "bio": "Passionate about Botany and Zoology with diagram-first teaching methods.",
        "image": "/assets/images/teacher3.png",
    },
    {
        "name": "Vikram Jha",
        "subject": "Chemistry Expert",
        "qual": "M.Sc. Chemistry, 15 Years Experience",
        "bio": "Master of Organic and Inorganic Chemistry and former faculty in top coaching hubs.",
        "image": "/assets/images/teacher4.png",
    },
    {
        "name": "P.K. Sharma",
        "subject": "English Faculty",
        "qual": "M.A. English, 7 Years Experience",
        "bio": "Focuses on grammar, communication, and writing performance for board exams.",
        "image": "/assets/images/teacher1.png",
    },
    {
        "name": "Amit Kumar",
        "subject": "Physics Faculty",
        "qual": "B.Tech, 5 Years Experience",
        "bio": "Brings practical IIT-driven approaches to conceptual and numerical problem solving.",
        "image": "/assets/images/teacher2.png",
    },
    {
        "name": "Suman Gupta",
        "subject": "Chemistry Faculty",
        "qual": "M.Sc. Chemistry, 6 Years Experience",
        "bio": "Specializes in Physical Chemistry with a methodical and high-retention teaching style.",
        "image": "/assets/images/teacher3.png",
    },
    {
        "name": "Rahul Roy",
        "subject": "Maths Faculty",
        "qual": "M.Sc. Mathematics, 9 Years Experience",
        "bio": "Builds strong mathematical foundations for junior and senior batches.",
        "image": "/assets/images/teacher4.png",
    },
]


def load_teachers() -> list[dict]:
    return [dict(teacher) for teacher in DEFAULT_TEACHERS]


def save_teachers(teachers: list[dict]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with TEACHERS_FILE.open("w", encoding="utf-8") as file:
        json.dump(teachers, file, ensure_ascii=False, indent=2)


TEACHERS = load_teachers()

if not TEACHERS_FILE.exists():
    save_teachers(TEACHERS)


def ensure_teachers_seeded() -> None:
    if Teacher.query.first() is not None:
        return

    for index, teacher in enumerate(TEACHERS):
        db.session.add(
            Teacher(
                name=teacher["name"],
                subject=teacher["subject"],
                qual=teacher["qual"],
                bio=teacher["bio"],
                image=teacher["image"],
                position=index,
            )
        )
    db.session.commit()


def get_teachers_from_db() -> list[dict]:
    ensure_teachers_seeded()
    records = Teacher.query.order_by(Teacher.position.asc()).all()
    return [
        {
            "name": item.name,
            "subject": item.subject,
            "qual": item.qual,
            "bio": item.bio,
            "image": item.image,
        }
        for item in records
    ]


def save_teachers_to_db(teachers: list[dict]) -> None:
    Teacher.query.delete()
    for index, teacher in enumerate(teachers):
        db.session.add(
            Teacher(
                name=teacher["name"],
                subject=teacher["subject"],
                qual=teacher["qual"],
                bio=teacher["bio"],
                image=teacher["image"],
                position=index,
            )
        )
    db.session.commit()

RESULTS_PAGE = {
    "latest": HOME_PAGE["toppers"],
    "achievements": [
        "Sneha Gupta: 92% in Class 12 Commerce",
        "Rohan Das: 91% in Class 10 CBSE",
        "Aman Verma: Qualified JEE Main with 98 Percentile",
    ],
}

FACILITIES_PAGE = {
    "items": [
        {"title": "Mentorship Support", "description": "One-to-one guidance with regular feedback."},
        {"title": "Study Material", "description": "Comprehensive printed notes and assignment sheets."},
        {"title": "Weekly Tests", "description": "Regular assessments to track progress."},
        {"title": "Doubt Classes", "description": "Dedicated sessions to strengthen concepts."},
        {"title": "CCTV Security", "description": "24x7 surveillance for a safe learning environment."},
        {"title": "Self Study Hall", "description": "Disciplined and quiet space for focused preparation."},
    ]
}

DEFAULT_GALLERY_PAGE = {
    "gallery": [
        "/assets/images/life1.jpg",
        "/assets/images/gallery2.png",
        "/assets/images/gallery3.png",
        "/assets/images/gallery4.png",
        "/assets/images/gallery5.png",
        "/assets/images/gallery6.png",
    ],
    "cultural": [],
}


def load_gallery_page() -> dict:
    if not GALLERY_FILE.exists():
        return json.loads(json.dumps(DEFAULT_GALLERY_PAGE))

    with GALLERY_FILE.open("r", encoding="utf-8") as file:
        data = json.load(file)

    if not isinstance(data, dict):
        return json.loads(json.dumps(DEFAULT_GALLERY_PAGE))

    gallery = data.get("gallery")
    if not isinstance(gallery, list):
        return json.loads(json.dumps(DEFAULT_GALLERY_PAGE))

    cleaned_gallery = [str(item).strip() for item in gallery if str(item).strip()]
    if not cleaned_gallery:
        return json.loads(json.dumps(DEFAULT_GALLERY_PAGE))

    return {"gallery": cleaned_gallery, "cultural": []}


def save_gallery_page(gallery_page: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with GALLERY_FILE.open("w", encoding="utf-8") as file:
        json.dump(gallery_page, file, ensure_ascii=False, indent=2)


GALLERY_PAGE = load_gallery_page()

if not GALLERY_FILE.exists():
    save_gallery_page(GALLERY_PAGE)


def ensure_gallery_seeded() -> None:
    if GalleryImage.query.first() is not None:
        return

    for index, image in enumerate(GALLERY_PAGE.get("gallery", [])):
        db.session.add(GalleryImage(image_url=image, position=index))
    db.session.commit()


def get_gallery_from_db() -> list[str]:
    ensure_gallery_seeded()
    return [item.image_url for item in GalleryImage.query.order_by(GalleryImage.position.asc()).all()]


def save_gallery_to_db(gallery_list: list[str]) -> None:
    GalleryImage.query.delete()
    for index, image_url in enumerate(gallery_list):
        db.session.add(GalleryImage(image_url=image_url, position=index))
    db.session.commit()


def get_gallery_from_images_folder() -> list[str]:
    if not STATIC_IMAGES_DIR.exists():
        return []

    image_files = []
    for file in STATIC_IMAGES_DIR.iterdir():
        if not file.is_file():
            continue
        if file.suffix.lower() not in ALLOWED_IMAGE_EXTENSIONS:
            continue
        if file.name.lower() in EXCLUDED_GALLERY_IMAGE_NAMES:
            continue
        image_files.append(file)

    image_files.sort(key=lambda item: item.name.lower())
    return [f"/static/images/{quote(file.name)}" for file in image_files]


def is_existing_folder_image_url(url: str) -> bool:
    if not url.startswith("/static/images/"):
        return False

    file_name = unquote(url.split("/static/images/", 1)[1]).strip()
    if not file_name:
        return False

    if "/" in file_name or "\\" in file_name:
        return False

    file_path = STATIC_IMAGES_DIR / file_name
    return file_path.exists() and file_path.is_file()


def filter_gallery_urls(gallery_items: list[str]) -> list[str]:
    filtered = []
    seen = set()

    for raw_item in gallery_items:
        item = str(raw_item).strip()
        if not item:
            continue

        if item.startswith("/static/images/") and not is_existing_folder_image_url(item):
            continue

        if item in seen:
            continue

        seen.add(item)
        filtered.append(item)

    return filtered


def get_images_from_folder(folder_path: Path, url_prefix: str) -> list[str]:
    if not folder_path.exists() or not folder_path.is_dir():
        return []

    image_files = []
    for file in folder_path.iterdir():
        if not file.is_file():
            continue
        if file.suffix.lower() not in ALLOWED_IMAGE_EXTENSIONS:
            continue
        image_files.append(file)

    image_files.sort(key=lambda item: item.name.lower())
    return [f"{url_prefix}/{quote(file.name)}" for file in image_files]


def get_home_teachers_content() -> dict:
    teacher_images = get_images_from_folder(TEACHER_IMAGES_DIR, "/static/images/teachers")
    teachers_list = [dict(teacher) for teacher in TEACHERS]

    if teacher_images:
        teachers_list = [
            {
                **teacher,
                "image": teacher_images[index % len(teacher_images)],
            }
            for index, teacher in enumerate(teachers_list)
        ]

    return {
        "staffImage": "/assets/images/staff_group.png",
        "intro": "15+ experienced educators dedicated to concept clarity and student success.",
        "teachers": teachers_list,
    }

FAQ_PAGE = {
    "faqs": [
        {
            "question": "How can I take admission?",
            "answer": "Call us or visit the center. Counseling and batch selection are done the same day.",
        },
        {
            "question": "Do you provide test series?",
            "answer": "Yes. Chapter-wise tests, unit tests, and full syllabus mocks with analysis.",
        },
        {
            "question": "Which boards and exams are covered?",
            "answer": "CBSE, Bihar Board, NEET, JEE, CUET, and Commerce foundation courses.",
        },
        {
            "question": "What are batch timings?",
            "answer": "Morning and evening batches are available. Contact us for the latest schedule.",
        },
        {
            "question": "How do parents get updates?",
            "answer": "We share performance reports and updates through dedicated communication channels.",
        },
    ]
}

CONTACT_PAGE = {
    "officeHours": "Mon - Sat: 8:00 AM - 7:00 PM",
    "mapLink": "https://maps.app.goo.gl/6HUyV59QMrcF1cNi9",
}


@content_bp.get("/")
def home():
    star_images = get_images_from_folder(STAR_IMAGES_DIR, "/static/images/star")
    if star_images:
        toppers = []
        for index, topper in enumerate(HOME_PAGE["toppers"]):
            updated_topper = dict(topper)
            updated_topper["image"] = star_images[index % len(star_images)]
            toppers.append(updated_topper)

        content = {**HOME_PAGE, "toppers": toppers}
    else:
        content = HOME_PAGE

    return jsonify({"page": "home", "meta": SITE_META, "content": content})


@content_bp.get("/about")
def about():
    return jsonify({"page": "about", "meta": SITE_META, "content": ABOUT_PAGE})


@content_bp.get("/courses")
def courses():
    return jsonify({"page": "courses", "meta": SITE_META, "content": COURSES_PAGE})


@content_bp.get("/teachers")
def teachers():
    teachers_list = get_teachers_from_db()
    return jsonify(
        {
            "page": "teachers",
            "meta": SITE_META,
            "content": {
                "staffImage": "/assets/images/staff_group.png",
                "intro": "15+ experienced educators dedicated to concept clarity and student success.",
                "teachers": teachers_list,
            },
        }
    )


@content_bp.get("/teachers/home")
def teachers_home():
    return jsonify(
        {
            "page": "teachers-home",
            "meta": SITE_META,
            "content": get_home_teachers_content(),
        }
    )


@content_bp.put("/admin/teachers")
def update_teachers():
    admin_password = os.getenv("VIDYA_ADMIN_PASSWORD", "admin123")
    provided_password = request.headers.get("X-Admin-Password", "")

    if provided_password != admin_password:
        return jsonify({"error": "Invalid admin password"}), 401

    payload = request.get_json(silent=True) or {}
    teachers = payload.get("teachers")

    if not isinstance(teachers, list):
        return jsonify({"error": "Invalid payload. 'teachers' must be a list."}), 400

    required_fields = {"name", "subject", "qual", "bio", "image"}
    for teacher in teachers:
        if not isinstance(teacher, dict) or not required_fields.issubset(set(teacher.keys())):
            return jsonify({"error": "Each teacher must include name, subject, qual, bio, image."}), 400

    global TEACHERS
    TEACHERS = teachers
    save_teachers_to_db(TEACHERS)
    save_teachers(TEACHERS)

    return jsonify({"message": "Teachers updated successfully.", "count": len(TEACHERS)})


@content_bp.put("/admin/gallery")
def update_gallery():
    admin_password = os.getenv("VIDYA_ADMIN_PASSWORD", "admin123")
    provided_password = request.headers.get("X-Admin-Password", "")

    if provided_password != admin_password:
        return jsonify({"error": "Invalid admin password"}), 401

    payload = request.get_json(silent=True) or {}
    gallery = payload.get("gallery")

    if not isinstance(gallery, list):
        return jsonify({"error": "Invalid payload. 'gallery' must be a list."}), 400

    cleaned_gallery = [str(item).strip() for item in gallery if str(item).strip()]
    if not cleaned_gallery:
        return jsonify({"error": "Gallery cannot be empty."}), 400

    global GALLERY_PAGE
    GALLERY_PAGE = {"gallery": cleaned_gallery, "cultural": []}
    save_gallery_to_db(cleaned_gallery)
    save_gallery_page(GALLERY_PAGE)

    return jsonify({"message": "Gallery updated successfully.", "count": len(cleaned_gallery)})


@content_bp.post("/admin/upload-image")
def upload_image():
    admin_password = os.getenv("VIDYA_ADMIN_PASSWORD", "admin123")
    provided_password = request.headers.get("X-Admin-Password", "")

    if provided_password != admin_password:
        return jsonify({"error": "Invalid admin password"}), 401

    file = request.files.get("image")
    if file is None or not file.filename:
        return jsonify({"error": "No image file provided."}), 400

    safe_name = secure_filename(file.filename)
    if not safe_name:
        return jsonify({"error": "Invalid file name."}), 400

    content = file.read()
    if not content:
        return jsonify({"error": "Uploaded file is empty."}), 400

    media_asset = MediaAsset(
        file_name=safe_name,
        mime_type=(file.mimetype or "application/octet-stream"),
        content=content,
    )
    db.session.add(media_asset)
    db.session.commit()

    return jsonify({"message": "Image uploaded successfully.", "url": f"/media/{media_asset.id}/{safe_name}"})


@content_bp.get("/media/<int:media_id>/<path:file_name>")
def get_uploaded_media(media_id: int, file_name: str):
    media_asset = MediaAsset.query.get(media_id)
    if media_asset is None:
        return jsonify({"error": "File not found"}), 404

    from io import BytesIO

    return send_file(
        BytesIO(media_asset.content),
        mimetype=media_asset.mime_type,
        as_attachment=False,
        download_name=media_asset.file_name,
    )


@content_bp.post("/feedback")
def submit_feedback():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    phone = str(payload.get("phone", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not name or not message:
        return jsonify({"error": "name and message are required"}), 400

    feedback = Feedback(name=name, phone=phone, message=message)
    db.session.add(feedback)
    db.session.commit()

    return jsonify({"message": "Feedback submitted successfully.", "id": feedback.id}), 201


@content_bp.get("/feedback")
def list_feedback():
    admin_password = os.getenv("VIDYA_ADMIN_PASSWORD", "admin123")
    provided_password = request.headers.get("X-Admin-Password", "")

    if provided_password != admin_password:
        return jsonify({"error": "Invalid admin password"}), 401

    records = Feedback.query.order_by(Feedback.created_at.desc()).limit(200).all()
    return jsonify(
        {
            "feedback": [
                {
                    "id": item.id,
                    "name": item.name,
                    "phone": item.phone,
                    "message": item.message,
                    "createdAt": item.created_at.isoformat(),
                }
                for item in records
            ]
        }
    )


@content_bp.get("/feedback/public")
def list_feedback_public():
    records = Feedback.query.order_by(Feedback.created_at.desc()).limit(200).all()
    return jsonify(
        {
            "feedback": [
                {
                    "id": item.id,
                    "name": item.name,
                    "message": item.message,
                    "createdAt": item.created_at.isoformat(),
                }
                for item in records
            ]
        }
    )


@content_bp.get("/results")
def results():
    return jsonify({"page": "results", "meta": SITE_META, "content": RESULTS_PAGE})


@content_bp.get("/facilities")
def facilities():
    return jsonify({"page": "facilities", "meta": SITE_META, "content": FACILITIES_PAGE})


@content_bp.get("/gallery")
def gallery():
    gallery_items = filter_gallery_urls(get_gallery_from_db())
    folder_gallery_items = get_gallery_from_images_folder()
    global GALLERY_PAGE
    GALLERY_PAGE = {"gallery": gallery_items, "cultural": []}
    return jsonify(
        {
            "page": "gallery",
            "meta": SITE_META,
            "content": {
                "gallery": gallery_items,
                "folderGallery": folder_gallery_items,
                "cultural": [],
            },
        }
    )


@content_bp.get("/gallery/folder")
def gallery_folder():
    folder_gallery_items = get_gallery_from_images_folder()
    return jsonify(
        {
            "page": "gallery-folder",
            "meta": SITE_META,
            "content": {
                "folderGallery": folder_gallery_items,
            },
        }
    )


@content_bp.get("/faq")
def faq():
    return jsonify({"page": "faq", "meta": SITE_META, "content": FAQ_PAGE})


@content_bp.get("/contact")
def contact():
    return jsonify({"page": "contact", "meta": SITE_META, "content": CONTACT_PAGE})
