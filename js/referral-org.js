const host = document.querySelector(".old-org");
const steps = { ArrowRight: 1, ArrowLeft: -1 };

if (!host.shadowRoot) host.attachShadow({ mode: "open" }).append(host.querySelector("template").content);
const page = host.shadowRoot;

const show = (tabs, chosen) => {
  for (const tab of tabs) {
    const on = tab === chosen;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    page.getElementById(tab.getAttribute("aria-controls")).hidden = !on;
  }
};

for (const list of page.querySelectorAll("[role=tablist]")) {
  const tabs = [...list.children];
  show(tabs, tabs[0]);
  for (const [at, tab] of tabs.entries()) {
    tab.addEventListener("click", () => show(tabs, tab));
    tab.addEventListener("keydown", (event) => {
      const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs.at(-1) : steps[event.key] && tabs.at((at + steps[event.key]) % tabs.length);
      if (next) {
        event.preventDefault();
        show(tabs, next);
        next.focus();
      }
    });
  }
}

const members = [...page.querySelectorAll(".crowd li")];
const names = page.getElementById("names");
const count = page.querySelector("output");
const everyone = count.textContent;
names.addEventListener("input", () => {
  const wanted = names.value.trim().toLowerCase();
  let found = 0;
  for (const member of members) {
    member.hidden = ![...member.querySelectorAll("b, span")].some((name) => name.textContent.toLowerCase().includes(wanted));
    found += member.hidden ? 0 : 1;
  }
  count.textContent = wanted ? `${found} of ${members.length} names` : everyone;
});
