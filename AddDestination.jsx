import { useState } from "react";
import Swal from "sweetalert2";
import api from "../api";
import "./AddDestination.css";

function AddDestination({ setPage, destinations, setDestinations, reload }) {
  const [photo, setPhoto] = useState("");
  const [preview, setPreview] = useState("");

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      Swal.fire({ icon: "warning", title: "Invalid file", text: "Please select an image file." });
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({ icon: "warning", title: "Image too large", text: "Image size must be 5MB or less." });
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result);
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const save = async (e) => {
    e.preventDefault();

    const f = new FormData(e.target);
    const data = new FormData();

    data.append("name", f.get("name").trim());
    data.append("country", f.get("country").trim());
    data.append("type", f.get("type"));
    data.append("price", Number(f.get("price")));
    data.append("rating", Number(f.get("rating")));
    data.append("days", f.get("days").trim());
    data.append("description", f.get("description").trim());
    data.append("status", "Active");

    // Send the original File to the backend.
    // Do not store the photo as base64 in MongoDB.
    const file = e.target.querySelector('input[type="file"]')?.files?.[0];
    if (file) data.append("image", file);

    try {
      await api.post("/destinations", data);
      await Swal.fire({ icon: "success", title: "Destination added", text: "Destination added successfully.", confirmButtonColor: "#4f46e5" });
      if (reload) await reload();
      setPage("edit");
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Add failed", text: err.response?.data?.message || "Could not add destination." });
    }
  };

  return <Layout title="Add Destination" setPage={setPage} active="add">
    <form className="form-card" onSubmit={save}>
      <div className="form-grid">
        <Field n="name" l="Destination Name" p="e.g. Singapore" />
        <Field n="country" l="Country" p="e.g. Singapore" />
        <div className="field"><label>Travel Type</label><select name="type"><option>Domestic</option><option>International</option></select></div>
        <Field n="price" l="Starting Price (₹)" p="50000" type="number" />
        <Field n="rating" l="Rating" p="4.8" type="number" step="0.1" min="1" max="5" />
        <Field n="days" l="Duration" p="5 Days" />
        <div className="field full">
          <label>Destination Photo</label>
          <input type="file" accept="image/*" onChange={handlePhoto} />
          <small>JPG, PNG, WEBP — maximum 5MB</small>
          {preview && <div className="image-preview"><img src={preview} alt="Destination preview" /><button type="button" className="danger" onClick={() => { setPhoto(""); setPreview(""); }}>Remove Photo</button></div>}
        </div>
        <div className="field full"><label>Destination Description</label><textarea name="description" rows="5" placeholder="Write complete destination information..." required></textarea></div>
      </div>
      <div className="actions"><button className="primary">＋ Add Destination</button><button type="button" className="secondary" onClick={() => setPage("edit")}>Cancel</button></div>
    </form>
  </Layout>;
}
function Field({ n, l, p, type = "text", step, min, max }) { return <div className="field"><label>{l}</label><input name={n} type={type} step={step} min={min} max={max} placeholder={p} required /></div>; }
function Layout({ children, title, setPage, active }) { return <div className="admin-layout"><Side setPage={setPage} active={active} /><main className="main"><header className="topbar"><b>{title}</b><div className="admin-user"><div className="avatar">👤</div><div><b>Admin</b><small>Administrator</small></div></div></header><div className="content"><div className="page-title"><div><h1>{title}</h1><p>Add a complete destination with its photo to your JourneyX catalogue.</p></div></div>{children}</div></main></div>; }
function Side({ setPage, active }) { return <aside className="sidebar"><div className="brand">✈️ Journey<span>X</span><small>ADMIN PANEL</small></div>{[["dashboard","▦ Dashboard"],["add","＋ Add Destination"],["edit","✎ Edit / Delete Destination"],["hotels","▣ Manage Hotels"],["bookings","▤ Manage Bookings"],["users","♙ Manage Users"], ["contacts","✉ Contact Messages"],["reports","◔ Reports"], ["profile","👤 Admin Profile"]].map(n => <button key={n[0]} className={"nav-btn " + (active === n[0] ? "active" : "")} onClick={() => setPage(n[0])}>{n[1]}</button>)}</aside>; }
export default AddDestination;
