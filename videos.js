// Add your projects here. The poster is an optional path to a local image.
const videoProjects = [
  { title: "UTM Campus 2024 — 3D Drone Tour", url: "https://www.youtube.com/embed/YOaSmN_YIGA", credit: "Aerial campus tour · University of Toronto Mississauga" },
  {"title":"LA Fitness Reformer Pilates Release","url":"https://www.youtube.com/embed/UNz1Ch7noBQ","credit":"Content strategy and video production · Created for LA Fitness"},
  {"title":"LA Fitness Pilates with Ashley","url":"https://www.youtube.com/embed/kiq3FGuGaEg","credit":"Content strategy and video production · Created for LA Fitness"},
  {"title":"LA Fitness Gym Tour","url":"https://www.youtube.com/embed/ZWDeIDWuJUE","credit":"Content strategy and video production · Created for LA Fitness’s Instagram and shared internationally"},
  {"title":"LA Fitness Workout Reel","url":"https://www.youtube.com/embed/pCBqRiOeZJ0","credit":"Content strategy and video production · Created for LA Fitness’s Instagram and shared internationally"},
  { title: "Portfolio Film", url: "https://www.youtube.com/embed/f1yPA7VKXdY" },
  // {
  //   title: "My showreel",
  //   url: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID",
  //   credit: "Direction, camera, and editing",
  //   poster: "assets/showreel.webp",
  // },
];

const youtubeHosts = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

function getVideoId(link) {
  let url;
  try {
    url = new URL(link);
  } catch {
    return null;
  }

  if (url.protocol !== "https:") return null;

  let id;
  if (url.hostname === "youtu.be") {
    id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1];
  } else if (youtubeHosts.has(url.hostname)) {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      id = url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/)?.[1];
    }
  }

  return /^[A-Za-z0-9_-]{11}$/.test(id ?? "") ? id : null;
}

function addPoster(still, path) {
  if (!path) return;

  let url;
  try {
    url = new URL(path, document.baseURI);
  } catch {
    return;
  }
  if (url.origin !== location.origin || url.protocol !== location.protocol) return;

  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => image.remove(), { once: true });
  image.src = url.href;
  still.append(image);
}

function createVideoCard(template, project, id) {
  const card = template.content.cloneNode(true);
  const button = card.querySelector("[data-video-play]");
  const player = card.querySelector("[data-video-player]");
  const credit = card.querySelector("[data-video-credit]");
  const watchLink = card.querySelector("[data-video-link]");

  card.querySelector("[data-video-title]").textContent = project.title;
  credit.textContent = project.credit ?? "";
  credit.hidden = !project.credit;
  watchLink.href = `https://www.youtube.com/watch?v=${id}`;
  watchLink.setAttribute("aria-label", `Watch ${project.title} on YouTube`);
  addPoster(card.querySelector("[data-video-still]"), project.poster);

  button.setAttribute("aria-label", `Play ${project.title}`);
  button.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.title = `${project.title} on YouTube`;
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    player.append(iframe);
    player.hidden = false;
    button.hidden = true;
    iframe.focus();
  }, { once: true });

  return card;
}

const gallery = document.querySelector("[data-video-gallery]");
if (gallery) {
  const grid = gallery.querySelector("[data-video-grid]");
  const emptyState = gallery.querySelector("[data-video-empty]");
  const template = gallery.querySelector("[data-video-template]");

  for (const project of videoProjects) {
    const id = getVideoId(project.url);
    if (id && project.title?.trim()) grid.append(createVideoCard(template, project, id));
  }

  if (grid.children.length > 0) {
    grid.hidden = false;
    emptyState.hidden = true;
  }
}
