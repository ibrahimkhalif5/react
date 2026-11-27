# Admin access setup

1. Choose one of the existing account emails in MongoDB and set it as `ADMIN_EMAIL` in `backend/.env`.
2. Keep the existing `JWT_SECRET` private and restart the backend.
3. Sign in at `/admin/login` using that account's existing email and password.

The dashboard authorizes only the account matching `ADMIN_EMAIL`. Public account creation is disabled. Do not put the account password in this file or share it in chat.

Uploaded files are written to `backend/media/uploads`. Keep this directory on persistent storage in production and include it in backups. Replacing or removing an image reference does not delete stored files.
