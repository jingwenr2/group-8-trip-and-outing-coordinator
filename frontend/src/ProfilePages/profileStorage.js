export function profileKey(email) {
  return `groupgo-profile:${email.trim().toLowerCase()}`;
}

export function readProfile(email) {
  try {
    const profile = JSON.parse(localStorage.getItem(profileKey(email)));
    return profile && typeof profile.name === "string" && profile.name.trim()
      && ["location", "bio", "interests"].every((field) => typeof profile[field] === "string")
      ? profile : null;
  } catch {
    return null;
  }
}
