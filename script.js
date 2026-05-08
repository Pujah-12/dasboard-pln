fetch('data.csv')
  .then(res => res.text())
  .then(data => {

    const rows = data.trim().split('\n');
    const headers = rows[0].split(';');

    let bulan = {};
    let ulp = {};
    let petugas = {};
    let phasa = {};
    let tanggalPetugas = {};

    let thead = document.querySelector("#dataTable thead");
    let tbody = document.querySelector("#dataTable tbody");

    // HEADER TABEL
    let headRow = "<tr>";
    headers.forEach(h => headRow += `<th>${h}</th>`);
    headRow += "</tr>";
    thead.innerHTML = headRow;

    rows.slice(1).forEach(row => {
      let cols = row.split(';');
      if (cols.length < 9) return;

      let BULAN = cols[6]?.trim();
      let ULP = cols[1]?.trim();
      let PETUGAS = cols[8]?.trim();
      let PHASA = cols[7]?.trim();
      let TANGGAL = cols[5]?.trim();

      // 🔥 NORMALISASI TANGGAL
      if (TANGGAL) {
        let parts = TANGGAL.split(/[\/\-]/);
        if (parts.length === 3) {
          let d = parts[0].padStart(2, '0');
          let m = parts[1].padStart(2, '0');
          let y = parts[2].length === 2 ? "20" + parts[2] : parts[2];
          TANGGAL = `${d}/${m}/${y}`;
        }
      }

      // HITUNG DATA
      if (BULAN) bulan[BULAN] = (bulan[BULAN] || 0) + 1;
      if (ULP) ulp[ULP] = (ulp[ULP] || 0) + 1;
      if (PETUGAS) petugas[PETUGAS] = (petugas[PETUGAS] || 0) + 1;
      if (PHASA) phasa[PHASA] = (phasa[PHASA] || 0) + 1;

      // 🔥 PER TANGGAL
      if (TANGGAL && PETUGAS) {
        if (!tanggalPetugas[TANGGAL]) {
          tanggalPetugas[TANGGAL] = {};
        }
        if (!tanggalPetugas[TANGGAL][PETUGAS]) {
          tanggalPetugas[TANGGAL][PETUGAS] = 0;
        }
        tanggalPetugas[TANGGAL][PETUGAS]++;
      }

      // ISI TABEL
      let tr = "<tr>";
      cols.forEach(c => tr += `<td>${c}</td>`);
      tr += "</tr>";
      tbody.innerHTML += tr;
    });

    // 🔥 URUTKAN TANGGAL
    let sortedTanggal = Object.keys(tanggalPetugas).sort((a, b) => {
      let [d1, m1, y1] = a.split('/');
      let [d2, m2, y2] = b.split('/');
      return new Date(`${y1}-${m1}-${d1}`) - new Date(`${y2}-${m2}-${d2}`);
    });

    let dataTanggal = [];
    let namaPetugasTeraktif = [];

    sortedTanggal.forEach(tgl => {
      let data = tanggalPetugas[tgl];

      let maxNama = "";
      let maxJumlah = 0;

      for (let nama in data) {
        if (data[nama] > maxJumlah) {
          maxJumlah = data[nama];
          maxNama = nama;
        }
      }

      dataTanggal.push(maxJumlah);
      namaPetugasTeraktif.push(maxNama);
    });

    function createChart(id, label, dataObj, type = 'bar') {

  let colors = [
    '#ff6384',
    '#36a2eb',
    '#ffce56',
    '#4bc0c0',
    '#9966ff',
    '#ff9f40',
    '#8dd17e',
    '#d45087',
    '#2f4b7c',
    '#f95d6a',
    '#ffa600',
    '#665191'
  ];

  new Chart(document.getElementById(id), {
    type: type,
    data: {
      labels: Object.keys(dataObj),
      datasets: [{
        label: label,
        data: Object.values(dataObj),

        // 🔥 tiap batang beda warna
        backgroundColor: colors
      }]
    },
    options: {
      responsive: true
    }
  });
}

  createChart('chartBulan', 'Jumlah per Bulan', bulan);

createChart('chartULP', 'Jumlah per ULP', ulp);

createChart('chartPetugas', 'Jumlah per Petugas', petugas);

createChart('chartPhasa', 'Distribusi Phasa', phasa, 'pie');
    // 🔥 CHART TANGGAL FINAL (RAPI BANGET)
    new Chart(document.getElementById('chartTanggal'), {
      type: 'bar',
      data: {
        labels: sortedTanggal, // cuma tanggal
        datasets: [{
          label: 'Jumlah Aktivitas',
          data: dataTanggal,
          petugas: namaPetugasTeraktif,

          backgroundColor: [
    '#ff6384',
    '#36a2eb',
    '#ffce56',
    '#4bc0c0',
    '#9966ff',
    '#ff9f40',
    '#8dd17e',
    '#d45087',
    '#2f4b7c',
    '#f95d6a',
    '#ffa600',
    '#665191'
  ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                let nama = context.dataset.petugas[context.dataIndex];
                let jumlah = context.raw;
                return `${nama} (${jumlah})`;
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 45,
              autoSkip: true,
              maxTicksLimit: 10
            }
          }
        }
      }
    });

  });


// 🔍 SEARCH
function searchTable() {
  let input = document.getElementById("searchInput").value.toLowerCase();
  let rows = document.querySelectorAll("#dataTable tbody tr");

  rows.forEach(row => {
    let text = row.innerText.toLowerCase();
    row.style.display = text.includes(input) ? "" : "none";
  });
}