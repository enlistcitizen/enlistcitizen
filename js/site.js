const NOTICE = `Thank you for visiting! By using this site, you agree with these <a href="/terms-of-service/" aria-label="Terms of Service">terms</a> and <a href="/privacy-policy/" aria-label="Privacy Policy">policy</a>.`;

const all = (selector, within = document) => [...within.querySelectorAll(selector)];
const one = (selector, within = document) => within.querySelector(selector);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);
const handheld = mobile || matchMedia("(pointer: coarse)").matches;
const wide = matchMedia("(min-width: 1025px) and (hover: hover)");

const addScript = (src) => document.head.append(Object.assign(document.createElement("script"), { src, async: true }));

const whenLoaded = (run) => {
  if (document.readyState === "complete") run();
  else addEventListener("load", run, { once: true });
};

const whenSeen = (elements, rootMargin, run) => {
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      run(target);
    }
  }, { rootMargin });
  for (const element of elements) watcher.observe(element);
};

const setUpOldBrowsers = () => {
  if (CSS.supports("selector(:has(a))")) return;
  for (const part of all(".part")) part.classList.add(all(":scope > .text", part).length > 1 ? "two-texts" : "one-text");
  for (const story of all(".in + .story")) story.previousElementSibling.classList.add("before-story");
  for (const first of all(".era > ol > .odd:first-child")) first.closest(".era").classList.add("odd-first");
};

const setUpMenu = () => {
  const header = one(".head");
  const menu = one("#menu");
  const bars = Object.assign(document.createElement("button"), { type: "button", className: "bars", ariaLabel: "Menu", hidden: true });
  bars.setAttribute("aria-controls", "menu");
  bars.append(document.createElement("span"));
  one(".bars").replaceWith(bars);
  const arrow = one("button", menu);
  const entry = arrow.parentElement;
  const row = matchMedia("(min-width: 800px)");
  const switches = all('link[rel="stylesheet"]')
    .filter(({ href }) => href.startsWith(location.origin))
    .flatMap(({ sheet }) => [...(sheet?.cssRules ?? [])])
    .filter((rule) => rule.media?.mediaText.includes("(min-width: 800px)"))
    .map((rule) => [rule.media, rule.media.mediaText]);
  let need = 0;
  const inRow = () => row.matches && !need;
  const isOpen = (button) => button.getAttribute("aria-expanded") === "true";
  const open = (state) => {
    header.classList.toggle("open", state);
    bars.setAttribute("aria-expanded", state);
  };
  const unfold = (state) => arrow.setAttribute("aria-expanded", state);
  const leave = (target) => {
    if (!header.contains(target)) open(false);
    if (inRow() && !entry.contains(target)) unfold(false);
  };
  const fold = (width) => {
    const change = !need !== !width;
    need = width;
    if (!change) return;
    for (const [media, text] of switches) media.mediaText = !width ? text : text.startsWith("not all") ? "all" : "not all";
    open(false);
    unfold(false);
  };
  const fit = () => {
    if (!switches.length || need > header.clientWidth) return;
    fold(0);
    const over = row.matches ? menu.getBoundingClientRect().right - header.getBoundingClientRect().right + parseFloat(getComputedStyle(header).paddingRight) : 0;
    fold(over > 0.5 ? header.clientWidth + Math.ceil(over) : 0);
  };
  open(false);
  fit();
  addEventListener("resize", fit);
  bars.addEventListener("click", () => open(!isOpen(bars)));
  arrow.addEventListener("click", () => unfold(!isOpen(arrow)));
  menu.addEventListener("click", ({ target }) => {
    if (target.closest("a")) open(false);
  });
  document.addEventListener("click", ({ target }) => leave(target));
  header.addEventListener("focusout", ({ relatedTarget }) => {
    if (relatedTarget) leave(relatedTarget);
  });
  document.addEventListener("keydown", ({ key }) => {
    if (key !== "Escape") return;
    const [button, inside] = inRow() ? [arrow, arrow.nextElementSibling] : [bars, menu];
    const back = inside.contains(document.activeElement);
    if (inRow()) {
      unfold(false);
      entry.classList.toggle("shut", entry.matches(":hover"));
    } else {
      open(false);
    }
    if (back) button.focus();
  });
  entry.addEventListener("pointerleave", () => entry.classList.remove("shut"));

  const links = all("#menu a").filter((link) => link.pathname === location.pathname && link.hash);
  if (!links.length) return;
  const mark = (id) => {
    for (const link of links) link.removeAttribute("aria-current");
    const link = links.find(({ hash }) => hash === `#${id}`);
    if (!link) return;
    link.setAttribute("aria-current", "location");
    one("a", link.closest("ul ul")?.parentElement ?? link.parentElement).setAttribute("aria-current", "location");
  };
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) mark(target.id);
  }, { rootMargin: "-33% 0px -66% 0px" });
  for (const section of all("main > section")) watcher.observe(section);
};

