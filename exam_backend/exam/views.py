from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from rest_framework import viewsets, generics
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission

from .models import Students, Faculty, Test, Question
from .serializers import TestSerializer, QuestionSerializer

from .models import StudentResult
from .serializers import StudentResultSerializer

class IsStudent(BasePermission):
    def has_permission(self, request, view):
        print("Session data:", request.session.items())
        print("Role in session:", request.session.get("role"))
        return request.session.get("role") == "student"


class IsFaculty(BasePermission):
    def has_permission(self, request, view):
        return request.session.get("role") == "faculty"


@csrf_exempt
def student_login(request):
    if request.method == "POST":
        data = json.loads(request.body)
        enrollment = data.get("enrollment")
        password = data.get("password")

        if not enrollment or not password:
            return JsonResponse({"success": False, "message": "All fields are required"})

        try:
            student = Students.objects.get(enrollment_number=enrollment)
        except Students.DoesNotExist:
            return JsonResponse({"success": False, "message": "Enrollment not found"})

        if student.password == password:
            request.session["student_id"] = student.id
            request.session["role"] = "student"
            return JsonResponse({"success": True, "id": student.id, "name": student.name})
        else:
            return JsonResponse({"success": False, "message": "Incorrect password"})

    return JsonResponse({"success": False, "message": "Only POST allowed"})


@csrf_exempt
def faculty_login(request):
    if request.method == "POST":
        data = json.loads(request.body)
        employee_id = data.get("employee_id")
        password = data.get("password")

        if not employee_id or not password:
            return JsonResponse({"success": False, "message": "All fields are required"})

        try:
            faculty = Faculty.objects.get(employee_id=employee_id)
        except Faculty.DoesNotExist:
            return JsonResponse({"success": False, "message": "Employee ID not found"})

        if faculty.password == password:
            request.session["faculty_id"] = faculty.id
            request.session["role"] = "faculty"
            return JsonResponse({
                "success": True,
                "name": faculty.name,
                "faculty_id": faculty.id
            })
        else:
            return JsonResponse({"success": False, "message": "Incorrect password"})

    return JsonResponse({"success": False, "message": "Only POST allowed"})


@api_view(["POST"])
def logout_view(request):
    request.session.flush()
    return JsonResponse({"success": True, "message": "Logged out"})

class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer


@api_view(["GET"])

def get_tests(request):
    print("Session data:", dict(request.session))
    tests = Test.objects.all()
    serializer = TestSerializer(tests, many=True)
    return Response(serializer.data)    

# -----------------------------
# ✅ Get Questions by Test ID
# -----------------------------
@api_view(["GET"])

def get_questions_by_test(request, test_id):
    questions = Question.objects.filter(test_id=test_id)
    serializer = QuestionSerializer(questions, many=True)
    return Response(serializer.data)


# -----------------------------
# ✅ Faculty APIs
# -----------------------------
class TestListCreate(generics.ListCreateAPIView):
    serializer_class = TestSerializer

    def get_queryset(self):
        created_by_id = self.request.query_params.get("faculty")  # from ?faculty=ID
        if created_by_id:
            return Test.objects.filter(created_by_id=created_by_id)
        return Test.objects.all()

    def perform_create(self, serializer):
        faculty_id = self.request.session.get("faculty_id")
        serializer.save(created_by_id=faculty_id)


