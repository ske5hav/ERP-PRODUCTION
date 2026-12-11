
import { useState } from "react";
import { useStore } from "../contexapi/store";
import "./Departments.css";

const departmentList = [
  {
    name: "Cutting",
    aliases: ["cutting"],
  },
  {
    name: "EMB / PRINT",
    aliases: ["emb / print", "emb/print", "embroidery", "printing", "emb print"],
  },
  {
    name: "Stitching",
    aliases: ["stitching", "stiching"],
  },
  {
    name: "Finishing",
    aliases: ["finishing"],
  },
];

function Departments() {
  const { plans, orders, updatePlan } = useStore();

  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const normalize = (value = "") => {
    return value.toLowerCase().trim().replace(/\s+/g, " ");
  };

  const getDepartmentPlans = (department) => {
    return plans.filter((plan) => {
      return department.aliases.includes(normalize(plan.department));
    });
  };

  const getOrder = (orderNumber) => {
    return orders.find((order) => order.orderNumber === orderNumber);
  };

  const getDepartmentData = (department) => {
    const departmentPlans = getDepartmentPlans(department);

    const uniqueOrders = [
      ...new Set(departmentPlans.map((plan) => plan.orderNumber)),
    ];

    const totalQuantity = uniqueOrders.reduce((total, orderNumber) => {
      const order = getOrder(orderNumber);
      return total + Number(order?.quantity || 0);
    }, 0);

    const completedPlans = departmentPlans.filter(
      (plan) => normalize(plan.status) === "completed"
    ).length;

    const inProgressPlans = departmentPlans.filter(
      (plan) => normalize(plan.status) === "in progress"
    ).length;

    const pendingPlans = departmentPlans.filter(
      (plan) => normalize(plan.status) === "pending"
    ).length;

    return {
      plans: departmentPlans,
      totalOrders: uniqueOrders.length,
      totalQuantity,
      completedPlans,
      inProgressPlans,
      pendingPlans,
    };
  };

  const filteredDepartments = departmentList.filter((department) =>
    department.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalQuantity = departmentList.reduce(
    (total, department) =>
      total + getDepartmentData(department).totalQuantity,
    0
  );

  const totalPlans = plans.length;

  const completedPlans = plans.filter(
    (plan) => normalize(plan.status) === "completed"
  ).length;

  const totalOrders = new Set(
    plans.map((plan) => plan.orderNumber)
  ).size;

  const selectedData = selectedDepartment
    ? getDepartmentData(selectedDepartment)
    : null;

  return (
    <div className="departments-page">
      <div className="departments-header">
        <div>
          <h1>Departments</h1>
          <p>Production department performance from Planning</p>
        </div>
      </div>

      <div className="department-summary">
        <div className="summary-card">
          <h3>Total Departments</h3>
          <h2>{departmentList.length}</h2>
        </div>

        <div className="summary-card">
          <h3>Total Planned POs</h3>
          <h2>{totalOrders}</h2>
        </div>

        <div className="summary-card">
          <h3>Total Plans</h3>
          <h2>{totalPlans}</h2>
        </div>

        <div className="summary-card">
          <h3>Completed Plans</h3>
          <h2>{completedPlans}</h2>
        </div>
      </div>

      <div className="department-search">
        <input
          type="text"
          placeholder="Search department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="department-grid">
        {filteredDepartments.map((department) => {
          const data = getDepartmentData(department);

          const percentage =
            data.plans.length > 0
              ? Math.round((data.completedPlans / data.plans.length) * 100)
              : 0;

          return (
            <div className="department-card" key={department.name}>
              <div className="department-card-header">
                <h3>{department.name}</h3>
                <span>{data.totalOrders} POs</span>
              </div>

              <div className="department-stats">
                <div>
                  <span>Total Quantity</span>
                  <h2>{data.totalQuantity.toLocaleString("en-IN")}</h2>
                </div>

                <div>
                  <span>Total Plans</span>
                  <h2>{data.plans.length}</h2>
                </div>
              </div>

              <div className="department-progress">
                <div className="progress-heading">
                  <span>Plan Completion</span>
                  <strong>{percentage}%</strong>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              <div className="department-status">
                <span>Completed: {data.completedPlans}</span>
                <span>In Progress: {data.inProgressPlans}</span>
                <span>Pending: {data.pendingPlans}</span>
              </div>

              <button
                className="department-view-btn"
                onClick={() => setSelectedDepartment(department)}
              >
                View Details
              </button>
            </div>
          );
        })}
      </div>

      {filteredDepartments.length === 0 && (
        <div className="department-empty">
          No department found.
        </div>
      )}

      {selectedDepartment && selectedData && (
        <div className="department-details">
          <div className="details-header">
            <div>
              <h2>{selectedDepartment.name}</h2>
              <p>Plans received from Production Planning</p>
            </div>

            <button onClick={() => setSelectedDepartment(null)}>
              Close
            </button>
          </div>

          <div className="department-table-wrapper">
            <table className="department-table">
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Plan Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {selectedData.plans.map((plan) => {
                  const order = getOrder(plan.orderNumber);

                  return (
                    <tr key={plan.id}>
                      <td>{plan.orderNumber}</td>
                      <td>{order?.productName || "-"}</td>
                      <td>
                        {Number(order?.quantity || 0).toLocaleString("en-IN")}
                      </td>
                      <td>
                        <span className="status-badge">
                          {plan.status || "Pending"}
                        </span>
                      </td>
                      <td>
                        <select
                          value={plan.status || "Pending"}
                          onChange={(e) =>
                            updatePlan(plan.id, {
                              status: e.target.value,
                            })
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {selectedData.plans.length === 0 && (
            <p className="department-empty">
              No planning records available for this department yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default Departments;
