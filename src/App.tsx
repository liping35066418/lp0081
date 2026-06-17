import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import Home from "@/pages/Home";
import Schedule from "@/pages/Schedule";
import Devices from "@/pages/Devices";
import Booking from "@/pages/Booking";
import MyBookings from "@/pages/MyBookings";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="booking" element={<Booking />} />
          <Route path="my-bookings" element={<MyBookings />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="devices" element={<Devices />} />
        </Route>
      </Routes>
    </Router>
  );
}
