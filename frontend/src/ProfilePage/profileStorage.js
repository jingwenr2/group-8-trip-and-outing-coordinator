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
      birthday: typeof profile.birthday === "string" ? profile.birthday : "",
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
    birthday: profile.birthday,
    preferences: profile.preferences,
    photo: profile.photo,
  }));
}
