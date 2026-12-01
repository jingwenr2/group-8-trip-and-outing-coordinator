import { accessToken } from "../AuthPages/accounts";

async function requestProfile(method, profile) {
  const token = await accessToken();
  const response = await fetch("/api/users/me", {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(profile && { "Content-Type": "application/json" }),
    },
    body: profile ? JSON.stringify(profile) : undefined,
  });
  if (method === "GET" && response.status === 404) return null;
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || "The profile service is unavailable. Please try again.");
  }
  return response.json();
}

export function readProfile() {
  return requestProfile("GET");
}

export function saveProfile(profile) {
  return requestProfile("PUT", profile);
}

export async function loadProfile(email, draft) {
  const existing = await readProfile();
  if (existing) return existing;

  let legacy = null;
  if (!draft) {
    try {
      legacy = JSON.parse(localStorage.getItem(`groupgo-profile:${email.trim().toLowerCase()}`));
    } catch {
      // Profile storage can still work if the browser has blocked local storage.
    }
  }
  const profile = draft || legacy;
  if (typeof profile?.name !== "string" || !profile.name.trim()) return null;
  return requestProfile("POST", {
    name: profile.name,
    age: profile.age ?? "",
    birthdate: typeof profile.birthdate === "string" ? profile.birthdate : "",
    mbti: typeof profile.mbti === "string" ? profile.mbti : "",
    aboutMe: typeof profile.aboutMe === "string" ? profile.aboutMe : "",
    preferences: Array.isArray(profile.preferences) ? profile.preferences : [],
    photo: typeof profile.photo === "string" ? profile.photo : "",
  });
}
