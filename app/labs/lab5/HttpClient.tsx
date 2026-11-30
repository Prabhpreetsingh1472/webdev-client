"use client";
import { useEffect, useState } from "react";
import * as client from "./client";
const button = "mb-2 me-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white";
export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");
  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };
  const fetchWelcomeOnLoad = async () => {
    const welcome = await client.fetchWelcomeMessage();
    setWelcomeOnLoad(welcome);
  };
  useEffect(() => {
    // Book's §5.2.5.4 code; this lint rule is newer than the book's sample.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchWelcomeOnLoad();
  }, []);
  return (
    <div id="wd-http-client">
      <h3>HTTP Client</h3>
      <h4>Requesting on Click</h4>
      <button type="button" className={button} onClick={fetchWelcomeOnClick}>
        Fetch Welcome
      </button>
      <p>
        Response from server: <b>{welcomeOnClick}</b>
      </p>
      <h4>Requesting on Load</h4>
      <p>
        Response from server: <b>{welcomeOnLoad}</b>
      </p>
      <hr />
    </div>
  );
}
