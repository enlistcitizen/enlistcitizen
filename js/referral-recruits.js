const section = document.querySelector("#referral-list");
const field = section.querySelector("input");
const told = section.querySelector("output");
const letters = section.querySelector(".letters");
const steps = { ArrowRight: 1, ArrowLeft: -1 };
const written = (number) => number.toLocaleString("en-US");

const lists = [...section.querySelectorAll("[role=tab]")].map((tab) => {
  const panel = document.getElementById(tab.getAttribute("aria-controls"));
  const parts = [...panel.children].map((box) => ({
    box,
    letter: box.dataset.letter,
    players: [...box.querySelectorAll("li")].map((row) => ({ row, name: row.textContent.toLowerCase() })),
  }));
  return { tab, panel, parts, total: parts.reduce((sum, { players }) => sum + players.length, 0) };
});

let chosen = lists[0];
let letter = "A";

const hide = (element, state) => {
  if (state) element.setAttribute("hidden", "until-found");
  else element.removeAttribute("hidden");
};

const search = (wanted) => {
  for (const list of lists) {
    list.found = 0;
    for (const part of list.parts) {
      part.found = 0;
      for (const { row, name } of part.players) {
        row.hidden = !name.includes(wanted);
        if (!row.hidden) part.found += 1;
      }
      list.found += part.found;
    }
  }
};

const report = (wanted) => {
  const other = lists.find((list) => list !== chosen);
  const here = wanted ? chosen.found : (chosen.parts.find((part) => part.letter === letter)?.players.length ?? 0);
  if (here || !wanted) return `${written(here)} of ${written(chosen.total)} ${chosen.tab.id}`;
  if (other.found) return `None in ${chosen.tab.id}, ${written(other.found)} in ${other.tab.id}`;
  return "Not found. Search for the name at the end of the RSI profile URL, not the display name.";
};

const draw = () => {
  const wanted = field.value.trim().toLowerCase().split("/").filter(Boolean).at(-1) ?? "";
  search(wanted);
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
  choose(list);
});

section.addEventListener("click", ({ target }) => {
  if (target.matches(".names a")) target.target = "_blank";
});

for (const part of section.querySelectorAll(".sides, .finder")) part.hidden = false;
field.addEventListener("input", draw);
draw();
section.classList.add("ready");
