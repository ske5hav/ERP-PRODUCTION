
import { useState } from "react";
import { useStore } from "../contexapi/store";
import "./Reports.css";

function Reports() {
  const { orders = [], plans = [], issues = [] } = useStore();
  const [reportType, setReportType] = useState("all");

  const departmentOrder = ["Cutting", "Embroidery", "Printing", "Stitching", "Finishing"];

  const totalOrders = orders.length;
  const totalQuantity = orders.reduce((total, order) => total + Number(order.quantity || 0), 0);
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const plannedOrders = orders.filter((order) => order.status === "planned").length;
  const productionOrders = orders.filter((order) => order.status === "in_production").length;

  const departmentSummary = plans.reduce((summary, plan) => {
    const departmentName = plan.department || "Other";
    if (!summary[departmentName]) {
      summary[departmentName] = { name: departmentName, target: 0, completed: 0 };
    }
    const targetQty = Number(plan.target || plan.quantity || 0);
    const completedQty = String(plan.status || "").toLowerCase() === "completed"
      ? targetQty
      : Number(plan.completedQty ?? plan.completed ?? 0);
    summary[departmentName].target += targetQty;
    summary[departmentName].completed += completedQty;
    return summary;
  }, {});

  const departments = departmentOrder.map((name) => {
    return departmentSummary[name] || { name, target: 0, completed: 0 };
  });

  const openIssues = issues.filter((issue) => String(issue.status || "").toLowerCase() === "open").length;
  const inProgressIssues = issues.filter((issue) => String(issue.status || "").toLowerCase() === "in progress").length;
  const resolvedIssues = issues.filter((issue) => String(issue.status || "").toLowerCase() === "resolved").length;

  const issueSummary = [
    { name: "Open Issues", count: openIssues, color: "red" },
    { name: "In Progress", count: inProgressIssues, color: "orange" },
    { name: "Resolved", count: resolvedIssues, color: "green" },
  ];

  const filteredOrders = reportType === "all"
    ? orders
    : orders.filter((order) => order.status === reportType);

  const getStatus = (status) => {
    if (status === "pending") return "Pending";
    if (status === "planned") return "Planned";
    if (status === "in_production") return "In Production";
    if (status === "completed") return "Completed";
    return status || "Unknown";
  };

  const downloadReport = () => {
    const headers = ["Order Number", "Client", "Product", "Quantity", "Status"];
    const rows = filteredOrders.map((order) => [
      order.orderNumber,
      order.clientName,
      order.productName,
      order.quantity,
      getStatus(order.status),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aryan-erp-orders-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="reports-tag">ANALYTICS & REPORTS</span>
          <h1>Reports Dashboard</h1>
          <p>ARYAN APPARELS PVT. LTD. - Production Overview</p>
        </div>
        <div className="report-actions">
          <button onClick={downloadReport} className="download-btn">↓ Download CSV</button>
          <button onClick={() => window.print()} className="print-btn">Print Report</button>
        </div>
      </div>

      <div className="report-stats">
        <div className="report-stat-card">
          <span>Total Orders</span>
          <h2>{totalOrders}</h2>
          <small>All client orders</small>
        </div>
        <div className="report-stat-card">
          <span>Total Order Quantity</span>
          <h2>{totalQuantity.toLocaleString("en-IN")}</h2>
          <small>Total pieces ordered</small>
        </div>
        <div className="report-stat-card">
          <span>In Production</span>
          <h2>{productionOrders}</h2>
          <small>Orders currently running</small>
        </div>
        <div className="report-stat-card">
          <span>Pending Orders</span>
          <h2>{pendingOrders}</h2>
          <small>Orders waiting for planning</small>
        </div>
        <div className="report-stat-card">
          <span>Planned Orders</span>
          <h2>{plannedOrders}</h2>
          <small>Orders in planning stage</small>
        </div>
      </div>

      <section className="report-section">
        <div className="section-heading">
          <div>
            <h2>Department Production Report</h2>
            <p>Department-wise target and completed quantity</p>
          </div>
          <span className="demo-label">LIVE DATA</span>
        </div>
        <div className="department-report-table">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Target</th>
                <th>Completed</th>
                <th>Pending</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((department) => {
                const pending = Math.max(department.target - department.completed, 0);
                const progress = department.target > 0
                  ? Math.min(Math.round((department.completed / department.target) * 100), 100)
                  : 0;
                return (
                  <tr key={department.name}>
                    <td>{department.name}</td>
                    <td>{department.target.toLocaleString("en-IN")}</td>
                    <td>{department.completed.toLocaleString("en-IN")}</td>
                    <td>{pending.toLocaleString("en-IN")}</td>
                    <td>
                      <div className="report-progress">
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                        </div>
                        <strong>{progress}%</strong>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="report-section">
        <div className="section-heading">
          <div>
            <h2>Client Order Report</h2>
            <p>Order-wise status and quantity</p>
          </div>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="report-filter">
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="planned">Planned</option>
            <option value="in_production">In Production</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="department-report-table">
          <table>
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Client</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.orderNumber}>
                  <td>{order.orderNumber}</td>
                  <td>{order.clientName}</td>
                  <td>{order.productName}</td>
                  <td>{Number(order.quantity || 0).toLocaleString("en-IN")}</td>
                  <td>
                    <span className={`report-status ${order.status}`}>
                      {getStatus(order.status)}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-report">No orders found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="report-bottom-grid">
        <section className="report-section">
          <div className="section-heading">
            <div>
              <h2>Delays & Issues</h2>
              <p>Production issue summary</p>
            </div>
            <span className="demo-label">LIVE DATA</span>
          </div>
          <div className="issue-report-list">
            {issueSummary.map((issue) => (
              <div className="issue-report-item" key={issue.name}>
                <span className={`issue-dot ${issue.color}`}></span>
                <span>{issue.name}</span>
                <strong>{issue.count}</strong>
              </div>
            ))}
            {issues.length === 0 && (
              <p className="empty-report">No issues reported yet</p>
            )}
          </div>
        </section>

 
      </div>

      <div className="reports-footer">
        <span>ARYAN APPARELS ERP</span>
        <span>Reports Dashboard</span>
      </div>
    </div>
  );
}

export default Reports;
