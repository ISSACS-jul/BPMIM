import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const versionFile = path.join(root, "VERSION");

if (!fs.existsSync(versionFile)) {
  console.error("ERROR: No se encontró el archivo VERSION en la raíz del proyecto.");
  process.exit(1);
}

const raw = fs.readFileSync(versionFile, "utf8").trim();
const version = raw.replace(/^v/i, "");

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`ERROR: Versión inválida en VERSION: "${raw}". Usa formato SemVer, por ejemplo 0.3.5`);
  process.exit(1);
}

const updated = [];

function writeIfChanged(relPath, nextContent) {
  const fullPath = path.join(root, relPath);
  const prevContent = fs.readFileSync(fullPath, "utf8");
  if (prevContent !== nextContent) {
    fs.writeFileSync(fullPath, nextContent, "utf8");
    updated.push(relPath);
  }
}

// 1. package.json
{
  const rel = "package.json";
  const fullPath = path.join(root, rel);
  if (fs.existsSync(fullPath)) {
    const pkg = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    pkg.version = version;
    writeIfChanged(rel, JSON.stringify(pkg, null, 2) + "\n");
  }
}

// 2. package-lock.json (si existe)
{
  const rel = "package-lock.json";
  const fullPath = path.join(root, rel);
  if (fs.existsSync(fullPath)) {
    const lock = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    lock.version = version;
    if (lock.packages && lock.packages[""]) {
      lock.packages[""].version = version;
    }
    writeIfChanged(rel, JSON.stringify(lock, null, 2) + "\n");
  }
}

// 3. src-tauri/tauri.conf.json
{
  const rel = "src-tauri/tauri.conf.json";
  const fullPath = path.join(root, rel);
  if (fs.existsSync(fullPath)) {
    const tauriConf = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    tauriConf.version = version;
    writeIfChanged(rel, JSON.stringify(tauriConf, null, 2) + "\n");
  }
}

// 4. src-tauri/Cargo.toml (solo la versión en [package])
{
  const rel = "src-tauri/Cargo.toml";
  const fullPath = path.join(root, rel);
  if (fs.existsSync(fullPath)) {
    const toml = fs.readFileSync(fullPath, "utf8");
    const nextToml = toml.replace(
      /(\[package\][\s\S]*?^version\s*=\s*")[^"]*(")/m,
      `$1${version}$2`
    );
    writeIfChanged(rel, nextToml);
  }
}

// 5. src-tauri/Cargo.lock (si existe, solo el paquete bpmim)
{
  const rel = "src-tauri/Cargo.lock";
  const fullPath = path.join(root, rel);
  if (fs.existsSync(fullPath)) {
    const lock = fs.readFileSync(fullPath, "utf8");
    const nextLock = lock.replace(
      /(\[\[package\]\]\r?\nname\s*=\s*"bpmim"\r?\nversion\s*=\s*")[^"]*(")/m,
      `$1${version}$2`
    );
    writeIfChanged(rel, nextLock);
  }
}

if (updated.length > 0) {
  console.log(`Versión sincronizada a ${version} en: ${updated.join(", ")}`);
} else {
  console.log(`Todos los archivos ya están en la versión ${version}.`);
}
