
import { useState } from "react";
import { useStore } from "../contexapi/store";
import "./ClientOrders.css";

function ClientOrders() {
  const { orders, plans, addOrder } = useStore();
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    client: "",
    product: "",
    styleNumber: "",
    quantity: "",
    color: "",
    size: "",
    delivery: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newOrder = {
      clientName: formData.client,
      productName: formData.product,
      styleNumber: formData.styleNumber,
      quantity: Number(formData.quantity),
      color: formData.color,
      size: formData.size,
      orderDate: new Date().toISOString().slice(0, 10),
      deliveryDate: formData.delivery,
      status: "pending",
    };

    addOrder(newOrder);

    setFormData({
      client: "",
      product: "",
      styleNumber: "",
      quantity: "",
      color: "",
      size: "",
      delivery: "",
    });

    setShowForm(false);
  };

  const getOrderPlans = (orderNumber) => {
    return plans.filter(
      (plan) => plan.orderNumber === orderNumber
    );
  };

  const getOrderStatus = (orderNumber) => {
    const orderPlans = getOrderPlans(orderNumber);

    if (orderPlans.length === 0) {
      return "pending";
    }

    const allCompleted = orderPlans.every(
      (plan) => plan.status === "Completed"
    );

    const anyInProgress = orderPlans.some(
      (plan) => plan.status === "In Progress"
    );

    if (allCompleted) return "completed";
    if (anyInProgress) return "in_production";

    return "planned";
  };

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => getOrderStatus(order.orderNumber) === "pending"
  ).length;

  const plannedOrders = orders.filter(
    (order) => getOrderStatus(order.orderNumber) === "planned"
  ).length;

  const inProductionOrders = orders.filter(
    (order) => getOrderStatus(order.orderNumber) === "in_production"
  ).length;

  const completedOrders = orders.filter(
    (order) => getOrderStatus(order.orderNumber) === "completed"
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusLabel = (status) => {
    if (status === "pending") return "🟡 Pending";
    if (status === "planned") return "🔵 Planned";
    if (status === "in_production") return "🟠 In Production";
    if (status === "completed") return "🟢 Completed";

    if (status === "Pending") return "Pending";
    if (status === "In Progress") return "In Progress";
    if (status === "Completed") return "Completed";

    return status || "Not Planned";
  };

  const getDepartmentStatus = (orderNumber, departmentNames) => {
    const orderPlans = getOrderPlans(orderNumber);

    const departmentPlan = orderPlans.find((plan) =>
      departmentNames.includes(
        (plan.department || "").toLowerCase().trim()
      )
    );

    return departmentPlan ? departmentPlan.status : "Not Planned";
  };

  const getProcessClass = (status) => {
    if (status === "Completed") return "completed";
    if (status === "In Progress") return "in-progress";
    if (status === "Pending") return "pending";

    return "not-planned";
  };

  return (
    <div className="client-page">
      <div className="client-header">
        <div>
          <h1>Client Orders</h1>
          <p>Manage all customer orders from one place.</p>
        </div>

        <button
          className="add-order-btn"
          onClick={() => setShowForm(!showForm)}
        >
          + New Client Order
        </button>
      </div>

      <div className="client-stat">
        <div className="client-stat blue tcard">
          <p>Total Orders</p>
          <h2>{totalOrders}</h2>
          <small>All customer orders</small>
        </div>

        <div className="client-stat yellow pcard">
          <p>Pending Orders</p>
          <h2>{pendingOrders}</h2>
          <small>Awaiting production planning</small>
        </div>

        <div className="client-stat blue plcard">
          <p>Planned Orders</p>
          <h2>{plannedOrders}</h2>
          <small>Production planning completed</small>
        </div>

        <div className="client-stat icard">
          <p>In Production</p>
          <h2>{inProductionOrders}</h2>
          <small>Work in progress across departments</small>
        </div>

        <div className="client-stat green">
          <p>Completed Orders</p>
          <h2>{completedOrders}</h2>
          <small>All departments completed</small>
        </div>
      </div>

      {showForm && (
        <div className="client-form-box">
          <div className="form-heading">
            <div>
              <h2>New Client Order</h2>
              <p>Enter customer order details.</p>
            </div>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="client-form-grid">
              <div className="form-group">
                <label>Client Name</label>
                <input
                  name="client"
                  value={formData.client}
                  onChange={handleChange}
                  placeholder="ABC Fashion"
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Name</label>
                <select
                  name="product"
                  value={formData.product}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Product</option>
                  <option>T-Shirt</option>
                  <option>Polo T-Shirt</option>
                  <option>Hoodie</option>
                  <option>Track Pant</option>
                  <option>Jacket</option>
                  <option>Shorts</option>
                </select>
              </div>

              <div className="form-group">
                <label>Style Number</label>
                <input
                  name="styleNumber"
                  value={formData.styleNumber}
                  onChange={handleChange}
                  placeholder="TS-101"
                  required
                />
              </div>

              <div className="form-group">
                <label>Total Quantity (Pieces)</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="1000"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Color</label>
                <input
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="Black"
                  required
                />
              </div>

              <div className="form-group">
                <label>Size</label>
                <select
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Size</option>
                  <option>S</option>
                  <option>M</option>
                  <option>L</option>
                  <option>XL</option>
                  <option>XXL</option>
                  <option>Mixed Sizes</option>
                </select>
              </div>

              <div className="form-group">
                <label>Delivery Date</label>
                <input
                  type="date"
                  name="delivery"
                  value={formData.delivery}
                  onChange={handleChange}
                  min={new Date().toISOString().slice(0, 10)}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit">
                Save Client Order
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="client-list-box">
        <div className="list-heading">
          <div>
            <h2>All Client Orders</h2>
            <p>Order details and department-wise production progress.</p>
          </div>
        </div>

        <div className="client-table-scroll">
          <table className="client-table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Client Name</th>
                <th>Product</th>
                <th>Style Number</th>
                <th>Quantity</th>
                <th>Color</th>
                <th>Size</th>
                <th>Order Date</th>
                <th>Delivery Date</th>
                <th>Cutting</th>
                <th>EMB / PRINT</th>
                <th>Stitching</th>
                <th>Finishing</th>
                <th>Order Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => {
                const orderStatus = getOrderStatus(order.orderNumber);

                const cuttingStatus = getDepartmentStatus(
                  order.orderNumber,
                  ["cutting"]
                );

                const embPrintStatus = getDepartmentStatus(
                  order.orderNumber,
                  ["emb / print", "embroidery", "printing", "emb/print"]
                );

                const stitchingStatus = getDepartmentStatus(
                  order.orderNumber,
                  ["stitching"]
                );

                const finishingStatus = getDepartmentStatus(
                  order.orderNumber,
                  ["finishing"]
                );

                return (
                  <tr key={order.id}>
                    <td className="po-number">{order.orderNumber}</td>
                    <td>{order.clientName}</td>
                    <td>{order.productName}</td>
                    <td>{order.styleNumber || "-"}</td>
                    <td>
                      {Number(order.quantity).toLocaleString("en-IN")} pcs
                    </td>
                    <td>{order.color || "-"}</td>
                    <td>{order.size || "-"}</td>
                    <td>{formatDate(order.orderDate)}</td>
                    <td>{formatDate(order.deliveryDate)}</td>
                    <td>
                      <span className={`client-status ${getProcessClass(cuttingStatus)}`}>
                        {statusLabel(cuttingStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`client-status ${getProcessClass(embPrintStatus)}`}>
                        {statusLabel(embPrintStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`client-status ${getProcessClass(stitchingStatus)}`}>
                        {statusLabel(stitchingStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`client-status ${getProcessClass(finishingStatus)}`}>
                        {statusLabel(finishingStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`client-status ${orderStatus}`}>
                        {statusLabel(orderStatus)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {orders.length === 0 && (
            <p className="empty-orders">
              No client orders available yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ClientOrders;
