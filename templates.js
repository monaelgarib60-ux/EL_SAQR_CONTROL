
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "ضع_رابط_مشروع_Supabase";
const SUPABASE_ANON_KEY = "ضع_المفتاح_العام_هنا";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const list = document.getElementById("templatesList");

async function loadTemplates() {
  list.textContent = "جارٍ تحميل القوالب...";

  const { data, error } = await supabase
    .from("templates")
    .select("id, name, description, video_url")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "تعذر تحميل القوالب. تأكد من إعداد قاعدة البيانات.";
    return;
  }

  list.innerHTML = "";

  if (!data.length) {
    list.textContent = "لا توجد قوالب حاليًا.";
    return;
  }

  data.forEach((template) => {
    const card = document.createElement("article");
    card.className = "template-card";

    const title = document.createElement("h3");
    title.textContent = template.name;

    const description = document.createElement("p");
    description.textContent = template.description || "";

    const video = document.createElement("video");
    video.src = template.video_url;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;

    card.append(title, description, video);
    list.appendChild(card);
  });
}

loadTemplates();
