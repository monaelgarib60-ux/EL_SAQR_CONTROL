
import { supabase } from "./supabase-config.js";

const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const templateForm = document.getElementById("templateForm");
const templatesList = document.getElementById("templatesList");
const templateCount = document.getElementById("templateCount");

async function showDashboard() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    loginSection.hidden = false;
    dashboard.hidden = true;
    return;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  await loadTemplates();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  loginMessage.textContent = "جارٍ تسجيل الدخول...";

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginMessage.textContent = "تعذر تسجيل الدخول: " + error.message;
    return;
  }

  loginMessage.textContent = "";
  await showDashboard();
});

async function loadTemplates() {
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    templatesList.textContent = "تعذر تحميل القوالب.";
    return;
  }

  templateCount.textContent = data.length;
  templatesList.innerHTML = "";

  data.forEach((template) => {
    const item = document.createElement("div");
    item.className = "stat";

    const name = document.createElement("h3");
    name.textContent = template.name;

    const description = document.createElement("p");
    description.textContent = template.description || "";

    const link = document.createElement("a");
    link.href = template.video_url;
    link.textContent = "مشاهدة القالب";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    item.append(name, description, link);
    templatesList.appendChild(item);
  });
}

templateForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("templateName").value.trim();
  const description =
    document.getElementById("templateDescription").value.trim();
  const file = document.getElementById("templateFile").files[0];

  if (!file || !name) return;

  if (!file.type.startsWith("video/")) {
    alert("اختر ملف فيديو صالح.");
    return;
  }

  if (file.size > 50 * 1024 * 1024) {
    alert("حجم الفيديو يجب ألا يتجاوز 50 ميجابايت.");
    return;
  }

  const button = templateForm.querySelector("button");
  button.disabled = true;
  button.textContent = "جارٍ الرفع...";

  const fileName = `${crypto.randomUUID()}.mp4`;

  const { error: uploadError } = await supabase.storage
    .from("template-videos")
    .upload(fileName, file);

  if (uploadError) {
    alert("فشل رفع الفيديو: " + uploadError.message);
    button.disabled = false;
    button.textContent = "إضافة قالب";
    return;
  }

  const { data: urlData } = supabase.storage
    .from("template-videos")
    .getPublicUrl(fileName);

  const { error } = await supabase.from("templates").insert({
    name,
    description,
    video_url: urlData.publicUrl
  });

  if (error) {
    alert("تم رفع الفيديو لكن لم تتم إضافة بيانات القالب: " + error.message);
  } else {
    alert("تمت إضافة القالب بنجاح.");
    templateForm.reset();
    await loadTemplates();
  }

  button.disabled = false;
  button.textContent = "إضافة قالب";
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await supabase.auth.signOut();
  await showDashboard();
});

showDashboard();
