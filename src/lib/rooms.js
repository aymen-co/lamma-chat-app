import React from "react";

export function makeRoom(o) {
  return {
    members: 0, isLive: false, isVoice: false, privacy: "public", password: "",
    allowImages: true, allowVoiceMsg: true, slowMode: false, approvalToJoin: false,
    description: "", ownerId: "u1", participants: [], messages: [],
    ...o,
  };
}
