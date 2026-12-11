
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { StoreProvider } from "./contexapi/store";

import Layout from "./Layout/Layout.jsx";

import Home from "./pages/Home";
import ClientOrders from "./componenet/ClientOrders";
import Planning from "./pages/Planning.jsx";
import Gantt from "./pages/Gantt.jsx";
import Departments from "./pages/Departments.jsx";
import Delays from "./pages/Delays.jsx";
import Reports from "./pages/Reports.jsx";
import "./index.css";
import "./App.css"
function App() {
  return (
    <BrowserRouter>
      <StoreProvider>

        <Routes>

          <Route element={<Layout />}>

            <Route path="/" element={<Home />} />

            <Route path="/orders" element={<ClientOrders />} />

            <Route path="/planning" element={<Planning />} />
             
             <Route path="/gantt" element={<Gantt />} />

             <Route path="/departments" element={<Departments />} />

            <Route path="/delays" element={<Delays />} />
            
            <Route path="/reports" element={<Reports />} />
          </Route>

        </Routes>

      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
