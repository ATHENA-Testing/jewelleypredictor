# Application architecture

- Resolve administrator privileges through authenticated backend role checks; client email comparisons must never authorize access.
- Run database requests outside auth-state callbacks to avoid the session-lock deadlock.
- Native auth links accept only the app scheme and known auth paths; remove tokens from navigation URLs after validating the session.
- Treat local notification permissions separately from push registration; only genuine provider tokens belong in device_tokens.
- Android releases bundle web assets and disable cleartext traffic and backup of app session data.