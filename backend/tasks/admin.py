from django.contrib import admin
from .models import Task


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "due_date", "done", "created_at")
    list_filter = ("done", "due_date")
    search_fields = ("title",)
