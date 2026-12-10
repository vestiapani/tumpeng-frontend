import AvailabilityCal from "../components/sections/AvailabilityCal";
import HowToOrder from "../components/sections/HowToOrder";

export default function SchedulePage() {
  return (
    <div style={{ paddingTop: "1rem", overflowX: "clip" }}>
      <AvailabilityCal />
      <HowToOrder />
    </div>
  );
}
