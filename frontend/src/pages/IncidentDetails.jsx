import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosClient from "../services/axiosClient";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

function IncidentDetails() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);

  useEffect(() => {
    async function fetchIncident() {
      try {
        const res = await axiosClient.get(`/events/${id}`);
        setIncident(res.data);
      } catch (err) {
        console.log(err);
      }
    }

    fetchIncident();
  }, [id]);

  if (!incident) return <p>Loading...</p>;

  return (
    <div>

      <h3 className="mb-3">Incident Details</h3>

      <div className="row g-3">

       
        <div className="col-md-6">

          <div className="card p-3 mb-3">
            <h5>{incident.title}</h5>
            <p>{incident.description}</p>

            <p>
              Severity:{" "}
              <span style={{ color: incident.severity > 50 ? "red" : "orange" }}>
                {incident.severity}
              </span>
            </p>

            <p>Location: {incident.location}</p>
          </div>

        
          <div className="card p-3">
            <button className="btn btn-success me-2">
              Dispatch Ambulance 🚑
            </button>

            <button className="btn btn-primary">
              Assign Hospital
            </button>
          </div>

        </div>

      
        <div className="col-md-6">

          <div className="card p-3">
            <h5>Live Location</h5>

            <MapContainer
              center={[incident.lat || 20.2961, incident.lng || 85.8245]}
              zoom={13}
              style={{ height: "300px" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              <Marker position={[incident.lat || 20.2961, incident.lng || 85.8245]}>
                <Popup>Accident Location</Popup>
              </Marker>
            </MapContainer>

          </div>

        </div>

      </div>

    </div>
  );
}

export default IncidentDetails;