
function showPage(page) {

    const pages = ["rules", "sop", "shift", "emergency"];

    pages.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    document.getElementById("homeInfo").classList.remove("hidden");

    if (page !== "home") {
        document.getElementById(page).classList.remove("hidden");
        document.getElementById("homeInfo").classList.add("hidden");
    }

    document.getElementById("pages").scrollIntoView({
        behavior: "smooth"
    });
}

document.getElementById("today").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

function saveShift() {

    const settings = {
        shift: document.getElementById("shiftName").value,
        time: document.getElementById("workTime").value,
        reminder: Number(document.getElementById("reminder").value),
        enabled: document.getElementById("enableReminder").checked
    };

    localStorage.setItem("zhmShift", JSON.stringify(settings));

    document.getElementById("shiftResult").innerHTML =
        "Jadwal tersimpan: Shift " + settings.shift +
        ", mulai pukul " + settings.time;

    scheduleReminder();
}

async function enableNotifications() {

    if (!("Notification" in window)) {
        alert("Browser ini tidak mendukung notifikasi.");
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
        new Notification("ZHM Premiere Hotel", {
            body: "Notifikasi Buku Saku berhasil diaktifkan."
        });

        alert("Notifikasi berhasil diaktifkan.");
    } else {
        alert("Izin notifikasi belum diberikan.");
    }
}

let reminderTimer;

function scheduleReminder() {

    clearTimeout(reminderTimer);

    const settings = JSON.parse(localStorage.getItem("zhmShift"));

    if (!settings || !settings.enabled) return;

    const [hour, minute] = settings.time.split(":").map(Number);

    const target = new Date();

    target.setHours(hour, minute, 0, 0);

    target.setMinutes(target.getMinutes() - settings.reminder);

    if (target <= new Date()) {
        target.setDate(target.getDate() + 1);
    }

    const delay = target.getTime() - Date.now();

    reminderTimer = setTimeout(() => {

        if ("Notification" in window &&
            Notification.permission === "granted") {

            new Notification("Pengingat Kerja ZHM", {
                body: "Shift " + settings.shift +
                " dimulai pukul " + settings.time +
                ". Persiapkan diri untuk bekerja."
            });

        } else {
            alert("Pengingat kerja ZHM Premiere Hotel!");
        }

        scheduleReminder();

    }, Math.min(delay, 2147483000));
}

const saved = JSON.parse(localStorage.getItem("zhmShift"));

if (saved) {
    document.getElementById("shiftName").value = saved.shift;
    document.getElementById("workTime").value = saved.time;
    document.getElementById("reminder").value = saved.reminder;
    document.getElementById("enableReminder").checked = saved.enabled;
    scheduleReminder();
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .catch(console.error);
    });
}
