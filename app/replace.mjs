import fs from "fs";
import path from "path";

function walk(dir, callback) {
  fs.readdirSync(dir).forEach((f) => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
  });
}

const dirs = ["./components/dashboard", "./app/dashboard"];
dirs.forEach((dir) => {
  walk(dir, (file) => {
    if (file.endsWith(".tsx")) {
      let content = fs.readFileSync(file, "utf8");
      content = content.replace(/\[#0B0F0C\]/g, "sys-bg");
      content = content.replace(/\[#111612\]/g, "sys-bg-alt");
      content = content.replace(/\[#F7F8F4\]/g, "sys-text");
      content = content.replace(/\[#E7E7E2\]/g, "sys-gray");
      content = content.replace(/\[#7B7F7A\]/g, "sys-muted");

      content = content.replace(/"#0B0F0C"/g, '"var(--bg-primary)"');
      content = content.replace(/"#111612"/g, '"var(--bg-secondary)"');
      content = content.replace(/"#F7F8F4"/g, '"var(--text-primary)"');
      content = content.replace(/"#E7E7E2"/g, '"var(--color-gray)"');
      content = content.replace(/"#7B7F7A"/g, '"var(--text-muted)"');

      fs.writeFileSync(file, content, "utf8");
    }
  });
});
