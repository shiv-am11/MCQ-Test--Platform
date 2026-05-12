# exam/serializers.py
from rest_framework import serializers
from .models import Question, Test, StudentResult


# ---------------------------
# Question Serializer
# ---------------------------
class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = '__all__'


# ---------------------------
# Test Serializer (with questions)
# ---------------------------
class TestSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    created_by_name = serializers.CharField(source='created_by.name', read_only=True)

    class Meta:
        model = Test
        fields = [
            'id',
            'title',
            'description',
            'created_by',
            'created_by_name',
            'questions'
        ]


# ---------------------------
# NEW: Student Result Serializer
# ---------------------------
class StudentResultSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    test_title = serializers.CharField(source='test.title', read_only=True)

    class Meta:
        model = StudentResult
        fields = [
            'id',
            'student',
            'student_name',
            'test',
            'test_title',
            'total_questions',
            'correct_answers',
            'wrong_answers',
            'score_percent',
            'grade',
            'time_taken',
            'created_at'
        ]
