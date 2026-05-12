from django.contrib import admin
from .models import Question

from .models import Students
from .models import Faculty
from .models import Test

# Register your models here.

admin.site.register(Question)


@admin.register(Students)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("enrollment_number", "name", "email")

@admin.register(Faculty)
class FacultyAdmin(admin.ModelAdmin):
    list_display = ("employee_id", "name", "email")

@admin.register(Test)
class TestAdmin(admin.ModelAdmin):
    list_display = ("title", "description")