class QuestionListCreate(generics.ListCreateAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer











import re
import fitz  # PyMuPDF
from docx import Document
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from .models import Question, Test


# -------------------------------
# 🔹 Extract Text from PDF
# -------------------------------
def extract_text_from_pdf(pdf_file):
    text = ""
    with fitz.open(stream=pdf_file.read(), filetype="pdf") as doc:
        for page in doc:
            text += page.get_text()
    return text


# -------------------------------
# 🔹 Extract Text from DOCX
# -------------------------------
def extract_text_from_docx(docx_file):
    doc = Document(docx_file)
    text = "\n".join([para.text for para in doc.paragraphs])
    return text


# -------------------------------
# 🔹 Smart Parser for MCQ Text
# -------------------------------
def parse_mcq_text(text):
    """
    Detects and parses MCQs in multiple formats like:
    1. Question text
    A) Option 1
    B) Option 2
    C) Option 3
    D) Option 4

    or
    1. Question text
    1) Option 1
    2) Option 2
    3) Option 3
    4) Option 4

    And supports:
    Answer Key / Answers / Answer Sheet
    """

    # Split questions and answers section (supports multiple variations)
    parts = re.split(r"Answer\s*(Key|Sheet|Section|List|s)?", text, flags=re.IGNORECASE)
    if len(parts) < 2:
        return []

    question_part, answer_part = parts[0], parts[-1]

    # Handle both A/B/C/D or 1/2/3/4 option formats
    # This regex tolerates A., A), a., a), 1., 1)
    question_pattern = (
        r"(\d+)\.\s*(.*?)\n\s*(?:[Aa1][\)\.\s])\s*(.*?)\n\s*(?:[Bb2][\)\.\s])\s*(.*?)\n\s*(?:[Cc3][\)\.\s])\s*(.*?)\n\s*(?:[Dd4][\)\.\s])\s*(.*?)(?=\n\d+\.|\Z)"
    )
    questions = re.findall(question_pattern, question_part, re.DOTALL)

    # Extract answers (works with "1. A", "1-A", or "1) A" etc.)
    answers = dict(re.findall(r"(\d+)\s*[\.\-\)]\s*([A-D1-4])", answer_part, re.IGNORECASE))

    data = []
    for q in questions:
        qnum, qtext, a, b, c, d = q
        ans_raw = answers.get(qnum, "").strip().upper()

        # Convert letter or number to index 1–4
        correct_index = None
        if ans_raw in ["A", "1"]:
            correct_index = 1
        elif ans_raw in ["B", "2"]:
            correct_index = 2
        elif ans_raw in ["C", "3"]:
            correct_index = 3
        elif ans_raw in ["D", "4"]:
            correct_index = 4

        data.append({
            "question": re.sub(r"\s+", " ", qtext.strip()),
            "options": [
                re.sub(r"\s+", " ", a.strip()),
                re.sub(r"\s+", " ", b.strip()),
                re.sub(r"\s+", " ", c.strip()),
                re.sub(r"\s+", " ", d.strip()),
            ],
            "correct": correct_index,
        })

    # Optional: print extracted results to console for review
    print("\n🔍 Extracted Questions:")
    for item in data:
        print(f"- {item['question']} (Correct: {item['correct']})")

    return data


# -------------------------------
# 🔹 Upload MCQ File API
# -------------------------------
@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_mcq_file(request):
    file = request.FILES.get("file")
    test_id = request.data.get("test_id")

    if not file or not test_id:
        return Response({"error": "File and test_id are required."}, status=status.HTTP_400_BAD_REQUEST)

    # Validate test
    try:
        test = Test.objects.get(id=test_id)
    except Test.DoesNotExist:
        return Response({"error": "Test not found."}, status=status.HTTP_404_NOT_FOUND)

    # Extract text
    if file.name.endswith(".pdf"):
        text = extract_text_from_pdf(file)
    elif file.name.endswith(".docx"):
        text = extract_text_from_docx(file)
    else:
        return Response({"error": "Unsupported file format."}, status=status.HTTP_400_BAD_REQUEST)

    # Parse MCQs
    parsed_data = parse_mcq_text(text)
    if not parsed_data:
        return Response({"error": "No valid questions found. Please check the file format."},
                        status=status.HTTP_400_BAD_REQUEST)

    # Save to DB
    for q in parsed_data:
        Question.objects.create(
            test=test,
            text=q["question"],
            option1=q["options"][0],
            option2=q["options"][1],
            option3=q["options"][2],
            option4=q["options"][3],
            correct_answer=q["correct"]
        )

    return Response({"message": f"{len(parsed_data)} questions imported successfully!"}, status=status.HTTP_201_CREATED)






@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_mcq_create_test(request):
    file = request.FILES.get("file")
    title = request.data.get("title")
    description = request.data.get("description", "")
    faculty_id = request.data.get("faculty_id")

    # Validate inputs
    if not file or not title or not faculty_id:
        return Response(
            {"error": "file, title, and faculty_id are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate faculty
    try:
        faculty = Faculty.objects.get(id=faculty_id)
    except Faculty.DoesNotExist:
        return Response({"error": "Invalid faculty ID"}, status=status.HTTP_404_NOT_FOUND)

    # STEP 1 → Create Test
    test = Test.objects.create(
        title=title,
        description=description,
        created_by=faculty
    )

    # STEP 2 → Extract text from file
    if file.name.endswith(".pdf"):
        text = extract_text_from_pdf(file)
    elif file.name.endswith(".docx"):
        text = extract_text_from_docx(file)
    else:
        return Response({"error": "Unsupported file format"}, status=status.HTTP_400_BAD_REQUEST)

    # STEP 3 → Parse MCQs
    parsed_data = parse_mcq_text(text)
    if not parsed_data:
        return Response(
            {"error": "No valid questions found. Check file format."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # STEP 4 → Save Questions
    for q in parsed_data:
        Question.objects.create(
            test=test,
            text=q["question"],
            option1=q["options"][0],
            option2=q["options"][1],
            option3=q["options"][2],
            option4=q["options"][3],
            correct_answer=q["correct"]
        )

    return Response({
        "success": True,
        "test_id": test.id,
        "message": f"Test created and {len(parsed_data)} questions added!"
    }, status=status.HTTP_201_CREATED)

# ------------------------------------------------------------
# ✅ 1. Save Student Result (Frontend will call this after test)
# ------------------------------------------------------------
@api_view(["POST"])
def save_result(request):
    student_id = request.data.get("student_id")
    test_id = request.data.get("test_id")

    total_questions = request.data.get("total_questions")
    correct = request.data.get("correct")
    wrong = request.data.get("wrong")
    score_percent = request.data.get("score_percent")
    grade = request.data.get("grade")
    time_taken = request.data.get("time_taken")

    if not all([student_id, test_id]):
        return Response({"success": False, "message": "student_id and test_id required"})

    result = StudentResult.objects.create(
        student_id=student_id,
        test_id=test_id,
        total_questions=total_questions,
        correct_answers=correct,
        wrong_answers=wrong,
        score_percent=score_percent,
        grade=grade,
        time_taken=time_taken
    )

    return Response({"success": True, "result_id": result.id})

@api_view(["GET"])
def get_student_results(request, student_id):
    results = StudentResult.objects.filter(student_id=student_id).order_by("-created_at")
    serializer = StudentResultSerializer(results, many=True)
    return Response(serializer.data)

@api_view(["GET"])
def get_test_result(request, student_id, test_id):
    try:
        result = StudentResult.objects.get(student_id=student_id, test_id=test_id)
    except StudentResult.DoesNotExist:
        return Response({"message": "No result found"}, status=404)

    serializer = StudentResultSerializer(result)
    return Response(serializer.data)