import assert from "node:assert/strict";
import { getAudioGuideScript } from "../src/lib/audio-guide/content";

const arHome = getAudioGuideScript("/", "ar");
assert.ok(arHome.includes("نايوش لو"));
assert.ok(arHome.length > 80);

const enLogin = getAudioGuideScript("/login", "en");
assert.ok(enLogin.toLowerCase().includes("sign"));

const urHome = getAudioGuideScript("/", "ur");
assert.ok(urHome.includes("نینوش"));

console.log("audio-guide content tests passed");