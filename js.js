// ===============================
// สร้างแผนที่
// ===============================
const map = L.map("map").setView([13.736717, 100.523186], 6);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
}).addTo(map);

let marker;

// ===============================
// แปล Weather Code
// ===============================
function weatherText(code) {

    switch (code) {

        case 0: return "ท้องฟ้าแจ่มใส";
        case 1:
        case 2:
        case 3: return "เมฆมาก";

        case 45:
        case 48: return "หมอก";

        case 51:
        case 53:
        case 55: return "ฝนปรอย";

        case 61:
        case 63:
        case 65: return "ฝนตก";

        case 80:
        case 81:
        case 82: return "ฝนตกหนัก";

        case 95: return "พายุฝนฟ้าคะนอง";

        default: return "ไม่ทราบ";
    }

}

// ===============================
// ดึงข้อมูลสภาพอากาศ
// ===============================
async function getWeather(lat, lon, place) {

    try {

        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
        );

        const data = await response.json();

        document.getElementById("city").textContent = place;
        document.getElementById("temp").textContent = data.current.temperature_2m;
        document.getElementById("humidity").textContent = data.current.relative_humidity_2m;
        document.getElementById("wind").textContent = data.current.wind_speed_10m;
        document.getElementById("weather").textContent =
            weatherText(data.current.weather_code);

    } catch (error) {
        alert("ไม่สามารถโหลดข้อมูลสภาพอากาศ");
        console.error(error);
    }

}

// ===============================
// ค้นหาสถานที่
// ===============================
// ===============================
// ฟังก์ชันกลาง
// ===============================
async function showLocation(lat, lon, place) {

    map.setView([lat, lon], 10);

    if (marker) {
        map.removeLayer(marker);
    }

    marker = L.marker([lat, lon]).addTo(map);

    getWeather(lat, lon, place);
}

// ===============================
// ค้นหาสถานที่
// ===============================
async function searchPlace() {

    const keyword = document.getElementById("search").value;

    if (!keyword) return;

    try {

        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(keyword)}`
        );

        const result = await response.json();

        if (result.length === 0) {
            alert("ไม่พบสถานที่");
            return;
        }

        showLocation(
            result[0].lat,
            result[0].lon,
            result[0].display_name
        );

    } catch (error) {
        console.error(error);
        alert("ค้นหาไม่สำเร็จ");
    }

}

// ===============================
// ตำแหน่งปัจจุบัน
// ===============================
async function getCurrentLocation() {

    if (!navigator.geolocation) {
        alert("เบราว์เซอร์ไม่รองรับ Geolocation");
        return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        showLocation(lat, lon, "ตำแหน่งปัจจุบัน");

    });

}

getCurrentLocation();

// ===============================
// คลิกบนแผนที่
// ===============================
map.on("click", function (e) {

    const lat = e.latlng.lat;
    const lon = e.latlng.lng;

    if (marker) map.removeLayer(marker);

    marker = L.marker([lat, lon]).addTo(map);

    getWeather(lat, lon, "ตำแหน่งที่เลือก");

});

// ===============================
// ตำแหน่งปัจจุบัน
// ===============================
function getCurrentLocation() {

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(function (position) {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        map.setView([lat, lon], 12);

        if (marker) map.removeLayer(marker);

        marker = L.marker([lat, lon]).addTo(map);

        getWeather(lat, lon, "ตำแหน่งปัจจุบัน");

    });

}

// ===============================
// แสดง IP
// ===============================
async function getUserInfo() {

    try {

        const response = await fetch("https://api.ipify.org?format=json");
        const data = await response.json();

        document.getElementById("ip").textContent = data.ip;

    } catch (error) {

        document.getElementById("ip").textContent = "-";

    }

}

// ===============================
getCurrentLocation();
getUserInfo();