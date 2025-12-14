const STD_ID = "12429191";
const API_KEY = "nYs43u5f1oGK9";
const API_BASE = "https://portal.almasar101.com/assignment/api";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const statusDiv = document.getElementById("status");

// عرض حالة للمستخدم
function setStatus(message, isError = false) {
  statusDiv.textContent = message || "";
  statusDiv.style.color = isError ? "#d9363e" : "#666";
}

// تحميل المهام عند فتح الصفحة
document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
});

// =======================
// تحميل المهام
// =======================
async function loadTasks() {
  setStatus("جاري تحميل المهام...");

  try {
    const url = `${API_BASE}/get.php?stdid=${encodeURIComponent(STD_ID)}&key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error("فشل الاتصال بالسيرفر");
    }

    const data = await res.json();
    list.innerHTML = "";

    if (data.tasks && data.tasks.length > 0) {
      data.tasks.forEach(task => appendTaskToList(task));
      setStatus("");
    } else {
      setStatus("لا توجد مهام بعد");
    }

  } catch (err) {
    console.error(err);
    setStatus("حدث خطأ أثناء تحميل المهام", true);
  }
}

// =======================
// إضافة مهمة للقائمة
// =======================
function appendTaskToList(task) {
  const li = document.createElement("li");
  li.className = "task-item";

  const span = document.createElement("span");
  span.textContent = task.title;

  const btn = document.createElement("button");
  btn.textContent = "Delete";
  btn.className = "delete-btn";

  btn.addEventListener("click", () => {
    deleteTask(task.id, li);
  });

  li.appendChild(span);
  li.appendChild(btn);
  list.appendChild(li);
}

// =======================
// حذف مهمة (مُصحّح حسب الفيدباك)
// =======================
async function deleteTask(id, liElement) {
  if (!confirm("Delete this task?")) return;

  try {
    setStatus("جاري حذف المهمة...");

    const url = `${API_BASE}/delete.php?stdid=${encodeURIComponent(STD_ID)}&key=${encodeURIComponent(API_KEY)}&id=${encodeURIComponent(id)}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error("فشل الاتصال بالسيرفر أثناء الحذف");
    }

    const data = await res.json();

    // ✅ تحقق صريح من نجاح الحذف
    if (data && data.success === true) {
      liElement.remove();
      setStatus("تم حذف المهمة بنجاح");
    } else {
      setStatus("فشل حذف المهمة، حاول مرة أخرى", true);
    }

  } catch (err) {
    console.error(err);
    setStatus("حدث خطأ أثناء حذف المهمة", true);
  }
}

// =======================
// إضافة مهمة جديدة
// =======================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = input.value.trim();
  if (!title) {
    setStatus("الرجاء كتابة مهمة أولًا", true);
    return;
  }

  try {
    setStatus("جاري إضافة المهمة...");

    const url = `${API_BASE}/add.php?stdid=${encodeURIComponent(STD_ID)}&key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });

    if (!res.ok) {
      throw new Error("فشل إضافة المهمة");
    }

    const data = await res.json();

    if (data && data.success === true && data.task) {
      appendTaskToList(data.task);
      input.value = "";
      setStatus("تمت إضافة المهمة بنجاح");
    } else {
      setStatus("فشل إضافة المهمة، حاول مرة أخرى", true);
    }

  } catch (err) {
    console.error(err);
    setStatus("حدث خطأ أثناء إضافة المهمة", true);
  }
});