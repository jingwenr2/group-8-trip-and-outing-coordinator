// Keep user-created details in the fragment so the static host receives only /.
export function inviteLink(origin, event, defaults) {
  const url = new URL("/", origin);
  const params = new URLSearchParams({ invite: event.id });
  if (!defaults.some(item => item.id === event.id)) {
    const { name, date, location, category, description, activities } = event;
    params.set("details", JSON.stringify({ name, date, location, category, description,
      activities: (activities || []).map(({ name, time, description }) => ({ name, time, description }))
    }));
  }
  url.hash = params.toString();
  return url.href;
}

export function readInvite(hash, defaults) {
  const params = new URLSearchParams(hash.slice(1));
  const id = Number(params.get("invite"));
  if (!Number.isSafeInteger(id) || id <= 0) return;
  const known = defaults.find(item => item.id === id);
  if (known) return known;
  try {
    const { name, date, location, category, description, activities } = JSON.parse(params.get("details"));
    const valid = fields => fields.every(value => value === undefined || typeof value === "string");
    if (!valid([name, date, location, category, description]) || !name?.trim() ||
        !Array.isArray(activities) || !activities.every(a => a && valid([a.name, a.time, a.description]))) return;
    return { id, name, date, location, category, description,
      activities: activities.map(({ name, time, description }, index) => ({ id: index, name, time, description }))
    };
  } catch {
    return undefined;
  }
}
