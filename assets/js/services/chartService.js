function destroyChart(chartInstance) {
  if (chartInstance && typeof chartInstance.destroy === "function") {
    chartInstance.destroy();
  }
}

function formatRupiahSafe(value) {
  if (typeof window.formatRupiah === "function") {
    return window.formatRupiah(value);
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(value);
}

function renderBarChart(canvasId, labels, dataValues, title = "") {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === "undefined") return null;

  return new Chart(canvas, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: title || "Nilai",
          data: dataValues,
          backgroundColor: "#1E293B",
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 48
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: title !== "",
          text: title,
          color: "#0F172A",
          font: {
            size: 14,
            weight: "600"
          },
          padding: {
            bottom: 12
          },
          align: "start"
        },
        tooltip: {
          backgroundColor: "#0F172A",
          titleColor: "#FFFFFF",
          bodyColor: "#E2E8F0",
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (context) => formatRupiahSafe(context.parsed.y)
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: "#475569"
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: "#E2E8F0",
            drawBorder: false
          },
          ticks: {
            color: "#475569",
            callback: (value) => formatRupiahSafe(value)
          }
        }
      }
    }
  });
}

function renderDoughnutChart(canvasId, labels, dataValues, title = "") {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === "undefined") return null;

  const palette = ["#10B981", "#EF4444", "#F59E0B", "#1E293B", "#3B82F6", "#8B5CF6"];
  const backgroundColors = labels.map((_, index) => palette[index % palette.length]);

  return new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: dataValues,
          backgroundColor: backgroundColors,
          borderColor: "#FFFFFF",
          borderWidth: 2,
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#475569",
            padding: 14,
            usePointStyle: true,
            pointStyle: "circle"
          }
        },
        title: {
          display: title !== "",
          text: title,
          color: "#0F172A",
          font: {
            size: 14,
            weight: "600"
          },
          padding: {
            bottom: 12
          },
          align: "start"
        },
        tooltip: {
          backgroundColor: "#0F172A",
          titleColor: "#FFFFFF",
          bodyColor: "#E2E8F0",
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (context) => {
              const rawValue = context.parsed;
              const value = typeof rawValue === "number" ? rawValue : Number(rawValue);
              if (isNaN(value)) return context.label;
              return `${context.label}: ${formatRupiahSafe(value)}`;
            }
          }
        }
      }
    }
  });
}

function renderComparisonChart(canvasId, labels, dataset1, dataset2, label1, label2) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === "undefined") return null;

  return new Chart(canvas, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: label1,
          data: dataset1,
          backgroundColor: "#1E293B",
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 40
        },
        {
          label: label2,
          data: dataset2,
          backgroundColor: "#F59E0B",
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 40
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            color: "#475569",
            usePointStyle: true,
            pointStyle: "circle",
            padding: 14
          }
        },
        tooltip: {
          backgroundColor: "#0F172A",
          titleColor: "#FFFFFF",
          bodyColor: "#E2E8F0",
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (context) => `${context.dataset.label}: ${formatRupiahSafe(context.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: "#475569"
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: "#E2E8F0",
            drawBorder: false
          },
          ticks: {
            color: "#475569",
            callback: (value) => formatRupiahSafe(value)
          }
        }
      }
    }
  });
}

if (typeof window !== "undefined") {
  window.chartService = {
    destroyChart: destroyChart,
    renderBarChart: renderBarChart,
    renderDoughnutChart: renderDoughnutChart,
    renderComparisonChart: renderComparisonChart
  };
}