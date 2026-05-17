// =========================
// CLOCK
// =========================
function updateClock() {

    const now = new Date();

    document.getElementById("clock").textContent =
        now.toUTCString().slice(17, 25) + " UTC";
}

updateClock();

setInterval(updateClock, 1000);

// =========================
// STATS
// =========================
let totalScans = 0;
let totalAttacks = 0;
let totalSafe = 0;

// =========================
// TOAST
// =========================
function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// =========================
// FORM SUBMIT
// =========================
document.getElementById("predict-form")
.addEventListener("submit", async function(e) {

    e.preventDefault();

    const btn = document.getElementById("submit-btn");

    const btnLabel = document.getElementById("btn-label");

    const spinner = document.getElementById("spinner");

    const verdictCard = document.getElementById("verdict-card");

    const verdictValue = document.getElementById("verdict-value");

    const output = document.getElementById("result");

    // =========================
    // INPUT DATA
    // =========================
    const data = {

        network_packet_size:
            Number(document.getElementById("network_packet_size").value),

        protocol_type:
            document.getElementById("protocol_type").value,

        login_attempts:
            Number(document.getElementById("login_attempts").value),

        session_duration:
            Number(document.getElementById("session_duration").value),

        encryption_used:
            document.getElementById("encryption_used").value,

        ip_reputation_score:
            parseFloat(document.getElementById("ip_reputation_score").value),

        failed_logins:
            Number(document.getElementById("failed_logins").value),

        browser_type:
            document.getElementById("browser_type").value,

        unusual_time_access:
            Number(document.getElementById("unusual_time_access").value)
    };

    // =========================
    // LOADING STATE
    // =========================
    btn.disabled = true;

    btnLabel.textContent = "◌ Scanning...";

    spinner.style.display = "block";

    verdictCard.className = "verdict-card";

    verdictValue.className = "verdict-value idle";

    verdictValue.textContent = "—";

    output.innerHTML = "";

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/predict",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        console.log(result);

        if (result.error) {
            throw new Error(result.error);
        }

        // =========================
        // ATTACK
        // =========================
        if (result.prediction === "Attack") {

            verdictCard.className = "verdict-card attack";

            verdictValue.className = "verdict-value attack";

            verdictValue.textContent = "ATTACK";

            output.innerHTML = `
                ⚠️ ATTACK DETECTED
                <br><br>
                Threat Probability:
                ${result.probability}%
            `;

            output.style.color = "#ff4d6d";

            output.style.border = "1px solid #ff4d6d";

            output.style.background =
                "rgba(255,77,109,0.1)";

            totalAttacks++;

        }

        // =========================
        // SAFE
        // =========================
        else {

            verdictCard.className = "verdict-card safe";

            verdictValue.className = "verdict-value safe";

            verdictValue.textContent = "SAFE";

            output.innerHTML = `
                ✅ SAFE TRAFFIC
                <br><br>
                Safety Confidence:
                ${100 - result.probability}%
            `;

            output.style.color = "#00ff9d";

            output.style.border = "1px solid #00ff9d";

            output.style.background =
                "rgba(0,255,157,0.1)";

            totalSafe++;
        }

        // =========================
        // UPDATE STATS
        // =========================
        totalScans++;

        document.getElementById("stat-total").textContent =
            totalScans;

        document.getElementById("stat-attacks").textContent =
            totalAttacks;

        document.getElementById("stat-safe").textContent =
            totalSafe;

        // =========================
        // HISTORY
        // =========================
        addHistory(result.prediction);

        showToast("Analysis Complete");

    }

    catch(error) {

        console.error(error);

        output.innerHTML = `
            ❌ ERROR
            <br><br>
            ${error.message}
        `;

        output.style.color = "red";

        showToast("Prediction Failed");
    }

    finally {

        btn.disabled = false;

        btnLabel.textContent = "▶ Run Analysis";

        spinner.style.display = "none";
    }
});

// =========================
// HISTORY
// =========================
function addHistory(prediction) {

    const list = document.getElementById("history-list");

    const div = document.createElement("div");

    div.className = "history-item";

    const time = new Date().toLocaleTimeString();

    div.innerHTML = `
        <span class="history-time">${time}</span>

        <span class="history-badge ${
            prediction === "Attack"
            ? "attack"
            : "safe"
        }">
            ${prediction}
        </span>
    `;

    list.prepend(div);
}