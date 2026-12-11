
import { useState } from "react";
import { useStore } from "../contexapi/store";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const { orders, plans } = useStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const getOrderPlans = (orderNumber) => {
    return plans.filter((plan) => plan.orderNumber === orderNumber);
  };

  const getOrderStatus = (orderNumber) => {
    const orderPlans = getOrderPlans(orderNumber);
    if (orderPlans.length === 0) return "pending";
    const allCompleted = orderPlans.every((plan) => plan.status === "Completed");
    const anyInProgress = orderPlans.some((plan) => plan.status === "In Progress");
    if (allCompleted) return "completed";
    if (anyInProgress) return "in_production";
    return "planned";
  };

  const totalOrders = orders.length;
  const pending = orders.filter((item) => getOrderStatus(item.orderNumber) === "pending").length;
  const planned = orders.filter((item) => getOrderStatus(item.orderNumber) === "planned").length;
  const production = orders.filter((item) => getOrderStatus(item.orderNumber) === "in_production").length;
  const completed = orders.filter((item) => getOrderStatus(item.orderNumber) === "completed").length;

  const getDepartmentStatus = (orderNumber, departmentNames) => {
    const orderPlans = getOrderPlans(orderNumber);
    const normalize = (value) => (value || "").toLowerCase().replace(/[\s/_-]/g, "");
    const departmentPlan = orderPlans.find((plan) =>
      departmentNames.some((name) => normalize(name) === normalize(plan.department))
    );
    return departmentPlan ? departmentPlan.status : "Not Planned";
  };

  const getProcessClass = (status) => {
    if (status === "Completed") return "completed";
    if (status === "In Progress") return "in-progress";
    if (status === "Pending") return "pending";
    return "not-planned";
  };

  const filteredOrders = orders.filter((item) => {
    const searchText = search.toLowerCase();
    const orderStatus = getOrderStatus(item.orderNumber);
    const searchMatch =
      (item.orderNumber || "").toLowerCase().includes(searchText) ||
      (item.clientName || "").toLowerCase().includes(searchText) ||
      (item.productName || "").toLowerCase().includes(searchText);
    const statusMatch = filter === "all" || orderStatus === filter;
    return searchMatch && statusMatch;
  });

  const statusLabel = (status) => {
    if (status === "pending") return "🟡 Pending";
    if (status === "planned") return "🔵 Planned";
    if (status === "in_production") return "🟠 In Production";
    if (status === "completed") return "🟢 Completed";
    if (status === "Pending") return "Pending";
    if (status === "In Progress") return "In Progress";
    if (status === "Completed") return "Completed";
    return status;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const departments = [
    "Cutting",
    "Embroidery",
    "Printing",
    "Stitching",
    "Finishing",
    "Quality Check",
    "Packing",
  ];

  return (
    <div className="dashboard-body">
      <section className="welcome-section">
        <div>
          <h1>Welcome to ARYAN ERP 👋</h1>
          <p>Here's your production overview.</p>
        </div>
        <span className="date-label">
          {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
      </section>
      <section className="stats-grid">
        <div className="stat-card tcard">
          <p>Total Orders</p>
          <h2>{totalOrders}</h2>
          <small>All client orders</small>
        </div>
        <div className="stat-card pcard">
          <p>Pending Orders</p>
          <h2>{pending}</h2>
          <small>Waiting for planning</small>
        </div>
        <div className="stat-card plcard">
          <p>Planned Orders</p>
          <h2>{planned}</h2>
          <small>Schedule prepared</small>
        </div>
        <div className="stat-card icard">
          <p>In Production</p>
          <h2>{production}</h2>
          <small>Production running</small>
        </div>
        <div className="stat-card green">
          <p>Completed Orders</p>
          <h2>{completed}</h2>
          <small>All departments completed</small>
        </div>
      </section>
      <section className="content-section">
        <div className="section-title">
          <h2>Quick Actions</h2>
          <p>Frequently used operations</p>
        </div>
        <div className="action-grid">
          <Link to="/orders" className="action-card">
            <span>＋</span>
            <h3>New Order</h3>
            <p>Add client order</p>
          </Link>
          <Link to="/planning" className="action-card">
            <span>▦</span>
            <h3>Create Plan</h3>
            <p>Schedule production</p>
          </Link>
          <Link to="/gantt" className="action-card">
            <span>▥</span>
            <h3>Gantt Chart</h3>
            <p>Production timeline</p>
          </Link>
          <Link to="/reports" className="action-card">
            <span>▧</span>
            <h3>Reports</h3>
            <p>View reports</p>
          </Link>
        </div>
      </section>
      <section className="content-section order-section">
        <div className="section-title">
          <div>
            <h2>Client Orders</h2>
            <p>Track all incoming orders and production progress</p>
          </div>
          <Link to="/orders" className="view-all">View All →</Link>
        </div>
        <div className="filters">
          <input
            type="search"
            placeholder="Search order, client or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="planned">Planned</option>
            <option value="in_production">In Production</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ORDER NO.</th>
                <th>CLIENT</th>
                <th>PRODUCT</th>
                <th>QUANTITY</th>
                <th>ORDER DATE</th>
                <th>DELIVERY DATE</th>
                <th>CUTTING</th>
                <th>EMB / PRINT</th>
                <th>STITCHING</th>
                <th>FINISHING</th>
                <th>ORDER STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((item) => {
                const orderStatus = getOrderStatus(item.orderNumber);
                const cutting = getDepartmentStatus(item.orderNumber, ["Cutting"]);
                const embPrint = getDepartmentStatus(item.orderNumber, ["Emb / Print", "Embroidery", "Printing"]);
                const stitching = getDepartmentStatus(item.orderNumber, ["Stitching"]);
                const finishing = getDepartmentStatus(item.orderNumber, ["Finishing"]);
                return (
                  <tr key={item.id}>
                    <td className="order-id">{item.orderNumber}</td>
                    <td>{item.clientName}</td>
                    <td>{item.productName}</td>
                    <td>{Number(item.quantity).toLocaleString("en-IN")} pcs</td>
                    <td>{formatDate(item.orderDate)}</td>
                    <td>{formatDate(item.deliveryDate)}</td>
                    <td><span className={`status ${getProcessClass(cutting)}`}>{statusLabel(cutting)}</span></td>
                    <td><span className={`status ${getProcessClass(embPrint)}`}>{statusLabel(embPrint)}</span></td>
                    <td><span className={`status ${getProcessClass(stitching)}`}>{statusLabel(stitching)}</span></td>
                    <td><span className={`status ${getProcessClass(finishing)}`}>{statusLabel(finishing)}</span></td>
                    <td><span className={`status ${orderStatus}`}>{statusLabel(orderStatus)}</span></td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="11" className="no-data">No orders found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="content-section">
        <div className="section-title">
          <h2>Production Departments</h2>
          <p>Manufacturing workflow</p>
        </div>
        <div className="department-grid">
          {departments.map((department) => (
            <div className="department-card" key={department}>
              <span>🏭</span>
              <h3>{department}</h3>
              <p>Department Overview</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="footer">
        ARYAN APPARELS PVT. LTD. · Production ERP
      </footer>
    </div>
  );
}

export default Home;
