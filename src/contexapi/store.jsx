
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect
} from "react";

// 1. Context create
const StoreContext = createContext();

// 2. Provider component
export const StoreProvider = ({ children }) => {

  // All 10 client orders
  const [orders, setOrders] = useState([
    {
      id: 1,
      orderNumber: "PO-101",
      clientName: "ABC Fashion",
      productName: "T-Shirt",
      styleNumber: "TS-101",
      color: "Black",
      size: "M",
      quantity: 1000,
      orderDate: "2026-12-01",
      deliveryDate: "2026-12-20",
      status: "in_production"
    },
    {
      id: 2,
      orderNumber: "PO-102",
      clientName: "XYZ Garments",
      productName: "Hoodie",
      styleNumber: "HD-102",
      color: "Grey",
      size: "L",
      quantity: 2000,
      orderDate: "2026-12-02",
      deliveryDate: "2026-12-22",
      status: "planned"
    },
    {
      id: 3,
      orderNumber: "PO-103",
      clientName: "Fashion Hub",
      productName: "Track Pant",
      styleNumber: "TP-103",
      color: "Navy",
      size: "M",
      quantity: 1500,
      orderDate: "2026-12-03",
      deliveryDate: "2026-12-25",
      status: "pending"
    },
    {
      id: 4,
      orderNumber: "PO-104",
      clientName: "Urban Wear",
      productName: "Sports T-Shirt",
      styleNumber: "ST-104",
      color: "Red",
      size: "XL",
      quantity: 1200,
      orderDate: "2026-12-04",
      deliveryDate: "2026-12-27",
      status: "in_production"
    },
    {
      id: 5,
      orderNumber: "PO-105",
      clientName: "Style Point",
      productName: "Shorts",
      styleNumber: "SH-105",
      color: "Black",
      size: "L",
      quantity: 800,
      orderDate: "2026-12-05",
      deliveryDate: "2026-12-28",
      status: "planned"
    },
    {
      id: 6,
      orderNumber: "PO-106",
      clientName: "ABC Fashion",
      productName: "Polo T-Shirt",
      styleNumber: "PT-106",
      color: "White",
      size: "M",
      quantity: 2500,
      orderDate: "2026-12-06",
      deliveryDate: "2026-12-30",
      status: "pending"
    },
    {
      id: 7,
      orderNumber: "PO-107",
      clientName: "XYZ Garments",
      productName: "Jacket",
      styleNumber: "JK-107",
      color: "Blue",
      size: "L",
      quantity: 700,
      orderDate: "2026-12-06",
      deliveryDate: "2026-12-29",
      status: "in_production"
    },
    {
      id: 8,
      orderNumber: "PO-108",
      clientName: "Fashion Hub",
      productName: "Track Suit",
      styleNumber: "TS-108",
      color: "Grey",
      size: "XL",
      quantity: 1800,
      orderDate: "2026-12-07",
      deliveryDate: "2027-01-02",
      status: "planned"
    },
    {
      id: 9,
      orderNumber: "PO-109",
      clientName: "Urban Wear",
      productName: "Lower",
      styleNumber: "LW-109",
      color: "Black",
      size: "M",
      quantity: 1000,
      orderDate: "2026-12-07",
      deliveryDate: "2027-01-05",
      status: "pending"
    },
    {
      id: 10,
      orderNumber: "PO-110",
      clientName: "Style Point",
      productName: "Sweatshirt",
      styleNumber: "SW-110",
      color: "Green",
      size: "L",
      quantity: 900,
      orderDate: "2026-12-08",
      deliveryDate: "2027-01-08",
      status: "planned"
    }
  ]);

  // Production plans
  const [plans, setPlans] = useState([]);

  // Shared production issues
  const [issues, setIssues] = useState([]);

  // Automatic ID and PO Number counters
  const orderIdCounter = useRef(11);
  const poNumberCounter = useRef(111);

 

 
  // --------------------------------
  // 4. AUTOMATIC ORDER STATUS UPDATE
  // --------------------------------

  useEffect(() => {

    setOrders((previousOrders) =>
      previousOrders.map((order) => {

        const orderPlans = plans.filter(
          (plan) =>
            plan.orderNumber === order.orderNumber
        );

        let newStatus = "pending";

        if (orderPlans.length > 0) {

          const allCompleted = orderPlans.every(
            (plan) => plan.status === "Completed"
          );

          const anyInProgress = orderPlans.some(
            (plan) => plan.status === "In Progress"
          );

          if (allCompleted) {
            newStatus = "completed";
          }
          else if (anyInProgress) {
            newStatus = "in_production";
          }
          else {
            newStatus = "planned";
          }
        }

        return order.status === newStatus
          ? order
          : { ...order, status: newStatus };

      })
    );

  }, [plans]);

  // --------------------------------
  // 5. ADD NEW CLIENT ORDER
  // --------------------------------

  const addOrder = (newOrder) => {

    const orderToAdd = {
      ...newOrder,
      id: orderIdCounter.current++,
      orderNumber: `PO-${poNumberCounter.current++}`,
      status: newOrder.status || "pending"
    };

    setOrders((previousOrders) => [
      ...previousOrders,
      orderToAdd
    ]);

    return orderToAdd;
  };

  // --------------------------------
  // 6. ADD NEW PRODUCTION PLAN
  // --------------------------------

  const addPlan = (newPlan) => {

    const plan = {
      ...newPlan,
      id: newPlan.id ?? Date.now() + Math.random(),
      status: newPlan.status || "Pending"
    };

    setPlans((previousPlans) => [
      ...previousPlans,
      plan
    ]);

    return plan;
  };

  // --------------------------------
  // 7. UPDATE SINGLE PLAN
  // --------------------------------

  const updatePlan = (planId, updatedData) => {

    setPlans((previousPlans) =>
      previousPlans.map((plan) =>
        plan.id === planId
          ? { ...plan, ...updatedData }
          : plan
      )
    );

  };

  // --------------------------------
  // 8. UPDATE MULTIPLE PLANS
  // --------------------------------

  const updatePlans = (updatedPlans) => {

    setPlans((previousPlans) =>
      previousPlans.map((plan) => {

        const updatedPlan = updatedPlans.find(
          (item) => item.id === plan.id
        );

        return updatedPlan
          ? { ...plan, ...updatedPlan }
          : plan;

      })
    );

  };

  // --------------------------------
  // 9. DELETE PRODUCTION PLAN
  // --------------------------------

  const deletePlan = (planId) => {

    setPlans((previousPlans) =>
      previousPlans.filter(
        (plan) => plan.id !== planId
      )
    );

  };

  // --------------------------------
  // 10. ADD NEW ISSUE
  // --------------------------------

  const addIssue = (newIssue) => {

    const issue = {
      ...newIssue,
      id: Date.now() + Math.random(),
      status: newIssue.status || "Open",
      date: new Date().toISOString().slice(0, 10)
    };

    setIssues((previousIssues) => [
      issue,
      ...previousIssues
    ]);

    return issue.id;
  };

  // --------------------------------
  // 11. UPDATE EXISTING ISSUE
  // --------------------------------

  const updateIssue = (issueId, updatedData) => {

    setIssues((previousIssues) =>
      previousIssues.map((issue) =>
        issue.id === issueId
          ? { ...issue, ...updatedData }
          : issue
      )
    );

  };

  // --------------------------------
  // 12. DELETE ISSUE
  // --------------------------------

  const deleteIssue = (issueId) => {

    setIssues((previousIssues) =>
      previousIssues.filter(
        (issue) => issue.id !== issueId
      )
    );

  };

  // --------------------------------
  // 13. SHARED DATA AND FUNCTIONS
  // --------------------------------

  const store = {
    orders,
    plans,
    issues,

    addOrder,
    addPlan,
    updatePlan,
    updatePlans,
    deletePlan,
    addIssue,
    updateIssue,
    deleteIssue

   
  };

  return (
    <StoreContext.Provider value={store}>
      {children}
    </StoreContext.Provider>
  );
};

// --------------------------------
// 14. CUSTOM HOOK
// --------------------------------

export const useStore = () => {
  return useContext(StoreContext);
};
