import { Amplify } from "aws-amplify";
import {
  confirmResetPassword, confirmSignUp, fetchAuthSession, resendSignUpCode,
  resetPassword, signIn, signOut, signUp,
} from "aws-amplify/auth";
import { cognitoUserPoolsTokenProvider } from "aws-amplify/auth/cognito";
import { sessionStorage as tokenStorage } from "aws-amplify/utils";

const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID?.trim();
const userPoolClientId = import.meta.env.VITE_COGNITO_APP_CLIENT_ID?.trim();
const configured = Boolean(userPoolId && userPoolClientId);

if (configured) {
  Amplify.configure({
    Auth: { Cognito: { userPoolId, userPoolClientId, loginWith: { email: true } } },
  });
  cognitoUserPoolsTokenProvider.setKeyValueStorage(tokenStorage);
}

function requireConfig() {
  if (!configured) throw new Error("Cognito is not configured. Set the user pool ID and app client ID to continue.");
}

export async function register(email, password) {
  requireConfig();
  return signUp({ username: email, password, options: { userAttributes: { email } } });
}

export async function confirmEmail(email, code) {
  requireConfig();
  return confirmSignUp({ username: email, confirmationCode: code });
}

export async function requestCode(email) {
  requireConfig();
  return resendSignUpCode({ username: email });
}

export async function authenticate(email, password) {
  requireConfig();
  return signIn({ username: email, password });
}

export async function requestPasswordReset(email) {
  requireConfig();
  return resetPassword({ username: email });
}

export async function changePasswordWithCode(email, code, password) {
  requireConfig();
  await confirmResetPassword({ username: email, confirmationCode: code, newPassword: password });
}

export async function signedInEmail() {
  if (!configured) return "";
  const { tokens } = await fetchAuthSession();
  const email = tokens?.idToken?.payload.email;
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export async function endSession() {
  if (configured) await signOut();
}

export async function accessToken() {
  requireConfig();
  const { tokens } = await fetchAuthSession();
  if (!tokens?.accessToken) throw new Error("Log in to access your profile.");
  return tokens.accessToken.toString();
}
