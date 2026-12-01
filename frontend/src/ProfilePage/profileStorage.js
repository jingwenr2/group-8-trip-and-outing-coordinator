function profileKey(email) {
  return `groupgo-profile:${email.trim().toLowerCase()}`;
}

export function readProfile(email) {
  try {
    const profile = JSON.parse(localStorage.getItem(profileKey(email)));
    if (!profile || typeof profile.name !== "string" || !profile.name.trim()) return null;
    return {
      name: profile.name,
      age: profile.age ?? "",
      birthdate: typeof profile.birthdate === "string" ? profile.birthdate : "",
      mbti: typeof profile.mbti === "string" ? profile.mbti : "",
      aboutMe: typeof profile.aboutMe === "string" ? profile.aboutMe : "",
      preferences: Array.isArray(profile.preferences) ? profile.preferences : [],
      photo: typeof profile.photo === "string" ? profile.photo : "",
    };
  } catch {
    return null;
  }
}

export function saveProfile(email, profile) {
  localStorage.setItem(profileKey(email), JSON.stringify({
    name: profile.name,
    age: profile.age,
    birthdate: profile.birthdate,
    mbti: profile.mbti,
    aboutMe: profile.aboutMe,
    preferences: profile.preferences,
    photo: profile.photo,
  }));
}
