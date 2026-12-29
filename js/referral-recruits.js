const section = document.querySelector("#referral-list");
const field = section.querySelector("input");
const told = section.querySelector("output");
const letters = section.querySelector(".letters");
const steps = { ArrowRight: 1, ArrowLeft: -1 };
const written = (number) => number.toLocaleString("en-US");

const lists = [...section.querySelectorAll("[role=tab]")].map((tab) => {
  const panel = document.getElementById(tab.getAttribute("aria-controls"));
  const parts = [...panel.querySelectorAll(".letter")].map((box) => ({ box, letter: box.dataset.letter, total: box.querySelector("ul").childElementCount }));
  return { tab, panel, parts, total: parts.reduce((sum, part) => sum + part.total, 0) };
});

let chosen = lists[0];
let letter = "A";
let typed = 0;

const hide = (element, state) => {
  if (state) element.setAttribute("hidden", "until-found");
  else element.removeAttribute("hidden");
};

const readNames = () => {
  for (const { parts } of lists) {
    for (const part of parts) part.players ??= [...part.box.querySelectorAll("li")].map((row) => ({ row, name: row.textContent.toLowerCase(), shown: true }));
  }
};

const search = (wanted) => {
  if (wanted) readNames();
  for (const list of lists) {
    list.found = 0;
    for (const part of list.parts) {
      part.found = wanted ? 0 : part.total;
      for (const player of part.players ?? []) {
        const matches = player.name.includes(wanted);
        if (matches && wanted) part.found += 1;
        const shown = matches || list !== chosen;
        if (shown === player.shown) continue;
        player.row.hidden = !shown;
        player.shown = shown;
      }
      list.found += part.found;
    }
  }
};

const report = (wanted) => {
  const other = lists.find((list) => list !== chosen);
  const here = wanted ? chosen.found : (chosen.parts.find((part) => part.letter === letter)?.total ?? 0);
  if (here || !wanted) return `${written(here)} of ${written(chosen.total)} ${chosen.tab.id}`;
  if (other.found) return `None in ${chosen.tab.id}, ${written(other.found)} in ${other.tab.id}`;
  return "Not found. Search for the name at the end of the RSI profile URL, not the display name.";
};

const draw = () => {
  const wanted = field.value.trim().toLowerCase().split("/").filter(Boolean).at(-1) ?? "";
  search(wanted);
  section.classList.toggle("finding", Boolean(wanted));
  for (const list of lists) {
    const on = list === chosen;
    list.tab.setAttribute("aria-selected", String(on));
    list.tab.tabIndex = on ? 0 : -1;
    list.tab.querySelector(".value").textContent = written(list.found);
    hide(list.panel, !on);
    for (const part of list.parts) hide(part.box, wanted ? !part.found : part.letter !== letter);
  }
  for (const button of letters.children) button.setAttribute("aria-pressed", String(!wanted && button.value === letter));
  told.textContent = report(wanted);
};

const choose = (list) => {
  chosen = list;
  draw();
};

for (const [at, list] of lists.entries()) {
  list.tab.addEventListener("click", () => choose(list));
  list.tab.addEventListener("keydown", (event) => {
    const next = event.key === "Home" ? lists[0] : event.key === "End" ? lists.at(-1) : steps[event.key] && lists.at((at + steps[event.key]) % lists.length);
    if (!next) return;
    event.preventDefault();
    choose(next);
    next.tab.focus();
  });
}

for (const value of ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]) {
  const button = Object.assign(document.createElement("button"), { type: "button", value, textContent: value });
  if (value === "#") button.ariaLabel = "Numbers and signs";
  button.addEventListener("click", () => {
    letter = value;
    field.value = "";
    draw();
  });
  letters.append(button);
}

section.addEventListener("beforematch", ({ target }) => {
  const list = lists.find(({ panel }) => panel.contains(target));
  letter = target.dataset.letter ?? letter;
  field.value = "";
  choose(list);
});

section.addEventListener("click", ({ target }) => {
  if (target.matches(".names a")) target.target = "_blank";
});

for (const part of section.querySelectorAll(".sides, .finder")) part.hidden = false;
field.addEventListener("focus", () => (window.requestIdleCallback ?? setTimeout)(readNames), { once: true });
field.addEventListener("input", () => {
  typed += 1;
  const now = typed;
  requestAnimationFrame(() => setTimeout(() => {
    if (now === typed) draw();
  }));
});
draw();
section.classList.add("ready");
