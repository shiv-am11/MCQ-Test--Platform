from django.urls import path
from .views import (
    student_login,
    faculty_login,
    get_tests,
    QuestionViewSet,
    get_questions_by_test,
    TestListCreate,
    QuestionListCreate,
    upload_mcq_file,
    upload_mcq_create_test,
    save_result,
    get_student_results,
    get_test_result
)
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register(r'questions', QuestionViewSet)

urlpatterns = [
    # -------------------------
    # Auth
    # -------------------------
    path("api/student-login/", student_login, name="student-login"),
    path("api/faculty-login/", faculty_login, name="faculty-login"),

    # -------------------------
    # Test Related APIs
    # -------------------------
    path("api/available-tests/", get_tests, name="available-tests"),
    path("api/tests/", TestListCreate.as_view(), name="test-list-create"),
    path("api/questions/", QuestionListCreate.as_view(), name="question-list-create"),
    path("questions/test/<int:test_id>/", get_questions_by_test, name="questions-by-test"),

    # -------------------------
    # File Upload APIs (PDF/DOCX)
    # -------------------------
    path("api/upload-mcq/", upload_mcq_file, name="upload-mcq"),
    path("api/upload-mcq-create-test/", upload_mcq_create_test, name="upload-mcq-create-test"),

    # -------------------------
    # RESULT APIs (IMPORTANT)
    # -------------------------
    path("api/save-result/", save_result, name="save-result"),
    path("api/student-results/<int:student_id>/", get_student_results, name="student-results"),
    path("api/test-result/<int:student_id>/<int:test_id>/", get_test_result, name="test-result"),
]

urlpatterns += router.urls
