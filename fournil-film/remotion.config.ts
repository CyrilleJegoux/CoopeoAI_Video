import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

// Les fichiers fournis (éclair, logo, musique…) sont lus directement dans assets/.
Config.setPublicDir("./assets");
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setCrf(17);
Config.setOverwriteOutput(true);

// Dans l'environnement cloud, Chromium est déjà installé. Ailleurs, Remotion
// télécharge lui-même son navigateur.
const chromiumCloud = "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(chromiumCloud)) Config.setBrowserExecutable(chromiumCloud);
