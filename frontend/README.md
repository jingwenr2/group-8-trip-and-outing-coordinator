# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Cognito email signup and login

Install the frontend dependencies with `npm install` in `frontend`. Copy `.env.example` to `.env.local` in that directory, fill in the Cognito user pool ID and public app client ID, and restart Vite. Set the same variables at build time for production.

Configure the [Cognito user pool](https://docs.aws.amazon.com/cognito/latest/developerguide/signing-up-users-in-your-app.html) for email sign-in, self-service signup, and automatic email verification by code. Use a public app client without a client secret and enable `ALLOW_USER_SRP_AUTH` and `ALLOW_REFRESH_TOKEN_AUTH`. The current forms support the email-and-password flow. A pool that requires MFA or other sign-in challenges needs corresponding UI.

Cognito manages account credentials and sends verification codes. Users with browser-local demo accounts must sign up again in Cognito. Profile data remains in the browser and is associated with the same email address.

### Run locally

Use Node.js 22.12 or later. From the repository root, install dependencies and start each app in its own terminal.

```sh
npm --prefix frontend ci
npm --prefix backend ci
npm --prefix frontend run dev
```

```sh
npm --prefix backend start
```

The frontend reads `frontend/.env.local`. The backend reads `backend/.env`; copy `backend/.env.example` and set the same pool and app client IDs there. Amplify derives the AWS region from the pool ID. Both local environment files are ignored by Git. For a checkout path containing colons, run `node node_modules/vite/bin/vite.js` from `frontend` and `node --env-file-if-exists=.env ./bin/www` from `backend`.

### Test authentication

1. Open [local signup](http://localhost:5173/signup), sign up with an email address you control, and enter the code Cognito sends. Use **Resend Code** if needed.
2. Verify that a successful login opens your profile or events. Refresh, log out, and check that opening [your profile](http://localhost:5173/profile) redirects to login.
3. Choose **Forgot your password?**, enter the reset code and your new password, and verify that only the new password works. Configure email as an account recovery method in the Cognito pool.
4. Run `curl -i http://localhost:3000/users` and expect HTTP 401. For the success case, copy the signed-in user's Cognito `accessToken` from the browser's Session Storage and pass it as an `Authorization: Bearer` header to the same URL. Expect HTTP 200. Keep the token local. An ID token, expired token, or token from another app client should return HTTP 401.

### Google Maps on event details

Enable the [Maps Embed API](https://developers.google.com/maps/documentation/embed/embedding-map) in Google Cloud. Add a browser key as `VITE_GOOGLE_MAPS_API_KEY` in `frontend/.env.local` and restart Vite. Restrict the key to the Maps Embed API and allow the websites that load the map, such as `http://localhost:5173/*` and your production origin. For production, set the same variable at build time. The browser can see this key, so keep the website and API restrictions in place.

Open any event with an address or place name. Its details page includes a Google Maps link and displays a map when the key is configured. The link also works without a key.
