import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { getButtonLayout } from "./services/buttonLayout";
import "./styles.css";

getButtonLayout().then((buttonLayout) =>
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <App buttonLayout={buttonLayout} />
    </React.StrictMode>,
  ),
);
