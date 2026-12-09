# Local environment setup

The application intentionally does not store database credentials or JWT signing keys in Git.

## Backend (Spring Boot)

Set these environment variables before starting the backend:

- `DB_URL`: JDBC URL, for example `jdbc:mysql://localhost:3306/Bookshelf?serverTimezone=UTC`
- `DB_USERNAME`: your local MySQL username
- `DB_PASSWORD`: your local MySQL password
- `JWT_SECRET`: a cryptographically random secret of at least 32 bytes for HS256
- `JWT_EXPIRATION`: token lifetime in milliseconds (optional; defaults to 86400000)

Generate a new JWT secret rather than reusing any value previously committed. Example with OpenSSL:

```bash
openssl rand -base64 48
```

Linux/macOS example:

```bash
export DB_URL='jdbc:mysql://localhost:3306/Bookshelf?serverTimezone=UTC'
export DB_USERNAME='your-local-db-user'
export DB_PASSWORD='your-local-db-password'
export JWT_SECRET='paste-a-new-random-secret-here'
export JWT_EXPIRATION='86400000'
```

PowerShell example:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/Bookshelf?serverTimezone=UTC'
$env:DB_USERNAME = 'your-local-db-user'
$env:DB_PASSWORD = 'your-local-db-password'
$env:JWT_SECRET = 'paste-a-new-random-secret-here'
$env:JWT_EXPIRATION = '86400000'
```

Do not commit real credentials, local environment files, or production secrets.

## Frontend (Vite)

Copy `bookshelf-ui/.env.example` to `bookshelf-ui/.env` and set `VITE_API_URL` if needed. Vite exposes `VITE_*` values to browser code, so never put passwords, tokens, or private API keys in frontend environment variables.

## Important: previously committed credentials

Replacing values in `application.properties` does not remove the old values from Git history. Rotate the MySQL password and replace the JWT signing key immediately. Existing JWTs signed with the exposed key should be treated as compromised. After rotation, coordinate a Git history rewrite to purge the old values from all reachable history, then force-push and ask collaborators to re-clone or carefully rebase. Do not rewrite shared history without coordinating with collaborators.
