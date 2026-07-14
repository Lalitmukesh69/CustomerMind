const fs = require("fs");
const path = require("path");

const outDir = path.join(__dirname, "out");
const templatesDir = path.join(__dirname, "..", "cli", "templates", "dashboard");
const assetsDir = path.join(templatesDir, "assets");

// Helper to copy directory recursively
function copyDirSync(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function main() {
  console.log("Post-processing static export...");
  
  if (!fs.existsSync(outDir)) {
    console.error("Build output 'out/' not found!");
    process.exit(1);
  }

  // Create clean target template folders
  if (fs.existsSync(templatesDir)) {
    fs.rmSync(templatesDir, { recursive: true, force: true });
  }
  fs.mkdirSync(templatesDir, { recursive: true });
  fs.mkdirSync(assetsDir, { recursive: true });

  // 1. Process and copy index.html
  const indexPath = path.join(outDir, "index.html");
  let html = fs.readFileSync(indexPath, "utf-8");
  
  // Replace relative next routes with asset prefix paths
  html = html.replaceAll("./_next/", "./assets/_next/");
  
  const targetIndexPath = path.join(templatesDir, "index.html");
  fs.writeFileSync(targetIndexPath, html, "utf-8");
  console.log("Post-processed and wrote index.html");

  // 2. Copy next assets
  const srcNext = path.join(outDir, "_next");
  const destNext = path.join(assetsDir, "_next");
  copyDirSync(srcNext, destNext);
  console.log("Copied static assets to templates/dashboard/assets/");

  // 3. Copy root images/icons
  const assetFiles = ["favicon.ico", "file.svg", "globe.svg", "next.svg", "vercel.svg", "window.svg"];
  for (const file of assetFiles) {
    const srcPath = path.join(outDir, file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(assetsDir, file));
    }
  }
  console.log("Post-processing complete!");
}

main();
