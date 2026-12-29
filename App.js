import { useState } from "react";
import "./App.css";

import Navbar from "./navbar/Navbar";
import Footer from "./footer/Footer";
import Home from "./home/Home";
import Login from "./login/Login";
import Signup from "./signup/Signup";
import ForgotPassword from "./forgot/ForgotPassword";
import Destination from "./destination/Destination";
import DestinationDetails from "./destinationDetails/DestinationDetails";
import Booking from "./booking/Booking";
import Payment from "./payment/Payment";
import BookingSuccess from "./bookingSuccess/BookingSuccess";
import UserDashboard from "./dashboard/UserDashboard";
import About from "./about/About";
import Contact from "./contact/Contact";
import CustomTrip from "./customTrip/CustomTrip";

import "./journeyx-theme.css";
function App() {
  const [page, setPage] = useState("home");
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(null);

  const go = (nextPage) => {
    setPage(nextPage);
  };

  let content;

  switch (page) {
    case "login":
      content = <Login setPage={go} />;
      break;

    case "signup":
      content = <Signup setPage={go} />;
      break;

    case "forgot":
      content = <ForgotPassword setPage={go} />;
      break;

    case "destinations":
      content = (
        <Destination
          setPage={go}
          setSelected={setSelected}
        />
      );
      break;

    case "details":
      content = (
        <DestinationDetails
          selected={selected}
          setPage={go}
        />
      );
      break;

    case "custom-trip":
      content = <CustomTrip setPage={go} setBooking={setBooking} />;
      break;

    case "booking":
      content = (
        <Booking
          selected={selected}
          setPage={go}
          setBooking={setBooking}
        />
      );
      break;

    case "payment":
      content = (
        <Payment
          booking={booking}
          setBooking={setBooking}
          setPage={go}
        />
      );
      break;

    case "success":
      content = (
        <BookingSuccess
          booking={booking}
          setPage={go}
        />
      );
      break;

    case "dashboard":
      content = (
        <UserDashboard
          booking={booking}
          setBooking={setBooking}
          setPage={go}
        />
      );
      break;

    case "about":
      content = <About setPage={go} />;
      break;

    case "contact":
      content = <Contact setPage={go} />;
      break;

    default:
      content = (
        <Home
          setPage={go}
          setSelected={setSelected}
          onSearch={() => setPage("destinations")}
        />
      );
      break;
  }

  const isAuthPage = page === "login" || page === "signup" || page === "forgot";

  return (
    <div className={`app ${isAuthPage ? "auth-app" : ""}`}>
      {!isAuthPage && <Navbar setPage={go} />}

      <main key={page} className={`page page-transition ${isAuthPage ? "auth-page-wrapper" : ""}`}>
        {content}
      </main>

      {!isAuthPage && <Footer setPage={go} />}
    </div>
  );
}

export default App;
