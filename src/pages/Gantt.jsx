
import { useState } from "react";
import { useStore } from "../contexapi/store";
import "./Gantt.css";

function Gantt() {
  const { plans = [], orders = [] } = useStore();

  const [month, setMonth] = useState(() => {
    const today = new Date();

    return `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const [filter, setFilter] = useState("All");
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const [year, monthNumber] = month.split("-").map(Number);

  const daysInMonth = new Date(year, monthNumber, 0).getDate();

  const days = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1
  );

  const monthStart = `${month}-01`;

  const monthEnd = `${month}-${String(daysInMonth).padStart(2, "0")}`;

  // Only Pending, In Progress and Completed tasks
  const productionPlans = plans.filter((plan) => {
    const status = (plan.status || "Pending").toLowerCase();

    return ["pending", "in progress", "completed"].includes(status);
  });

  // Connect plans with orders
  const ganttTasks = productionPlans.map((plan) => {
    const order = orders.find(
      (item) => item.orderNumber === plan.orderNumber
    );

    return {
      ...plan,

      status: plan.status || "Pending",

      clientName: plan.clientName || order?.clientName || "-",
      productName: plan.productName || order?.productName || "-",
      styleNumber: plan.styleNumber || order?.styleNumber || "-",
      color: plan.color || order?.color || "-",
      size: plan.size || order?.size || "-",

      orderQuantity: order?.quantity ?? plan.quantity ?? 0,

      deliveryDate: order?.deliveryDate || "-",
      orderDate: order?.orderDate || "-",
    };
  });

  // Filter by status and month
  const filteredTasks = ganttTasks
    .filter((task) => {
      const matchesStatus =
        filter === "All" ||
        task.status.toLowerCase() === filter.toLowerCase();

      const hasValidDates =
        task.startDate &&
        task.endDate &&
        !Number.isNaN(Date.parse(task.startDate)) &&
        !Number.isNaN(Date.parse(task.endDate));

      const matchesMonth = hasValidDates
        ? task.startDate <= monthEnd &&
          task.endDate >= monthStart
        : false;

      return matchesStatus && matchesMonth;
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  // Selected task details
  const selectedTask = ganttTasks.find(
    (task) => task.id === selectedTaskId
  );

  // Month name
  const getMonthName = (value) => {
    const [y, m] = value.split("-").map(Number);

    return new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  };

  // Change month
  const changeMonth = (amount) => {
    const date = new Date(year, monthNumber - 1 + amount, 1);

    setMonth(
      `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`
    );
  };

  // Gantt bar position
  const getBarStyle = (task) => {
    const visibleStart =
      task.startDate < monthStart ? monthStart : task.startDate;

    const visibleEnd =
      task.endDate > monthEnd ? monthEnd : task.endDate;

    const startDay = Number(visibleStart.split("-")[2]);
    const endDay = Number(visibleEnd.split("-")[2]);

    return {
      left: `${((startDay - 1) / daysInMonth) * 100}%`,
      width: `${((endDay - startDay + 1) / daysInMonth) * 100}%`,
    };
  };

  // Summary counts
  const totalPending = ganttTasks.filter(
    (task) => task.status.toLowerCase() === "pending"
  ).length;

  const totalInProgress = ganttTasks.filter(
    (task) => task.status.toLowerCase() === "in progress"
  ).length;

  const totalCompleted = ganttTasks.filter(
    (task) => task.status.toLowerCase() === "completed"
  ).length;

  const totalIssues = ganttTasks.filter(
    (task) => task.issue
  ).length;

  const activeDepartments = new Set(
    ganttTasks
      .filter(
        (task) => task.status.toLowerCase() === "in progress"
      )
      .map((task) => task.department)
      .filter(Boolean)
  ).size;

  const formatQuantity = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const formatDate = (value) => {
    if (!value || value === "-") return "-";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status filters - Planned removed
  const filterTabs = [
    "Pending",
    "In Progress",
    "Completed",
    "All",
  ];

  return (
    <div className="gantt-page">

      {/* HEADER */}
      <div className="gantt-header">
        <div>
          <h1>Production Gantt Chart</h1>
          <p>Live production schedule from Planning</p>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="gantt-stats">

        <div className="gantt-stat">
          <span>Active Departments</span>
          <h2>{activeDepartments}</h2>
        </div>

        <div className="gantt-stat">
          <span>Pending</span>
          <h2>{totalPending}</h2>
        </div>

        <div className="gantt-stat">
          <span>In Progress</span>
          <h2>{totalInProgress}</h2>
        </div>

        <div className="gantt-stat">
          <span>Completed</span>
          <h2>{totalCompleted}</h2>
        </div>

        <div className="gantt-stat">
          <span>Reported Issues</span>
          <h2>{totalIssues}</h2>
        </div>

        <div className="gantt-stat">
          <span>Total Visible Tasks</span>
          <h2>{filteredTasks.length}</h2>
        </div>

      </div>

      {/* TOOLBAR */}
      <div className="gantt-toolbar">

        <div className="gantt-month-control">

          <button
            type="button"
            onClick={() => changeMonth(-1)}
          >
            ←
          </button>

          <strong>{getMonthName(month)}</strong>

          <button
            type="button"
            onClick={() => changeMonth(1)}
          >
            →
          </button>

        </div>

        <div className="gantt-filter-tabs">

          {filterTabs.map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}

        </div>

      </div>

      {/* LEGEND */}
      <div className="gantt-legend">

        <span>
          <i className="legend-pending"></i>
          Pending
        </span>

        <span>
          <i className="legend-progress"></i>
          In Progress
        </span>

        <span>
          <i className="legend-completed"></i>
          Completed
        </span>

      </div>

      {/* GANTT CHART */}
      <div className="gantt-chart-box">

        <div className="gantt-scroll">

          <div className="gantt-grid">

            <div className="gantt-left">

              <div className="gantt-left-heading">
                PO / Production Department
              </div>

              {filteredTasks.map((task) => (
                <div
                  className="gantt-task-label"
                  key={task.id}
                >
                  <strong>{task.department || "-"}</strong>

                  <span>
                    {task.orderNumber} • {task.clientName}
                  </span>

                  <small>
                    {task.productName} | {task.styleNumber}
                  </small>
                </div>
              ))}

            </div>

            <div className="gantt-right">

              <div
                className="gantt-days"
                style={{
                  gridTemplateColumns: `repeat(${daysInMonth}, minmax(34px, 1fr))`,
                }}
              >
                {days.map((day) => (
                  <div className="gantt-day" key={day}>
                    {day}
                  </div>
                ))}
              </div>

              {filteredTasks.map((task) => (
                <div
                  className="gantt-row"
                  key={task.id}
                  style={{
                    gridTemplateColumns: `repeat(${daysInMonth}, minmax(34px, 1fr))`,
                  }}
                >
                  {days.map((day) => (
                    <div className="gantt-cell" key={day} />
                  ))}

                  <button
                    type="button"
                    className={`gantt-bar ${task.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                    style={getBarStyle(task)}
                    onClick={() => setSelectedTaskId(task.id)}
                    title={`${task.orderNumber} - ${task.department} - ${task.status}`}
                  >
                    {task.orderNumber}
                  </button>

                </div>
              ))}

              {filteredTasks.length === 0 && (
                <div className="gantt-empty">
                  No production tasks found for this month and selected status.
                  Please check the schedule and start/end dates on the Planning page.
                </div>
              )}

            </div>

          </div>

        </div>

        <p className="gantt-hint">
          Click a timeline bar to view complete article and production details.
        </p>

      </div>

      {/* READ-ONLY DETAILS */}
      {selectedTask && (
        <div className="gantt-detail-box">

          <div className="gantt-detail-heading">

            <div>
              <span className="gantt-detail-eyebrow">
                PRODUCTION INFORMATION
              </span>

              <h2>Production / Article Details</h2>

              <p>
                {selectedTask.orderNumber} - {selectedTask.department}
              </p>
            </div>

            <button
              type="button"
              className="gantt-close-btn"
              onClick={() => setSelectedTaskId(null)}
              aria-label="Close details"
            >
              ✕
            </button>

          </div>

          <div className="gantt-detail-section">

            <h3>Article Information</h3>

            <div className="gantt-article-grid">

              <div>
                <span>PO Number</span>
                <strong>{selectedTask.orderNumber || "-"}</strong>
              </div>

              <div>
                <span>Client Name</span>
                <strong>{selectedTask.clientName || "-"}</strong>
              </div>

              <div>
                <span>Product / Article</span>
                <strong>{selectedTask.productName || "-"}</strong>
              </div>

              <div>
                <span>Style Number</span>
                <strong>{selectedTask.styleNumber || "-"}</strong>
              </div>

              <div>
                <span>Color</span>
                <strong>{selectedTask.color || "-"}</strong>
              </div>

              <div>
                <span>Size</span>
                <strong>{selectedTask.size || "-"}</strong>
              </div>

            </div>

          </div>

          <div className="gantt-detail-section">

            <h3>Order & Production Schedule</h3>

            <div className="gantt-article-grid">

              <div>
                <span>Order Quantity</span>
                <strong>
                  {formatQuantity(selectedTask.orderQuantity)} Pcs
                </strong>
              </div>

              <div>
                <span>Department Target</span>
                <strong>
                  {formatQuantity(selectedTask.target)} Pcs
                </strong>
              </div>

              <div>
                <span>Department</span>
                <strong>{selectedTask.department || "-"}</strong>
              </div>

              <div>
                <span>Production Status</span>
                <strong
                  className={`gantt-detail-status ${
                    selectedTask.status === "Completed"
                      ? "completed"
                      : selectedTask.status === "Pending"
                      ? "pending"
                      : "progress"
                  }`}
                >
                  {selectedTask.status || "-"}
                </strong>
              </div>

              <div>
                <span>Order Date</span>
                <strong>{formatDate(selectedTask.orderDate)}</strong>
              </div>

              <div>
                <span>Delivery Date</span>
                <strong>{formatDate(selectedTask.deliveryDate)}</strong>
              </div>

              <div>
                <span>Start Date</span>
                <strong>{formatDate(selectedTask.startDate)}</strong>
              </div>

              <div>
                <span>End Date</span>
                <strong>{formatDate(selectedTask.endDate)}</strong>
              </div>

            </div>

          </div>

          {selectedTask.issue && (
            <div className="gantt-issue-details">

              <h3>Production Issue</h3>

              <div className="gantt-issue-content">

                <p>
                  <span>Reason</span>
                  <strong>{selectedTask.issue.reason || "-"}</strong>
                </p>

                <p>
                  <span>Delay</span>
                  <strong>{selectedTask.issue.delayDays || 0} Days</strong>
                </p>

                <p>
                  <span>Remarks</span>
                  <strong>{selectedTask.issue.remarks || "No remarks"}</strong>
                </p>

              </div>

            </div>
          )}

          <div className="gantt-detail-footer">

            <span>Read-only production record</span>

            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default Gantt;
