import React from "react";

// Directory of people the app knows about. Filled from the API when signed
// in, or from the static fallback data when the API is unreachable.
export const directory = { people: [], me: { id: "me", name: "أنت", username: "my_username", bio: "أضف نبذة عنك هنا", friends: 0, followers: 0 } };
export function setDirectory(people, me) { directory.people = people; if (me) directory.me = me; }
export function getPeople() { return directory.people; }
export function personById(id) { return id === "me" ? directory.me : directory.people.find((p) => p.id === id); }
