const PER_PAGE = 10;
const form = document.querySelector(".news-tools");
const list = document.querySelector(".news");
const numbers = document.querySelector(".pages ul");
const told = form.querySelector("output");
const heading = document.querySelector("h1");
const [news] = heading.textContent.split(" - Page ");
const siteName = document.title.replace(heading.textContent, "");
const front = form.getAttribute("action");
const fields = ["search", "keyword", "sort"];
const here = location.pathname;
const wide = matchMedia("(min-width: 768px)");
const sheets = Array.from({ length: Number(numbers.parentElement.dataset.pages) }, (_, at) => (at ? `${front}${at + 1}/` : front));

const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const read = () => {
  const given = new URLSearchParams(location.search);
  const state = Object.fromEntries(fields.map((name) => [name, given.get(name) ?? ""]));
  const page = Number(given.get("page"));
  state.page = Number.isInteger(page) && page > 0 ? page : Math.max(1, sheets.indexOf(location.pathname) + 1);
  return state;
};

const addressOf = (state, page) => {
  const asked = new URLSearchParams(fields.filter((name) => state[name]).map((name) => [name, state[name]]));
  if (!asked.toString()) return sheets[page - 1] ?? front;
  if (page > 1) asked.set("page", page);
  return `${front}?${asked}`;
};

const namePage = (page, pages) => {
  heading.textContent = page > 1 ? `${news} - Page ${page} of ${pages}` : news;
  document.title = heading.textContent + siteName;
};

const postsIn = (page) => [...page.querySelectorAll(".news > li")];

let posts;
const load = () => {
  posts ??= Promise.all(sheets.map(async (address) => {
    if (address === here) return postsIn(document);
    const answer = await fetch(address);
    if (!answer.ok) throw new Error(answer.status);
    return postsIn(new DOMParser().parseFromString(await answer.text(), "text/html"));
  })).then((found) => found.flat().map((tile) => ({
    tile,
    published: Date.parse(tile.dataset.published),
    keywords: tile.dataset.keywords.split("|"),
    text: plain(`${tile.querySelector("h2").textContent} ${tile.dataset.about} ${tile.dataset.keywords}`),
  })));
  return posts;
};

const link = (state, page, label, sign) => {
  const made = Object.assign(document.createElement("a"), { href: addressOf(state, page) });
  if (sign) {
    made.ariaLabel = label;
    made.innerHTML = `<svg class="i" viewBox="0 0 320 512" width="10" height="16" aria-hidden="true"><use href="/images/icons.svg#chevron-${sign}"/></svg>`;
  } else {
    made.textContent = label;
    if (page === state.page) made.setAttribute("aria-current", "page");
  }
  const place = document.createElement("li");
  place.append(made);
  return place;
};

const gap = () => {
  const place = document.createElement("li");
  const dots = document.createElement("span");
  dots.setAttribute("aria-hidden", "true");
  dots.textContent = "…";
  place.append(dots);
  return place;
};

const row = (state, pages) => {
  const { page } = state;
  const shown = Array.from({ length: pages }, (_, at) => at + 1).filter((at) => pages <= 7 || at === 1 || at === pages || Math.abs(at - page) <= 1 || (page <= 4 && at <= 5) || (page >= pages - 3 && at >= pages - 4));
  return shown.flatMap((at, index) => [...(index && at - shown[index - 1] > 1 ? [gap()] : []), link(state, at, at)]);
};

const fitSize = (tile) => {
  const image = tile.querySelector("img");
  const source = tile.querySelector("source");
  const width = Math.max(image.clientWidth, (image.clientHeight * image.getAttribute("width")) / image.getAttribute("height"));
  source.sizes = source.sizes.replace(/[\d.]+vw$/, `${Math.ceil((100 * width) / innerWidth)}vw`);
};

const draw = async (state) => {
  for (const name of fields) if (form.elements[name].value !== state[name]) form.elements[name].value = state[name];
  let all;
  try {
    all = await load();
  } catch {
    posts = undefined;
    told.textContent = "The posts did not load. Please try again.";
    list.classList.remove("waiting");
    return;
  }
  const words = plain(state.search).split(" ");
  const found = all.filter(({ text, keywords }) => words.every((word) => text.includes(word)) && (!state.keyword || keywords.includes(state.keyword)));
  found.sort((a, b) => (state.sort === "oldest" ? a.published - b.published : b.published - a.published));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(state.page, pages);
  const now = { ...state, page };
  list.replaceChildren(...found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(({ tile }) => tile));
  list.classList.toggle("front", page === 1);
  if (wide.matches) [...list.children].forEach(fitSize);
  form.classList.toggle("none", !found.length);
  list.classList.remove("waiting");
  numbers.replaceChildren(
    ...(page > 1 ? [link(now, page - 1, "Previous page", "left")] : []),
    ...row(now, pages),
    ...(page < pages ? [link(now, page + 1, "Next page", "right")] : []),
  );
  numbers.parentElement.hidden = pages === 1;
  namePage(page, pages);
  told.textContent = found.length ? `${found.length} ${found.length === 1 ? "post" : "posts"}` : words[0] || !state.keyword ? "No posts found" : "No posts yet";
};

const go = (state, how) => {
  history[how](null, "", addressOf(state, state.page));
  return draw(state);
};

const asked = () => ({ ...Object.fromEntries(new FormData(form)), page: 1 });

form.addEventListener("submit", (event) => {
  event.preventDefault();
  go(asked(), "replaceState");
});
form.addEventListener("focusin", () => load().catch(() => { posts = undefined; }), { once: true });
form.elements.search.addEventListener("input", () => go(asked(), "replaceState"));
for (const name of ["keyword", "sort"]) form.elements[name].addEventListener("change", () => go(asked(), "pushState"));

numbers.addEventListener("click", async (event) => {
  const target = event.target.closest("a");
  if (!target?.search || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  history.pushState(null, "", target.href);
  await draw(read());
  form.scrollIntoView();
  list.focus({ preventScroll: true });
});

addEventListener("popstate", () => draw(read()));

form.hidden = false;
namePage(sheets.indexOf(here) + 1, sheets.length);
if (location.search) {
  const state = read();
  if (fields.some((name) => state[name])) {
    list.classList.add("waiting");
    draw(state);
  }
}
