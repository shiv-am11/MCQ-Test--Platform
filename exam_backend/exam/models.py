from django.db import models

class Students(models.Model):
    enrollment_number = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=256)

    def __str__(self):
        return f"{self.name} ({self.enrollment_number})"


class Faculty(models.Model):
    employee_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=256)

    def __str__(self):
        return f"{self.name} ({self.employee_id})"


class Test(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    created_by = models.ForeignKey(Faculty, on_delete=models.CASCADE, related_name="tests")

    def __str__(self):
        return self.title


class Question(models.Model):
    test = models.ForeignKey(Test, on_delete=models.CASCADE, related_name="questions")
    text = models.CharField(max_length=255)
    option1 = models.CharField(max_length=255)
    option2 = models.CharField(max_length=255)
    option3 = models.CharField(max_length=255)
    option4 = models.CharField(max_length=255)
    correct_answer = models.IntegerField()  # 1-4 index for options

    def __str__(self):
        return self.text


# ⭐ NEW MODEL ADDED → This will store results for dashboard + graphs
class StudentResult(models.Model):
    student = models.ForeignKey(Students, on_delete=models.CASCADE, related_name="results")
    test = models.ForeignKey(Test, on_delete=models.CASCADE, related_name="results")

    total_questions = models.IntegerField()
    correct_answers = models.IntegerField()
    wrong_answers = models.IntegerField()
    score_percent = models.FloatField()
    grade = models.CharField(max_length=5)
    time_taken = models.CharField(max_length=20)

    created_at = models.DateTimeField(auto_now_add=True)  # date/time of submission

    def __str__(self):
        return f"{self.student.name} - {self.test.title} Result"
