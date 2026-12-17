import { createClient } from
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL =
"https://qcczeluesgniqwomkjyz.supabase.co";

const SUPABASE_KEY =
"sb_publishable_pbhFomKbKxGDkjjr-h1tTg_TGFj80Jj";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const container = document.getElementById("templates");

async function loadTemplates() {
  if (!container) return;

  container.innerHTML = "<p>جاري تحميل القوالب...</p>";

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    container.innerHTML = "<p>تعذر تحميل القوالب.</p>";
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = "<p>لا توجد قوالب حتى الآن.</p>";
    return;
  }

  container.innerHTML = "";

  data.forEach((template) => {
    const card = document.createElement("div");
    card.className = "template-card";

    const title = document.createElement("h3");
    title.textContent = template.name;

    const description = document.createElement("p");
    description.textContent = template.description || "";

    const video = document.createElement("video");
    video.src = template.video_url;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";

    card.append(title, description, video);
    container.appendChild(card);
  });
}

loadTemplates();