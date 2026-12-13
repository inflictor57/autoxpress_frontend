(function () {
  const form = $("report-form");

  async function loadReports() {
    const params = [];
    if ($("date_from").value) params.push("date_from=" + $("date_from").value);
    if ($("date_to").value) params.push("date_to=" + $("date_to").value);
    const r = await api(
      "/reports" + (params.length ? "?" + params.join("&") : ""),
    );

    fillRows(
      "stock-levels-body",
      r.stock_levels,
      function (x) {
        return (
          "<tr><td>" +
          escapeHtml(x.product) +
          '</td><td class="num">' +
          x.qty_remaining +
          "</td></tr>"
        );
      },
      2,
      "No products.",
    );
    fillRows(
      "sales-summary-body",
      r.sales_summary,
      function (x) {
        return (
          "<tr><td>" +
          formatDate(x.date) +
          '</td><td class="num">' +
          formatNumber(x.total_sales) +
          "</td></tr>"
        );
      },
      2,
      "No sales in these dates.",
    );
    fillRows(
      "debts-body",
      r.outstanding_debts,
      function (x) {
        return (
          "<tr><td>" +
          escapeHtml(x.customer) +
          '</td><td class="num">' +
          formatNumber(x.balance) +
          "</td></tr>"
        );
      },
      2,
      "Nobody owes money.",
    );
    fillRows(
      "clinic-income-body",
      r.clinic_income,
      function (x) {
        return (
          "<tr><td>" +
          formatDate(x.date) +
          '</td><td class="num">' +
          formatNumber(x.total) +
          "</td></tr>"
        );
      },
      2,
      "No completed jobs in these dates.",
    );
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearMessage();
    loadReports().catch(function (e) {
      showMessage(e.message, "error");
    });
  });

  $("print-btn").addEventListener("click", function () {
    window.print();
  });

  // Start with "this month so far"
  const first = today().substring(0, 8) + "01";
  $("date_from").value = first;
  $("date_to").value = today();
  loadReports().catch(function (e) {
    showMessage(e.message, "error");
  });
})();
