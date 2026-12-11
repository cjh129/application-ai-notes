const content = document.querySelector("#note-content");
const toc = document.querySelector("#toc");
const source = document.body.dataset.source || content?.dataset.source;
const embeddedSource = document.querySelector("#markdown-source");

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function safeHref(value) {
  const url = value.trim();
  if (/^(https?:|mailto:|#)/i.test(url)) return url;
  if (/^\.{0,2}\//.test(url) || /^[\w.-]+(\/|$)/.test(url)) {
    return url.replace(/\.md(?=#|$)/, ".html").replace(/\.\.\/README\.html$/, "../index.html");
  }
  return "#";
}

function inlineMarkdown(value) {
  const codeSpans = [];
  let html = escapeHtml(value).replace(/`([^`]+)`/g, (_, code) => {
    const token = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(`<code>${code}</code>`);
    return token;
  });

  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const target = safeHref(href);
    const external = /^https?:/i.test(target) ? ' target="_blank" rel="noreferrer"' : "";
    return `<a href="${target}"${external}>${label}</a>`;
  });
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  for (let index = 0; index < codeSpans.length; index += 1) {
    html = html.replace(`\u0000CODE${index}\u0000`, codeSpans[index]);
  }
  return html;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const output = [];
  const usedIds = new Map();
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const language = line.slice(3).trim();
      const code = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) {
        code.push(lines[index]);
        index += 1;
      }
      index += index < lines.length ? 1 : 0;
      const languageAttribute = language ? ` class="language-${escapeHtml(language)}"` : "";
      output.push(`<pre><code${languageAttribute}>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const baseId = slugify(text) || `section-${index + 1}`;
      const count = usedIds.get(baseId) || 0;
      const id = count ? `${baseId}-${count + 1}` : baseId;
      usedIds.set(baseId, count + 1);
      output.push(`<h${level} id="${id}">${inlineMarkdown(text)}</h${level}>`);
      index += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      output.push("<hr>");
      index += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quote = [];
      while (index < lines.length && (lines[index].startsWith("> ") || lines[index] === ">")) {
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      output.push(`<blockquote><p>${quote.map(inlineMarkdown).join("<br>")}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^[-*]\s+/, ""));
        index += 1;
      }
      output.push(`<ul>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      output.push(`<ol>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ol>`);
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^(#{1,3})\s+/.test(lines[index]) &&
      !/^```/.test(lines[index]) &&
      !/^[-*]\s+/.test(lines[index]) &&
      !/^\d+\.\s+/.test(lines[index]) &&
      !lines[index].startsWith("> ")
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    output.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
  }

  return output.join("\n");
}

function buildToc() {
  if (!toc) return;
  const headings = [...content.querySelectorAll("h2, h3")];
  if (!headings.length) {
    toc.innerHTML = '<p class="toc-empty">暂无小节</p>';
    return;
  }

  toc.innerHTML = `<ol>${headings
    .map((heading) => {
      const levelClass = heading.tagName === "H3" ? ' class="is-sub"' : "";
      return `<li${levelClass}><a href="#${heading.id}">${escapeHtml(heading.textContent)}</a></li>`;
    })
    .join("")}</ol>`;
}

async function loadNotes() {
  if (!content || (!source && !embeddedSource)) return;

  try {
    let markdown = "";
    if (source) {
      try {
        const response = await fetch(source, { cache: "no-cache" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        markdown = await response.text();
      } catch (fetchError) {
        markdown = embeddedSource?.textContent.trim() || "";
        if (!markdown) throw fetchError;
      }
    } else {
      markdown = embeddedSource?.textContent.trim() || "";
    }
    content.innerHTML = renderMarkdown(markdown);
    content.classList.add("markdown");
    content.setAttribute("aria-busy", "false");
    const title = content.querySelector("h1")?.textContent;
    if (title) document.title = `${title}｜学习笔记`;
    buildToc();
    document.dispatchEvent(new CustomEvent("notesrendered"));
  } catch (error) {
    content.innerHTML = `<p class="load-error">笔记加载失败：${escapeHtml(error.message)}</p>`;
    content.setAttribute("aria-busy", "false");
  }
}

loadNotes();
