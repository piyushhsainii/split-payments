import fs from "fs";
import path from "path";

function walk(dir, callback) {
  fs.readdirSync(dir).forEach((f) => {
    let dirPath = path.join(dir, f);
    if (!fs.statSync(dirPath).isDirectory()) {
      callback(dirPath);
    }
  });
}

const dir = "./components";
walk(dir, (file) => {
  if (file.endsWith(".tsx") && !file.includes("dashboard")) {
    let content = fs.readFileSync(file, "utf8");
    // For standard string replaces
    content = content.replace(/brand-white/g, "sys-bg");
    content = content.replace(/brand-black/g, "sys-text");
    content = content.replace(/brand-gray/g, "sys-gray");
    content = content.replace(/brand-muted/g, "sys-muted");
    fs.writeFileSync(file, content, "utf8");
  }
});
