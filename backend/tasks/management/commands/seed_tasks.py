from django.core.management.base import BaseCommand
from tasks.models import Task


SAMPLE = [
    ("Task A", "2025-10-30"),
    ("Task B", "2025-10-30"),
    ("Task C", "2025-10-31"),
    ("Task D", "2025-11-01"),
    ("Task E", "2025-11-01"),
    ("Task F", "2025-11-02"),
]


class Command(BaseCommand):
    help = "Seed the database with sample tasks (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="Delete all existing tasks before seeding")

    def handle(self, *args, **options):
        if options.get("reset"):
            count, _ = Task.objects.all().delete()
            self.stdout.write(self.style.WARNING(f"Deleted {count} existing tasks"))

        created = 0
        for title, due in SAMPLE:
            obj, was_created = Task.objects.get_or_create(title=title, defaults={"due_date": due})
            if was_created:
                created += 1

        self.stdout.write(self.style.SUCCESS(f"Seed complete. Created {created} tasks, total {Task.objects.count()}"))
