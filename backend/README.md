# TaskWeave Backend (Django)

A lightweight Django + Django REST Framework backend with session auth, CORS, and social auth hooks (Google/Apple via django-allauth + dj-rest-auth).

## Quick start

1. Create a virtual env and install deps

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Initialize the database

```bash
python manage.py migrate
```

3. Run the dev server

```bash
python manage.py runserver 8000
```

4. Try the API
- List tasks: GET http://localhost:8000/api/tasks/
- Create task: POST http://localhost:8000/api/tasks/ `{ "title": "Task A", "due_date": "2025-10-30" }`

## Social Login (Google / Apple)
This project is pre-wired for django-allauth + dj-rest-auth. To enable providers:

1. Add client credentials in the Django admin (http://localhost:8000/admin) under Social Applications.
2. Ensure `SITE_ID=1` and that a Site exists for `localhost:8000`.
3. For Google/Apple callbacks, use these dev redirect URLs (adjust port if needed):
   - Google: `http://localhost:8000/accounts/google/login/callback/`
   - Apple:  `http://localhost:8000/accounts/apple/login/callback/`

The auth endpoints are exposed under:
- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `POST /api/auth/registration/`

## Sample data

Load the included fixture:

```bash
python manage.py loaddata tasks/sample_tasks
```

or use the helper command (idempotent, add `--reset` to wipe current tasks first):

```bash
python manage.py seed_tasks
# or
python manage.py seed_tasks --reset
```

## CORS
CORS is enabled for the Next.js app at `http://localhost:3000` by default. Configure via `WEBAPP_ORIGIN` env var.

## Environment
Optional env vars in development (create a `.env` next to `manage.py` if desired):

```
DJANGO_SECRET_KEY=your-dev-secret
DJANGO_DEBUG=1
WEBAPP_ORIGIN=http://localhost:3000
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
ACCOUNT_EMAIL_VERIFICATION=none
```

## Notes
- Default DB is SQLite. For Postgres, set `DB_ENGINE=django.db.backends.postgresql` and `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`.
- Run `python manage.py createsuperuser` to access the Django admin.
