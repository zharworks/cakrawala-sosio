(() => {
  "use strict";

  /* ================= DATASET RESMI BPS (2003–2018) ================= */
  const YEARS = [2003, 2006, 2009, 2012, 2015, 2018];

  const INDICATORS = [
    {
      id: "tv",
      shortLabel: "Menonton Televisi",
      fullLabel: "Persentase Penduduk Berumur 10 tahun ke Atas yang Menonton Televisi",
      colorVar: "--cobalt",
      values: [85, 86, 90, 92, 91, 93],
    },
    {
      id: "sport",
      shortLabel: "Melakukan Olahraga",
      fullLabel: "Persentase Penduduk Berumur 10 tahun ke Atas yang Melakukan Olahraga",
      colorVar: "--amber",
      values: [25, 23, 22, 25, 28, 31],
    },
    {
      id: "print",
      shortLabel: "Membaca Surat Kabar/Majalah",
      fullLabel: "Persentase Penduduk Berumur 10 tahun ke Atas yang Membaca Surat Kabar/Majalah",
      colorVar: "--copper",
      values: [24, 23, 19, 18, 13, 15],
    },
    {
      id: "radio",
      shortLabel: "Mendengar Radio",
      fullLabel: "Persentase Penduduk Berumur 10 tahun ke Atas yang Mendengar Radio",
      colorVar: "--crimson",
      values: [50, 40, 24, 19, 8, 13],
    },
  ];

  const YEAR_INSIGHTS = {
    2003: {
      title: "Era Keemasan Radio & Dominasi Awal Televisi",
      text: "Pada 2003, separuh penduduk usia 10+ tahun (50%) masih aktif mendengar radio, sementara televisi sudah mendominasi sebesar 85%.",
    },
    2006: {
      title: "Mulai Terjadinya Pergeseran dari Radio",
      text: "Pendengar radio turun 10 poin persentase menjadi 40%. Di sisi lain, penonton televisi naik tipis ke 86% dan olahraga berada di 23%.",
    },
    2009: {
      title: "Televisi Menembus 90%, Radio Turun Tajam",
      text: "Televisi mencapai angka 90%, sedangkan radio merosot hingga 24%. Aktivitas olahraga menyentuh titik terendah pada periode ini sebesar 22%.",
    },
    2012: {
      title: "Olahraga Rebound, Media Cetak & Radio Menyusut",
      text: "Partisipasi olahraga kembali naik ke 25%, sementara pembaca surat kabar/majalah turun ke 18% dan pendengar radio tersisa 19%.",
    },
    2015: {
      title: "Titik Terendah Media Konvensional Non-TV",
      text: "Mendengar radio (8%) dan membaca surat kabar/majalah (13%) mencatat capaian terendah. Sebaliknya, olahraga terus tumbuh positif ke 28%.",
    },
    2018: {
      title: "Dominasi Televisi & Kebangkitan Olahraga",
      text: "Menonton televisi mencatat rekor tertinggi sebesar 93% dan olahraga naik ke 31%. Radio (13%) serta media cetak (15%) sedikit pulih dibanding 2015.",
    },
  };

  /* ================= STATE ================= */
  let activeYear = 2018;
  let trendChart = null;
  let compareChart = null;
  let deltaChart = null;

  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggle");

  function cssVar(name) {
    return getComputedStyle(htmlEl).getPropertyValue(name).trim();
  }

  /* ================= TEMA LIGHT / DARK MODE ================= */
  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("cakrawala_sosio_theme", theme);
    } catch (_) {
      // Abaikan jika storage diblokir browser
    }
    renderYearInfographic(activeYear);
    updateChartsTheme();
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("cakrawala_sosio_theme");
    } catch (_) {
      saved = null;
    }

    if (saved === "dark" || saved === "light") {
      htmlEl.setAttribute("data-theme", saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      htmlEl.setAttribute("data-theme", "dark");
    }

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener("click", () => {
        const nextTheme = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
      });
    }
  }

  /* ================= MENU MOBILE RESPONSIF ================= */
  function initMobileMenu() {
    const menuToggle = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");
    if (!menuToggle || !mobileNav) return;

    function closeMenu() {
      mobileNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }

    menuToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeMenu();
    });
  }

  /* ================= INFOGRAFIS INTERAKTIF PER TAHUN ================= */
  function renderYearInfographic(year) {
    const idx = YEARS.indexOf(year);
    if (idx === -1) return;
    activeYear = year;

    const barsContainer = document.getElementById("yearBarsContainer");
    const yearLabel = document.getElementById("activeYearLabel");
    const insightTitle = document.getElementById("insightTitle");
    const insightText = document.getElementById("insightText");
    const maxStatEl = document.getElementById("yearMaxStat");
    const minStatEl = document.getElementById("yearMinStat");

    if (!barsContainer) return;

    const items = INDICATORS.map((ind) => ({
      label: ind.shortLabel,
      color: cssVar(ind.colorVar),
      value: ind.values[idx],
    })).sort((a, b) => b.value - a.value);

    barsContainer.innerHTML = items
      .map(
        (item) => `
        <div class="bar-row">
          <div class="bar-header">
            <span class="bar-label">${item.label}</span>
            <span class="bar-val">${item.value}%</span>
          </div>
          <div class="bar-track" role="progressbar" aria-valuenow="${item.value}" aria-valuemin="0" aria-valuemax="100" aria-label="${item.label}">
            <div class="bar-fill" data-width="${item.value}" style="background-color: ${item.color};"></div>
          </div>
        </div>
      `
      )
      .join("");

    requestAnimationFrame(() => {
      barsContainer.querySelectorAll(".bar-fill").forEach((bar) => {
        bar.style.width = `${bar.getAttribute("data-width")}%`;
      });
    });

    const insight = YEAR_INSIGHTS[year];
    if (yearLabel) yearLabel.textContent = `Tahun ${year}`;
    if (insightTitle && insight) insightTitle.textContent = insight.title;
    if (insightText && insight) insightText.textContent = insight.text;

    const highest = items[0];
    const lowest = items[items.length - 1];
    if (maxStatEl) maxStatEl.textContent = `${highest.label} (${highest.value}%)`;
    if (minStatEl) minStatEl.textContent = `${lowest.label} (${lowest.value}%)`;
  }

  function initYearSelector() {
    const buttons = document.querySelectorAll(".year-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selectedYear = Number(btn.dataset.year);
        buttons.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        renderYearInfographic(selectedYear);
      });
    });

    renderYearInfographic(2018);
  }

  /* ================= TABEL DATA & UNDUH CSV ================= */
  function renderDataTable() {
    const tbody = document.getElementById("dataTableBody");
    if (!tbody) return;

    tbody.innerHTML = INDICATORS.map((ind) => {
      const mean = (ind.values.reduce((acc, v) => acc + v, 0) / ind.values.length).toFixed(1).replace(".", ",");
      const diff = ind.values[ind.values.length - 1] - ind.values[0];
      const diffClass = diff >= 0 ? "up" : "down";
      const diffText = diff >= 0 ? `+${diff} poin` : `${diff} poin`;

      return `
        <tr>
          <td>${ind.fullLabel}</td>
          ${ind.values.map((v) => `<td>${v}%</td>`).join("")}
          <td><strong>${mean}%</strong></td>
          <td><span class="delta-badge ${diffClass}">${diffText}</span></td>
        </tr>
      `;
    }).join("");
  }

  function initCsvDownload() {
    const btn = document.getElementById("downloadCsvBtn");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const header = ["Indikator Sosial Budaya", ...YEARS, "Perubahan (2003-2018)"];
      const rows = INDICATORS.map((ind) => {
        const diff = ind.values[ind.values.length - 1] - ind.values[0];
        return [`"${ind.fullLabel}"`, ...ind.values, `${diff >= 0 ? "+" : ""}${diff}`].join(",");
      });

      const csvContent = "\uFEFF" + [header.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "cakrawala-sosio-indikator-bps-2003-2018.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  /* ================= GRAFIK CHART.JS RESPONSIF ================= */
  function getChartColors() {
    const isDark = htmlEl.getAttribute("data-theme") === "dark";
    return {
      text: isDark ? "#e7ddd5" : "#443833",
      grid: isDark ? "rgba(191, 178, 168, 0.14)" : "rgba(44, 29, 23, 0.08)",
      tooltipBg: isDark ? "#0e0a09" : "#2c1d17",
      cobalt: cssVar("--cobalt"),
      amber: cssVar("--amber"),
      copper: cssVar("--copper"),
      crimson: cssVar("--crimson"),
      mutedBar: isDark ? "#786961" : "#b8aba2",
    };
  }

  function initCharts() {
    if (typeof Chart === "undefined") return;

    Chart.defaults.font.family = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    const colors = getChartColors();

    // 1. Line Chart Tren Multitahun
    const trendCtx = document.getElementById("trendLineChart");
    if (trendCtx) {
      trendChart = new Chart(trendCtx, {
        type: "line",
        data: {
          labels: YEARS,
          datasets: INDICATORS.map((ind) => {
            const col = cssVar(ind.colorVar);
            return {
              label: ind.shortLabel,
              data: ind.values,
              borderColor: col,
              backgroundColor: col,
              borderWidth: 3,
              pointRadius: 4,
              pointHoverRadius: 6,
              tension: 0.32,
            };
          }),
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: colors.text, usePointStyle: true, padding: 16 },
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              callbacks: {
                label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%`,
              },
            },
          },
          scales: {
            x: { ticks: { color: colors.text }, grid: { display: false } },
            y: {
              min: 0,
              max: 100,
              ticks: { color: colors.text, callback: (v) => `${v}%` },
              grid: { color: colors.grid },
            },
          },
        },
      });
    }

    // 2. Grouped Bar Chart 2003 vs 2018
    const compareCtx = document.getElementById("compareBarChart");
    if (compareCtx) {
      compareChart = new Chart(compareCtx, {
        type: "bar",
        data: {
          labels: ["Televisi", "Olahraga", "Koran/Majalah", "Radio"],
          datasets: [
            {
              label: "2003",
              data: INDICATORS.map((i) => i.values[0]),
              backgroundColor: colors.mutedBar,
              borderRadius: 6,
            },
            {
              label: "2018",
              data: INDICATORS.map((i) => i.values[i.values.length - 1]),
              backgroundColor: colors.cobalt,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: colors.text, usePointStyle: true, padding: 16 },
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              callbacks: {
                label: (ctx) => ` Tahun ${ctx.dataset.label}: ${ctx.parsed.y}%`,
              },
            },
          },
          scales: {
            x: { ticks: { color: colors.text }, grid: { display: false } },
            y: {
              min: 0,
              max: 100,
              ticks: { color: colors.text, callback: (v) => `${v}%` },
              grid: { color: colors.grid },
            },
          },
        },
      });
    }

    // 3. Horizontal Bar Chart Pergeseran Poin (2003 -> 2018) dengan Legend Meningkat / Menurun
    const deltaCtx = document.getElementById("deltaBarChart");
    if (deltaCtx) {
      const deltas = INDICATORS.map((i) => i.values[i.values.length - 1] - i.values[0]);
      deltaChart = new Chart(deltaCtx, {
        type: "bar",
        data: {
          labels: ["Televisi", "Olahraga", "Koran/Majalah", "Radio"],
          datasets: [
            {
              label: "Meningkat (+ poin)",
              data: deltas.map((d) => (d >= 0 ? d : null)),
              backgroundColor: colors.amber,
              borderRadius: 6,
            },
            {
              label: "Menurun (- poin)",
              data: deltas.map((d) => (d < 0 ? d : null)),
              backgroundColor: colors.crimson,
              borderRadius: 6,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: "bottom",
              labels: { color: colors.text, usePointStyle: true, padding: 16 },
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              filter: (item) => item.parsed.x !== null,
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed.x;
                  if (val === null) return null;
                  return ` ${ctx.dataset.label}: ${val >= 0 ? "+" : ""}${val} poin persentase`;
                },
              },
            },
          },
          scales: {
            x: {
              stacked: true,
              ticks: { color: colors.text, callback: (v) => `${v > 0 ? "+" : ""}${v}` },
              grid: { color: colors.grid },
            },
            y: {
              stacked: true,
              ticks: { color: colors.text },
              grid: { display: false },
            },
          },
        },
      });
    }
  }

  function updateChartsTheme() {
    const colors = getChartColors();

    if (trendChart) {
      trendChart.data.datasets.forEach((ds, idx) => {
        const col = cssVar(INDICATORS[idx].colorVar);
        ds.borderColor = col;
        ds.backgroundColor = col;
      });
    }

    if (compareChart) {
      compareChart.data.datasets[0].backgroundColor = colors.mutedBar;
      compareChart.data.datasets[1].backgroundColor = colors.cobalt;
    }

    if (deltaChart) {
      deltaChart.data.datasets[0].backgroundColor = colors.amber;
      deltaChart.data.datasets[1].backgroundColor = colors.crimson;
    }

    [trendChart, compareChart, deltaChart].forEach((chart) => {
      if (!chart) return;
      if (chart.options.plugins?.legend?.labels) {
        chart.options.plugins.legend.labels.color = colors.text;
      }
      if (chart.options.plugins?.tooltip) {
        chart.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
      }
      ["x", "y"].forEach((axis) => {
        if (chart.options.scales?.[axis]?.ticks) {
          chart.options.scales[axis].ticks.color = colors.text;
        }
        if (chart.options.scales?.[axis]?.grid && chart.options.scales[axis].grid.display !== false) {
          chart.options.scales[axis].grid.color = colors.grid;
        }
      });
      chart.update();
    });
  }

  /* ================= ANIMASI SCROLL REVEAL ================= */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ================= INISIALISASI ================= */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    initYearSelector();
    renderDataTable();
    initCsvDownload();
    initCharts();
    initScrollReveal();
  });
})();
