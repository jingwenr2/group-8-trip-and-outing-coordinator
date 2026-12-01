# group-8-trip-and-outing-coordinator

## Backend test routes

The experimental SQLite routes are available for local development. Set `ENABLE_BACKEND_TEST_ROUTES=1` in `backend/.env` with the Cognito configuration and start Express in development mode. Requests to `/user` and `/event` require a Cognito access token. Use disposable local test data with these routes.
