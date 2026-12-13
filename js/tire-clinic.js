(function () {
  const jobForm = $("job-form");
  const serviceForm = $("service-form");
  let jobs = [];

  async function loadServices() {
    const services = await api("/services");
    fillSelect($("service"), services, "service_id", function (s) {
      return s.name;
    });
    fillRows(
      "services-body",
      services,
      function (s) {
        return (
          "<tr><td>" +
          escapeHtml(s.name) +
          '</td><td class="num">' +
          formatNumber(s.price) +
          "</td></tr>"
        );
      },
      2,
      "No services yet.",
    );
  }

  async function loadCustomers() {
    const customers = await api("/customers");
    fillSelect($("customer"), customers, "customer_id", function (c) {
      return c.name;
    });
  }

  async function loadJobs() {
    jobs = await api("/clinic-jobs");
    fillRows(
      "jobs-body",
      jobs,
      function (j) {
        return (
          "<tr><td>" +
          j.job_id +
          "</td><td>" +
          escapeHtml(j.customer) +
          "</td><td>" +
          escapeHtml(j.service) +
          "</td><td>" +
          escapeHtml(j.vehicle_reg) +
          "</td><td>" +
          formatDate(j.job_date) +
          "</td><td>" +
          escapeHtml(j.status) +
          "</td><td>" +
          actionButtons(j.job_id) +
          "</td></tr>"
        );
      },
      7,
      "No jobs yet.",
    );
  }

  function clearJobForm() {
    jobForm.reset();
    $("job_id").value = "";
    $("job_date").value = today();
  }

  $("jobs-body").addEventListener("click", async function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    const id = Number(button.dataset.id);
    clearMessage();
    try {
      if (button.dataset.action === "edit") {
        const j = jobs.find(function (x) {
          return x.job_id === id;
        });
        $("job_id").value = j.job_id;
        $("customer").value = j.customer_id;
        $("service").value = j.service_id;
        $("vehicle_reg").value = j.vehicle_reg;
        $("job_date").value = j.job_date;
        $("status").value = j.status;
        window.scrollTo(0, 0);
      } else if (confirm("Delete this job?")) {
        await api("/clinic-jobs/" + id, { method: "DELETE" });
        showMessage("Job deleted.");
        loadJobs();
      }
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  jobForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    const id = $("job_id").value;
    const body = {
      customer_id: Number($("customer").value),
      service_id: Number($("service").value),
      vehicle_reg: $("vehicle_reg").value,
      job_date: $("job_date").value,
      status: $("status").value,
    };
    try {
      await api(id ? "/clinic-jobs/" + id : "/clinic-jobs", {
        method: id ? "PUT" : "POST",
        body: body,
      });
      showMessage(id ? "Job updated." : "Job saved.");
      clearJobForm();
      loadJobs();
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  serviceForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    try {
      await api("/services", {
        method: "POST",
        body: {
          name: $("service_name").value,
          price: Number($("price").value),
        },
      });
      showMessage("Service saved.");
      serviceForm.reset();
      loadServices();
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  $("job_date").value = today();
  Promise.all([loadServices(), loadCustomers(), loadJobs()]).catch(
    function (e) {
      showMessage(e.message, "error");
    },
  );
})();
