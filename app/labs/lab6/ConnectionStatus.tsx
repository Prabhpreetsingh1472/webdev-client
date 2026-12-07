"use client";
import { useState } from "react";
import * as client from "./client";
export default function ConnectionStatus() {
  const [status, setStatus] = useState<object | null>(null);
  const readStatus = async () => {
    setStatus(await client.fetchStatus());
  };
  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <button type="button" id="wd-lab6-status-button" onClick={readStatus}>
        Read connection status
      </button>
      <pre id="wd-lab6-status">
        {status ? JSON.stringify(status, null, 2) : "Click to read the connection status."}
      </pre>
      <hr />
    </div>
  );
}
