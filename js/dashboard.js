(async function () {
  try {
    const d = await api("/dashboard");
    setText("total_sales_today", formatUGX(d.total_sales_today));
    setText("sales_count_today", d.sales_count_today);
    setText("low_stock_count", d.low_stock_count);
    setText("outstanding_balance", formatUGX(d.outstanding_balances));

    fillRows(
      "recent-sales-body",
      d.recent_sales,
      function (s) {
        return (
          '<tr><td class="mono">' +
          s.sale_id +
          "</td><td>" +
          formatDate(s.sale_date) +
          "</td><td>" +
          escapeHtml(s.customer) +
          "</td><td>" +
          escapeHtml(s.payment_type) +
          '</td><td class="num">' +
          formatNumber(s.total_amount) +
          "</td></tr>"
        );
      },
      5,
      "No sales yet.",
    );

    fillRows(
      "low-stock-body",
      d.low_stock,
      function (p) {
        return (
          "<tr><td>" +
          escapeHtml(p.product) +
          '</td><td class="num">' +
          p.qty_remaining +
          "</td></tr>"
        );
      },
      2,
      "No low-stock items.",
    );
  } catch (e) {
    showMessage(e.message, "error");
  }
})();