const setUpScrolling = () => {
  const header = one(".head");
  const up = one(".up");
  const backs = all(".back:not(.still)").map((back) => ({ back, section: back.parentElement, image: one("img", back) }));

  const placeBacks = () => {
    const height = document.documentElement.clientHeight;
    for (const { back, section, image } of backs) {
      const box = section.getBoundingClientRect();
      if (box.top > height || box.bottom < 0) continue;
      const ratio = image.getAttribute("width") / image.getAttribute("height");
      const corner = back.classList.contains("corner");
      let y = 0;
      if (back.classList.contains("glide")) y = -0.3 * box.top;
      else if (corner || ratio <= box.width / box.height) {
        const tall = corner ? image.offsetHeight : innerWidth / ratio;
        const speed = Math.min(0.61, tall / height);
        y = Math.min(0, (height - tall - speed * (height - box.height)) / 2) + speed * box.top;
        back.style.setProperty("--tall", `${Math.max(height, tall)}px`);
      }
      image.style.transform = `translate3d(0, ${y}px, 0)`;
    }
  };

  let waiting = false;
  const update = () => {
    waiting = false;
    if (wide.matches && !calm) placeBacks();
    up.classList.toggle("on", scrollY > innerHeight);
    header.classList.toggle("small", scrollY > 0);
  };
  const request = () => {
    if (!waiting) requestAnimationFrame(update);
    waiting = true;
  };
  const release = () => {
    if (!wide.matches) {
      for (const { back, image } of backs) {
        image.style.transform = "";
        back.style.removeProperty("--tall");
      }
    }
    request();
  };

  for (const { image } of backs) image.addEventListener("load", request);
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  wide.addEventListener("change", release);
  release();
  whenSeen(mobile ? [] : all(".back"), "800px", (back) => {
    back.classList.add("held");
    request();
  });
};

const makeLoop = (id, title, onPlay = () => {}) => {
  const host = "https://www.youtube.com";
  const settings = { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, enablejsapi: 1, origin: location.origin };
  let ready = false;
  let running = true;
  let length = Infinity;
  const player = Object.assign(document.createElement("iframe"), {
    src: `${host}/embed/${id}?${new URLSearchParams(settings)}`,
    title,
    allow: "autoplay; encrypted-media",
    referrerPolicy: "strict-origin-when-cross-origin",
    tabIndex: -1,
    ariaHidden: "true",
  });
  const tell = (message) => player.contentWindow?.postMessage(JSON.stringify({ id: "film", ...message }), host);
  const order = (func, ...args) => tell({ event: "command", func, args });
  player.addEventListener("load", () => {
    ready = true;
    tell({ event: "listening" });
  });
  addEventListener("message", ({ origin, source, data }) => {
    if (origin !== host || source !== player.contentWindow || typeof data !== "string") return;
    const { playerState, currentTime, duration } = JSON.parse(data).info ?? {};
    length = duration || length;
    if (playerState === 1) {
      player.classList.add("playing");
      onPlay();
      if (!running) order("pauseVideo");
    }
    if (playerState === 0 || currentTime > length - 0.4) order("seekTo", 0, true);
  });
  const run = (state) => {
    if (state === running) return;
    running = state;
    if (ready) order(running ? "playVideo" : "pauseVideo");
  };
  return { player, run };
};

