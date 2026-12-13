(function () {
  const form = $("product-form");
  const search = $("product-search");
  let products = [];

  async function loadCategories() {
    const categories = await api("/categories");
    fillSelect($("category"), categories, "category_id", function (c) {
      return c.name;
    });
  }

  async function loadProducts() {
    const q = search.value.trim();
    products = await api(
      "/products" + (q ? "?search=" + encodeURIComponent(q) : ""),
    );
    fillRows(
      "products-body",
      products,
      function (p) {
        return (
          "<tr><td>" +
          p.product_id +
          "</td><td>" +
          escapeHtml(p.name) +
          "</td><td>" +
          escapeHtml(p.category) +
          "</td><td>" +
          escapeHtml(p.brand) +
          "</td><td>" +
          escapeHtml(p.item_condition) +
          "</td><td>" +
          actionButtons(p.product_id) +
          "</td></tr>"
        );
      },
      6,
      "No products found.",
    );
  }

  function clearForm() {
    form.reset();
    $("product_id").value = "";
  }

  $("products-body").addEventListener("click", async function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    const id = Number(button.dataset.id);
    clearMessage();
    try {
      if (button.dataset.action === "edit") {
        const p = products.find(function (x) {
          return x.product_id === id;
        });
        $("product_id").value = p.product_id;
        $("name").value = p.name;
        $("category").value = p.category_id;
        $("brand").value = p.brand;
        $("item_condition").value = p.item_condition;
        window.scrollTo(0, 0);
      } else if (confirm("Delete this product?")) {
        await api("/products/" + id, { method: "DELETE" });
        showMessage("Product deleted.");
        loadProducts();
      }
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    const id = $("product_id").value;
    const body = {
      category_id: Number($("category").value),
      name: $("name").value,
      brand: $("brand").value,
      item_condition: $("item_condition").value,
    };
    try {
      await api(id ? "/products/" + id : "/products", {
        method: id ? "PUT" : "POST",
        body: body,
      });
      showMessage(id ? "Product updated." : "Product saved.");
      clearForm();
      loadProducts();
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  form.addEventListener("reset", function () {
    $("product_id").value = "";
  });
  search.addEventListener("input", function () {
    loadProducts().catch(function (e) {
      showMessage(e.message, "error");
    });
  });

  Promise.all([loadCategories(), loadProducts()]).catch(function (e) {
    showMessage(e.message, "error");
  });
})();
