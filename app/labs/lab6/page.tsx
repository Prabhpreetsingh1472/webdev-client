import "../lab2/tailwind/utilities.css";
import ConnectionStatus from "./ConnectionStatus";
import Todos from "./Todos";
import Users from "./Users";
export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <ConnectionStatus />
      <Todos />
      <Users />
    </div>
  );
}