const setUpFilm = () => {
  const film = one(".film");
  if (!film || mobile || calm) return;
  whenLoaded(() => {
    const { player, run } = makeLoop(film.dataset.film, "Background video");
    let running = true;
    film.parentElement.addEventListener("click", ({ target }) => {
      if (target.closest("a, button")) return;
      running = !running;
      run(running);
    });
    if (handheld) new IntersectionObserver((entries) => run(running && entries.at(-1).isIntersecting)).observe(film);
    film.append(player);
  });
};

const setUpLoops = () => {
  const films = all("a.loop");
  if (!films.length || mobile || calm) return;
  whenLoaded(() => whenSeen(films, "300px", (film) => {
    const name = one(".film-name", film).textContent;
    let seen = true;
    let stopped = false;
    const { player, run } = makeLoop(film.dataset.loop, name, () => {
      if (film.classList.contains("looping")) return;
      film.classList.add("looping");
      film.removeAttribute("data-embed");
      film.setAttribute("role", "button");
      film.ariaLabel = `Pause ${name}`;
    });
    new IntersectionObserver((entries) => {
      seen = entries.at(-1).isIntersecting;
      run(seen && !stopped);
    }).observe(film);
    film.addEventListener("click", (event) => {
      if (!film.classList.contains("looping") || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      stopped = film.classList.toggle("stopped");
      film.ariaLabel = `${stopped ? "Play" : "Pause"} ${name}`;
      run(seen && !stopped);
    });
    film.addEventListener("keydown", (event) => {
      if (event.key !== " " || !film.classList.contains("looping")) return;
      event.preventDefault();
      film.click();
    });
    one("img", film).after(player);
  }));
};

const setUpDiscord = () => {
  const box = one("#discord + iframe");
  if (!box || location.hash === "#discord") return;
  const place = Object.assign(document.createElement("p"), { className: "center" });
  const button = Object.assign(document.createElement("button"), { className: "btn", type: "button", textContent: box.title });
  place.append(button);
  box.replaceWith(place);
  button.addEventListener("click", () => {
    place.replaceWith(box);
    box.focus({ preventScroll: true });
  });
  for (const link of all("a[href$=\"#discord\"]")) link.addEventListener("click", () => place.replaceWith(box), { once: true });
};

const setUpEntrances = () => {
  const parts = all(".fade, .rise").filter((part) => part.getBoundingClientRect().top > innerHeight);
  for (const part of parts) part.classList.add("later");
  whenSeen(parts, "0px 0px -12% 0px", (part) => part.classList.replace("later", "came"));
};

const setUpCounters = () => {
  if (calm) return;
  const counts = all(".count");
  const show = (count, share) => {
    for (const part of all(".n", count)) {
      part.dataset.end ??= part.textContent;
      const { end } = part.dataset;
      const number = Math.round(1 + (Number(end.replaceAll(",", "")) - 1) * share);
      part.textContent = share < 1 ? number.toLocaleString("en-US", { useGrouping: end.includes(",") }) : end;
    }
    for (const sign of all(".s", count)) sign.hidden = share < 1;
  };
  whenSeen(counts, "25% 0px", (count) => show(count, 0));
  whenSeen(counts, "0px 0px -15% 0px", (count) => {
    const start = performance.now();
    const step = (now) => {
      const gone = Math.min(1, Math.max(0, now - start) / count.dataset.time);
      show(count, (1 - Math.cos(gone * Math.PI)) / 2);
      if (gone < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
};

const setUpReviews = (box) => {
  if (calm) return;
  const track = box.firstElementChild;
  const narrow = matchMedia("not all and (min-width: 600px)");
  const toward = getComputedStyle(box).direction === "rtl" ? 1 : -1;
  const total = track.children.length;
  const copy = track.firstElementChild.cloneNode(true);
  Object.assign(copy, { inert: true, ariaHidden: "true", hidden: true });
  for (const link of all("a", copy)) link.tabIndex = -1;
  track.append(copy);
  box.classList.add("turning");
  let at = 0;
  let pointed = false;
  let focused = false;
  let paused = false;
  let from = 0;
  const show = (index, slide = true) => {
    at = index;
    copy.hidden = !narrow.matches;
    track.style.transition = slide ? "transform 0.4s" : "none";
    track.style.transform = narrow.matches ? `translateX(${toward * 100 * at}%)` : "";
  };
  const jump = (index) => {
    show(index, false);
    track.getBoundingClientRect();
  };
  const forward = () => {
    if (at === total) jump(0);
    show(at + 1);
  };
  const back = () => {
    if (at === 0) jump(total);
    show(at - 1);
  };
  track.addEventListener("transitionend", ({ target }) => {
    if (target === track && at === total) jump(0);
  });
  box.addEventListener("scroll", () => { box.scrollLeft = 0; });
  box.addEventListener("pointerenter", () => { pointed = true; });
  box.addEventListener("focusin", ({ target }) => {
    focused = target.matches(":focus-visible");
    const index = [...track.children].findIndex((review) => review.contains(target));
    if (index >= 0 && index !== at) show(index, false);
    box.scrollLeft = 0;
  });
  box.addEventListener("pointerleave", () => { pointed = false; });
  box.addEventListener("focusout", () => { focused = false; });
  box.addEventListener("click", ({ target }) => {
    if (!target.closest("a")) paused = !paused;
  });
  box.addEventListener("touchstart", (event) => {
    from = event.touches[0].clientX;
    pointed = true;
  }, { passive: true });
  box.addEventListener("touchend", (event) => {
    const way = event.changedTouches[0].clientX - from;
    pointed = false;
    if (!narrow.matches || Math.abs(way) <= 40) return;
    paused = true;
    (way * toward > 0 ? forward : back)();
  });
  narrow.addEventListener("change", () => show(0, false));
  show(0, false);
  setInterval(() => { if (narrow.matches && !pointed && !focused && !paused && !document.hidden) forward(); }, 3000);
};

const setUpPosts = (list) => {
  const items = [...list.children];
  const last = Math.ceil(items.length / 2);
  let at = 1;
  const make = (name, ...children) => {
    const box = document.createElement("div");
    box.className = name;
    box.append(...children);
    return box;
  };
  const button = (label, run, name = "") => {
    const made = Object.assign(document.createElement("button"), { type: "button", className: name, ariaLabel: label });
    made.addEventListener("click", run);
    return made;
  };
  const arrow = (way, label, run, name) => {
    const made = button(label, run, name);
    made.innerHTML = `<svg class="i" viewBox="0 0 320 512" width="10" height="16" aria-hidden="true"><use href="/images/icons.svg#chevron-${way}"/></svg>`;
    return made;
  };
  const pages = Array.from({ length: last }, (_, index) => {
    const made = button(`Posts, page ${index + 1}`, () => show(index + 1));
    made.textContent = index + 1;
    return made;
  });
  const show = (page) => {
    at = (page - 1 + last) % last + 1;
    items.forEach((item, index) => {
      item.classList.toggle("away", Math.floor(index / 2) + 1 !== at);
    });
    pages.forEach((made, index) => {
      if (index + 1 === at) made.setAttribute("aria-current", "true");
      else made.removeAttribute("aria-current");
    });
  };
  const box = make("posts-box");
  list.replaceWith(box);
  box.append(
    make("posts-box", list, arrow("left", "Earlier posts", () => show(at - 1), "posts-step"), arrow("right", "More posts", () => show(at + 1), "posts-step next")),
    make("posts-pages", ...pages),
  );
  show(1);
};

const setUpTimeline = () => {
  const rail = one(".rail");
  if (!rail) return;
  const years = all("a", rail);
  const mark = (hash) => {
    for (const link of years) {
      if (link.hash === hash) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  mark(years[0].hash);
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) mark(`#${target.id}`);
  }, { rootMargin: "-40% 0px -59% 0px" });
  for (const link of years) watcher.observe(document.getElementById(link.hash.slice(1)));
  const beside = [false, false];
  for (const [index, line] of [12, 97].entries()) {
    new IntersectionObserver((entries) => {
      beside[index] = entries.at(-1).isIntersecting;
      rail.classList.toggle("on", beside.every(Boolean));
    }, { rootMargin: `-${line}% 0px -${99 - line}% 0px` }).observe(one(".chronicle"));
  }
};

const playVideo = (link) => {
  const player = Object.assign(document.createElement("iframe"), {
    src: link.dataset.embed,
    title: link.getAttribute("aria-label").replace(/^Play /, ""),
    className: link.classList.contains("bare") ? "playing-now bare" : "playing-now",
    allow: "autoplay; encrypted-media; fullscreen; picture-in-picture",
    allowFullscreen: true,
    referrerPolicy: "strict-origin-when-cross-origin",
  });
  link.replaceWith(player);
  player.focus();
};

const ripple = (button, { clientX, clientY }) => {
  const box = button.getBoundingClientRect();
  const size = 2 * Math.max(box.width, box.height);
  const wave = document.createElement("span");
  wave.className = "ripple";
  wave.style.cssText = `width:${size}px;height:${size}px;left:${clientX - box.left - size / 2}px;top:${clientY - box.top - size / 2}px`;
  wave.addEventListener("animationend", () => wave.remove());
  button.append(wave);
};

const setUpCookieNotice = () => {
  const seen = () => {
    try {
      return localStorage.getItem("cookies");
    } catch {
      return null;
    }
  };
  if (seen()) return;
  one(".skip").insertAdjacentHTML("afterend", `<div class="cookies" role="region" aria-label="Notice" lang="en"><p>${NOTICE}</p><button class="btn" type="button">OK</button></div>`);
  const notice = one(".cookies");
  new ResizeObserver(() => document.documentElement.style.setProperty("--notice", `${notice.offsetHeight}px`)).observe(notice);
  one("button", notice).addEventListener("click", () => {
    try {
      localStorage.setItem("cookies", "ok");
    } finally {
      notice.remove();
    }
  });
};

const setUpNextPage = () => {
  if (!HTMLScriptElement.supports?.("speculationrules")) return;
  const where = { and: [{ href_matches: "/*" }, { not: { href_matches: "/*.*" } }] };
  const textContent = JSON.stringify({ prefetch: [{ where, eagerness: "moderate" }] });
  document.head.append(Object.assign(document.createElement("script"), { type: "speculationrules", textContent }));
};

const track = () => {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  addScript("https://www.googletagmanager.com/gtm.js?id=GTM-M8X8NGB");

  const fbq = (...values) => (fbq.callMethod ? fbq.callMethod(...values) : fbq.queue.push(values));
  Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue: [] });
  window.fbq = fbq;
  window._fbq = fbq;
  addScript("https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", "870866713733726");
  fbq("track", "PageView");
};

setUpOldBrowsers();
setUpMenu();
setUpScrolling();
setUpFilm();
setUpLoops();
setUpDiscord();
setUpEntrances();
setUpCounters();
all(".reviews").forEach(setUpReviews);
all(".posts").forEach(setUpPosts);
setUpTimeline();

document.addEventListener("click", (event) => {
  const video = event.target.closest("a[data-embed]");
  if (video && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    event.preventDefault();
    playVideo(video);
    return;
  }
  event.target.closest(".warning-band")?.classList.toggle("paused");
  const button = event.target.closest(".btn");
  if (button && !calm) ripple(button, event);
});

setUpCookieNotice();
setUpNextPage();
if (location.hostname.endsWith("enlistcitizen.com")) whenLoaded(() => setTimeout(() => (window.requestIdleCallback ?? setTimeout)(track), 3000));
