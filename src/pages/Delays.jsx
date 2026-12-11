
import { useState } from "react";
import { useStore } from "../contexapi/store";
import "./Delays.css";

function Delays() {
  const { issues, orders, addIssue, updateIssue } = useStore();

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedIssue, setSelectedIssue] = useState(null);

  const [formData, setFormData] = useState({
    po: "",
    client: "",
    department: "Cutting",
    issue: "",
    description: "",
    delayDays: "0",
    pendingQty: "",
    reportedBy: "",
    priority: "Medium"
  });

  // SUMMARY
  const totalIssues = issues.length;

  const openIssues = issues.filter(
    item => item.status === "Open"
  ).length;

  const inProgressIssues = issues.filter(
    item => item.status === "In Progress"
  ).length;

  const resolvedIssues = issues.filter(
    item => item.status === "Resolved"
  ).length;

  const delayedOrders = issues.filter(
    item => Number(item.delayDays) > 0 && item.status !== "Resolved"
  ).length;

  // SEARCH AND FILTER
  const filteredIssues = issues.filter(item => {
    const matchesSearch =
      (item.po || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.client || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.department || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.issue || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  // FORM CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "po") {
      const selectedOrder = orders.find(
        order => order.orderNumber === value
      );

      setFormData(previous => ({
        ...previous,
        po: value,
        client: selectedOrder?.clientName || ""
      }));

      return;
    }

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // ADD ISSUE TO SHARED CONTEXT
  const handleSubmit = (e) => {
    e.preventDefault();

    addIssue({
      ...formData,
      delayDays: Number(formData.delayDays),
      pendingQty: Number(formData.pendingQty),
      status: "Open"
    });

    setFormData({
      po: "",
      client: "",
      department: "Cutting",
      issue: "",
      description: "",
      delayDays: "0",
      pendingQty: "",
      reportedBy: "",
      priority: "Medium"
    });

    setShowForm(false);
  };

  // UPDATE SHARED ISSUE STATUS
  const updateStatus = (id, newStatus) => {
    updateIssue(id, { status: newStatus });

    setSelectedIssue(previous =>
      previous && previous.id === id
        ? { ...previous, status: newStatus }
        : previous
    );
  };

  return (
    <div className="delays-page">

      <div className="delays-header">
        <div>
          <h1>Delays & Issues</h1>
          <p>Track production delays and department problems</p>
        </div>

        <button
          className="add-issue-btn"
          onClick={() => setShowForm(!showForm)}
        >
          + Report New Issue
        </button>
      </div>

      {/* SUMMARY */}
      <div className="issue-stats">
        <div className="issue-stat">
          <span>Total Issues</span>
          <h2>{totalIssues}</h2>
        </div>

        <div className="issue-stat open-stat">
          <span>Open Issues</span>
          <h2>{openIssues}</h2>
        </div>

        <div className="issue-stat progress-stat">
          <span>In Progress</span>
          <h2>{inProgressIssues}</h2>
        </div>

        <div className="issue-stat resolved-stat">
          <span>Resolved</span>
          <h2>{resolvedIssues}</h2>
        </div>
      </div>

      {/* DELAY WARNING */}
      <div className="delay-warning">
        <div>
          <strong>Delayed Orders</strong>
          <p>Orders with unresolved production delays</p>
        </div>

        <h2>{delayedOrders}</h2>
      </div>

      {/* ADD ISSUE FORM */}
      {showForm && (
        <div className="issue-form-box">
          <h2>Report New Production Issue</h2>

          <form onSubmit={handleSubmit}>
            <div className="issue-form-grid">

              <div>
                <label>PO Number</label>
                <select
                  name="po"
                  value={formData.po}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select PO</option>
                  {orders.map(order => (
                    <option
                      key={order.id}
                      value={order.orderNumber}
                    >
                      {order.orderNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Client Name</label>
                <input
                  value={formData.client}
                  placeholder="Select PO first"
                  readOnly
                />
              </div>

              <div>
                <label>Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option>Cutting</option>
                  <option>EMB / PRINT</option>
                  <option>Stitching</option>
                  <option>Finishing</option>
                </select>
              </div>

              <div>
                <label>Issue Type</label>
                <select
                  name="issue"
                  value={formData.issue}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Issue</option>
                  <option>Machine Breakdown</option>
                  <option>Fabric Shortage</option>
                  <option>Material Not Available</option>
                  <option>Worker Shortage</option>
                  <option>Quality Rejection</option>
                  <option>Production Slow</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label>Delay Days</label>
                <input
                  type="number"
                  name="delayDays"
                  min="0"
                  value={formData.delayDays}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Pending Quantity</label>
                <input
                  type="number"
                  name="pendingQty"
                  min="0"
                  value={formData.pendingQty}
                  onChange={handleChange}
                  placeholder="250"
                  required
                />
              </div>

              <div>
                <label>Reported By</label>
                <input
                  name="reportedBy"
                  value={formData.reportedBy}
                  onChange={handleChange}
                  placeholder="Manager name"
                  required
                />
              </div>

              <div>
                <label>Priority</label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>

              <div className="issue-description">
                <label>Issue Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Explain the production problem..."
                  required
                />
              </div>

            </div>

            <div className="issue-form-actions">
              <button type="submit" className="issue-save-btn">
                Submit Issue
              </button>

              <button
                type="button"
                className="issue-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FILTERS */}
      <div className="issue-filters">
        <input
          type="text"
          placeholder="Search PO, client, department..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
      </div>

      {/* ISSUE TABLE */}
      <div className="issue-table-box">
        <div className="issue-table-heading">
          <h2>Production Issues</h2>
          <p>All reported department issues</p>
        </div>

        <div className="issue-table-scroll">
          <table className="issue-table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Client</th>
                <th>Department</th>
                <th>Issue</th>
                <th>Delay</th>
                <th>Pending Qty</th>
                <th>Priority</th>
                <th>Reported By</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredIssues.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.po}</strong></td>
                  <td>{item.client}</td>
                  <td>{item.department}</td>
                  <td>{item.issue}</td>
                  <td>{item.delayDays} Days</td>
                  <td>
                    {Number(item.pendingQty || 0).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span className={`issue-priority ${(item.priority || "").toLowerCase()}`}>
                      {item.priority}
                    </span>
                  </td>

                  <td>{item.reportedBy}</td>

                  <td>
                    <span className={`issue-status ${(item.status || "").toLowerCase().replace(" ", "-")}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-issue-btn"
                      onClick={() => setSelectedIssue(item)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredIssues.length === 0 && (
                <tr>
                  <td colSpan="10" className="issue-empty">
                    No issues found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ISSUE DETAILS */}
      {selectedIssue && (
        <div className="issue-detail-box">
          <div className="issue-detail-heading">
            <h2>Issue Details</h2>
            <button onClick={() => setSelectedIssue(null)}>
              ✕
            </button>
          </div>

          <p><strong>PO Number:</strong> {selectedIssue.po}</p>
          <p><strong>Client:</strong> {selectedIssue.client}</p>
          <p><strong>Department:</strong> {selectedIssue.department}</p>
          <p><strong>Issue:</strong> {selectedIssue.issue}</p>
          <p><strong>Description:</strong> {selectedIssue.description}</p>
          <p><strong>Delay:</strong> {selectedIssue.delayDays} Days</p>
          <p><strong>Pending Quantity:</strong> {selectedIssue.pendingQty}</p>
          <p><strong>Reported By:</strong> {selectedIssue.reportedBy}</p>
          <p><strong>Priority:</strong> {selectedIssue.priority}</p>
          <p><strong>Report Date:</strong> {selectedIssue.date}</p>

          <label>Update Issue Status</label>

          <select
            value={selectedIssue.status}
            onChange={e =>
              updateStatus(selectedIssue.id, e.target.value)
            }
          >
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
        </div>
      )}

    </div>
  );
}

export default Delays;
