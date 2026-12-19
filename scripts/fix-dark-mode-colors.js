const fs = require("fs");
const path = require("path");

const files = [
"C:\\Magang\\smenet-prototype\\src\\app\\about\\history\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\about\\organization\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\about\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\account\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\events\\[id]\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\events\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\login\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\media\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\organization\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\publications\\[id]\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\publications\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\users\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\admin\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\contact\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\events\\[slug]\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\partnerships\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\people\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\app\\publications\\[slug]\\page.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\EventDetailView.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\EventEditorForm.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\HomeClient.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\MediaPicker.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\OrgFlowchart.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\PublicationDetailView.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\PublicationEditorForm.tsx",
"C:\\Magang\\smenet-prototype\\src\\components\\StatusBadge.tsx"
];

const replacements = [
  { from: /#1A232B/gi, to: "var(--ink)" },
  { from: /#42505C/gi, to: "var(--ink-secondary)" },
  { from: /#5C6975/gi, to: "var(--ink-muted)" },
  { from: /#DDD9D0/gi, to: "var(--border-hairline)" },
  { from: /#C8C3B8/gi, to: "var(--border-strong)" },
  { from: /#006AA6/gi, to: "var(--sme-blue)" },
  { from: /#005282/gi, to: "var(--sme-blue-dark)" },
  { from: /#EAF4FA/gi, to: "var(--sme-blue-soft)" },
  { from: /#BCDCEE/gi, to: "var(--sme-blue-border)" },
  { from: /#507B1B/gi, to: "var(--sme-green)" },
  { from: /#F3F1EB/gi, to: "var(--paper-muted)" },
  { from: /#FAF9F6/gi, to: "var(--paper)" },
  { from: /#C6DDA7/gi, to: "var(--sme-green-border)" },
  { from: /#EEF6E4/gi, to: "var(--sme-green-soft)" },
  { from: /#D6D1C7/gi, to: "var(--border-strong)" },
  { from: /#6C7781/gi, to: "var(--ink-secondary)" },
  { from: /#7D8892/gi, to: "var(--ink-muted)" },
  { from: /#FDF3E3/gi, to: "var(--paper-muted)" }, // Fallback for closed badge
  { from: /#7A4906/gi, to: "var(--ink-secondary)" }, // Fallback for closed badge text
  { from: /#E7CB97/gi, to: "var(--border-strong)" }, // Fallback for closed badge border
  { from: /#B26B09/gi, to: "var(--sme-blue-dark)" }, // Fallback for closed badge dot (using blue-dark)
  { from: /#EEF0F2/gi, to: "var(--paper-muted)" }, // Fallback for draft badge
  { from: /#3F4D59/gi, to: "var(--ink-secondary)" }, // Fallback for draft badge text
  { from: /#CFD6DD/gi, to: "var(--border-hairline)" }, // Fallback for draft badge border
  { from: /#2E3A44/gi, to: "var(--ink)" }, // Fallback for dark body text
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, "utf8");
  let newContent = content;
  
  replacements.forEach(r => {
    // We only replace if its inside text-[#...], bg-[#...], border-[#...] or similar Tailwind arbitrary values
    // Or if its a direct hex in a string (less safe but mostly used in className)
    newContent = newContent.replace(r.from, r.to);
  });
  
  if (newContent !== content) {
    fs.writeFileSync(file, newContent, "utf8");
    console.log(`Updated: ${file}`);
  }
});
