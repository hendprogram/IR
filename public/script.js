// ======================== FETCH IR EVERY 300ms ======================== //

setInterval(() => {
  fetch("/ir")
    .then(res => res.json())
    .then(data => {
      const raw = data.raw;
      const distance = data.distance;

      const time = new Date().toLocaleTimeString();
      const logBox = document.getElementById("log");

      // Kalau datanya tidak valid
      if (raw === undefined || raw === null || distance === undefined) {
        console.warn("❌ IR invalid:", data);
        logBox.innerHTML += `[${time}] ❌ IR Data Invalid<br>`;
        logBox.scrollTop = logBox.scrollHeight;
        return;
      }

      // Update text value di HTML
      document.getElementById("ir_raw").textContent = raw;
      document.getElementById("ir_distance").textContent = distance;

      // Update log
      logBox.innerHTML += `[${time}] IR → RAW: ${raw} | DIST: ${distance} cm<br>`;
      logBox.scrollTop = logBox.scrollHeight;

      // Update grafik
      updateIRGraph(distance);

    })
    .catch(err => console.error("IR Fetch error:", err));
}, 300);



// ======================== GRAFIK IR DISTANCE ======================== //

const ctxIR = document.getElementById("irChart").getContext("2d");

const irChart = new Chart(ctxIR, {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "IR Distance (cm)",
      data: [],
      borderColor: "#33a1ff",
      borderWidth: 2,
      tension: 0.3,
      pointRadius: 0
    }]
  },
  options: {
    responsive: true,
    scales: {
      x: {
        ticks: { color: "#ccc" },
        grid: { color: "#222" }
      },
      y: {
        ticks: { color: "#ccc" },
        grid: { color: "#222" }
      }
    },
    plugins: {
      legend: { labels: { color: "white" } }
    }
  }
});

function updateIRGraph(val) {
  const time = new Date().toLocaleTimeString();

  irChart.data.labels.push(time);
  irChart.data.datasets[0].data.push(val);

  if (irChart.data.labels.length > 20) {
    irChart.data.labels.shift();
    irChart.data.datasets[0].data.shift();
  }

  irChart.update();
}
