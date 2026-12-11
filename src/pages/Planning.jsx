
import { useState } from "react";
import { useStore } from "../contexapi/store";
import "./Planning.css";

const departmentOrder = {
  Cutting: 1,
  Embroidery: 2,
  Printing: 2,
  Stitching: 3,
  Finishing: 4,
};

const addDays = (dateString, days) => {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + Number(days));
  return date.toISOString().split("T")[0];
};

function Planning() {
  const {
    orders,
    plans,
    addPlan,
    updatePlan,
    updatePlans,
    addIssue,
    updateIssue,
  } = useStore();

  const [showForm, setShowForm] = useState(false);
  const [openDepartment, setOpenDepartment] = useState("cutting");
  const [selectedIssuePlan, setSelectedIssuePlan] = useState(null);
  const [previewPlans, setPreviewPlans] = useState([]);

  const [issueData, setIssueData] = useState({
    reason: "",
    delayDays: "",
    remarks: "",
  });

  const [formData, setFormData] = useState({
    po: "",
    client: "",
    product: "",
    quantity: "",
  });

  const [stages, setStages] = useState([
    {
      key: "cutting",
      title: "CUTTING",
      className: "cuttig",
      department: "Cutting",
      target: "",
      start: "",
      end: "",
    },
    {
      key: "emb-print",
      title: "EMB / PRINT",
      className: "emb-print",
      department: "",
      target: "",
      start: "",
      end: "",
    },
    {
      key: "stitching",
      title: "STITCHING",
      className: "stiching",
      department: "Stitching",
      target: "",
      start: "",
      end: "",
    },
    {
      key: "finishing",
      title: "FINISHING",
      className: "finishig",
      department: "Finishing",
      target: "",
      start: "",
      end: "",
    },
  ]);

  const departmentGroups = [
    {
      key: "cutting",
      title: "CUTTING",
      departments: ["Cutting"],
    },
    {
      key: "emb-print",
      title: "EMB / PRINT",
      departments: ["Embroidery", "Printing"],
    },
    {
      key: "stitching",
      title: "STITCHING",
      departments: ["Stitching"],
    },
    {
      key: "finishing",
      title: "FINISHING",
      departments: ["Finishing"],
    },
  ];

  const resetStages = (quantity = "") => {
    setStages((previousStages) =>
      previousStages.map((stage) => ({
        ...stage,
        department: stage.key === "emb-print" ? "" : stage.department,
        target: quantity,
        start: "",
        end: "",
      }))
    );
  };

  const handleChange = (e) => {
    const { value } = e.target;
    const selectedOrder = orders.find(
      (order) => order.orderNumber === value
    );

    if (!selectedOrder) {
      setFormData({
        po: "",
        client: "",
        product: "",
        quantity: "",
      });
      resetStages();
      return;
    }

    setFormData({
      po: selectedOrder.orderNumber,
      client: selectedOrder.clientName,
      product: selectedOrder.productName,
      quantity: selectedOrder.quantity,
    });

    resetStages(selectedOrder.quantity);
  };

  const handleStageChange = (index, field, value) => {
    setStages((previousStages) =>
      previousStages.map((stage, i) =>
        i === index ? { ...stage, [field]: value } : stage
      )
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.po) {
      alert("Please select a Purchase Order.");
      return;
    }

    for (const stage of stages) {
      if (stage.key === "emb-print" && !stage.department) {
        alert("Please select either Embroidery or Printing.");
        return;
      }

      if (!stage.start || !stage.end) {
        alert(`${stage.title}: Please enter Start Date and End Date.`);
        return;
      }

      if (stage.end < stage.start) {
        alert(`${stage.title}: End Date cannot be earlier than Start Date.`);
        return;
      }

      if (
        !stage.target ||
        Number(stage.target) <= 0 ||
        Number(stage.target) > Number(formData.quantity)
      ) {
        alert(`${stage.title}: Please enter a valid target quantity.`);
        return;
      }
    }

    const currentTime = Date.now();

    stages.forEach((stage, index) => {
      addPlan({
        id: currentTime + index,
        orderNumber: formData.po,
        clientName: formData.client,
        productName: formData.product,
        quantity: Number(formData.quantity),
        department: stage.department,
        target: Number(stage.target),
        startDate: stage.start,
        endDate: stage.end,
        status: "Pending",
        issue: null,
      });
    });

    setFormData({
      po: "",
      client: "",
      product: "",
      quantity: "",
    });

    resetStages();
    setShowForm(false);
    alert("All department plans saved successfully!");
  };

  const updateStatus = (id, newStatus) => {
    updatePlan(id, { status: newStatus });
  };

  const openIssueForm = (plan) => {
    setSelectedIssuePlan(plan);
    setIssueData({
      reason: plan.issue?.reason || "",
      delayDays: plan.issue?.delayDays || "",
      remarks: plan.issue?.remarks || "",
    });
    setPreviewPlans([]);
  };

  const closeIssueForm = () => {
    setSelectedIssuePlan(null);
    setPreviewPlans([]);
    setIssueData({
      reason: "",
      delayDays: "",
      remarks: "",
    });
  };

  const handleIssueChange = (e) => {
    const { name, value } = e.target;

    setIssueData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPreviewPlans([]);
  };

  const handlePreview = (e) => {
    e.preventDefault();

    if (!issueData.reason.trim()) {
      alert("Please enter the issue reason.");
      return;
    }

    if (!issueData.delayDays || Number(issueData.delayDays) <= 0) {
      alert("Please enter valid delay days.");
      return;
    }

    const delay = Number(issueData.delayDays);
    const currentDepartmentRank =
      departmentOrder[selectedIssuePlan.department];

    if (!currentDepartmentRank) {
      alert("Department sequence not found.");
      return;
    }

    const relatedPlans = plans.filter(
      (plan) => plan.orderNumber === selectedIssuePlan.orderNumber
    );

    const affectedPlans = relatedPlans.filter((plan) => {
      const planRank = departmentOrder[plan.department];

      return (
        planRank >= currentDepartmentRank &&
        plan.startDate &&
        plan.endDate
      );
    });

    const revisedPlans = affectedPlans.map((plan) => ({
      id: plan.id,
      orderNumber: plan.orderNumber,
      department: plan.department,
      oldStartDate: plan.startDate,
      oldEndDate: plan.endDate,
      startDate: addDays(plan.startDate, delay),
      endDate: addDays(plan.endDate, delay),
    }));

    setPreviewPlans(revisedPlans);
  };

  const saveIssue = () => {
    if (!previewPlans.length) {
      alert("Please preview the revised schedule first.");
      return;
    }

    const existingIssue = selectedIssuePlan.issue;

    const issue = {
      reason: issueData.reason,
      delayDays: Number(issueData.delayDays),
      remarks: issueData.remarks,
      reportedAt: new Date().toISOString(),
      status: existingIssue?.status || "Open",
      delayIssueId: existingIssue?.delayIssueId || null,
    };

    const updatedPlans = previewPlans.map((revised) => {
      const originalPlan = plans.find(
        (plan) => plan.id === revised.id
      );

      return {
        id: revised.id,
        startDate: revised.startDate,
        endDate: revised.endDate,
        ...(revised.id === selectedIssuePlan.id ? { issue } : {}),
        ...(revised.id !== selectedIssuePlan.id && originalPlan?.issue
          ? { issue: originalPlan.issue }
          : {}),
      };
    });

    updatePlans(updatedPlans);

    const selectedOrder = orders.find(
      (order) => order.orderNumber === selectedIssuePlan.orderNumber
    );

    const delayIssueData = {
      po: selectedIssuePlan.orderNumber,
      client:
        selectedOrder?.clientName ||
        selectedIssuePlan.clientName ||
        "",
      department: selectedIssuePlan.department,
      issue: issueData.reason,
      description: issueData.remarks || issueData.reason,
      delayDays: Number(issueData.delayDays),
      pendingQty: Number(
        selectedIssuePlan.target || selectedIssuePlan.quantity || 0
      ),
      reportedBy: "Production Planning",
      priority: "High",
      planId: selectedIssuePlan.id,
    };

    if (existingIssue?.delayIssueId) {
      updateIssue(existingIssue.delayIssueId, delayIssueData);
    } else {
      const newIssueId = addIssue(delayIssueData);

      updatePlan(selectedIssuePlan.id, {
        issue: {
          ...issue,
          delayIssueId: newIssueId,
        },
      });
    }

    alert("Issue saved successfully! The Delays page has been updated.");
    closeIssueForm();
  };

  const totalPlans = plans.length;
  const pendingPlans = plans.filter(
    (p) => p.status === "Pending"
  ).length;
  const activePlans = plans.filter(
    (p) => p.status === "In Progress"
  ).length;
  const completedPlans = plans.filter(
    (p) => p.status === "Completed"
  ).length;
  const totalIssues = plans.filter((plan) => plan.issue).length;

  const sortedPlans = [...plans].sort((a, b) => {
    if (a.orderNumber !== b.orderNumber) {
      return a.orderNumber.localeCompare(b.orderNumber);
    }
    return a.startDate.localeCompare(b.startDate);
  });

  return (
    <div className="planning-page">
      <div className="planning-header">
        <div>
          <h1>Production Planning</h1>
          <p>Manage orders and department-wise production plans</p>
        </div>
        <button
          className="create-plan-btn"
          onClick={() => setShowForm(!showForm)}
        >
          + Create Plan
        </button>
      </div>

      <div className="planning-stats">
        <div className="planning-stat">
          <span>Total Plans</span>
          <h2>{totalPlans}</h2>
        </div>
        <div className="planning-stat pending-stat">
          <span>Pending</span>
          <h2>{pendingPlans}</h2>
        </div>
        <div className="planning-stat active-stat">
          <span>In Progress</span>
          <h2>{activePlans}</h2>
        </div>
        <div className="planning-stat completed-stat">
          <span>Completed</span>
          <h2>{completedPlans}</h2>
        </div>
        <div className="planning-stat issue-stat">
          <span>Reported Issues</span>
          <h2>{totalIssues}</h2>
        </div>
      </div>

      {showForm && (
        <div className="planning-form-box">
          <h2>Create Production Plan</h2>
          <form onSubmit={handleSubmit}>
            <div className="planning-form-grid">
              <div className="planning-field">
                <label>Purchase Order Number</label>
                <select
                  name="po"
                  value={formData.po}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Purchase Order</option>
                  {orders.map((order) => (
                    <option key={order.id} value={order.orderNumber}>
                      {order.orderNumber} - {order.clientName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="planning-field">
                <label>Client Name</label>
                <input
                  value={formData.client}
                  placeholder="Automatically filled"
                  readOnly
                />
              </div>
              <div className="planning-field">
                <label>Product Name</label>
                <input
                  value={formData.product}
                  placeholder="Automatically filled"
                  readOnly
                />
              </div>
              <div className="planning-field">
                <label>Order Quantity</label>
                <input
                  type="number"
                  value={formData.quantity}
                  readOnly
                  placeholder="Automatically filled"
                />
              </div>
            </div>

            <div className="alldeparmet">
              {stages.map((stage, index) => (
                <div className={stage.className} key={stage.key}>
                  <label>{stage.title}</label>
                  {stage.key === "emb-print" && (
                    <select
                      value={stage.department}
                      onChange={(e) =>
                        handleStageChange(index, "department", e.target.value)
                      }
                      required
                    >
                      <option value="">Select Process</option>
                      <option value="Embroidery">Embroidery</option>
                      <option value="Printing">Printing</option>
                    </select>
                  )}
                  <input
                    value={formData.product}
                    placeholder="Product Name"
                    readOnly
                  />
                  <div className="planning-field">
                    <label>Department Target</label>
                    <input
                      type="number"
                      min="1"
                      max={formData.quantity || undefined}
                      value={stage.target}
                      onChange={(e) =>
                        handleStageChange(index, "target", e.target.value)
                      }
                      placeholder="Enter target quantity"
                      required
                    />
                  </div>
                  <div className="planning-field">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={stage.start}
                      onChange={(e) =>
                        handleStageChange(index, "start", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="planning-field">
                    <label>End Date</label>
                    <input
                      type="date"
                      value={stage.end}
                      min={stage.start || undefined}
                      onChange={(e) =>
                        handleStageChange(index, "end", e.target.value)
                      }
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="planning-form-actions">
              <button type="submit" className="save-plan-btn">
                Save Plan
              </button>
              <button
                type="button"
                className="cancel-plan-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="planning-table-box">
        <div className="planning-table-heading">
          <div>
            <h2>Department Production Plans</h2>
            <p>Click a department to view its production process</p>
          </div>
        </div>

        <div className="department-accordion-list">
          {departmentGroups.map((group) => {
            const departmentPlans = plans.filter((plan) =>
              group.departments.includes(plan.department)
            );
            const isOpen = openDepartment === group.key;

            return (
              <div
                className={`department-accordion ${
                  isOpen ? "accordion-open" : ""
                }`}
                key={group.key}
              >
                <button
                  type="button"
                  className="department-accordion-header"
                  onClick={() =>
                    setOpenDepartment(isOpen ? "" : group.key)
                  }
                  aria-expanded={isOpen}
                >
                  <div className="department-accordion-title">
                    <span className="department-process-icon">
                      {isOpen ? "−" : "+"}
                    </span>
                    <div>
                      <h3>{group.title}</h3>
                      <p>
                        {departmentPlans.length} production process
                        {departmentPlans.length !== 1 ? "es" : ""}
                      </p>
                    </div>
                  </div>
                  <span className="department-plan-count">
                    {departmentPlans.length}
                  </span>
                </button>

                {isOpen && (
                  <div className="department-accordion-content">
                    {departmentPlans.length === 0 ? (
                      <p className="no-process">
                        No process plans available in this department.
                      </p>
                    ) : (
                      <div className="process-table-scroll">
                        <table className="process-table">
                          <thead>
                            <tr>
                              <th>PO Number</th>
                              <th>Product</th>
                              <th>Department</th>
                              <th>Target Qty</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Status</th>
                              <th>Issue</th>
                              <th>Update Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {departmentPlans.map((plan) => (
                              <tr key={plan.id}>
                                <td><strong>{plan.orderNumber}</strong></td>
                                <td>{plan.productName}</td>
                                <td>{plan.department}</td>
                                <td>
                                  {Number(plan.target).toLocaleString("en-IN")}
                                </td>
                                <td>{plan.startDate}</td>
                                <td>{plan.endDate}</td>
                                <td>
                                  <span
                                    className={`plan-status ${
                                      (plan.status || "Pending")
                                        .toLowerCase()
                                        .replace(" ", "-")
                                    }`}
                                  >
                                    {plan.status || "Pending"}
                                  </span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="issue-edit-btn"
                                    onClick={() => openIssueForm(plan)}
                                  >
                                    {plan.issue ? "Edit Issue" : "Report Issue"}
                                  </button>
                                  {plan.issue && (
                                    <small className="issue-saved-text">
                                      {plan.issue.delayDays} day delay
                                    </small>
                                  )}
                                </td>
                                <td>
                                  <select
                                    className="status-select"
                                    value={plan.status || "Pending"}
                                    onChange={(e) =>
                                      updateStatus(plan.id, e.target.value)
                                    }
                                  >
                                    <option>Pending</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedIssuePlan && (
        <div className="issue-modal-overlay">
          <div className="issue-modal">
            <div className="issue-modal-header">
              <div>
                <h2>
                  {selectedIssuePlan.issue ? "Edit Issue" : "Report Production Issue"}
                </h2>
                <p>
                  {selectedIssuePlan.orderNumber} - {selectedIssuePlan.department}
                </p>
              </div>
              <button
                type="button"
                className="issue-close-btn"
                onClick={closeIssueForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handlePreview}>
              <div className="planning-field">
                <label>Problem / Issue Reason</label>
                <input
                  type="text"
                  name="reason"
                  value={issueData.reason}
                  onChange={handleIssueChange}
                  placeholder="Example: Fabric shortage, machine issue..."
                  required
                />
              </div>
              <div className="planning-field">
                <label>Delay Days</label>
                <input
                  type="number"
                  name="delayDays"
                  min="1"
                  value={issueData.delayDays}
                  onChange={handleIssueChange}
                  placeholder="Enter delay days"
                  required
                />
              </div>
              <div className="planning-field">
                <label>Remarks</label>
                <textarea
                  name="remarks"
                  value={issueData.remarks}
                  onChange={handleIssueChange}
                  placeholder="Additional details..."
                  rows="3"
                />
              </div>
              <div className="issue-original-dates">
                <span>Current Schedule</span>
                <strong>
                  {selectedIssuePlan.startDate} to {selectedIssuePlan.endDate}
                </strong>
              </div>
              <div className="issue-modal-actions">
                <button type="submit" className="save-plan-btn">
                  Preview Revised Dates
                </button>
                <button
                  type="button"
                  className="cancel-plan-btn"
                  onClick={closeIssueForm}
                >
                  Cancel
                </button>
              </div>
            </form>

            {previewPlans.length > 0 && (
              <div className="issue-preview">
                <h3>Revised Production Schedule</h3>
                <p>
                  These departments will be rescheduled due to a{" "}
                  {issueData.delayDays}-day delay.
                </p>
                <div className="issue-preview-list">
                  {previewPlans.map((item) => (
                    <div className="issue-preview-item" key={item.id}>
                      <strong>{item.department}</strong>
                      <div>
                        <span className="old-date">
                          {item.oldStartDate} – {item.oldEndDate}
                        </span>
                        <span className="new-date">
                          {item.startDate} – {item.endDate}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="save-plan-btn issue-confirm-btn"
                  onClick={saveIssue}
                >
                  Confirm & Save Schedule
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="planning-table-box consolidated-box">
        <div className="planning-table-heading">
          <div>
            <h2>Consolidated Production Schedule</h2>
            <p>All purchase orders and departments in one view</p>
          </div>
        </div>

        {sortedPlans.length === 0 ? (
          <p className="no-process">
            No production schedule available. Create a plan first.
          </p>
        ) : (
          <div className="process-table-scroll">
            <table className="process-table consolidated-table">
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Client</th>
                  <th>Product</th>
                  <th>Department</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th>Issue / Delay</th>
                </tr>
              </thead>
              <tbody>
                {sortedPlans.map((plan) => (
                  <tr key={plan.id}>
                    <td><strong>{plan.orderNumber}</strong></td>
                    <td>{plan.clientName}</td>
                    <td>{plan.productName}</td>
                    <td>{plan.department}</td>
                    <td>{plan.startDate}</td>
                    <td>{plan.endDate}</td>
                    <td>
                      <span
                        className={`plan-status ${
                          (plan.status || "Pending")
                            .toLowerCase()
                            .replace(" ", "-")
                        }`}
                      >
                        {plan.status || "Pending"}
                      </span>
                    </td>
                    <td>
                      {plan.issue ? (
                        <span className="consolidated-issue">
                          {plan.issue.reason} ({plan.issue.delayDays} days)
                        </span>
                      ) : (
                        <span className="no-issue-text">No issue</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Planning;
